package de.liebespost.app.data.repository

import de.liebespost.app.data.local.DraftStorage
import de.liebespost.app.data.local.PersistentCookieJar
import de.liebespost.app.data.local.SessionPreferences
import de.liebespost.app.data.model.AppResult
import de.liebespost.app.data.model.AuthState
import de.liebespost.app.data.model.HealthStatus
import de.liebespost.app.data.model.Letter
import de.liebespost.app.data.model.LetterDesign
import de.liebespost.app.data.model.LetterDraftRequest
import de.liebespost.app.data.model.LetterReply
import de.liebespost.app.data.model.LetterStatus
import de.liebespost.app.data.model.LocalDraft
import de.liebespost.app.data.model.LovePhoto
import de.liebespost.app.data.model.NotificationItem
import de.liebespost.app.data.model.PhotoUploadRequest
import de.liebespost.app.data.model.PoemRequest
import de.liebespost.app.data.model.PoemResult
import de.liebespost.app.data.model.SpellcheckIssue
import de.liebespost.app.data.model.SpellcheckRequest
import de.liebespost.app.data.model.SpellcheckResult
import de.liebespost.app.data.model.UserInfo
import de.liebespost.app.data.model.sanitized
import de.liebespost.app.data.remote.ApiClientFactory
import de.liebespost.app.data.remote.ErrorResponseDto
import de.liebespost.app.data.remote.LetterDesignDto
import de.liebespost.app.data.remote.LetterRecordDto
import de.liebespost.app.data.remote.LoginRequestDto
import de.liebespost.app.data.remote.LovePhotoDto
import de.liebespost.app.data.remote.PoemRequestDto
import de.liebespost.app.data.remote.SaveLetterRequestDto
import de.liebespost.app.data.remote.SendLetterRequestDto
import de.liebespost.app.data.remote.SpellcheckRequestDto
import de.liebespost.app.data.remote.TwoFactorVerifyRequestDto
import de.liebespost.app.data.remote.UploadPhotoRequestDto
import de.liebespost.app.data.remote.UserProfileDto
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.withContext
import retrofit2.Response
import java.io.IOException
import java.net.SocketTimeoutException
import java.net.UnknownHostException

/**
 * Default implementation of [LiebespostRepository] aligned with docs/API_SPEC.md.
 *
 * Uses Bearer token auth (`Authorization: Bearer <token>`) stored in
 * EncryptedSharedPreferences (fixed 7-day server TTL). Also keeps an OkHttp
 * PersistentCookieJar for future reverse-proxy compatibility.
 */
class DefaultLiebespostRepository(
    private val apiClientFactory: ApiClientFactory,
    private val sessionPreferences: SessionPreferences,
    private val cookieJar: PersistentCookieJar,
    private val draftStorage: DraftStorage,
) : LiebespostRepository {

    override val serverUrl: StateFlow<String> = sessionPreferences.serverUrl

    private val _authState = MutableStateFlow<AuthState>(
        if (!sessionPreferences.getBearerToken().isNullOrBlank()) {
            sessionPreferences.getCachedUser()?.let { AuthState.Authenticated(it) }
                ?: AuthState.Unauthenticated
        } else {
            AuthState.Unauthenticated
        }
    )
    override val authState: StateFlow<AuthState> = _authState.asStateFlow()

    override val localDrafts: Flow<List<LocalDraft>> = draftStorage.draftsFlow

    private var pendingChallengeToken: String? = null

    override fun getServerUrl(): String = sessionPreferences.getServerUrl()

    override suspend fun updateServerUrl(url: String): AppResult<String> {
        val trimmed = url.trim()
        if (trimmed.isEmpty()) {
            return AppResult.Error("Bitte gib eine gültige Server-URL ein.")
        }
        val normalized = SessionPreferences.normalizeServerUrl(trimmed)
        if (!normalized.startsWith("https://", ignoreCase = true)) {
            return AppResult.Error("Aus Sicherheitsgründen muss die Server-URL mit https:// beginnen.")
        }
        sessionPreferences.setServerUrl(normalized)
        apiClientFactory.invalidate()
        return AppResult.Success(normalized)
    }

    override suspend fun checkHealth(overrideUrl: String?): AppResult<HealthStatus> =
        withContext(Dispatchers.IO) {
            val targetUrl = overrideUrl
                ?.takeIf { it.isNotBlank() }
                ?.let { SessionPreferences.normalizeServerUrl(it) }
                ?: sessionPreferences.getServerUrl()

            val startMs = System.currentTimeMillis()
            try {
                val response = apiClientFactory.createApi(targetUrl).health()
                val latency = System.currentTimeMillis() - startMs
                if (response.isSuccessful) {
                    val body = response.body()
                    val isOk = body?.status.equals("ok", ignoreCase = true)
                    AppResult.Success(
                        HealthStatus(
                            ok = isOk,
                            serverUrl = targetUrl,
                            service = body?.service,
                            database = body?.database,
                            latencyMs = latency,
                            message = if (isOk) {
                                "Verbunden (${latency} ms)"
                            } else {
                                "Server meldet Status: ${body?.status ?: "unbekannt"}"
                            },
                        )
                    )
                } else {
                    mapHttpError(response)
                }
            } catch (t: Throwable) {
                mapNetworkError(t)
            }
        }

    override suspend fun restoreSession(): AppResult<AuthState> = withContext(Dispatchers.IO) {
        if (sessionPreferences.getBearerToken().isNullOrBlank()) {
            clearLocalAuth()
            return@withContext AppResult.Success(AuthState.Unauthenticated)
        }
        try {
            val response = apiClientFactory.createApi().authStatus()
            if (response.isSuccessful) {
                val status = response.body()
                val userDto = status?.user
                if (status?.authenticated == true && userDto != null) {
                    val user = userDto.toDomain()
                    sessionPreferences.setCachedUser(user)
                    val state = AuthState.Authenticated(user)
                    _authState.value = state
                    AppResult.Success(state)
                } else {
                    clearLocalAuth()
                    AppResult.Success(AuthState.Unauthenticated)
                }
            } else if (response.code() == 401 || response.code() == 403) {
                clearLocalAuth()
                AppResult.Success(AuthState.Unauthenticated)
            } else {
                mapHttpError(response)
            }
        } catch (t: Throwable) {
            // Keep cached state offline so local drafts remain accessible
            mapNetworkError(t)
        }
    }

    override suspend fun login(username: String, password: String): AppResult<AuthState> =
        withContext(Dispatchers.IO) {
            try {
                val response = apiClientFactory.createApi().login(
                    LoginRequestDto(username = username.trim(), password = password)
                )
                if (!response.isSuccessful) {
                    return@withContext mapHttpError(response)
                }
                val body = response.body()
                    ?: return@withContext AppResult.Error("Leere Antwort vom Server erhalten.")

                if (body.requires2faSetup && body.setup != null) {
                    val setup = body.setup
                    val state = AuthState.TwoFactorSetupRequired(
                        setupToken = setup.setupToken,
                        qrCodeDataUrl = setup.qrCodeDataUrl,
                        manualKey = setup.manualKey,
                        username = setup.username,
                        displayName = setup.displayName,
                    )
                    _authState.value = state
                    return@withContext AppResult.Success(state)
                }

                val challenge = body.challengeToken
                if (body.requires2fa && !challenge.isNullOrBlank()) {
                    pendingChallengeToken = challenge
                    val state = AuthState.TwoFactorRequired(
                        username = body.username ?: username.trim(),
                        displayName = body.displayName.orEmpty(),
                        challengeToken = challenge,
                    )
                    _authState.value = state
                    return@withContext AppResult.Success(state)
                }

                AppResult.Error("Unerwartete Antwort bei der Anmeldung. 2FA ist erforderlich.")
            } catch (t: Throwable) {
                mapNetworkError(t)
            }
        }

    override suspend fun verifyTwoFactor(
        code: String,
        challengeToken: String?,
    ): AppResult<AuthState> = withContext(Dispatchers.IO) {
        val trimmedCode = code.trim()
        if (trimmedCode.isEmpty()) {
            return@withContext AppResult.Error("Bitte gib deinen 6-stelligen 2FA-Code ein.")
        }
        val tokenToUse = challengeToken ?: pendingChallengeToken
        if (tokenToUse.isNullOrBlank()) {
            return@withContext AppResult.Error("2FA-Challenge abgelaufen. Bitte melde dich erneut an.")
        }
        try {
            val response = apiClientFactory.createApi().verifyTwoFactor(
                TwoFactorVerifyRequestDto(
                    challengeToken = tokenToUse,
                    code = trimmedCode,
                )
            )
            if (!response.isSuccessful) {
                return@withContext mapHttpError(response)
            }
            val body = response.body()
                ?: return@withContext AppResult.Error("Leere Antwort vom Server erhalten.")
            if (body.token.isBlank()) {
                return@withContext AppResult.Error("Kein Sitzungstoken vom Server erhalten.")
            }
            sessionPreferences.setBearerToken(body.token)
            val user = body.user?.toDomain()
                ?: UserInfo(id = "", totpEnabled = true)
            sessionPreferences.setCachedUser(user)
            pendingChallengeToken = null
            val state = AuthState.Authenticated(user)
            _authState.value = state
            AppResult.Success(state)
        } catch (t: Throwable) {
            mapNetworkError(t)
        }
    }

    override suspend fun logout(): AppResult<Unit> = withContext(Dispatchers.IO) {
        try {
            runCatching { apiClientFactory.createApi().logout() }
        } finally {
            clearLocalAuth()
        }
        AppResult.Success(Unit)
    }

    override suspend fun getLetters(): AppResult<List<Letter>> = withContext(Dispatchers.IO) {
        try {
            val response = apiClientFactory.createApi().listLetters()
            if (response.isSuccessful) {
                val baseUrl = sessionPreferences.getServerUrl()
                val list = response.body()?.letters.orEmpty().map { it.toDomain(baseUrl) }
                AppResult.Success(list)
            } else {
                mapHttpError(response)
            }
        } catch (t: Throwable) {
            mapNetworkError(t)
        }
    }

    override suspend fun getLetter(id: String): AppResult<Letter> = withContext(Dispatchers.IO) {
        try {
            val response = apiClientFactory.createApi().getLetter(id)
            if (response.isSuccessful) {
                val dto = response.body()?.letter
                    ?: return@withContext AppResult.Error("Brief nicht gefunden.")
                AppResult.Success(dto.toDomain(sessionPreferences.getServerUrl()))
            } else {
                mapHttpError(response)
            }
        } catch (t: Throwable) {
            mapNetworkError(t)
        }
    }

    override suspend fun saveLetter(request: LetterDraftRequest): AppResult<Letter> =
        withContext(Dispatchers.IO) {
            try {
                val api = apiClientFactory.createApi()
                val dto = SaveLetterRequestDto(
                    title = request.title.ifBlank { "Ohne Titel" },
                    recipientName = request.recipientName.ifBlank { "Lieblingsmensch" },
                    recipientEmail = request.recipientEmail.trim().ifBlank { null },
                    senderName = request.senderName,
                    senderEmail = request.senderEmail,
                    body = request.body,
                    poem = request.poem.ifBlank { null },
                    design = LetterDesignDto.fromDomain(request.design.sanitized()),
                    status = request.status,
                    scheduledAt = request.scheduledAt,
                    unlockAt = request.unlockAt,
                    pin = request.pin,
                )
                val response = if (request.id.isNullOrBlank()) {
                    api.createLetter(dto)
                } else {
                    api.updateLetter(request.id, dto)
                }
                if (response.isSuccessful) {
                    val saved = response.body()?.letter
                        ?: return@withContext AppResult.Error("Leere Antwort beim Speichern.")
                    AppResult.Success(saved.toDomain(sessionPreferences.getServerUrl()))
                } else {
                    mapHttpError(response)
                }
            } catch (t: Throwable) {
                mapNetworkError(t)
            }
        }

    override suspend fun sendLetter(id: String, scheduledAt: String?): AppResult<Letter> =
        withContext(Dispatchers.IO) {
            try {
                val response = apiClientFactory.createApi().sendLetter(
                    id = id,
                    request = SendLetterRequestDto(scheduledAt = scheduledAt),
                )
                if (response.isSuccessful) {
                    val sent = response.body()?.letter
                        ?: return@withContext AppResult.Error("Leere Antwort beim Versenden.")
                    AppResult.Success(sent.toDomain(sessionPreferences.getServerUrl()))
                } else {
                    mapHttpError(response)
                }
            } catch (t: Throwable) {
                mapNetworkError(t)
            }
        }

    override suspend fun saveAndSendLetter(
        request: LetterDraftRequest,
        scheduledAt: String?,
    ): AppResult<Letter> {
        return when (val saved = saveLetter(request)) {
            is AppResult.Error -> saved
            is AppResult.Success -> sendLetter(saved.data.id, scheduledAt)
        }
    }

    override suspend fun deleteLetter(id: String): AppResult<Unit> = withContext(Dispatchers.IO) {
        try {
            val response = apiClientFactory.createApi().deleteLetter(id)
            if (response.isSuccessful) {
                AppResult.Success(Unit)
            } else {
                mapHttpError(response)
            }
        } catch (t: Throwable) {
            mapNetworkError(t)
        }
    }

    override suspend fun getLocalDrafts(): List<LocalDraft> = draftStorage.getDrafts()

    override suspend fun getLocalDraft(localId: String): LocalDraft? =
        draftStorage.getDraftById(localId)

    override suspend fun saveLocalDraft(draft: LocalDraft): LocalDraft =
        draftStorage.saveDraft(draft)

    override suspend fun deleteLocalDraft(localId: String) =
        draftStorage.deleteDraft(localId)

    override suspend fun getPhotos(): AppResult<List<LovePhoto>> = withContext(Dispatchers.IO) {
        try {
            val response = apiClientFactory.createApi().listPhotos()
            if (response.isSuccessful) {
                val baseUrl = sessionPreferences.getServerUrl()
                val photos = response.body()?.photos.orEmpty().map { it.toDomain(baseUrl) }
                AppResult.Success(photos)
            } else {
                mapHttpError(response)
            }
        } catch (t: Throwable) {
            mapNetworkError(t)
        }
    }

    override suspend fun uploadPhoto(request: PhotoUploadRequest): AppResult<LovePhoto> =
        withContext(Dispatchers.IO) {
            if (!request.imageDataUrl.startsWith("data:image/")) {
                return@withContext AppResult.Error("Ungültiges Bildformat. Erlaubt sind JPEG, PNG oder WebP.")
            }
            try {
                val response = apiClientFactory.createApi().uploadPhoto(
                    UploadPhotoRequestDto(
                        imageDataUrl = request.imageDataUrl,
                        caption = request.caption.trim().take(140),
                        frameId = request.frameId.take(40),
                        filterId = request.filterId.take(40),
                    )
                )
                if (response.isSuccessful) {
                    val photo = response.body()?.photo
                        ?: return@withContext AppResult.Error("Leere Antwort beim Foto-Upload.")
                    AppResult.Success(photo.toDomain(sessionPreferences.getServerUrl()))
                } else {
                    mapHttpError(response)
                }
            } catch (t: Throwable) {
                mapNetworkError(t)
            }
        }

    override suspend fun deletePhoto(id: String): AppResult<Unit> = withContext(Dispatchers.IO) {
        try {
            val response = apiClientFactory.createApi().deletePhoto(id)
            if (response.isSuccessful) {
                AppResult.Success(Unit)
            } else {
                mapHttpError(response)
            }
        } catch (t: Throwable) {
            mapNetworkError(t)
        }
    }

    override suspend fun generatePoem(request: PoemRequest): AppResult<PoemResult> =
        withContext(Dispatchers.IO) {
            val validLength = when (request.length.lowercase()) {
                "kurz", "mittel", "lang" -> request.length.lowercase()
                else -> "mittel"
            }
            try {
                val response = apiClientFactory.createApi().generatePoem(
                    PoemRequestDto(
                        partnerName = request.partnerName.trim().take(80),
                        mood = request.mood.trim().take(80),
                        style = request.style.trim().take(80),
                        length = validLength,
                        memories = request.memories.trim().take(600),
                        occasion = request.occasion.trim().take(100),
                    )
                )
                if (response.isSuccessful) {
                    val body = response.body()
                        ?: return@withContext AppResult.Error("Leere Antwort vom KI-Gedichtgenerator.")
                    AppResult.Success(
                        PoemResult(
                            title = body.title,
                            poem = body.poem,
                        )
                    )
                } else {
                    mapHttpError(response)
                }
            } catch (t: Throwable) {
                mapNetworkError(t)
            }
        }

    override suspend fun spellcheck(request: SpellcheckRequest): AppResult<SpellcheckResult> =
        withContext(Dispatchers.IO) {
            if (request.title.isBlank() && request.body.isBlank() && request.poem.isBlank()) {
                return@withContext AppResult.Error("Bitte gib zuerst einen Text zum Prüfen ein.")
            }
            try {
                val response = apiClientFactory.createApi().spellcheck(
                    SpellcheckRequestDto(
                        title = request.title.take(200),
                        body = request.body.take(20000),
                        poem = request.poem.take(6000),
                    )
                )
                if (response.isSuccessful) {
                    val body = response.body()
                        ?: return@withContext AppResult.Error("Leere Antwort von der Rechtschreibprüfung.")
                    AppResult.Success(
                        SpellcheckResult(
                            correctedTitle = body.correctedTitle,
                            correctedBody = body.correctedBody,
                            correctedPoem = body.correctedPoem,
                            summary = body.summary,
                            issues = body.issues.map {
                                SpellcheckIssue(
                                    field = it.field,
                                    original = it.original,
                                    suggestion = it.suggestion,
                                    reason = it.reason,
                                )
                            },
                        )
                    )
                } else {
                    mapHttpError(response)
                }
            } catch (t: Throwable) {
                mapNetworkError(t)
            }
        }

    override suspend fun getNotifications(): AppResult<List<NotificationItem>> =
        withContext(Dispatchers.IO) {
            try {
                val response = apiClientFactory.createApi().listNotifications()
                if (response.isSuccessful) {
                    val items = response.body()?.notifications.orEmpty().map {
                        NotificationItem(
                            id = it.id,
                            letterId = it.letterId,
                            type = it.type,
                            title = it.title,
                            message = it.message,
                            isRead = it.isRead,
                            createdAt = it.createdAt,
                        )
                    }
                    AppResult.Success(items)
                } else {
                    mapHttpError(response)
                }
            } catch (t: Throwable) {
                mapNetworkError(t)
            }
        }

    override suspend fun markAllNotificationsRead(): AppResult<Unit> =
        withContext(Dispatchers.IO) {
            try {
                val response = apiClientFactory.createApi().markAllNotificationsRead()
                if (response.isSuccessful) {
                    AppResult.Success(Unit)
                } else {
                    mapHttpError(response)
                }
            } catch (t: Throwable) {
                mapNetworkError(t)
            }
        }

    private fun clearLocalAuth() {
        cookieJar.clearAll()
        sessionPreferences.clearSession()
        pendingChallengeToken = null
        _authState.value = AuthState.Unauthenticated
    }

    private fun <T> mapHttpError(response: Response<T>): AppResult.Error {
        val code = response.code()
        val rawError = runCatching { response.errorBody()?.string() }.getOrNull()
        val parsedMessage = rawError?.let { body ->
            runCatching {
                apiClientFactory.json.decodeFromString(ErrorResponseDto.serializer(), body)
            }.getOrNull()?.error
        }
        val unauthorized = code == 401
        if (unauthorized) {
            clearLocalAuth()
        }
        val fallback = when (code) {
            400 -> "Ungültige Eingabe. Bitte prüfe deine Angaben."
            401 -> "Anmeldung abgelaufen oder Zugangsdaten falsch."
            403 -> "Zugriff verweigert."
            404 -> "Der angeforderte Eintrag wurde nicht gefunden."
            429 -> "Zu viele Anfragen. Bitte warte einen Moment."
            in 500..599 -> "Serverfehler ($code). Bitte versuche es später erneut."
            else -> "Fehler bei der Anfrage (HTTP $code)."
        }
        return AppResult.Error(
            message = parsedMessage?.takeIf { it.isNotBlank() } ?: fallback,
            code = code,
            isUnauthorized = unauthorized,
        )
    }

    private fun mapNetworkError(t: Throwable): AppResult.Error {
        val message = when (t) {
            is UnknownHostException -> "Server nicht gefunden. Prüfe die Server-URL und deine Internetverbindung."
            is SocketTimeoutException -> "Zeitüberschreitung beim Verbinden mit dem Server."
            is IOException -> "Keine Verbindung zum Server. Du kannst trotzdem offline Entwürfe speichern."
            else -> t.localizedMessage ?: "Ein unerwarteter Fehler ist aufgetreten."
        }
        return AppResult.Error(
            message = message,
            isNetworkError = t is IOException,
            cause = t,
        )
    }

    private fun UserProfileDto.toDomain(): UserInfo = UserInfo(
        id = id,
        username = username,
        displayName = displayName.ifBlank { username },
        email = email,
        role = role,
        totpEnabled = totpEnabled,
        defaultPostmarkCity = defaultPostmarkCity,
        preferredTheme = preferredTheme,
        createdAt = createdAt,
    )

    private fun LovePhotoDto.toDomain(baseUrl: String): LovePhoto {
        val normalizedBase = baseUrl.trimEnd('/')
        val resolvedUrl = when {
            url.startsWith("http://") || url.startsWith("https://") -> url
            url.startsWith("/") -> "$normalizedBase$url"
            url.isNotBlank() -> "$normalizedBase/$url"
            else -> ""
        }
        return LovePhoto(
            id = id,
            url = resolvedUrl,
            caption = caption,
            frameId = frameId,
            filterId = filterId,
            createdAt = createdAt,
        )
    }

    private fun LetterRecordDto.toDomain(baseUrl: String): Letter {
        val mappedStatus = when {
            openCount > 0 -> LetterStatus.OPENED
            status.equals("sent", ignoreCase = true) -> LetterStatus.SENT
            status.equals("scheduled", ignoreCase = true) -> LetterStatus.SCHEDULED
            else -> LetterStatus.DRAFT
        }
        val normalizedBase = baseUrl.trimEnd('/')
        val shareUrl = if (shareToken.isNotBlank()) "$normalizedBase/brief/$shareToken" else null
        return Letter(
            id = id,
            shareToken = shareToken,
            title = title,
            recipientName = recipientName,
            recipientEmail = recipientEmail,
            senderName = senderName,
            senderEmail = senderEmail,
            body = body,
            poem = poem,
            design = design?.toDomain() ?: LetterDesign(),
            status = mappedStatus,
            scheduledAt = scheduledAt,
            unlockAt = unlockAt,
            hasPin = hasPin,
            sentAt = sentAt,
            lastEmailStatus = lastEmailStatus,
            lastEmailError = lastEmailError,
            openCount = openCount,
            firstOpenedAt = firstOpenedAt,
            lastOpenedAt = lastOpenedAt,
            createdAt = createdAt,
            updatedAt = updatedAt,
            shareUrl = shareUrl,
            photos = photos.map { it.toDomain(baseUrl) },
            replies = replies.map {
                LetterReply(
                    id = it.id,
                    letterId = it.letterId,
                    authorName = it.authorName,
                    reaction = it.reaction,
                    message = it.message,
                    createdAt = it.createdAt,
                )
            },
        )
    }
}
