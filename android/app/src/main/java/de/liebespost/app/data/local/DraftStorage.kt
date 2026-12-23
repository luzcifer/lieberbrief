package de.liebespost.app.data.local

import android.content.Context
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
import java.util.UUID

private val Context.draftDataStore: DataStore<Preferences> by preferencesDataStore(name = "liebespost_local_drafts")

/**
 * Offline-first local draft storage backed by Jetpack DataStore.
 * Allows users to compose and save letters without mobile signal.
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
            prefs[KEY_DRAFTS] = json.encodeToString(ListSerializer(LocalDraft.serializer()), sorted)
        }
        return updated
    }

    suspend fun deleteDraft(localId: String) {
        context.draftDataStore.edit { prefs ->
            val remaining = decodeDrafts(prefs[KEY_DRAFTS]).filterNot { it.localId == localId }
            prefs[KEY_DRAFTS] = json.encodeToString(ListSerializer(LocalDraft.serializer()), remaining)
        }
    }

    suspend fun clearAll() {
        context.draftDataStore.edit { prefs ->
            prefs.remove(KEY_DRAFTS)
        }
    }

    private fun decodeDrafts(raw: String?): List<LocalDraft> {
        if (raw.isNullOrBlank()) return emptyList()
        return runCatching {
            json.decodeFromString(ListSerializer(LocalDraft.serializer()), raw)
        }.getOrDefault(emptyList())
            .sortedByDescending { it.updatedAtEpochMs }
    }

    companion object {
        private val KEY_DRAFTS = stringPreferencesKey("drafts_json")
    }
}
