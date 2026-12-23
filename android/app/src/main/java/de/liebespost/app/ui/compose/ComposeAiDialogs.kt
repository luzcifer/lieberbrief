package de.liebespost.app.ui.compose

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import de.liebespost.app.ui.PoemPreviewUi
import de.liebespost.app.ui.SpellcheckPreviewUi
import de.liebespost.app.ui.components.WaxSealButton

private val PoemLengths = listOf("kurz" to "Kurz", "mittel" to "Mittel", "lang" to "Lang")

@Composable
fun PoemGeneratorDialog(
    initialPartnerName: String,
    isGenerating: Boolean,
    preview: PoemPreviewUi?,
    onDismiss: () -> Unit,
    onGenerate: (
        partnerName: String,
        mood: String,
        style: String,
        length: String,
        occasion: String,
        memories: String,
    ) -> Unit,
    onInsertPoem: (PoemPreviewUi, replaceBody: Boolean) -> Unit,
) {
    var partnerName by remember(initialPartnerName) { mutableStateOf(initialPartnerName) }
    var mood by remember { mutableStateOf("Romantisch & zärtlich") }
    var style by remember { mutableStateOf("Sanft gereimt (Kreuzreim)") }
    var length by remember { mutableStateOf("mittel") }
    var occasion by remember { mutableStateOf("") }
    var memories by remember { mutableStateOf("") }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(
                text = "KI-Gedicht erstellen",
                style = MaterialTheme.typography.headlineMedium,
            )
        },
        text = {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(max = 460.dp)
                    .verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                if (preview == null) {
                    OutlinedTextField(
                        value = partnerName,
                        onValueChange = { partnerName = it.take(80) },
                        label = { Text("Name des Herzensmenschen") },
                        singleLine = true,
                        enabled = !isGenerating,
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                    )
                    OutlinedTextField(
                        value = mood,
                        onValueChange = { mood = it.take(80) },
                        label = { Text("Stimmung") },
                        singleLine = true,
                        enabled = !isGenerating,
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                    )
                    OutlinedTextField(
                        value = style,
                        onValueChange = { style = it.take(80) },
                        label = { Text("Stil / Form") },
                        singleLine = true,
                        enabled = !isGenerating,
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                    )
                    Text(
                        text = "Länge",
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        PoemLengths.forEach { (value, label) ->
                            FilterChip(
                                selected = length == value,
                                onClick = { if (!isGenerating) length = value },
                                label = { Text(label) },
                            )
                        }
                    }
                    OutlinedTextField(
                        value = occasion,
                        onValueChange = { occasion = it.take(100) },
                        label = { Text("Anlass (optional)") },
                        placeholder = { Text("z. B. Jahrestag, Vermissen …") },
                        singleLine = true,
                        enabled = !isGenerating,
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                    )
                    OutlinedTextField(
                        value = memories,
                        onValueChange = { memories = it.take(600) },
                        label = { Text("Erinnerungen / Stichpunkte (optional)") },
                        placeholder = { Text("Gemeinsamer Abend, Lieblingsort …") },
                        minLines = 2,
                        maxLines = 4,
                        enabled = !isGenerating,
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                    )
                    if (isGenerating) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                            modifier = Modifier.padding(top = 4.dp),
                        ) {
                            CircularProgressIndicator(
                                modifier = Modifier.size(18.dp),
                                strokeWidth = 2.dp,
                            )
                            Text(
                                text = "Dichte liebevolle Zeilen …",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                            )
                        }
                    }
                } else {
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = MaterialTheme.colorScheme.surfaceVariant,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Column(
                            modifier = Modifier.padding(14.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            if (preview.title.isNotBlank()) {
                                Text(
                                    text = preview.title,
                                    style = MaterialTheme.typography.titleLarge,
                                    color = MaterialTheme.colorScheme.primary,
                                )
                            }
                            Text(
                                text = preview.poem,
                                style = MaterialTheme.typography.bodyLarge,
                                fontStyle = FontStyle.Italic,
                                color = MaterialTheme.colorScheme.onSurface,
                            )
                        }
                    }
                    OutlinedButton(
                        onClick = { onInsertPoem(preview, false) },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                    ) {
                        Text("Als Gedicht in Brief einfügen")
                    }
                    TextButton(
                        onClick = { onInsertPoem(preview, true) },
                        modifier = Modifier.align(Alignment.CenterHorizontally),
                    ) {
                        Text("In Brieftext anhängen")
                    }
                }
            }
        },
        confirmButton = {
            if (preview == null) {
                WaxSealButton(
                    text = "Generieren",
                    onClick = {
                        onGenerate(
                            partnerName.trim(),
                            mood.trim(),
                            style.trim(),
                            length,
                            occasion.trim(),
                            memories.trim(),
                        )
                    },
                    isLoading = isGenerating,
                    enabled = !isGenerating,
                )
            } else {
                TextButton(onClick = onDismiss) {
                    Text("Fertig")
                }
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss, enabled = !isGenerating) {
                Text("Abbrechen")
            }
        },
    )
}

@Composable
fun SpellcheckDialog(
    preview: SpellcheckPreviewUi,
    onDismiss: () -> Unit,
    onApply: () -> Unit,
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(
                text = "KI-Rechtschreibprüfung",
                style = MaterialTheme.typography.headlineMedium,
            )
        },
        text = {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(max = 460.dp)
                    .verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                if (preview.summary.isNotBlank()) {
                    Text(
                        text = preview.summary,
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurface,
                    )
                }

                if (preview.issues.isEmpty()) {
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = MaterialTheme.colorScheme.tertiaryContainer,
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text(
                            text = "Keine Fehler gefunden – dein Brief liest sich wunderbar!",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onTertiaryContainer,
                            modifier = Modifier.padding(12.dp),
                        )
                    }
                } else {
                    Text(
                        text = "Vorschläge (${preview.issues.size})",
                        style = MaterialTheme.typography.labelLarge,
                        color = MaterialTheme.colorScheme.primary,
                    )
                    preview.issues.forEach { issue ->
                        Surface(
                            shape = RoundedCornerShape(10.dp),
                            color = MaterialTheme.colorScheme.surfaceVariant,
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Column(
                                modifier = Modifier.padding(10.dp),
                                verticalArrangement = Arrangement.spacedBy(2.dp),
                            ) {
                                Text(
                                    text = "${issue.original}  →  ${issue.suggestion}",
                                    style = MaterialTheme.typography.bodyMedium,
                                    fontWeight = FontWeight.SemiBold,
                                    color = MaterialTheme.colorScheme.onSurface,
                                )
                                if (issue.reason.isNotBlank()) {
                                    Text(
                                        text = issue.reason,
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    )
                                }
                            }
                        }
                    }
                }

                if (preview.correctedBody.isNotBlank()) {
                    Spacer(Modifier.height(2.dp))
                    Text(
                        text = "Korrigierter Text",
                        style = MaterialTheme.typography.labelLarge,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text(
                            text = preview.correctedBody,
                            style = MaterialTheme.typography.bodyMedium,
                            modifier = Modifier.padding(12.dp),
                        )
                    }
                }
            }
        },
        confirmButton = {
            TextButton(onClick = onApply) {
                Text(
                    text = "Korrektur übernehmen",
                    color = MaterialTheme.colorScheme.primary,
                    fontWeight = FontWeight.SemiBold,
                )
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Schließen")
            }
        },
    )
}
