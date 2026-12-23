package de.liebespost.app.ui.compose

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.ScrollableTabRow
import androidx.compose.material3.Slider
import androidx.compose.material3.Surface
import androidx.compose.material3.Tab
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import de.liebespost.app.data.model.LetterDesign
import de.liebespost.app.data.model.LiebespostCatalog
import de.liebespost.app.data.model.PlacedSticker
import java.util.UUID
import kotlin.math.roundToInt

private enum class StudioTab(val labelDe: String) {
    PRESETS("Vorlagen"),
    PAPER("Papier"),
    FONT("Schrift"),
    SEAL("Siegel"),
    STICKERS("Sticker"),
}

fun parseHexColor(hex: String?, fallback: Color = Color(0xFF7B2434)): Color {
    if (hex.isNullOrBlank()) return fallback
    return runCatching {
        Color(android.graphics.Color.parseColor(hex))
    }.getOrDefault(fallback)
}

fun resolveFontFamily(fontStyle: String): FontFamily = when (fontStyle) {
    "sans", "comic", "harley" -> FontFamily.SansSerif
    "serif", "italic", "lovecraft", "disney", "hdr", "anime" -> FontFamily.Serif
    else -> FontFamily.Serif
}

fun resolveFontStyle(fontStyle: String): FontStyle =
    if (fontStyle == "italic" || fontStyle == "disney") FontStyle.Italic else FontStyle.Normal

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun DesignStudioSheet(
    design: LetterDesign,
    onDesignChange: (LetterDesign) -> Unit,
    onDismiss: () -> Unit,
) {
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    var selectedTab by remember { mutableIntStateOf(0) }
    var targetEnvelopeStickers by remember { mutableStateOf(false) }
    var selectedStickerCategory by remember { mutableStateOf("Alle") }

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = sheetState,
        containerColor = MaterialTheme.colorScheme.background,
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .fillMaxHeight(0.9f),
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 4.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    text = "Brief gestalten",
                    style = MaterialTheme.typography.headlineMedium,
                    color = MaterialTheme.colorScheme.primary,
                )
                TextButton(onClick = onDismiss) {
                    Text("Fertig", fontWeight = FontWeight.SemiBold)
                }
            }

            ScrollableTabRow(
                selectedTabIndex = selectedTab,
                containerColor = MaterialTheme.colorScheme.background,
                contentColor = MaterialTheme.colorScheme.primary,
                edgePadding = 16.dp,
            ) {
                StudioTab.entries.forEachIndexed { index, tab ->
                    val label = if (tab == StudioTab.STICKERS) {
                        val total = design.stickers.size + design.envelopeStickers.size
                        if (total > 0) "${tab.labelDe} ($total)" else tab.labelDe
                    } else {
                        tab.labelDe
                    }
                    Tab(
                        selected = selectedTab == index,
                        onClick = { selectedTab = index },
                        text = { Text(label, style = MaterialTheme.typography.labelLarge) },
                    )
                }
            }

            HorizontalDivider(color = MaterialTheme.colorScheme.outline)

            when (StudioTab.entries[selectedTab]) {
                StudioTab.PRESETS -> PresetsTabContent(design, onDesignChange)
                StudioTab.PAPER -> PaperTabContent(design, onDesignChange)
                StudioTab.FONT -> FontTabContent(design, onDesignChange)
                StudioTab.SEAL -> SealTabContent(design, onDesignChange)
                StudioTab.STICKERS -> StickersTabContent(
                    design = design,
                    targetEnvelope = targetEnvelopeStickers,
                    selectedCategory = selectedStickerCategory,
                    onTargetEnvelopeChange = { targetEnvelopeStickers = it },
                    onCategoryChange = { selectedStickerCategory = it },
                    onDesignChange = onDesignChange,
                )
            }
        }
    }
}

@Composable
private fun PresetsTabContent(
    design: LetterDesign,
    onDesignChange: (LetterDesign) -> Unit,
) {
    LazyColumn(
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        items(LiebespostCatalog.presets, key = { it.id }) { preset ->
            val isActive = design.paperId == preset.paperId &&
                design.backgroundId == preset.backgroundId &&
                design.sealColorId == preset.sealColorId &&
                design.fontStyle == preset.fontStyle

            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { onDesignChange(LiebespostCatalog.applyPreset(design, preset)) },
                shape = RoundedCornerShape(14.dp),
                color = if (isActive) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surface,
                border = BorderStroke(
                    width = if (isActive) 1.5.dp else 1.dp,
                    color = if (isActive) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outline,
                ),
            ) {
                Row(
                    modifier = Modifier.padding(14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        preset.swatches.take(3).forEach { hex ->
                            Box(
                                modifier = Modifier
                                    .size(20.dp)
                                    .clip(CircleShape)
                                    .background(parseHexColor(hex)),
                            )
                        }
                    }
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = preset.name,
                            style = MaterialTheme.typography.titleMedium,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        Text(
                            text = preset.subtitle,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                    if (isActive) {
                        Icon(
                            imageVector = Icons.Filled.Check,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.primary,
                        )
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun PaperTabContent(
    design: LetterDesign,
    onDesignChange: (LetterDesign) -> Unit,
) {
    LazyColumn(
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        item {
            SectionTitle("Grundthema (${LiebespostCatalog.themes.size})")
            Spacer(Modifier.height(8.dp))
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                LiebespostCatalog.themes.forEach { theme ->
                    FilterChip(
                        selected = design.themeId == theme.id,
                        onClick = { onDesignChange(design.copy(themeId = theme.id)) },
                        label = { Text(theme.name) },
                    )
                }
            }
        }

        item {
            SectionTitle("Briefpapier (${LiebespostCatalog.papers.size})")
            Spacer(Modifier.height(8.dp))
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                LiebespostCatalog.papers.forEach { paper ->
                    val selected = design.paperId == paper.id
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = parseHexColor(paper.bgColor, Color(0xFFFAF4EB)),
                        border = BorderStroke(
                            width = if (selected) 2.dp else 1.dp,
                            color = if (selected) MaterialTheme.colorScheme.primary else parseHexColor(paper.borderColor),
                        ),
                        modifier = Modifier.clickable {
                            onDesignChange(design.copy(paperId = paper.id))
                        },
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(12.dp)
                                    .clip(CircleShape)
                                    .background(parseHexColor(paper.accentColor)),
                            )
                            Text(
                                text = paper.name,
                                style = MaterialTheme.typography.labelMedium,
                                color = parseHexColor(paper.textColor, Color.Black),
                            )
                        }
                    }
                }
            }
        }

        item {
            SectionTitle("Hintergrund (${LiebespostCatalog.backgrounds.size})")
            Spacer(Modifier.height(8.dp))
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                LiebespostCatalog.backgrounds.forEach { bg ->
                    val selected = design.backgroundId == bg.id
                    FilterChip(
                        selected = selected,
                        onClick = { onDesignChange(design.copy(backgroundId = bg.id)) },
                        leadingIcon = {
                            Box(
                                modifier = Modifier
                                    .size(12.dp)
                                    .clip(CircleShape)
                                    .background(parseHexColor(bg.colors.firstOrNull())),
                            )
                        },
                        label = { Text(bg.name) },
                    )
                }
            }
        }

        item {
            SectionTitle("Rahmen (${LiebespostCatalog.frames.size})")
            Spacer(Modifier.height(8.dp))
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                LiebespostCatalog.frames.forEach { frame ->
                    FilterChip(
                        selected = design.frameId == frame.id,
                        onClick = { onDesignChange(design.copy(frameId = frame.id)) },
                        label = { Text(frame.name) },
                    )
                }
            }
        }
    }
}

@Composable
private fun FontTabContent(
    design: LetterDesign,
    onDesignChange: (LetterDesign) -> Unit,
) {
    LazyColumn(
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        item {
            SectionTitle("Schriftarten (${LiebespostCatalog.fonts.size})")
        }
        items(LiebespostCatalog.fonts, key = { it.id }) { font ->
            val selected = design.fontStyle == font.id
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { onDesignChange(design.copy(fontStyle = font.id)) },
                shape = RoundedCornerShape(14.dp),
                color = if (selected) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surface,
                border = BorderStroke(
                    width = if (selected) 1.5.dp else 1.dp,
                    color = if (selected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outline,
                ),
            ) {
                Row(
                    modifier = Modifier.padding(14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = font.name,
                            style = MaterialTheme.typography.titleMedium,
                            fontFamily = resolveFontFamily(font.id),
                            fontStyle = resolveFontStyle(font.id),
                        )
                        Text(
                            text = "In Liebe & Leidenschaft · ${font.headingFontFamily}",
                            style = MaterialTheme.typography.bodySmall,
                            fontFamily = resolveFontFamily(font.id),
                            fontStyle = resolveFontStyle(font.id),
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                    if (selected) {
                        Icon(
                            imageVector = Icons.Filled.Check,
                            contentDescription = null,
                            tint = MaterialTheme.colorScheme.primary,
                        )
                    }
                }
            }
        }
        item {
            Spacer(Modifier.height(6.dp))
            OutlinedTextField(
                value = design.closingText,
                onValueChange = { onDesignChange(design.copy(closingText = it.take(120))) },
                label = { Text("Grußformel (max. 120 Zeichen)") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp),
            )
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun SealTabContent(
    design: LetterDesign,
    onDesignChange: (LetterDesign) -> Unit,
) {
    LazyColumn(
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                OutlinedTextField(
                    value = design.postmarkCity,
                    onValueChange = { onDesignChange(design.copy(postmarkCity = it.take(40))) },
                    label = { Text("Poststempel-Ort") },
                    singleLine = true,
                    modifier = Modifier.weight(1.4f),
                    shape = RoundedCornerShape(12.dp),
                )
                OutlinedTextField(
                    value = design.sealInitials,
                    onValueChange = { onDesignChange(design.copy(sealInitials = it.take(6))) },
                    label = { Text("Initialen") },
                    singleLine = true,
                    modifier = Modifier.weight(0.8f),
                    shape = RoundedCornerShape(12.dp),
                )
            }
        }

        item {
            SectionTitle("Wachssiegel-Farbe (${LiebespostCatalog.sealColors.size})")
            Spacer(Modifier.height(8.dp))
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                LiebespostCatalog.sealColors.forEach { sealColor ->
                    val selected = design.sealColorId == sealColor.id
                    FilterChip(
                        selected = selected,
                        onClick = { onDesignChange(design.copy(sealColorId = sealColor.id)) },
                        leadingIcon = {
                            Box(
                                modifier = Modifier
                                    .size(16.dp)
                                    .clip(CircleShape)
                                    .background(parseHexColor(sealColor.base)),
                            )
                        },
                        label = { Text(sealColor.name) },
                    )
                }
            }
        }

        item {
            SectionTitle("Siegelmotiv (${LiebespostCatalog.sealMotifs.size})")
            Spacer(Modifier.height(8.dp))
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                LiebespostCatalog.sealMotifs.forEach { motif ->
                    FilterChip(
                        selected = design.sealMotifId == motif.id,
                        onClick = { onDesignChange(design.copy(sealMotifId = motif.id)) },
                        label = { Text(motif.name) },
                    )
                }
            }
        }

        item {
            SectionTitle("Briefmarken (${LiebespostCatalog.stamps.size})")
            Spacer(Modifier.height(8.dp))
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                LiebespostCatalog.stamps.forEach { stamp ->
                    FilterChip(
                        selected = design.stampId == stamp.id,
                        onClick = { onDesignChange(design.copy(stampId = stamp.id)) },
                        leadingIcon = {
                            Box(
                                modifier = Modifier
                                    .size(12.dp)
                                    .clip(RoundedCornerShape(3.dp))
                                    .background(parseHexColor(stamp.accentBg)),
                            )
                        },
                        label = { Text("${stamp.name} · ${stamp.valueLabel}") },
                    )
                }
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun StickersTabContent(
    design: LetterDesign,
    targetEnvelope: Boolean,
    selectedCategory: String,
    onTargetEnvelopeChange: (Boolean) -> Unit,
    onCategoryChange: (String) -> Unit,
    onDesignChange: (LetterDesign) -> Unit,
) {
    val activeList = if (targetEnvelope) design.envelopeStickers else design.stickers
    val categories = remember { listOf("Alle") + LiebespostCatalog.stickerCategories }
    val filteredStickers = remember(selectedCategory) {
        if (selectedCategory == "Alle") {
            LiebespostCatalog.stickers
        } else {
            LiebespostCatalog.stickers.filter { it.category == selectedCategory }
        }
    }

    fun updateActiveList(next: List<PlacedSticker>) {
        val clamped = next.take(24)
        onDesignChange(
            if (targetEnvelope) {
                design.copy(envelopeStickers = clamped)
            } else {
                design.copy(stickers = clamped)
            },
        )
    }

    LazyColumn(
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                FilterChip(
                    selected = !targetEnvelope,
                    onClick = { onTargetEnvelopeChange(false) },
                    label = { Text("Brief (${design.stickers.size}/24)") },
                )
                FilterChip(
                    selected = targetEnvelope,
                    onClick = { onTargetEnvelopeChange(true) },
                    label = { Text("Umschlag (${design.envelopeStickers.size}/24)") },
                )
            }
        }

        if (activeList.isNotEmpty()) {
            item {
                SectionTitle(if (targetEnvelope) "Auf dem Umschlag" else "Auf dem Brief")
            }
            items(activeList, key = { it.id }) { placed ->
                val meta = LiebespostCatalog.stickerById(placed.stickerId)
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = MaterialTheme.colorScheme.surface,
                    border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Column(
                        modifier = Modifier.padding(12.dp),
                        verticalArrangement = Arrangement.spacedBy(4.dp),
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Text(
                                text = meta?.let { "${it.displayText ?: "✦"} ${it.label}" } ?: placed.stickerId,
                                style = MaterialTheme.typography.titleSmall,
                            )
                            IconButton(
                                onClick = { updateActiveList(activeList.filterNot { it.id == placed.id }) },
                                modifier = Modifier.size(28.dp),
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.Close,
                                    contentDescription = "Sticker entfernen",
                                    modifier = Modifier.size(16.dp),
                                )
                            }
                        }
                        Text(
                            text = "Größe: ${String.format("%.1f", placed.scale)}x · Drehung: ${placed.rotation.roundToInt()}°",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                        Slider(
                            value = placed.scale.toFloat(),
                            onValueChange = { scale ->
                                updateActiveList(
                                    activeList.map {
                                        if (it.id == placed.id) it.copy(scale = scale.toDouble()) else it
                                    },
                                )
                            },
                            valueRange = 0.5f..2.2f,
                        )
                        Slider(
                            value = placed.rotation.toFloat(),
                            onValueChange = { rot ->
                                updateActiveList(
                                    activeList.map {
                                        if (it.id == placed.id) it.copy(rotation = rot.toDouble()) else it
                                    },
                                )
                            },
                            valueRange = -180f..180f,
                        )
                    }
                }
            }
        }

        item {
            SectionTitle("Sticker hinzufügen (${filteredStickers.size}/${LiebespostCatalog.stickers.size})")
            Spacer(Modifier.height(6.dp))
            LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                items(categories, key = { it }) { cat ->
                    FilterChip(
                        selected = selectedCategory == cat,
                        onClick = { onCategoryChange(cat) },
                        label = { Text(cat) },
                    )
                }
            }
        }

        item {
            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                filteredStickers.forEach { sticker ->
                    val canAdd = activeList.size < 24
                    Surface(
                        shape = RoundedCornerShape(999.dp),
                        color = sticker.bg?.let { parseHexColor(it) } ?: MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, parseHexColor(sticker.color).copy(alpha = 0.45f)),
                        modifier = Modifier.clickable(enabled = canAdd) {
                            updateActiveList(
                                activeList + PlacedSticker(
                                    id = UUID.randomUUID().toString(),
                                    stickerId = sticker.id,
                                    x = 50.0,
                                    y = 50.0,
                                    scale = 1.0,
                                    rotation = 0.0,
                                ),
                            )
                        },
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(5.dp),
                        ) {
                            sticker.displayText?.takeIf { it.isNotBlank() }?.let { symbol ->
                                Text(
                                    text = symbol,
                                    style = MaterialTheme.typography.labelMedium,
                                    color = parseHexColor(sticker.color),
                                )
                            }
                            Text(
                                text = sticker.label,
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.onSurface,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                            Icon(
                                imageVector = Icons.Filled.Add,
                                contentDescription = null,
                                tint = parseHexColor(sticker.color),
                                modifier = Modifier.size(13.dp),
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun SectionTitle(text: String) {
    Text(
        text = text,
        style = MaterialTheme.typography.titleSmall,
        color = MaterialTheme.colorScheme.onSurfaceVariant,
        fontWeight = FontWeight.SemiBold,
    )
}
