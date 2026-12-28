package de.liebespost.app.ui.navigation

import androidx.compose.runtime.Composable
import de.liebespost.app.data.model.LetterDesign
import de.liebespost.app.ui.AuthUiState
import de.liebespost.app.ui.ComposeUiState
import de.liebespost.app.ui.HomeTab
import de.liebespost.app.ui.HomeUiState
import de.liebespost.app.ui.LetterSummaryUi
import de.liebespost.app.ui.PoemPreviewUi
import de.liebespost.app.ui.SettingsUiState
import de.liebespost.app.ui.auth.AuthScreen
import de.liebespost.app.ui.compose.ComposeScreen
import de.liebespost.app.ui.home.HomeScreen
import de.liebespost.app.ui.settings.SettingsScreen
import de.liebespost.app.ui.theme.LiebespostTheme

enum class LiebespostRoute {
    AUTH,
    HOME,
    COMPOSE,
    SETTINGS,
}

@Composable
fun LiebespostApp(
    route: LiebespostRoute,
    authState: AuthUiState,
    homeState: HomeUiState,
    composeState: ComposeUiState,
    settingsState: SettingsUiState,
    // Auth actions
    onAuthServerUrlChange: (String) -> Unit,
    onAuthUsernameChange: (String) -> Unit,
    onAuthPasswordChange: (String) -> Unit,
    onAuthTotpCodeChange: (String) -> Unit,
    onAuthTestConnection: () -> Unit,
    onAuthSubmitLogin: () -> Unit,
    onAuthSubmitTotp: () -> Unit,
    onAuthBackToLogin: () -> Unit,
    // Home actions
    onHomeSelectTab: (HomeTab) -> Unit,
    onHomeSearchQueryChange: (String) -> Unit,
    onHomeMarkNotificationsRead: () -> Unit,
    onHomeRefresh: () -> Unit,
    onHomeOpenLetter: (LetterSummaryUi) -> Unit,
    onHomeNewLetter: () -> Unit,
    onHomeOpenSettings: () -> Unit,
    // Compose actions
    onComposeBack: () -> Unit,
    onComposeTitleChange: (String) -> Unit,
    onComposeRecipientNameChange: (String) -> Unit,
    onComposeRecipientEmailChange: (String) -> Unit,
    onComposeBodyChange: (String) -> Unit,
    onComposePoemChange: (String) -> Unit,
    onComposeThemeSelect: (String) -> Unit,
    onComposeDesignChange: (LetterDesign) -> Unit,
    onComposeScheduleToggle: (Boolean) -> Unit,
    onComposeScheduleDateSelected: (isoDateTime: String, displayLabel: String) -> Unit,
    onComposeUploadPhotoDataUrl: (imageDataUrl: String, caption: String) -> Unit,
    onComposeRemovePhoto: (photoId: String) -> Unit,
    onComposePhotoEncodeError: (String) -> Unit,
    onComposeGeneratePoem: (
        partnerName: String,
        mood: String,
        style: String,
        length: String,
        occasion: String,
        memories: String,
    ) -> Unit,
    onComposeInsertPoem: (PoemPreviewUi, appendToBody: Boolean) -> Unit,
    onComposeDismissPoemPreview: () -> Unit,
    onComposeRunSpellcheck: () -> Unit,
    onComposeApplySpellcheck: () -> Unit,
    onComposeDismissSpellcheckPreview: () -> Unit,
    onComposeSaveLocalDraft: () -> Unit,
    onComposeSealAndSend: () -> Unit,
    // Settings actions
    onSettingsBack: () -> Unit,
    onSettingsServerUrlChange: (String) -> Unit,
    onSettingsSaveServerUrl: () -> Unit,
    onSettingsTestConnection: () -> Unit,
    onSettingsLogout: () -> Unit,
) {
    LiebespostTheme {
        when (route) {
            LiebespostRoute.AUTH -> AuthScreen(
                state = authState,
                onServerUrlChange = onAuthServerUrlChange,
                onUsernameChange = onAuthUsernameChange,
                onPasswordChange = onAuthPasswordChange,
                onTotpCodeChange = onAuthTotpCodeChange,
                onTestConnection = onAuthTestConnection,
                onSubmitLogin = onAuthSubmitLogin,
                onSubmitTotp = onAuthSubmitTotp,
                onBackToLogin = onAuthBackToLogin,
            )

            LiebespostRoute.HOME -> HomeScreen(
                state = homeState,
                onSelectTab = onHomeSelectTab,
                onSearchQueryChange = onHomeSearchQueryChange,
                onMarkNotificationsRead = onHomeMarkNotificationsRead,
                onRefresh = onHomeRefresh,
                onOpenLetter = onHomeOpenLetter,
                onNewLetter = onHomeNewLetter,
                onOpenSettings = onHomeOpenSettings,
            )

            LiebespostRoute.COMPOSE -> ComposeScreen(
                state = composeState,
                onBack = onComposeBack,
                onTitleChange = onComposeTitleChange,
                onRecipientNameChange = onComposeRecipientNameChange,
                onRecipientEmailChange = onComposeRecipientEmailChange,
                onBodyChange = onComposeBodyChange,
                onPoemChange = onComposePoemChange,
                onThemeSelect = onComposeThemeSelect,
                onDesignChange = onComposeDesignChange,
                onScheduleToggle = onComposeScheduleToggle,
                onScheduleDateSelected = onComposeScheduleDateSelected,
                onUploadPhotoDataUrl = onComposeUploadPhotoDataUrl,
                onRemovePhoto = onComposeRemovePhoto,
                onPhotoEncodeError = onComposePhotoEncodeError,
                onGeneratePoem = onComposeGeneratePoem,
                onInsertPoem = onComposeInsertPoem,
                onDismissPoemPreview = onComposeDismissPoemPreview,
                onRunSpellcheck = onComposeRunSpellcheck,
                onApplySpellcheck = onComposeApplySpellcheck,
                onDismissSpellcheckPreview = onComposeDismissSpellcheckPreview,
                onSaveLocalDraft = onComposeSaveLocalDraft,
                onSealAndSend = onComposeSealAndSend,
            )

            LiebespostRoute.SETTINGS -> SettingsScreen(
                state = settingsState,
                onBack = onSettingsBack,
                onServerUrlChange = onSettingsServerUrlChange,
                onSaveServerUrl = onSettingsSaveServerUrl,
                onTestConnection = onSettingsTestConnection,
                onLogout = onSettingsLogout,
            )
        }
    }
}
