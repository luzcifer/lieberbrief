package de.liebespost.app.data.local

import android.content.Context
import android.content.SharedPreferences
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import de.liebespost.app.BuildConfig
import de.liebespost.app.data.model.UserInfo
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.serialization.json.Json

/**
 * Stores non-secret server configuration and session metadata using EncryptedSharedPreferences.
 * Passwords and TOTP secrets are NEVER persisted.
 */
class SessionPreferences(context: Context) {

    private val json = Json {
        ignoreUnknownKeys = true
        encodeDefaults = true
    }

    private val prefs: SharedPreferences = createEncryptedPrefs(context)

    private val _serverUrl = MutableStateFlow(readServerUrl())
    val serverUrl: StateFlow<String> = _serverUrl.asStateFlow()

    private val _cachedUser = MutableStateFlow(readUser())
    val cachedUser: StateFlow<UserInfo?> = _cachedUser.asStateFlow()

    fun getServerUrl(): String = _serverUrl.value

    fun setServerUrl(rawUrl: String): String {
        val normalized = normalizeServerUrl(rawUrl)
        prefs.edit().putString(KEY_SERVER_URL, normalized).apply()
        _serverUrl.value = normalized
        return normalized
    }

    fun getCachedUser(): UserInfo? = _cachedUser.value

    fun setCachedUser(user: UserInfo?) {
        if (user == null) {
            prefs.edit().remove(KEY_USER_JSON).apply()
        } else {
            prefs.edit().putString(KEY_USER_JSON, json.encodeToString(UserInfo.serializer(), user)).apply()
        }
        _cachedUser.value = user
    }

    fun clearSession() {
        prefs.edit()
            .remove(KEY_USER_JSON)
            .remove(KEY_BEARER_TOKEN)
            .apply()
        _cachedUser.value = null
    }

    fun getBearerToken(): String? = prefs.getString(KEY_BEARER_TOKEN, null)

    fun setBearerToken(token: String?) {
        if (token.isNullOrBlank()) {
            prefs.edit().remove(KEY_BEARER_TOKEN).apply()
        } else {
            prefs.edit().putString(KEY_BEARER_TOKEN, token).apply()
        }
    }

    private fun readServerUrl(): String {
        val stored = prefs.getString(KEY_SERVER_URL, null)
        return if (stored.isNullOrBlank()) {
            normalizeServerUrl(BuildConfig.DEFAULT_SERVER_URL)
        } else {
            normalizeServerUrl(stored)
        }
    }

    private fun readUser(): UserInfo? {
        val raw = prefs.getString(KEY_USER_JSON, null) ?: return null
        return runCatching {
            json.decodeFromString(UserInfo.serializer(), raw)
        }.getOrNull()
    }

    companion object {
        private const val PREFS_NAME = "liebespost_secure_session"
        private const val KEY_SERVER_URL = "server_url"
        private const val KEY_USER_JSON = "cached_user_json"
        private const val KEY_BEARER_TOKEN = "bearer_token"

        fun normalizeServerUrl(input: String): String {
            val trimmed = input.trim()
            if (trimmed.isEmpty()) return BuildConfig.DEFAULT_SERVER_URL
            val withScheme = if (trimmed.startsWith("http://", ignoreCase = true) ||
                trimmed.startsWith("https://", ignoreCase = true)
            ) {
                trimmed
            } else {
                "https://$trimmed"
            }
            return if (withScheme.endsWith("/")) withScheme else "$withScheme/"
        }

        internal fun createEncryptedPrefs(context: Context): SharedPreferences {
            val masterKey = MasterKey.Builder(context)
                .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
                .build()
            return EncryptedSharedPreferences.create(
                context,
                PREFS_NAME,
                masterKey,
                EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
                EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM,
            )
        }
    }
}
