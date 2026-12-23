package de.liebespost.app.data.local

import android.content.Context
import android.content.SharedPreferences
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import kotlinx.serialization.Serializable
import kotlinx.serialization.builtins.ListSerializer
import kotlinx.serialization.json.Json
import okhttp3.Cookie
import okhttp3.CookieJar
import okhttp3.HttpUrl

/**
 * Persistent OkHttp CookieJar backed by EncryptedSharedPreferences.
 * Survives app restarts so session cookies remain valid until server expiry or logout.
 */
class PersistentCookieJar(context: Context) : CookieJar {

    private val json = Json { ignoreUnknownKeys = true }
    private val prefs: SharedPreferences = createEncryptedCookiePrefs(context)
    private val lock = Any()

    override fun saveFromResponse(url: HttpUrl, cookies: List<Cookie>) {
        if (cookies.isEmpty()) return
        synchronized(lock) {
            val host = url.host
            val existing = loadForHost(host)
                .associateBy { cookieKey(it) }
                .toMutableMap()

            val now = System.currentTimeMillis()
            for (cookie in cookies) {
                val key = cookieKey(cookie)
                if (cookie.expiresAt < now || cookie.value.isEmpty()) {
                    existing.remove(key)
                } else {
                    existing[key] = SerializableCookie.fromCookie(cookie)
                }
            }
            saveForHost(host, existing.values.toList())
        }
    }

    override fun loadForRequest(url: HttpUrl): List<Cookie> {
        synchronized(lock) {
            val now = System.currentTimeMillis()
            val stored = loadForHost(url.host)
            val valid = stored.filter { it.expiresAt >= now }
            if (valid.size != stored.size) {
                saveForHost(url.host, valid)
            }
            return valid.mapNotNull { it.toCookie() }
                .filter { it.matches(url) }
        }
    }

    fun clearAll() {
        synchronized(lock) {
            prefs.edit().clear().apply()
        }
    }

    fun hasCookiesFor(url: HttpUrl): Boolean {
        return loadForRequest(url).isNotEmpty()
    }

    private fun cookieKey(cookie: Cookie): String = "${cookie.name}|${cookie.domain}|${cookie.path}"
    private fun cookieKey(cookie: SerializableCookie): String = "${cookie.name}|${cookie.domain}|${cookie.path}"

    private fun loadForHost(host: String): List<SerializableCookie> {
        val raw = prefs.getString(host, null) ?: return emptyList()
        return runCatching {
            json.decodeFromString(ListSerializer(SerializableCookie.serializer()), raw)
        }.getOrDefault(emptyList())
    }

    private fun saveForHost(host: String, cookies: List<SerializableCookie>) {
        if (cookies.isEmpty()) {
            prefs.edit().remove(host).apply()
        } else {
            val encoded = json.encodeToString(ListSerializer(SerializableCookie.serializer()), cookies)
            prefs.edit().putString(host, encoded).apply()
        }
    }

    @Serializable
    private data class SerializableCookie(
        val name: String,
        val value: String,
        val expiresAt: Long,
        val domain: String,
        val path: String,
        val secure: Boolean,
        val httpOnly: Boolean,
        val hostOnly: Boolean,
    ) {
        fun toCookie(): Cookie? = runCatching {
            Cookie.Builder()
                .name(name)
                .value(value)
                .expiresAt(expiresAt)
                .path(path)
                .apply {
                    if (hostOnly) hostOnlyDomain(domain) else domain(domain)
                    if (secure) secure()
                    if (httpOnly) httpOnly()
                }
                .build()
        }.getOrNull()

        companion object {
            fun fromCookie(cookie: Cookie): SerializableCookie = SerializableCookie(
                name = cookie.name,
                value = cookie.value,
                expiresAt = cookie.expiresAt,
                domain = cookie.domain,
                path = cookie.path,
                secure = cookie.secure,
                httpOnly = cookie.httpOnly,
                hostOnly = cookie.hostOnly,
            )
        }
    }

    companion object {
        private const val COOKIE_PREFS_NAME = "liebespost_secure_cookies"

        private fun createEncryptedCookiePrefs(context: Context): SharedPreferences {
            val masterKey = MasterKey.Builder(context)
                .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
                .build()
            return EncryptedSharedPreferences.create(
                context,
                COOKIE_PREFS_NAME,
                masterKey,
                EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
                EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM,
            )
        }
    }
}
