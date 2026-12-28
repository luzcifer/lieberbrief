package de.liebespost.app.ui.navigation

import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import de.liebespost.app.data.model.AppResult
import de.liebespost.app.data.model.AuthState
import de.liebespost.app.data.model.Letter
import de.liebespost.app.data.model.LetterDesignMapper
import de.liebespost.app.data.model.LetterDraftRequest
import de.liebespost.app.data.model.LetterStatus
import de.liebespost.app.data.model.LocalDraft
import de.liebespost.app.data.model.PhotoUploadRequest
import de.liebespost.app.data.model.PoemRequest
import de.liebespost.app.data.model.SpellcheckRequest
import de.liebespost.app.data.repository.LiebespostRepository
import de.liebespost.app.ui.AttachedPhotoUi
import de.liebespost.app.ui.AuthStep
import de.liebespost.app.ui.AuthUiState
import de.liebespost.app.ui.ComposeUiState
import de.liebespost.app.ui.ConnectionStatus
import de.liebespost.app.ui.HomeUiState
import de.liebespost.app.ui.LetterStatusUi
import de.liebespost.app.ui.LetterSummaryUi
import de.liebespost.app.ui.NotificationUi
import de.liebespost.app.ui.PoemPreviewUi
import de.liebespost.app.ui.SettingsUiState
import de.liebespost.app.ui.SpellcheckIssueUi
import de.liebespost.app.ui.SpellcheckPreviewUi
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.UUID

/**
 * Stateful navigation root connecting [LiebespostRepository] to the stateless
 * Material 3 UI screens under `de.liebespost.app.ui`.
 */
@Composable
fun LiebespostNavRoot(
    repository: LiebespostRepository,
) {
    val scope = rememberCoroutineScope()
    val repoServerUrl by repository.serverUrl.collectAsState()
    val repoAuthState by repository.authState.collectAsState()
    val repoLocalDrafts by repository.localDrafts.collectAsState(initial = emptyList())

    var route by remember { mutableStateOf(LiebespostRoute.AUTH) }
    var connectionStatus by remember { mutableStateOf(ConnectionStatus.UNKNOWN) }

    var authState by remember { mutableStateOf(AuthUiState(serverUrl = repoServerUrl)) }
    var homeState by remember { mutableStateOf(HomeUiState()) }
    var composeState by remember { mutableStateOf(ComposeUiState()) }
    var settingsState by remember { mutableStateOf(SettingsUiState(serverUrl = repoServerUrl)) }

    // Keep track of remote drafts vs local draft IDs for editing
    var activeLocalDraftId by remember { mutableStateOf<String?>(null) }
    var activeRemoteLetterId by remember { mutableStateOf<String?>(null) }
    var activeChallengeToken by remember { mutableStateOf<String?>(null) }

    fun loadLetters(isRefresh: Boolean) {
        scope.launch {
            homeState = homeState.copy(
                isLoading = !isRefresh,
                isRefreshing = isRefresh,
                errorMessage = null,
            )
            when (val result = repository.getLetters()) {
                is AppResult.Success -> {
                    val drafts = result.data
                        .filter { it.status == LetterStatus.DRAFT || it.status == LetterStatus.SCHEDULED }
                        .map { it.toSummaryUi() }
                    val sent = result.data
                        .filter { it.status == LetterStatus.SENT || it.status == LetterStatus.OPENED }
                        .map { it.toSummaryUi() }
                    connectionStatus = ConnectionStatus.ONLINE
                    val notifResult = repository.getNotifications()
                    val notifications = if (notifResult is AppResult.Success) {
                        notifResult.data.map {
                            NotificationUi(
                                id = it.id,
                                title = it.title,
                                message = it.message,
                                isRead = it.isRead,
                                createdAtLabel = (it.createdAt ?: "").take(10),
                            )
                        }
                    } else {
                        homeState.notifications
                    }
                    homeState = homeState.copy(
                        drafts = drafts,
                        sent = sent,
                        notifications = notifications,
                        unreadNotificationCount = notifications.count { !it.isRead },
                        isLoading = false,
                        isRefreshing = false,
                        connectionStatus = ConnectionStatus.ONLINE,
                        errorMessage = null,
                    )
                }

                is AppResult.Error -> {
                    if (result.isNetworkError) {
                        connectionStatus = ConnectionStatus.OFFLINE
                    }
                    homeState = homeState.copy(
                        isLoading = false,
                        isRefreshing = false,
                        connectionStatus = connectionStatus,
                        errorMessage = result.message,
                    )
                }
            }
        }
    }

    // Keep local drafts synced into HomeUiState
    LaunchedEffect(repoLocalDrafts) {
        homeState = homeState.copy(
            localDrafts = repoLocalDrafts
                .sortedByDescending { it.updatedAtEpochMs }
                .map { it.toSummaryUi() },
        )
    }

    // Keep connection badge synced across screens
    LaunchedEffect(connectionStatus) {
        authState = authState.copy(connectionStatus = connectionStatus)
        homeState = homeState.copy(connectionStatus = connectionStatus)
        composeState = composeState.copy(connectionStatus = connectionStatus)
        settingsState = settingsState.copy(connectionStatus = connectionStatus)
    }

    // Keep server URL synced on initial/external updates
    LaunchedEffect(repoServerUrl) {
        if (authState.serverUrl.isBlank()) {
            authState = authState.copy(serverUrl = repoServerUrl)
        }
        if (settingsState.serverUrl.isBlank()) {
            settingsState = settingsState.copy(serverUrl = repoServerUrl)
        }
    }

    // Restore session on launch
    LaunchedEffect(Unit) {
        when (val health = repository.checkHealth()) {
            is AppResult.Success -> {
                connectionStatus = if (health.data.ok) ConnectionStatus.ONLINE else ConnectionStatus.OFFLINE
            }
            is AppResult.Error -> {
                connectionStatus = ConnectionStatus.OFFLINE
            }
        }
        when (val restored = repository.restoreSession()) {
            is AppResult.Success -> {
                if (restored.data is AuthState.Authenticated) {
                    route = LiebespostRoute.HOME
                    loadLetters(isRefresh = false)
                }
            }
            is AppResult.Error -> {
                // Stay on AuthScreen cleanly; user can also re-authenticate
            }
        }
    }

    // React to repository authState transitions
    LaunchedEffect(repoAuthState) {
        when (val current = repoAuthState) {
            is AuthState.Authenticated -> {
                val display = current.user.displayName.ifBlank { current.user.email }
                homeState = homeState.copy(userDisplayName = display)
                settingsState = settingsState.copy(userDisplayName = display)
                activeChallengeToken = null
                if (route == LiebespostRoute.AUTH) {
                    route = LiebespostRoute.HOME
                    loadLetters(isRefresh = false)
                }
            }

            is AuthState.TwoFactorRequired -> {
                activeChallengeToken = current.challengeToken
                authState = authState.copy(
                    step = AuthStep.TOTP_REQUIRED,
                    isLoading = false,
                    serverStatusMessage = current.message,
                    errorMessage = null,
                )
            }

            is AuthState.TwoFactorSetupRequired -> {
                activeChallengeToken = null
                val hint = if (current.manualKey.isNotBlank()) {
                    "Bitte schließe die 2FA-Einrichtung zuerst in der Web-App ab (Schlüssel: ${current.manualKey})."
                } else {
                    "Bitte schließe die 2FA-Einrichtung zuerst in der Web-App ab, bevor du dich in der App anmeldest."
                }
                authState = authState.copy(
                    step = AuthStep.SERVER_AND_LOGIN,
                    isLoading = false,
                    errorMessage = hint,
                    serverStatusMessage = null,
                )
            }

            AuthState.Unauthenticated -> {
                activeChallengeToken = null
                if (route != LiebespostRoute.AUTH && route != LiebespostRoute.COMPOSE) {
                    route = LiebespostRoute.AUTH
                }
            }
        }
    }

    fun checkServerHealth(overrideUrl: String, fromAuth: Boolean) {
        scope.launch {
            connectionStatus = ConnectionStatus.CHECKING
            if (fromAuth) {
                authState = authState.copy(
                    isTestingConnection = true,
                    errorMessage = null,
                    serverStatusMessage = null,
                )
            } else {
                settingsState = settingsState.copy(
                    isTestingConnection = true,
                    errorMessage = null,
                    statusMessage = null,
                )
            }

            when (val result = repository.checkHealth(overrideUrl.trim())) {
                is AppResult.Success -> {
                    val ok = result.data.ok
                    connectionStatus = if (ok) ConnectionStatus.ONLINE else ConnectionStatus.OFFLINE
                    val msg = result.data.message.ifBlank {
                        if (ok) "Server erreichbar (${result.data.latencyMs} ms)" else "Server nicht erreichbar"
                    }
                    if (fromAuth) {
                        authState = authState.copy(
                            isTestingConnection = false,
                            serverStatusMessage = msg,
                        )
                    } else {
                        settingsState = settingsState.copy(
                            isTestingConnection = false,
                            statusMessage = msg,
                        )
                    }
                }

                is AppResult.Error -> {
                    connectionStatus = ConnectionStatus.OFFLINE
                    if (fromAuth) {
                        authState = authState.copy(
                            isTestingConnection = false,
                            errorMessage = result.message,
                        )
                    } else {
                        settingsState = settingsState.copy(
                            isTestingConnection = false,
                            errorMessage = result.message,
                        )
                    }
                }
            }
        }
    }

    LiebespostApp(
        route = route,
        authState = authState,
        homeState = homeState,
        composeState = composeState,
        settingsState = settingsState,
        // Auth actions
        onAuthServerUrlChange = { url ->
            authState = authState.copy(serverUrl = url, errorMessage = null)
        },
        onAuthUsernameChange = { value ->
            authState = authState.copy(usernameOrEmail = value, errorMessage = null)
        },
        onAuthPasswordChange = { value ->
            authState = authState.copy(password = value, errorMessage = null)
        },
        onAuthTotpCodeChange = { code ->
            authState = authState.copy(totpCode = code, errorMessage = null)
        },
        onAuthTestConnection = {
            checkServerHealth(overrideUrl = authState.serverUrl, fromAuth = true)
        },
        onAuthSubmitLogin = {
            scope.launch {
                authState = authState.copy(isLoading = true, errorMessage = null, serverStatusMessage = null)
                when (val savedUrl = repository.updateServerUrl(authState.serverUrl.trim())) {
                    is AppResult.Error -> {
                        authState = authState.copy(isLoading = false, errorMessage = savedUrl.message)
                        return@launch
                    }
                    is AppResult.Success -> {
                        settingsState = settingsState.copy(serverUrl = savedUrl.data)
                    }
                }
                when (val result = repository.login(authState.usernameOrEmail.trim(), authState.password)) {
                    is AppResult.Success -> {
                        connectionStatus = ConnectionStatus.ONLINE
                        when (val state = result.data) {
                            is AuthState.TwoFactorRequired -> {
                                activeChallengeToken = state.challengeToken
                                authState = authState.copy(
                                    isLoading = false,
                                    step = AuthStep.TOTP_REQUIRED,
                                    totpCode = "",
                                    serverStatusMessage = state.message,
                                )
                            }
                            is AuthState.TwoFactorSetupRequired -> {
                                activeChallengeToken = null
                                val hint = if (state.manualKey.isNotBlank()) {
                                    "Bitte schließe die 2FA-Einrichtung zuerst in der Web-App ab (Schlüssel: ${state.manualKey})."
                                } else {
                                    "Bitte schließe die 2FA-Einrichtung zuerst in der Web-App ab, bevor du dich in der App anmeldest."
                                }
                                authState = authState.copy(
                                    isLoading = false,
                                    step = AuthStep.SERVER_AND_LOGIN,
                                    errorMessage = hint,
                                )
                            }
                            is AuthState.Authenticated -> {
                                authState = authState.copy(isLoading = false, password = "", totpCode = "")
                                route = LiebespostRoute.HOME
                                loadLetters(isRefresh = false)
                            }
                            AuthState.Unauthenticated -> {
                                authState = authState.copy(isLoading = false)
                            }
                        }
                    }

                    is AppResult.Error -> {
                        if (result.isNetworkError) connectionStatus = ConnectionStatus.OFFLINE
                        authState = authState.copy(isLoading = false, errorMessage = result.message)
                    }
                }
            }
        },
        onAuthSubmitTotp = {
            scope.launch {
                authState = authState.copy(isLoading = true, errorMessage = null)
                when (val result = repository.verifyTwoFactor(authState.totpCode.trim(), activeChallengeToken)) {
                    is AppResult.Success -> {
                        connectionStatus = ConnectionStatus.ONLINE
                        authState = authState.copy(
                            isLoading = false,
                            password = "",
                            totpCode = "",
                            step = AuthStep.SERVER_AND_LOGIN,
                            serverStatusMessage = null,
                        )
                        route = LiebespostRoute.HOME
                        loadLetters(isRefresh = false)
                    }

                    is AppResult.Error -> {
                        if (result.isNetworkError) connectionStatus = ConnectionStatus.OFFLINE
                        authState = authState.copy(isLoading = false, errorMessage = result.message)
                    }
                }
            }
        },
        onAuthBackToLogin = {
            activeChallengeToken = null
            authState = authState.copy(
                step = AuthStep.SERVER_AND_LOGIN,
                totpCode = "",
                errorMessage = null,
                serverStatusMessage = null,
            )
        },
        // Home actions
        onHomeSelectTab = { tab ->
            homeState = homeState.copy(selectedTab = tab)
        },
        onHomeSearchQueryChange = { query ->
            homeState = homeState.copy(searchQuery = query)
        },
        onHomeMarkNotificationsRead = {
            scope.launch {
                val res = repository.markAllNotificationsRead()
                if (res is AppResult.Success) {
                    homeState = homeState.copy(
                        notifications = homeState.notifications.map { it.copy(isRead = true) },
                        unreadNotificationCount = 0,
                    )
                }
            }
        },
        onHomeRefresh = {
            loadLetters(isRefresh = true)
        },
        onHomeOpenLetter = { summary ->
            if (summary.isLocalOnly) {
                activeLocalDraftId = summary.id
                activeRemoteLetterId = null
            } else {
                activeLocalDraftId = null
                activeRemoteLetterId = summary.id
            }
            composeState = ComposeUiState(
                draftId = summary.id,
                isLocalOnly = summary.isLocalOnly,
                title = summary.title,
                recipientName = summary.recipientName,
                recipientEmail = summary.recipientEmail,
                body = summary.bodyFull,
                poem = summary.poem,
                attachedPhotos = summary.attachedPhotos,
                selectedThemeId = summary.themeId,
                design = summary.design,
                scheduleEnabled = !summary.scheduledAtIso.isNullOrBlank(),
                scheduledAtIso = summary.scheduledAtIso,
                scheduledAtLabel = summary.scheduledAtLabel,
                connectionStatus = connectionStatus,
            )
            route = LiebespostRoute.COMPOSE
        },
        onHomeNewLetter = {
            activeLocalDraftId = null
            activeRemoteLetterId = null
            composeState = ComposeUiState(connectionStatus = connectionStatus)
            route = LiebespostRoute.COMPOSE
        },
        onHomeOpenSettings = {
            settingsState = settingsState.copy(
                serverUrl = repository.getServerUrl(),
                statusMessage = null,
                errorMessage = null,
            )
            route = LiebespostRoute.SETTINGS
        },
        // Compose actions
        onComposeBack = {
            route = LiebespostRoute.HOME
        },
        onComposeTitleChange = { value ->
            composeState = composeState.copy(title = value, errorMessage = null, statusMessage = null)
        },
        onComposeRecipientNameChange = { value ->
            composeState = composeState.copy(recipientName = value, errorMessage = null, statusMessage = null)
        },
        onComposeRecipientEmailChange = { value ->
            composeState = composeState.copy(recipientEmail = value, errorMessage = null, statusMessage = null)
        },
        onComposeBodyChange = { value ->
            composeState = composeState.copy(body = value, errorMessage = null, statusMessage = null)
        },
        onComposePoemChange = { value ->
            composeState = composeState.copy(poem = value, errorMessage = null, statusMessage = null)
        },
        onComposeThemeSelect = { themeId ->
            val mapped = LetterDesignMapper.toServerDesign(themeId)
            composeState = composeState.copy(
                selectedThemeId = themeId,
                design = mapped.copy(
                    stickers = composeState.design.stickers,
                    envelopeStickers = composeState.design.envelopeStickers,
                    photoIds = composeState.design.photoIds,
                    audioAttachment = composeState.design.audioAttachment,
                    scratchSecret = composeState.design.scratchSecret,
                ),
            )
        },
        onComposeDesignChange = { nextDesign ->
            composeState = composeState.copy(
                design = nextDesign,
                selectedThemeId = LetterDesignMapper.toUiThemeId(nextDesign),
            )
        },
        onComposeScheduleToggle = { enabled ->
            composeState = composeState.copy(
                scheduleEnabled = enabled,
                scheduledAtIso = if (enabled) composeState.scheduledAtIso else null,
                scheduledAtLabel = if (enabled) composeState.scheduledAtLabel else null,
            )
        },
        onComposeScheduleDateSelected = { iso, label ->
            composeState = composeState.copy(
                scheduledAtIso = iso,
                scheduledAtLabel = label,
            )
        },
        onComposeUploadPhotoDataUrl = { dataUrl, caption ->
            scope.launch {
                composeState = composeState.copy(
                    isUploadingPhoto = true,
                    errorMessage = null,
                    statusMessage = null,
                )
                val req = PhotoUploadRequest(
                    imageDataUrl = dataUrl,
                    caption = caption.take(140),
                )
                when (val result = repository.uploadPhoto(req)) {
                    is AppResult.Success -> {
                        val photo = result.data
                        val added = AttachedPhotoUi(
                            id = photo.id,
                            caption = photo.caption,
                            url = photo.url,
                        )
                        composeState = composeState.copy(
                            isUploadingPhoto = false,
                            attachedPhotos = (composeState.attachedPhotos + added).take(6),
                            statusMessage = "Foto erfolgreich hochgeladen.",
                        )
                    }

                    is AppResult.Error -> {
                        if (result.isNetworkError) connectionStatus = ConnectionStatus.OFFLINE
                        composeState = composeState.copy(
                            isUploadingPhoto = false,
                            errorMessage = result.message,
                        )
                    }
                }
            }
        },
        onComposeRemovePhoto = { photoId ->
            composeState = composeState.copy(
                attachedPhotos = composeState.attachedPhotos.filterNot { it.id == photoId },
                statusMessage = null,
            )
        },
        onComposePhotoEncodeError = { message ->
            composeState = composeState.copy(errorMessage = message)
        },
        onComposeGeneratePoem = { partnerName, mood, style, length, occasion, memories ->
            scope.launch {
                composeState = composeState.copy(
                    isGeneratingPoem = true,
                    poemPreview = null,
                    errorMessage = null,
                    statusMessage = null,
                )
                val req = PoemRequest(
                    partnerName = partnerName,
                    mood = mood,
                    style = style,
                    length = length,
                    memories = memories,
                    occasion = occasion,
                )
                when (val result = repository.generatePoem(req)) {
                    is AppResult.Success -> {
                        composeState = composeState.copy(
                            isGeneratingPoem = false,
                            poemPreview = PoemPreviewUi(
                                title = result.data.title,
                                poem = result.data.poem,
                            ),
                        )
                    }

                    is AppResult.Error -> {
                        if (result.isNetworkError) connectionStatus = ConnectionStatus.OFFLINE
                        composeState = composeState.copy(
                            isGeneratingPoem = false,
                            errorMessage = result.message,
                        )
                    }
                }
            }
        },
        onComposeInsertPoem = { preview, appendToBody ->
            composeState = if (appendToBody) {
                val separator = if (composeState.body.isBlank()) "" else "\n\n"
                composeState.copy(
                    body = "${composeState.body.trimEnd()}$separator${preview.poem}",
                    title = composeState.title.ifBlank { preview.title },
                    poemPreview = null,
                    statusMessage = "Gedicht in den Brieftext eingefügt.",
                )
            } else {
                composeState.copy(
                    poem = preview.poem,
                    title = composeState.title.ifBlank { preview.title },
                    poemPreview = null,
                    statusMessage = "Gedicht dem Brief hinzugefügt.",
                )
            }
        },
        onComposeDismissPoemPreview = {
            composeState = composeState.copy(poemPreview = null)
        },
        onComposeRunSpellcheck = {
            scope.launch {
                composeState = composeState.copy(
                    isCheckingSpelling = true,
                    spellcheckPreview = null,
                    errorMessage = null,
                    statusMessage = null,
                )
                val req = SpellcheckRequest(
                    title = composeState.title,
                    body = composeState.body,
                    poem = composeState.poem,
                )
                when (val result = repository.spellcheck(req)) {
                    is AppResult.Success -> {
                        composeState = composeState.copy(
                            isCheckingSpelling = false,
                            spellcheckPreview = SpellcheckPreviewUi(
                                correctedTitle = result.data.correctedTitle,
                                correctedBody = result.data.correctedBody,
                                correctedPoem = result.data.correctedPoem,
                                summary = result.data.summary,
                                issues = result.data.issues.map {
                                    SpellcheckIssueUi(
                                        field = it.field,
                                        original = it.original,
                                        suggestion = it.suggestion,
                                        reason = it.reason,
                                    )
                                },
                            ),
                        )
                    }

                    is AppResult.Error -> {
                        if (result.isNetworkError) connectionStatus = ConnectionStatus.OFFLINE
                        composeState = composeState.copy(
                            isCheckingSpelling = false,
                            errorMessage = result.message,
                        )
                    }
                }
            }
        },
        onComposeApplySpellcheck = {
            val preview = composeState.spellcheckPreview ?: return@LiebespostApp
            composeState = composeState.copy(
                title = preview.correctedTitle.ifBlank { composeState.title },
                body = preview.correctedBody.ifBlank { composeState.body },
                poem = if (composeState.poem.isNotBlank() && preview.correctedPoem.isNotBlank()) {
                    preview.correctedPoem
                } else {
                    composeState.poem
                },
                spellcheckPreview = null,
                statusMessage = "Korrektur übernommen.",
            )
        },
        onComposeDismissSpellcheckPreview = {
            composeState = composeState.copy(spellcheckPreview = null)
        },
        onComposeSaveLocalDraft = {
            scope.launch {
                composeState = composeState.copy(isSaving = true, errorMessage = null, statusMessage = null)
                val localId = activeLocalDraftId ?: UUID.randomUUID().toString()
                val photoIds = composeState.attachedPhotos.map { it.id }.take(6)
                val mappedDesign = composeState.design.copy(photoIds = photoIds)
                val scheduledAt = if (composeState.scheduleEnabled) composeState.scheduledAtIso else null
                val draft = LocalDraft(
                    localId = localId,
                    remoteLetterId = activeRemoteLetterId,
                    title = composeState.title.trim(),
                    recipientName = composeState.recipientName.trim(),
                    recipientEmail = composeState.recipientEmail.trim(),
                    body = composeState.body,
                    poem = composeState.poem,
                    uiThemeId = composeState.selectedThemeId,
                    design = mappedDesign,
                    scheduledAt = scheduledAt,
                    updatedAtEpochMs = System.currentTimeMillis(),
                )
                repository.saveLocalDraft(draft)
                activeLocalDraftId = draft.localId

                if (connectionStatus != ConnectionStatus.OFFLINE) {
                    val req = LetterDraftRequest(
                        id = activeRemoteLetterId,
                        title = draft.title,
                        recipientName = draft.recipientName,
                        recipientEmail = draft.recipientEmail,
                        body = draft.body,
                        poem = draft.poem,
                        design = mappedDesign,
                        scheduledAt = scheduledAt,
                    )
                    when (val remote = repository.saveLetter(req)) {
                        is AppResult.Success -> {
                            activeRemoteLetterId = remote.data.id
                            repository.saveLocalDraft(draft.copy(remoteLetterId = remote.data.id))
                            composeState = composeState.copy(
                                isSaving = false,
                                draftId = remote.data.id,
                                statusMessage = "Entwurf auf Server und lokal gespeichert.",
                            )
                        }
                        is AppResult.Error -> {
                            if (remote.isNetworkError) connectionStatus = ConnectionStatus.OFFLINE
                            composeState = composeState.copy(
                                isSaving = false,
                                draftId = localId,
                                statusMessage = "Lokal gespeichert (Server nicht erreichbar).",
                            )
                        }
                    }
                } else {
                    composeState = composeState.copy(
                        isSaving = false,
                        draftId = localId,
                        statusMessage = "Offline lokal auf diesem Gerät gespeichert.",
                    )
                }
            }
        },
        onComposeSealAndSend = {
            scope.launch {
                composeState = composeState.copy(isSending = true, errorMessage = null, statusMessage = null)
                val scheduledAt = if (composeState.scheduleEnabled) composeState.scheduledAtIso else null
                val photoIds = composeState.attachedPhotos.map { it.id }.take(6)
                val req = LetterDraftRequest(
                    id = activeRemoteLetterId,
                    title = composeState.title.trim(),
                    recipientName = composeState.recipientName.trim(),
                    recipientEmail = composeState.recipientEmail.trim(),
                    body = composeState.body,
                    poem = composeState.poem,
                    design = composeState.design.copy(photoIds = photoIds),
                    scheduledAt = scheduledAt,
                )
                when (val result = repository.saveAndSendLetter(req, scheduledAt = scheduledAt)) {
                    is AppResult.Success -> {
                        activeLocalDraftId?.let { repository.deleteLocalDraft(it) }
                        activeLocalDraftId = null
                        activeRemoteLetterId = null
                        composeState = composeState.copy(isSending = false)
                        route = LiebespostRoute.HOME
                        loadLetters(isRefresh = false)
                    }

                    is AppResult.Error -> {
                        if (result.isNetworkError) connectionStatus = ConnectionStatus.OFFLINE
                        composeState = composeState.copy(
                            isSending = false,
                            errorMessage = result.message,
                        )
                    }
                }
            }
        },
        // Settings actions
        onSettingsBack = {
            route = LiebespostRoute.HOME
        },
        onSettingsServerUrlChange = { url ->
            settingsState = settingsState.copy(serverUrl = url, errorMessage = null, statusMessage = null)
        },
        onSettingsSaveServerUrl = {
            scope.launch {
                settingsState = settingsState.copy(isSavingUrl = true, errorMessage = null, statusMessage = null)
                when (val result = repository.updateServerUrl(settingsState.serverUrl.trim())) {
                    is AppResult.Success -> {
                        authState = authState.copy(serverUrl = result.data)
                        settingsState = settingsState.copy(
                            serverUrl = result.data,
                            isSavingUrl = false,
                            statusMessage = "Server-URL gespeichert.",
                        )
                    }

                    is AppResult.Error -> {
                        settingsState = settingsState.copy(
                            isSavingUrl = false,
                            errorMessage = result.message,
                        )
                    }
                }
            }
        },
        onSettingsTestConnection = {
            checkServerHealth(overrideUrl = settingsState.serverUrl, fromAuth = false)
        },
        onSettingsLogout = {
            scope.launch {
                settingsState = settingsState.copy(isLoggingOut = true, errorMessage = null)
                when (val result = repository.logout()) {
                    is AppResult.Success -> {
                        settingsState = settingsState.copy(isLoggingOut = false)
                        authState = authState.copy(
                            password = "",
                            totpCode = "",
                            step = AuthStep.SERVER_AND_LOGIN,
                            errorMessage = null,
                            serverStatusMessage = null,
                        )
                        route = LiebespostRoute.AUTH
                    }

                    is AppResult.Error -> {
                        settingsState = settingsState.copy(
                            isLoggingOut = false,
                            errorMessage = result.message,
                        )
                    }
                }
            }
        },
    )
}

private fun Letter.toSummaryUi(): LetterSummaryUi = LetterSummaryUi(
    id = id,
    title = title,
    recipientName = recipientName,
    recipientEmail = recipientEmail,
    bodyPreview = body.replace('\n', ' ').trim().take(120),
    bodyFull = body,
    poem = poem,
    attachedPhotos = if (photos.isNotEmpty()) {
        photos.map { AttachedPhotoUi(id = it.id, caption = it.caption, url = it.url) }
    } else {
        design.photoIds.map { AttachedPhotoUi(id = it) }
    },
    themeId = LetterDesignMapper.toUiThemeId(design),
    design = design,
    status = when (status) {
        LetterStatus.DRAFT -> LetterStatusUi.DRAFT
        LetterStatus.SCHEDULED -> LetterStatusUi.SCHEDULED
        LetterStatus.SENT -> LetterStatusUi.SENT
        LetterStatus.OPENED -> LetterStatusUi.SEALED
    },
    isLocalOnly = false,
    updatedAtLabel = (sentAt ?: updatedAt ?: createdAt ?: "").take(10),
    scheduledAtIso = scheduledAt,
    scheduledAtLabel = scheduledAt?.take(10),
    latestReplyAuthor = replies.firstOrNull()?.authorName,
    latestReplyReaction = replies.firstOrNull()?.reaction,
    latestReplyMessage = replies.firstOrNull()?.message,
    hasAudio = !design.audioAttachment?.url.isNullOrBlank(),
    hasScratchSecret = design.scratchSecret?.enabled == true && !design.scratchSecret.secretText.isBlank(),
)

private fun LocalDraft.toSummaryUi(): LetterSummaryUi {
    val fmt = SimpleDateFormat("dd.MM.yyyy HH:mm", Locale.GERMANY)
    return LetterSummaryUi(
        id = localId,
        title = title,
        recipientName = recipientName,
        recipientEmail = recipientEmail,
        bodyPreview = body.replace('\n', ' ').trim().take(120),
        bodyFull = body,
        poem = poem,
        attachedPhotos = design.photoIds.map { AttachedPhotoUi(id = it) },
        themeId = uiThemeId,
        design = design,
        status = LetterStatusUi.LOCAL,
        isLocalOnly = true,
        updatedAtLabel = "Lokal · ${fmt.format(Date(updatedAtEpochMs))}",
        scheduledAtIso = scheduledAt,
        scheduledAtLabel = scheduledAt?.take(10),
        hasAudio = !design.audioAttachment?.url.isNullOrBlank(),
        hasScratchSecret = design.scratchSecret?.enabled == true && !design.scratchSecret.secretText.isBlank(),
    )
}
