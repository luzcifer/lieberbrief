package de.liebespost.app.ui.auth

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Email
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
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
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import de.liebespost.app.ui.AuthStep
import de.liebespost.app.ui.AuthUiState
import de.liebespost.app.ui.ConnectionStatus
import de.liebespost.app.ui.components.ConnectionBadge
import de.liebespost.app.ui.components.ErrorBanner
import de.liebespost.app.ui.components.InfoBanner
import de.liebespost.app.ui.components.WaxSealButton
import de.liebespost.app.ui.theme.AmberOffline
import de.liebespost.app.ui.theme.AmberOfflineContainer

@Composable
fun AuthScreen(
    state: AuthUiState,
    onServerUrlChange: (String) -> Unit,
    onUsernameChange: (String) -> Unit,
    onPasswordChange: (String) -> Unit,
    onTotpCodeChange: (String) -> Unit,
    onTestConnection: () -> Unit,
    onSubmitLogin: () -> Unit,
    onSubmitTotp: () -> Unit,
    onBackToLogin: () -> Unit,
    modifier: Modifier = Modifier,
) {
    var passwordVisible by remember { mutableStateOf(false) }

    Scaffold(
        modifier = modifier.fillMaxSize(),
        containerColor = MaterialTheme.colorScheme.background,
    ) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .imePadding()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 24.dp, vertical = 28.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            // Wax seal emblem
            Box(
                modifier = Modifier
                    .size(72.dp)
                    .clip(CircleShape)
                    .background(MaterialTheme.colorScheme.primary),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    imageVector = Icons.Filled.Email,
                    contentDescription = "Liebespost",
                    tint = MaterialTheme.colorScheme.onPrimary,
                    modifier = Modifier.size(34.dp),
                )
            }

            Spacer(Modifier.height(16.dp))

            Text(
                text = "Liebespost",
                style = MaterialTheme.typography.displayLarge,
                color = MaterialTheme.colorScheme.primary,
            )
            Spacer(Modifier.height(4.dp))
            Text(
                text = "Handgeschriebene Worte für unterwegs",
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                textAlign = TextAlign.Center,
            )

            Spacer(Modifier.height(24.dp))

            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(22.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline),
                shadowElevation = 2.dp,
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(20.dp),
                    verticalArrangement = Arrangement.spacedBy(14.dp),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text(
                            text = if (state.step == AuthStep.SERVER_AND_LOGIN) {
                                "Anmelden"
                            } else {
                                "2FA-Bestätigung"
                            },
                            style = MaterialTheme.typography.headlineMedium,
                            color = MaterialTheme.colorScheme.onSurface,
                        )
                        ConnectionBadge(status = state.connectionStatus)
                    }

                    state.errorMessage?.takeIf { it.isNotBlank() }?.let { error ->
                        ErrorBanner(message = error)
                    }

                    state.serverStatusMessage?.takeIf { it.isNotBlank() }?.let { msg ->
                        val isOffline = state.connectionStatus == ConnectionStatus.OFFLINE
                        InfoBanner(
                            message = msg,
                            backgroundColor = if (isOffline) AmberOfflineContainer else MaterialTheme.colorScheme.tertiaryContainer,
                            contentColor = if (isOffline) AmberOffline else MaterialTheme.colorScheme.onTertiaryContainer,
                        )
                    }

                    if (state.step == AuthStep.SERVER_AND_LOGIN) {
                        OutlinedTextField(
                            value = state.serverUrl,
                            onValueChange = onServerUrlChange,
                            label = { Text("Server-URL") },
                            placeholder = { Text("https://love.chrisglumanda.duckdns.org/") },
                            singleLine = true,
                            enabled = !state.isLoading,
                            keyboardOptions = KeyboardOptions(
                                keyboardType = KeyboardType.Uri,
                                imeAction = ImeAction.Next,
                            ),
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(12.dp),
                        )

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.End,
                        ) {
                            OutlinedButton(
                                onClick = onTestConnection,
                                enabled = !state.isTestingConnection && !state.isLoading && state.serverUrl.isNotBlank(),
                                shape = RoundedCornerShape(10.dp),
                            ) {
                                if (state.isTestingConnection) {
                                    CircularProgressIndicator(
                                        modifier = Modifier.size(14.dp),
                                        strokeWidth = 2.dp,
                                    )
                                    Spacer(Modifier.width(8.dp))
                                } else {
                                    Icon(
                                        imageVector = Icons.Filled.Refresh,
                                        contentDescription = null,
                                        modifier = Modifier.size(16.dp),
                                    )
                                    Spacer(Modifier.width(6.dp))
                                }
                                Text("Verbindung testen")
                            }
                        }

                        OutlinedTextField(
                            value = state.usernameOrEmail,
                            onValueChange = onUsernameChange,
                            label = { Text("E-Mail oder Benutzername") },
                            singleLine = true,
                            enabled = !state.isLoading,
                            leadingIcon = {
                                Icon(Icons.Filled.Email, contentDescription = null)
                            },
                            keyboardOptions = KeyboardOptions(
                                keyboardType = KeyboardType.Email,
                                imeAction = ImeAction.Next,
                            ),
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(12.dp),
                        )

                        OutlinedTextField(
                            value = state.password,
                            onValueChange = onPasswordChange,
                            label = { Text("Passwort") },
                            singleLine = true,
                            enabled = !state.isLoading,
                            leadingIcon = {
                                Icon(Icons.Filled.Lock, contentDescription = null)
                            },
                            trailingIcon = {
                                TextButton(onClick = { passwordVisible = !passwordVisible }) {
                                    Text(
                                        text = if (passwordVisible) "Verbergen" else "Zeigen",
                                        style = MaterialTheme.typography.labelSmall,
                                    )
                                }
                            },
                            visualTransformation = if (passwordVisible) {
                                VisualTransformation.None
                            } else {
                                PasswordVisualTransformation()
                            },
                            keyboardOptions = KeyboardOptions(
                                keyboardType = KeyboardType.Password,
                                imeAction = ImeAction.Done,
                            ),
                            keyboardActions = KeyboardActions(
                                onDone = { onSubmitLogin() },
                            ),
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(12.dp),
                        )

                        Spacer(Modifier.height(4.dp))

                        WaxSealButton(
                            text = "Anmelden",
                            onClick = onSubmitLogin,
                            isLoading = state.isLoading,
                            enabled = state.serverUrl.isNotBlank() &&
                                state.usernameOrEmail.isNotBlank() &&
                                state.password.isNotBlank(),
                            modifier = Modifier.fillMaxWidth(),
                        )
                    } else {
                        Text(
                            text = "Gib den 6-stelligen Code aus deiner Authenticator-App ein, um deine Sitzung sicher freizuschalten.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )

                        OutlinedTextField(
                            value = state.totpCode,
                            onValueChange = { raw ->
                                val digits = raw.filter(Char::isDigit).take(6)
                                onTotpCodeChange(digits)
                            },
                            label = { Text("6-stelliger Bestätigungscode") },
                            placeholder = { Text("123456") },
                            singleLine = true,
                            enabled = !state.isLoading,
                            textStyle = MaterialTheme.typography.headlineMedium.copy(
                                fontFamily = FontFamily.Monospace,
                                fontWeight = FontWeight.SemiBold,
                                letterSpacing = 8.sp,
                                textAlign = TextAlign.Center,
                            ),
                            keyboardOptions = KeyboardOptions(
                                keyboardType = KeyboardType.NumberPassword,
                                imeAction = ImeAction.Done,
                            ),
                            keyboardActions = KeyboardActions(
                                onDone = {
                                    if (state.totpCode.length == 6) onSubmitTotp()
                                },
                            ),
                            modifier = Modifier.fillMaxWidth(),
                            shape = RoundedCornerShape(12.dp),
                        )

                        WaxSealButton(
                            text = "Bestätigen",
                            onClick = onSubmitTotp,
                            isLoading = state.isLoading,
                            enabled = state.totpCode.length == 6,
                            modifier = Modifier.fillMaxWidth(),
                        )

                        TextButton(
                            onClick = onBackToLogin,
                            enabled = !state.isLoading,
                            modifier = Modifier.align(Alignment.CenterHorizontally),
                        ) {
                            Icon(
                                imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                                contentDescription = null,
                                modifier = Modifier.size(16.dp),
                            )
                            Spacer(Modifier.width(6.dp))
                            Text("Zurück zur Anmeldung")
                        }
                    }
                }
            }
        }
    }
}
