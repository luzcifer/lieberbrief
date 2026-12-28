package de.liebespost.app.ui

import androidx.compose.ui.graphics.Color
import de.liebespost.app.data.model.LetterDesign
import de.liebespost.app.ui.theme.ThemeBotanicalPaper
import de.liebespost.app.ui.theme.ThemeClassicPaper
import de.liebespost.app.ui.theme.ThemeMidnightPaper
import de.liebespost.app.ui.theme.ThemeRosePaper
import de.liebespost.app.ui.theme.ThemeVintagePaper

enum class ConnectionStatus(val labelDe: String) {
    ONLINE("Verbunden"),
    OFFLINE("Offline"),
    CHECKING("Prüfe …"),
    UNKNOWN("Unbekannt"),
}

enum class AuthStep {
    SERVER_AND_LOGIN,
    TOTP_REQUIRED,
}

enum class HomeTab(val labelDe: String) {
    DRAFTS("Entwürfe"),
    SENT("Gesendet"),
    LOCAL("Lokal"),
}

enum class LetterStatusUi(val labelDe: String) {
    DRAFT("Entwurf"),
    SCHEDULED("Geplant"),
    SENT("Gesendet"),
    SEALED("Versiegelt"),
    LOCAL("Lokal"),
}

data class LetterThemeOption(
    val id: String,
    val labelDe: String,
    val paperColor: Color,
    val accentColor: Color,
)

val DefaultLetterThemes = listOf(
    LetterThemeOption(
        id = "classic",
        labelDe = "Klassik",
        paperColor = ThemeClassicPaper,
        accentColor = Color(0xFF7B2434),
    ),
    LetterThemeOption(
        id = "rose",
        labelDe = "Rosé",
        paperColor = ThemeRosePaper,
        accentColor = Color(0xFFB35465),
    ),
    LetterThemeOption(
        id = "botanical",
        labelDe = "Botanik",
        paperColor = ThemeBotanicalPaper,
        accentColor = Color(0xFF3E7052),
    ),
    LetterThemeOption(
        id = "vintage",
        labelDe = "Pergament",
        paperColor = ThemeVintagePaper,
        accentColor = Color(0xFF8C6239),
    ),
    LetterThemeOption(
        id = "midnight",
        labelDe = "Nachtblau",
        paperColor = ThemeMidnightPaper,
        accentColor = Color(0xFF3A4F7A),
    ),
)

data class NotificationUi(
    val id: String,
    val title: String,
    val message: String,
    val isRead: Boolean,
    val createdAtLabel: String = "",
)

data class LetterSummaryUi(
    val id: String,
    val title: String,
    val recipientName: String = "",
    val recipientEmail: String = "",
    val bodyPreview: String = "",
    val bodyFull: String = "",
    val poem: String = "",
    val attachedPhotos: List<AttachedPhotoUi> = emptyList(),
    val themeId: String = "classic",
    val design: LetterDesign = LetterDesign(),
    val status: LetterStatusUi = LetterStatusUi.DRAFT,
    val isLocalOnly: Boolean = false,
    val updatedAtLabel: String = "",
    val scheduledAtIso: String? = null,
    val scheduledAtLabel: String? = null,
    val latestReplyAuthor: String? = null,
    val latestReplyReaction: String? = null,
    val latestReplyMessage: String? = null,
    val hasAudio: Boolean = false,
    val hasScratchSecret: Boolean = false,
)

data class AuthUiState(
    val serverUrl: String = "https://love.chrisglumanda.duckdns.org/",
    val usernameOrEmail: String = "",
    val password: String = "",
    val totpCode: String = "",
    val step: AuthStep = AuthStep.SERVER_AND_LOGIN,
    val isLoading: Boolean = false,
    val isTestingConnection: Boolean = false,
    val connectionStatus: ConnectionStatus = ConnectionStatus.UNKNOWN,
    val serverStatusMessage: String? = null,
    val errorMessage: String? = null,
)

data class HomeUiState(
    val selectedTab: HomeTab = HomeTab.DRAFTS,
    val drafts: List<LetterSummaryUi> = emptyList(),
    val sent: List<LetterSummaryUi> = emptyList(),
    val localDrafts: List<LetterSummaryUi> = emptyList(),
    val notifications: List<NotificationUi> = emptyList(),
    val unreadNotificationCount: Int = 0,
    val searchQuery: String = "",
    val isLoading: Boolean = false,
    val isRefreshing: Boolean = false,
    val connectionStatus: ConnectionStatus = ConnectionStatus.UNKNOWN,
    val userDisplayName: String? = null,
    val errorMessage: String? = null,
)

data class AttachedPhotoUi(
    val id: String,
    val caption: String = "",
    val url: String = "",
)

data class PoemPreviewUi(
    val title: String,
    val poem: String,
)

data class SpellcheckIssueUi(
    val field: String,
    val original: String,
    val suggestion: String,
    val reason: String,
)

data class SpellcheckPreviewUi(
    val correctedTitle: String,
    val correctedBody: String,
    val correctedPoem: String,
    val summary: String,
    val issues: List<SpellcheckIssueUi> = emptyList(),
)

data class ComposeUiState(
    val draftId: String? = null,
    val isLocalOnly: Boolean = true,
    val title: String = "",
    val recipientName: String = "",
    val recipientEmail: String = "",
    val body: String = "",
    val poem: String = "",
    val selectedThemeId: String = "classic",
    val design: LetterDesign = LetterDesign(),
    val scheduleEnabled: Boolean = false,
    val scheduledAtIso: String? = null,
    val scheduledAtLabel: String? = null,
    val attachedPhotos: List<AttachedPhotoUi> = emptyList(),
    val isUploadingPhoto: Boolean = false,
    val isGeneratingPoem: Boolean = false,
    val poemPreview: PoemPreviewUi? = null,
    val isCheckingSpelling: Boolean = false,
    val spellcheckPreview: SpellcheckPreviewUi? = null,
    val isSaving: Boolean = false,
    val isSending: Boolean = false,
    val connectionStatus: ConnectionStatus = ConnectionStatus.UNKNOWN,
    val statusMessage: String? = null,
    val errorMessage: String? = null,
) {
    val isOffline: Boolean
        get() = connectionStatus == ConnectionStatus.OFFLINE

    val canSend: Boolean
        get() = !isSending && !isSaving && !isUploadingPhoto && !isOffline &&
            body.isNotBlank() &&
            recipientEmail.isNotBlank()
}

data class SettingsUiState(
    val serverUrl: String = "https://love.chrisglumanda.duckdns.org/",
    val userDisplayName: String? = null,
    val isTestingConnection: Boolean = false,
    val isSavingUrl: Boolean = false,
    val isLoggingOut: Boolean = false,
    val connectionStatus: ConnectionStatus = ConnectionStatus.UNKNOWN,
    val statusMessage: String? = null,
    val errorMessage: String? = null,
)
