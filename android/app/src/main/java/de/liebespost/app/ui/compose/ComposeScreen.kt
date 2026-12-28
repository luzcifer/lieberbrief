package de.liebespost.app.ui.compose

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.DateRange
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DatePicker
import androidx.compose.material3.DatePickerDialog
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.material3.rememberDatePickerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import de.liebespost.app.data.model.LetterDesign
import de.liebespost.app.data.model.LiebespostCatalog
import de.liebespost.app.data.model.ScratchSecret
import de.liebespost.app.ui.ComposeUiState
import de.liebespost.app.ui.DefaultLetterThemes
import de.liebespost.app.ui.LetterThemeOption
import de.liebespost.app.ui.PoemPreviewUi
import de.liebespost.app.ui.components.ConnectionBadge
import de.liebespost.app.ui.components.ErrorBanner
import de.liebespost.app.ui.components.InfoBanner
import de.liebespost.app.ui.components.WaxSealButton
import de.liebespost.app.ui.theme.AmberOffline
import de.liebespost.app.ui.theme.AmberOfflineContainer
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ComposeScreen(
    state: ComposeUiState,
    availableThemes: List<LetterThemeOption> = DefaultLetterThemes,
    onBack: () -> Unit,
    onTitleChange: (String) -> Unit,
    onRecipientNameChange: (String) -> Unit,
    onRecipientEmailChange: (String) -> Unit,
    onBodyChange: (String) -> Unit,
    onPoemChange: (String) -> Unit,
    onThemeSelect: (String) -> Unit,
    onDesignChange: (LetterDesign) -> Unit,
    onScheduleToggle: (Boolean) -> Unit,
    onScheduleDateSelected: (isoDateTime: String, displayLabel: String) -> Unit,
    onUploadPhotoDataUrl: (imageDataUrl: String, caption: String) -> Unit,
    onRemovePhoto: (photoId: String) -> Unit,
    onPhotoEncodeError: (String) -> Unit,
    onGeneratePoem: (
        partnerName: String,
        mood: String,
        style: String,
        length: String,
        occasion: String,
        memories: String,
    ) -> Unit,
    onInsertPoem: (PoemPreviewUi, appendToBody: Boolean) -> Unit,
    onDismissPoemPreview: () -> Unit,
    onRunSpellcheck: () -> Unit,
    onApplySpellcheck: () -> Unit,
    onDismissSpellcheckPreview: () -> Unit,
    onSaveLocalDraft: () -> Unit,
    onSealAndSend: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val selectedTheme = availableThemes.find { it.id == state.selectedThemeId }
        ?: availableThemes.first()
    var showDatePicker by remember { mutableStateOf(false) }
    var showSendConfirmDialog by remember { mutableStateOf(false) }
    var showPoemDialog by remember { mutableStateOf(false) }
    var showDesignStudio by remember { mutableStateOf(false) }

    val activePaper = LiebespostCatalog.paperById(state.design.paperId)
    val activeFont = LiebespostCatalog.fontById(state.design.fontStyle)
    val activeSealColor = LiebespostCatalog.sealColorById(state.design.sealColorId)
    val activeSealMotif = LiebespostCatalog.sealMotifById(state.design.sealMotifId)
    val activeStamp = LiebespostCatalog.stampById(state.design.stampId)
    val totalStickerCount = state.design.stickers.size + state.design.envelopeStickers.size
    val paperBgColor = parseHexColor(activePaper?.bgColor, selectedTheme.paperColor)
    val paperTextColor = parseHexColor(activePaper?.textColor, MaterialTheme.colorScheme.onSurface)
    val paperAccentColor = parseHexColor(activePaper?.accentColor, selectedTheme.accentColor)
    val paperBorderColor = parseHexColor(activePaper?.borderColor, selectedTheme.accentColor.copy(alpha = 0.25f))
    val sealBaseColor = parseHexColor(activeSealColor?.base, MaterialTheme.colorScheme.primary)

    val photoPickerLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickVisualMedia(),
    ) { uri ->
        if (uri != null) {
            scope.launch {
                val encoded = ImageDataUrlEncoder.encodeToJpegDataUrl(context, uri)
                encoded.onSuccess { dataUrl ->
                    onUploadPhotoDataUrl(dataUrl, "")
                }.onFailure { err ->
                    onPhotoEncodeError(err.message ?: "Foto konnte nicht verarbeitet werden.")
                }
            }
        }
    }

    val wordCount = remember(state.body) {
        state.body.trim().split(Regex("\\s+")).count { it.isNotBlank() }
    }

    Scaffold(
        modifier = modifier.fillMaxSize(),
        containerColor = MaterialTheme.colorScheme.background,
        topBar = {
            TopAppBar(
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.background,
                    titleContentColor = MaterialTheme.colorScheme.onBackground,
                ),
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                            contentDescription = "Zurück",
                        )
                    }
                },
                title = {
                    Text(
                        text = if (state.draftId == null) "Neuer Brief" else "Brief bearbeiten",
                        style = MaterialTheme.typography.titleLarge,
                    )
                },
                actions = {
                    ConnectionBadge(
                        status = state.connectionStatus,
                        modifier = Modifier.padding(end = 12.dp),
                    )
                },
            )
        },
        bottomBar = {
            Surface(
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                shadowElevation = 6.dp,
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .navigationBarsPadding()
                        .imePadding()
                        .padding(horizontal = 16.dp, vertical = 12.dp),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    OutlinedButton(
                        onClick = onSaveLocalDraft,
                        enabled = !state.isSaving && !state.isSending,
                        modifier = Modifier
                            .weight(1f)
                            .height(50.dp),
                        shape = RoundedCornerShape(14.dp),
                    ) {
                        if (state.isSaving) {
                            CircularProgressIndicator(
                                modifier = Modifier.size(16.dp),
                                strokeWidth = 2.dp,
                            )
                            Spacer(Modifier.width(8.dp))
                        }
                        Text(
                            text = if (state.isOffline) "Offline speichern" else "Entwurf speichern",
                            style = MaterialTheme.typography.labelLarge,
                            maxLines = 1,
                        )
                    }

                    WaxSealButton(
                        text = if (state.scheduleEnabled) "Planen" else "Versiegeln",
                        onClick = { showSendConfirmDialog = true },
                        enabled = state.canSend,
                        isLoading = state.isSending,
                        modifier = Modifier.weight(1f),
                    )
                }
            }
        },
    ) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 16.dp, vertical = 12.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            if (state.isOffline) {
                InfoBanner(
                    message = "Keine Verbindung – dein Brief wird sicher lokal auf diesem Gerät gespeichert.",
                    backgroundColor = AmberOfflineContainer,
                    contentColor = AmberOffline,
                )
            }

            state.errorMessage?.takeIf { it.isNotBlank() }?.let { error ->
                ErrorBanner(message = error)
            }

            state.statusMessage?.takeIf { it.isNotBlank() }?.let { msg ->
                InfoBanner(message = msg)
            }

            // Recipient & Title Card
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
            ) {
                Column(
                    modifier = Modifier.padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    OutlinedTextField(
                        value = state.title,
                        onValueChange = onTitleChange,
                        label = { Text("Titel / Betreff") },
                        placeholder = { Text("Für dich, heute Abend …") },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(
                            capitalization = KeyboardCapitalization.Sentences,
                            imeAction = ImeAction.Next,
                        ),
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                    )

                    OutlinedTextField(
                        value = state.recipientName,
                        onValueChange = onRecipientNameChange,
                        label = { Text("Empfänger (Name)") },
                        placeholder = { Text("z. B. Schatz") },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(
                            capitalization = KeyboardCapitalization.Words,
                            imeAction = ImeAction.Next,
                        ),
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                    )

                    OutlinedTextField(
                        value = state.recipientEmail,
                        onValueChange = onRecipientEmailChange,
                        label = { Text("Empfänger-E-Mail") },
                        placeholder = { Text("name@beispiel.de") },
                        singleLine = true,
                        keyboardOptions = KeyboardOptions(
                            keyboardType = KeyboardType.Email,
                            imeAction = ImeAction.Next,
                        ),
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                    )
                }
            }

            // Design-Studio Summary Bar ("Gestalten")
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { showDesignStudio = true },
                shape = RoundedCornerShape(16.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(28.dp)
                            .clip(CircleShape)
                            .background(sealBaseColor),
                        contentAlignment = Alignment.Center,
                    ) {
                        Text(
                            text = state.design.sealInitials.take(2).ifBlank { "♥" },
                            style = MaterialTheme.typography.labelSmall,
                            color = parseHexColor(activeSealColor?.emboss, androidx.compose.ui.graphics.Color.White),
                            fontWeight = FontWeight.Bold,
                        )
                    }
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Gestalten · ${activePaper?.name ?: selectedTheme.labelDe}",
                            style = MaterialTheme.typography.titleSmall,
                            color = MaterialTheme.colorScheme.onSurface,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        val stickerHint = if (totalStickerCount > 0) " · $totalStickerCount Sticker" else ""
                        Text(
                            text = "${activeFont?.name ?: "Serif"} · ${activeSealMotif?.name ?: "Herz"}$stickerHint",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                    Text(
                        text = "Ändern",
                        style = MaterialTheme.typography.labelLarge,
                        color = MaterialTheme.colorScheme.primary,
                    )
                }
            }

            // Quick Actions: Foto-Upload, KI-Gedicht, KI-Rechtschreibprüfung
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                OutlinedButton(
                    onClick = {
                        photoPickerLauncher.launch(
                            PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly),
                        )
                    },
                    enabled = !state.isOffline && !state.isUploadingPhoto && state.attachedPhotos.size < 6,
                    modifier = Modifier.weight(1f),
                    shape = RoundedCornerShape(12.dp),
                    contentPadding = PaddingValues(horizontal = 8.dp, vertical = 8.dp),
                ) {
                    if (state.isUploadingPhoto) {
                        CircularProgressIndicator(
                            modifier = Modifier.size(14.dp),
                            strokeWidth = 2.dp,
                        )
                    } else {
                        Icon(
                            imageVector = Icons.Filled.Add,
                            contentDescription = null,
                            modifier = Modifier.size(16.dp),
                        )
                    }
                    Spacer(Modifier.width(4.dp))
                    Text("Foto", maxLines = 1, style = MaterialTheme.typography.labelMedium)
                }

                OutlinedButton(
                    onClick = { showPoemDialog = true },
                    enabled = !state.isOffline && !state.isGeneratingPoem,
                    modifier = Modifier.weight(1.2f),
                    shape = RoundedCornerShape(12.dp),
                    contentPadding = PaddingValues(horizontal = 8.dp, vertical = 8.dp),
                ) {
                    if (state.isGeneratingPoem) {
                        CircularProgressIndicator(
                            modifier = Modifier.size(14.dp),
                            strokeWidth = 2.dp,
                        )
                    } else {
                        Icon(
                            imageVector = Icons.Filled.Edit,
                            contentDescription = null,
                            modifier = Modifier.size(15.dp),
                        )
                    }
                    Spacer(Modifier.width(4.dp))
                    Text("KI-Gedicht", maxLines = 1, style = MaterialTheme.typography.labelMedium)
                }

                OutlinedButton(
                    onClick = onRunSpellcheck,
                    enabled = !state.isOffline && !state.isCheckingSpelling &&
                        (state.body.isNotBlank() || state.title.isNotBlank() || state.poem.isNotBlank()),
                    modifier = Modifier.weight(1f),
                    shape = RoundedCornerShape(12.dp),
                    contentPadding = PaddingValues(horizontal = 8.dp, vertical = 8.dp),
                ) {
                    if (state.isCheckingSpelling) {
                        CircularProgressIndicator(
                            modifier = Modifier.size(14.dp),
                            strokeWidth = 2.dp,
                        )
                    } else {
                        Icon(
                            imageVector = Icons.Filled.Check,
                            contentDescription = null,
                            modifier = Modifier.size(16.dp),
                        )
                    }
                    Spacer(Modifier.width(4.dp))
                    Text("Prüfen", maxLines = 1, style = MaterialTheme.typography.labelMedium)
                }
            }

            // Attached Photos Strip
            if (state.attachedPhotos.isNotEmpty()) {
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(
                        text = "Angehängte Fotos (${state.attachedPhotos.size}/6)",
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(state.attachedPhotos, key = { it.id }) { photo ->
                            Surface(
                                shape = RoundedCornerShape(999.dp),
                                color = MaterialTheme.colorScheme.primaryContainer,
                                border = BorderStroke(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.3f)),
                            ) {
                                Row(
                                    modifier = Modifier.padding(start = 12.dp, end = 4.dp, top = 4.dp, bottom = 4.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                                ) {
                                    Text(
                                        text = photo.caption.ifBlank { "Foto ${photo.id.take(6)}" },
                                        style = MaterialTheme.typography.labelMedium,
                                        color = MaterialTheme.colorScheme.onPrimaryContainer,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                    )
                                    IconButton(
                                        onClick = { onRemovePhoto(photo.id) },
                                        modifier = Modifier.size(24.dp),
                                    ) {
                                        Icon(
                                            imageVector = Icons.Filled.Close,
                                            contentDescription = "Foto entfernen",
                                            tint = MaterialTheme.colorScheme.onPrimaryContainer,
                                            modifier = Modifier.size(14.dp),
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }

            // Letter Body Sheet (live styled with chosen paper, font, stamp & stickers)
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(18.dp),
                color = paperBgColor,
                border = BorderStroke(1.5.dp, paperBorderColor),
                shadowElevation = 2.dp,
            ) {
                Column(
                    modifier = Modifier.padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text(
                            text = "${activePaper?.name ?: selectedTheme.labelDe} · ${state.design.postmarkCity.ifBlank { "Wien" }}",
                            style = MaterialTheme.typography.labelSmall,
                            color = paperAccentColor,
                            fontWeight = FontWeight.SemiBold,
                        )
                        activeStamp?.let { stamp ->
                            Surface(
                                shape = RoundedCornerShape(6.dp),
                                color = parseHexColor(stamp.accentBg),
                            ) {
                                Text(
                                    text = stamp.valueLabel,
                                    style = MaterialTheme.typography.labelSmall,
                                    color = parseHexColor(stamp.accentInk, androidx.compose.ui.graphics.Color.White),
                                    modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp),
                                )
                            }
                        }
                    }
                    OutlinedTextField(
                        value = state.body,
                        onValueChange = onBodyChange,
                        placeholder = {
                            Text(
                                text = "Liebste Grüße … schreib einfach los.",
                                style = MaterialTheme.typography.bodyLarge,
                                fontFamily = resolveFontFamily(state.design.fontStyle),
                                fontStyle = resolveFontStyle(state.design.fontStyle),
                                color = paperTextColor.copy(alpha = 0.55f),
                            )
                        },
                        textStyle = MaterialTheme.typography.bodyLarge.copy(
                            fontFamily = resolveFontFamily(state.design.fontStyle),
                            fontStyle = resolveFontStyle(state.design.fontStyle),
                            color = paperTextColor,
                        ),
                        keyboardOptions = KeyboardOptions(
                            capitalization = KeyboardCapitalization.Sentences,
                            imeAction = ImeAction.Default,
                        ),
                        modifier = Modifier
                            .fillMaxWidth()
                            .heightIn(min = 240.dp),
                        shape = RoundedCornerShape(12.dp),
                    )
                    if (state.design.stickers.isNotEmpty()) {
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            items(state.design.stickers, key = { it.id }) { placed ->
                                val meta = LiebespostCatalog.stickerById(placed.stickerId)
                                Surface(
                                    shape = RoundedCornerShape(999.dp),
                                    color = meta?.bg?.let { parseHexColor(it) } ?: paperAccentColor.copy(alpha = 0.14f),
                                ) {
                                    Text(
                                        text = meta?.let { "${it.displayText ?: "✦"} ${it.label}" } ?: placed.stickerId,
                                        style = MaterialTheme.typography.labelSmall,
                                        color = meta?.let { parseHexColor(it.color) } ?: paperAccentColor,
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                    )
                                }
                            }
                        }
                    }
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        BasicTextField(
                            value = state.design.closingText,
                            onValueChange = { onDesignChange(state.design.copy(closingText = it.take(120))) },
                            singleLine = true,
                            textStyle = MaterialTheme.typography.labelMedium.copy(
                                fontStyle = FontStyle.Italic,
                                color = paperAccentColor,
                                fontFamily = resolveFontFamily(state.design.fontStyle),
                            ),
                            cursorBrush = SolidColor(paperAccentColor),
                            modifier = Modifier.weight(1f),
                            decorationBox = { innerTextField ->
                                Box(contentAlignment = Alignment.CenterStart) {
                                    if (state.design.closingText.isEmpty()) {
                                        Text(
                                            text = "Grußformel (z. B. In Liebe,)",
                                            style = MaterialTheme.typography.labelMedium,
                                            fontStyle = FontStyle.Italic,
                                            color = paperAccentColor.copy(alpha = 0.5f),
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis,
                                        )
                                    }
                                    innerTextField()
                                }
                            },
                        )
                        Spacer(Modifier.width(8.dp))
                        Text(
                            text = "$wordCount Wörter · ${state.body.length} Zeichen",
                            style = MaterialTheme.typography.labelSmall,
                            color = paperTextColor.copy(alpha = 0.7f),
                        )
                    }
                }
            }

            // Optional Poem Sheet
            if (state.poem.isNotBlank()) {
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(16.dp),
                    color = MaterialTheme.colorScheme.surface,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                ) {
                    Column(
                        modifier = Modifier.padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Text(
                                text = "Gedicht im Brief",
                                style = MaterialTheme.typography.titleSmall,
                                color = MaterialTheme.colorScheme.primary,
                            )
                            TextButton(onClick = { onPoemChange("") }) {
                                Text("Entfernen", style = MaterialTheme.typography.labelSmall)
                            }
                        }
                        OutlinedTextField(
                            value = state.poem,
                            onValueChange = onPoemChange,
                            textStyle = MaterialTheme.typography.bodyMedium.copy(fontStyle = FontStyle.Italic),
                            minLines = 3,
                            maxLines = 10,
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(12.dp),
                        )
                    }
                }
            }

            // Audio Attachment Indicator (if added on web)
            state.design.audioAttachment?.let { audio ->
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(16.dp),
                    color = MaterialTheme.colorScheme.surface,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = if (audio.kind == "music") "Musik-Gruß angehängt" else "Sprachnachricht angehängt",
                                style = MaterialTheme.typography.titleSmall,
                                color = MaterialTheme.colorScheme.primary,
                            )
                            Text(
                                text = audio.title.ifBlank { "Audiodatei" },
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }
                        TextButton(onClick = { onDesignChange(state.design.copy(audioAttachment = null)) }) {
                            Text("Entfernen", style = MaterialTheme.typography.labelSmall)
                        }
                    }
                }
            }

            // Optional Interactive Scratch-Off Secret P.S. Card
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
            ) {
                val scratch = state.design.scratchSecret
                val scratchEnabled = scratch?.enabled == true
                Column(
                    modifier = Modifier.padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween,
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "Geheim-P.S. zum Freirubbeln",
                                style = MaterialTheme.typography.titleSmall,
                                color = MaterialTheme.colorScheme.onSurface,
                            )
                            Text(
                                text = "Versteckte Nachricht unter goldener Rubbelfolie",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                        Switch(
                            checked = scratchEnabled,
                            onCheckedChange = { enabled ->
                                onDesignChange(
                                    state.design.copy(
                                        scratchSecret = (scratch ?: ScratchSecret()).copy(enabled = enabled),
                                    ),
                                )
                            },
                        )
                    }

                    if (scratchEnabled && scratch != null) {
                        OutlinedTextField(
                            value = scratch.label,
                            onValueChange = { value ->
                                onDesignChange(
                                    state.design.copy(scratchSecret = scratch.copy(label = value.take(100))),
                                )
                            },
                            label = { Text("Überschrift über dem Rubbelfeld") },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(12.dp),
                        )
                        OutlinedTextField(
                            value = scratch.secretText,
                            onValueChange = { value ->
                                onDesignChange(
                                    state.design.copy(scratchSecret = scratch.copy(secretText = value.take(600))),
                                )
                            },
                            label = { Text("Geheime Nachricht") },
                            placeholder = { Text("z. B. Gutschein für ein Candle-Light-Dinner ♥") },
                            minLines = 2,
                            maxLines = 5,
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(12.dp),
                        )
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            listOf("gold" to "Gold", "rose" to "Roségold", "midnight" to "Mitternacht").forEach { (id, label) ->
                                val selected = scratch.theme == id
                                Surface(
                                    shape = RoundedCornerShape(10.dp),
                                    color = if (selected) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.background,
                                    border = BorderStroke(
                                        1.dp,
                                        if (selected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outline,
                                    ),
                                    modifier = Modifier.clickable {
                                        onDesignChange(
                                            state.design.copy(scratchSecret = scratch.copy(theme = id)),
                                        )
                                    },
                                ) {
                                    Text(
                                        text = label,
                                        style = MaterialTheme.typography.labelMedium,
                                        color = if (selected) MaterialTheme.colorScheme.onPrimaryContainer else MaterialTheme.colorScheme.onSurface,
                                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                                    )
                                }
                            }
                        }
                    }
                }
            }

            // Optional Scheduling Card
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
            ) {
                Column(
                    modifier = Modifier.padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween,
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "Später versenden",
                                style = MaterialTheme.typography.titleSmall,
                                color = MaterialTheme.colorScheme.onSurface,
                            )
                            Text(
                                text = "Optional ein Versanddatum festlegen",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                        Switch(
                            checked = state.scheduleEnabled,
                            onCheckedChange = onScheduleToggle,
                        )
                    }

                    if (state.scheduleEnabled) {
                        OutlinedButton(
                            onClick = { showDatePicker = true },
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(12.dp),
                        ) {
                            Icon(
                                imageVector = Icons.Filled.DateRange,
                                contentDescription = null,
                                modifier = Modifier.size(18.dp),
                            )
                            Spacer(Modifier.width(8.dp))
                            Text(
                                text = state.scheduledAtLabel ?: "Datum auswählen",
                                fontWeight = FontWeight.Medium,
                            )
                        }
                    }
                }
            }

            Spacer(Modifier.height(12.dp))
        }
    }

    if (showDesignStudio) {
        DesignStudioSheet(
            design = state.design,
            onDesignChange = onDesignChange,
            onDismiss = { showDesignStudio = false },
        )
    }

    if (showPoemDialog) {
        PoemGeneratorDialog(
            initialPartnerName = state.recipientName,
            isGenerating = state.isGeneratingPoem,
            preview = state.poemPreview,
            onDismiss = {
                showPoemDialog = false
                onDismissPoemPreview()
            },
            onGenerate = onGeneratePoem,
            onInsertPoem = { preview, appendToBody ->
                onInsertPoem(preview, appendToBody)
                showPoemDialog = false
            },
        )
    }

    state.spellcheckPreview?.let { preview ->
        SpellcheckDialog(
            preview = preview,
            onDismiss = onDismissSpellcheckPreview,
            onApply = onApplySpellcheck,
        )
    }

    if (showDatePicker) {
        val datePickerState = rememberDatePickerState()
        DatePickerDialog(
            onDismissRequest = { showDatePicker = false },
            confirmButton = {
                TextButton(
                    onClick = {
                        val millis = datePickerState.selectedDateMillis
                        if (millis != null) {
                            val date = Date(millis)
                            val isoFmt = SimpleDateFormat("yyyy-MM-dd'T'09:00:00'Z'", Locale.US).apply {
                                timeZone = TimeZone.getTimeZone("UTC")
                            }
                            val displayFmt = SimpleDateFormat("dd.MM.yyyy 'um 09:00'", Locale.GERMANY)
                            onScheduleDateSelected(isoFmt.format(date), displayFmt.format(date))
                        }
                        showDatePicker = false
                    },
                ) {
                    Text("Übernehmen")
                }
            },
            dismissButton = {
                TextButton(onClick = { showDatePicker = false }) {
                    Text("Abbrechen")
                }
            },
        ) {
            DatePicker(state = datePickerState)
        }
    }

    if (showSendConfirmDialog) {
        AlertDialog(
            onDismissRequest = { showSendConfirmDialog = false },
            title = {
                Text(
                    text = if (state.scheduleEnabled) "Brief einplanen?" else "Brief versiegeln & senden?",
                    style = MaterialTheme.typography.headlineMedium,
                )
            },
            text = {
                val target = state.recipientName.ifBlank { state.recipientEmail }
                Text(
                    text = if (state.scheduleEnabled && !state.scheduledAtLabel.isNullOrBlank()) {
                        "Dein Brief an $target wird für ${state.scheduledAtLabel} eingeplant."
                    } else {
                        "Dein Brief an $target wird versiegelt und jetzt versendet."
                    },
                    style = MaterialTheme.typography.bodyMedium,
                )
            },
            confirmButton = {
                TextButton(
                    onClick = {
                        showSendConfirmDialog = false
                        onSealAndSend()
                    },
                ) {
                    Text(
                        text = if (state.scheduleEnabled) "Einplanen" else "Jetzt senden",
                        color = MaterialTheme.colorScheme.primary,
                        fontWeight = FontWeight.SemiBold,
                    )
                }
            },
            dismissButton = {
                TextButton(onClick = { showSendConfirmDialog = false }) {
                    Text("Abbrechen")
                }
            },
        )
    }
}
