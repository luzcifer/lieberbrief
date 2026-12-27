package de.liebespost.app.data.remote

import de.liebespost.app.BuildConfig
import de.liebespost.app.data.local.PersistentCookieJar
import de.liebespost.app.data.local.SessionPreferences
import kotlinx.serialization.json.Json
import okhttp3.HttpUrl.Companion.toHttpUrlOrNull
import okhttp3.Interceptor
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Retrofit
import retrofit2.converter.kotlinx.serialization.asConverterFactory
import java.util.concurrent.TimeUnit

/**
 * Builds OkHttp + Retrofit instances dynamically for the user-configured server URL.
 * Supports both persistent session cookies and optional Bearer tokens.
 */
class ApiClientFactory(
    private val cookieJar: PersistentCookieJar,
    private val sessionPreferences: SessionPreferences,
) {
    val json: Json = Json {
        ignoreUnknownKeys = true
        explicitNulls = false
        coerceInputValues = true
        encodeDefaults = true
    }

    private val authHeaderInterceptor = Interceptor { chain ->
        val original = chain.request()
        val builder = original.newBuilder()
            .header("Accept", "application/json")
        val bearer = sessionPreferences.getBearerToken()
        val allowedHost = sessionPreferences.getServerUrl().toHttpUrlOrNull()?.host
        val matchesServerHost = allowedHost != null &&
            original.url.isHttps &&
            original.url.host.equals(allowedHost, ignoreCase = true)
        if (!bearer.isNullOrBlank() && matchesServerHost && original.header("Authorization") == null) {
            builder.header("Authorization", "Bearer $bearer")
        }
        chain.proceed(builder.build())
    }

    private val loggingInterceptor = HttpLoggingInterceptor().apply {
        level = if (BuildConfig.DEBUG) {
            HttpLoggingInterceptor.Level.BASIC
        } else {
            HttpLoggingInterceptor.Level.NONE
        }
        redactHeader("Authorization")
        redactHeader("Cookie")
        redactHeader("Set-Cookie")
    }

    private val okHttpClient: OkHttpClient = OkHttpClient.Builder()
        .cookieJar(cookieJar)
        .addInterceptor(authHeaderInterceptor)
        .addInterceptor(loggingInterceptor)
        .connectTimeout(15, TimeUnit.SECONDS)
        .readTimeout(200, TimeUnit.SECONDS)
        .writeTimeout(200, TimeUnit.SECONDS)
        .build()

    @Volatile
    private var cachedBaseUrl: String? = null

    @Volatile
    private var cachedApi: LiebespostApi? = null

    fun createApi(baseUrl: String = sessionPreferences.getServerUrl()): LiebespostApi {
        val normalized = SessionPreferences.normalizeServerUrl(baseUrl)
        val existing = cachedApi
        if (existing != null && cachedBaseUrl == normalized) {
            return existing
        }
        synchronized(this) {
            val recheck = cachedApi
            if (recheck != null && cachedBaseUrl == normalized) {
                return recheck
            }
            val contentType = "application/json".toMediaType()
            val retrofit = Retrofit.Builder()
                .baseUrl(normalized)
                .client(okHttpClient)
                .addConverterFactory(json.asConverterFactory(contentType))
                .build()
            val created = retrofit.create(LiebespostApi::class.java)
            cachedBaseUrl = normalized
            cachedApi = created
            return created
        }
    }

    fun invalidate() {
        synchronized(this) {
            cachedBaseUrl = null
            cachedApi = null
        }
    }
}
