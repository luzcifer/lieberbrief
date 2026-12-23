package de.liebespost.app.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

private val LightStationeryColorScheme = lightColorScheme(
    primary = WaxSealBurgundy,
    onPrimary = Color.White,
    primaryContainer = WaxSealBlush,
    onPrimaryContainer = WaxSealBurgundyDark,
    secondary = WaxSealRose,
    onSecondary = Color.White,
    secondaryContainer = ParchmentVariant,
    onSecondaryContainer = InkPrimary,
    tertiary = SageOnline,
    onTertiary = Color.White,
    tertiaryContainer = SageOnlineContainer,
    onTertiaryContainer = SageOnline,
    background = ParchmentBackground,
    onBackground = InkPrimary,
    surface = ParchmentSurface,
    onSurface = InkPrimary,
    surfaceVariant = ParchmentVariant,
    onSurfaceVariant = InkSecondary,
    outline = ParchmentBorder,
    outlineVariant = ParchmentVariant,
    error = WaxError,
    onError = Color.White,
    errorContainer = WaxErrorContainer,
    onErrorContainer = WaxError,
)

private val DarkEveningColorScheme = darkColorScheme(
    primary = EveningBurgundy,
    onPrimary = Color(0xFF3E1019),
    primaryContainer = EveningBurgundyContainer,
    onPrimaryContainer = Color(0xFFFCD9DF),
    secondary = Color(0xFFD6A0A9),
    onSecondary = Color(0xFF3A1F24),
    secondaryContainer = EveningVariant,
    onSecondaryContainer = EveningTextPrimary,
    tertiary = Color(0xFF8BC49E),
    onTertiary = Color(0xFF143622),
    tertiaryContainer = Color(0xFF20452E),
    onTertiaryContainer = Color(0xFFCDEBD6),
    background = EveningBackground,
    onBackground = EveningTextPrimary,
    surface = EveningSurface,
    onSurface = EveningTextPrimary,
    surfaceVariant = EveningVariant,
    onSurfaceVariant = EveningTextSecondary,
    outline = EveningBorder,
    outlineVariant = EveningVariant,
    error = Color(0xFFF28B82),
    onError = Color(0xFF4A1010),
    errorContainer = Color(0xFF5C1E1E),
    onErrorContainer = Color(0xFFFADAD7),
)

val LiebespostShapes = Shapes(
    small = RoundedCornerShape(10.dp),
    medium = RoundedCornerShape(16.dp),
    large = RoundedCornerShape(22.dp),
    extraLarge = RoundedCornerShape(28.dp),
)

@Composable
fun LiebespostTheme(
    darkTheme: Boolean = false,
    content: @Composable () -> Unit,
) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkEveningColorScheme else LightStationeryColorScheme,
        typography = LiebespostTypography,
        shapes = LiebespostShapes,
        content = content,
    )
}
