package de.liebespost.app.data.local

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import de.liebespost.app.data.model.LocalDraft
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map
import kotlinx.serialization.builtins.ListSerializer
import kotlinx.serialization.json.Json
import java.security.KeyStore
import java.util.UUID
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

private val Context.draftDataStore: DataStore<Preferences> by preferencesDataStore(name = "liebespost_local_drafts")

/**
 * Offline-first local draft storage backed by Jetpack DataStore.
 * All draft contents are encrypted at rest with an Android Keystore AES-256-GCM key.
 */
class DraftStorage(private val context: Context) {

    private val json = Json {
        ignoreUnknownKeys = true
        encodeDefaults = true
    }

    val draftsFlow: Flow<List<LocalDraft>> = context.draftDataStore.data.map { prefs ->
        decodeDrafts(prefs[KEY_DRAFTS])
    }

    suspend fun getDrafts(): List<LocalDraft> {
        return draftsFlow.first()
    }

    suspend fun getDraftById(localId: String): LocalDraft? {
        return getDrafts().firstOrNull { it.localId == localId }
    }

    suspend fun saveDraft(draft: LocalDraft): LocalDraft {
        val now = System.currentTimeMillis()
        val finalId = draft.localId.ifBlank { UUID.randomUUID().toString() }
        val updated = draft.copy(localId = finalId, updatedAtEpochMs = now)

        context.draftDataStore.edit { prefs ->
            val current = decodeDrafts(prefs[KEY_DRAFTS]).toMutableList()
            val index = current.indexOfFirst { it.localId == finalId }
            if (index >= 0) {
                current[index] = updated
            } else {
                current.add(0, updated)
            }
            val sorted = current.sortedByDescending { it.updatedAtEpochMs }
            val plainJson = json.encodeToString(ListSerializer(LocalDraft.serializer()), sorted)
            prefs[KEY_DRAFTS] = encrypt(plainJson)
        }
        return updated
    }

    suspend fun deleteDraft(localId: String) {
        context.draftDataStore.edit { prefs ->
            val remaining = decodeDrafts(prefs[KEY_DRAFTS]).filterNot { it.localId == localId }
            val plainJson = json.encodeToString(ListSerializer(LocalDraft.serializer()), remaining)
            prefs[KEY_DRAFTS] = encrypt(plainJson)
        }
    }

    suspend fun clearAll() {
        context.draftDataStore.edit { prefs ->
            prefs.remove(KEY_DRAFTS)
        }
    }

    private fun decodeDrafts(raw: String?): List<LocalDraft> {
        if (raw.isNullOrBlank()) return emptyList()
        val plainJson = if (raw.startsWith(ENC_PREFIX)) {
            decrypt(raw) ?: return emptyList()
        } else {
            // Backward-compatible read for any legacy plaintext drafts created before encryption
            raw
        }
        return runCatching {
            json.decodeFromString(ListSerializer(LocalDraft.serializer()), plainJson)
        }.getOrDefault(emptyList())
            .sortedByDescending { it.updatedAtEpochMs }
    }

    private fun getOrCreateKey(): SecretKey {
        val keyStore = KeyStore.getInstance(KEYSTORE_PROVIDER).apply { load(null) }
        val existing = keyStore.getKey(KEY_ALIAS, null) as? SecretKey
        if (existing != null) return existing

        val generator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, KEYSTORE_PROVIDER)
        val spec = KeyGenParameterSpec.Builder(
            KEY_ALIAS,
            KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT,
        )
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
            .setKeySize(256)
            .build()
        generator.init(spec)
        return generator.generateKey()
    }

    private fun encrypt(plaintext: String): String {
        val cipher = Cipher.getInstance(TRANSFORMATION)
        cipher.init(Cipher.ENCRYPT_MODE, getOrCreateKey())
        val iv = cipher.iv
        val ciphertext = cipher.doFinal(plaintext.toByteArray(Charsets.UTF_8))
        val ivB64 = Base64.encodeToString(iv, Base64.NO_WRAP)
        val ctB64 = Base64.encodeToString(ciphertext, Base64.NO_WRAP)
        return "$ENC_PREFIX$ivB64:$ctB64"
    }

    private fun decrypt(stored: String): String? {
        return runCatching {
            val payload = stored.removePrefix(ENC_PREFIX)
            val parts = payload.split(":")
            if (parts.size != 2) return null
            val iv = Base64.decode(parts[0], Base64.NO_WRAP)
            val ciphertext = Base64.decode(parts[1], Base64.NO_WRAP)
            val cipher = Cipher.getInstance(TRANSFORMATION)
            cipher.init(Cipher.DECRYPT_MODE, getOrCreateKey(), GCMParameterSpec(128, iv))
            String(cipher.doFinal(ciphertext), Charsets.UTF_8)
        }.getOrNull()
    }

    companion object {
        private val KEY_DRAFTS = stringPreferencesKey("drafts_json")
        private const val KEYSTORE_PROVIDER = "AndroidKeyStore"
        private const val KEY_ALIAS = "liebespost_drafts_aes_key"
        private const val TRANSFORMATION = "AES/GCM/NoPadding"
        private const val ENC_PREFIX = "enc:v1:"
    }
}
