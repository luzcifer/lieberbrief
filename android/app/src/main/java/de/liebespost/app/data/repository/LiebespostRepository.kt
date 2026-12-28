package de.liebespost.app.data.repository

import de.liebespost.app.data.model.AppResult
import de.liebespost.app.data.model.AuthState
import de.liebespost.app.data.model.HealthStatus
import de.liebespost.app.data.model.Letter
import de.liebespost.app.data.model.LetterDraftRequest
import de.liebespost.app.data.model.LocalDraft
import de.liebespost.app.data.model.LovePhoto
import de.liebespost.app.data.model.NotificationItem
import de.liebespost.app.data.model.PhotoUploadRequest
import de.liebespost.app.data.model.PoemRequest
import de.liebespost.app.data.model.PoemResult
import de.liebespost.app.data.model.SpellcheckRequest
import de.liebespost.app.data.model.SpellcheckResult
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.StateFlow

/**
 * Clean repository contract for all Liebespost mobile operations.
 * Implemented by [DefaultLiebespostRepository].
 */
interface LiebespostRepository {

    // Server configuration & reactive state
    val serverUrl: StateFlow<String>
    val authState: StateFlow<AuthState>
    val localDrafts: Flow<List<LocalDraft>>

    fun getServerUrl(): String
    suspend fun updateServerUrl(url: String): AppResult<String>
    suspend fun checkHealth(overrideUrl: String? = null): AppResult<HealthStatus>

    // Auth & mandatory 2FA/TOTP (Bearer token auth)
    suspend fun restoreSession(): AppResult<AuthState>
    suspend fun login(username: String, password: String): AppResult<AuthState>
    suspend fun verifyTwoFactor(code: String, challengeToken: String? = null): AppResult<AuthState>
    suspend fun logout(): AppResult<Unit>

    // Remote letters
    suspend fun getLetters(): AppResult<List<Letter>>
    suspend fun getLetter(id: String): AppResult<Letter>
    suspend fun saveLetter(request: LetterDraftRequest): AppResult<Letter>
    suspend fun sendLetter(id: String, scheduledAt: String? = null): AppResult<Letter>
    suspend fun saveAndSendLetter(
        request: LetterDraftRequest,
        scheduledAt: String? = null,
    ): AppResult<Letter>
    suspend fun deleteLetter(id: String): AppResult<Unit>

    // Offline local drafts (works without network signal)
    suspend fun getLocalDrafts(): List<LocalDraft>
    suspend fun getLocalDraft(localId: String): LocalDraft?
    suspend fun saveLocalDraft(draft: LocalDraft): LocalDraft
    suspend fun deleteLocalDraft(localId: String)

    // Photo Studio (JSON Base64 data URL)
    suspend fun getPhotos(): AppResult<List<LovePhoto>>
    suspend fun uploadPhoto(request: PhotoUploadRequest): AppResult<LovePhoto>
    suspend fun deletePhoto(id: String): AppResult<Unit>

    // AI Poem & Spellcheck
    suspend fun generatePoem(request: PoemRequest): AppResult<PoemResult>
    suspend fun spellcheck(request: SpellcheckRequest): AppResult<SpellcheckResult>

    // Notifications
    suspend fun getNotifications(): AppResult<List<NotificationItem>>
    suspend fun markAllNotificationsRead(): AppResult<Unit>
}
