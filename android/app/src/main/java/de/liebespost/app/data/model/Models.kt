package de.liebespost.app.data.model

import kotlinx.serialization.Serializable

/**
 * Result wrapper for repository operations with German-friendly error messages.
 */
sealed interface AppResult<out T> {
    data class Success<T>(val data: T) : AppResult<T>
    data class Error(
        val message: String,
        val code: Int? = null,
        val isUnauthorized: Boolean = false,
        val isNetworkError: Boolean = false,
        val cause: Throwable? = null,
    ) : AppResult<Nothing>
}

inline fun <T, R> AppResult<T>.map(transform: (T) -> R): AppResult<R> = when (this) {
    is AppResult.Success -> AppResult.Success(transform(data))
    is AppResult.Error -> this
}

/**
 * Authenticated user profile cached locally (never stores passwords or TOTP secrets).
 * Aligned with `UserProfile` in docs/API_SPEC.md.
 */
@Serializable
data class UserInfo(
    val id: String,
    val username: String = "",
    val displayName: String = "",
    val email: String = "",
    val role: String = "member",
    val totpEnabled: Boolean = false,
    val defaultPostmarkCity: String = "Wien",
    val preferredTheme: String = "atelier",
    val createdAt: String? = null,
)

/**
 * Current authentication status of the client session.
 */
sealed interface AuthState {
    data object Unauthenticated : AuthState
    data class TwoFactorRequired(
        val username: String,
        val displayName: String = "",
        val challengeToken: String,
        val message: String = "Bitte gib deinen 6-stelligen 2FA-Code ein.",
    ) : AuthState
    data class TwoFactorSetupRequired(
        val setupToken: String,
        val qrCodeDataUrl: String = "",
        val manualKey: String = "",
        val username: String = "",
        val displayName: String = "",
    ) : AuthState
    data class Authenticated(val user: UserInfo) : AuthState
}

/**
 * Result of checking server connectivity via `GET /api/health`.
 */
data class HealthStatus(
    val ok: Boolean,
    val serverUrl: String,
    val service: String? = null,
    val database: String? = null,
    val latencyMs: Long = 0L,
    val message: String = "",
)

/**
 * Status of a letter on the server.
 */
@Serializable
enum class LetterStatus {
    DRAFT,
    SCHEDULED,
    SENT,
    OPENED,
}

/**
 * Design specification for a letter matching server `LetterDesign`.
 * Server strictly validates `themeId` (`atelier`, `nacht`, `editorial`)
 * and `fontStyle` (`serif`, `italic`, `sans`, `lovecraft`, `disney`, `comic`, `harley`, `hdr`, `anime`).
 */
@Serializable
data class AudioAttachment(
    val id: String = "",
    val url: String = "",
    val title: String = "",
    val kind: String = "voice",
    val mimeType: String = "audio/webm",
    val durationSec: Int? = null,
)

@Serializable
data class ScratchSecret(
    val enabled: Boolean = false,
    val label: String = "Geheim-P.S. zum Freirubbeln",
    val secretText: String = "",
    val theme: String = "gold",
)

@Serializable
data class LetterDesign(
    val themeId: String = "atelier",
    val paperId: String = "buetten-creme",
    val backgroundId: String = "kerzenlicht-samt",
    val frameId: String = "gold-doppellinie",
    val stampId: String = "kuss-rose",
    val postmarkCity: String = "Wien",
    val sealColorId: String = "bordeaux",
    val sealMotifId: String = "herz",
    val sealInitials: String = "L&D",
    val fontStyle: String = "serif",
    val closingText: String = "In Liebe & Leidenschaft,",
    val stickers: List<PlacedSticker> = emptyList(),
    val envelopeStickers: List<PlacedSticker> = emptyList(),
    val photoIds: List<String> = emptyList(),
    val audioAttachment: AudioAttachment? = null,
    val scratchSecret: ScratchSecret? = null,
)

@Serializable
data class PlacedSticker(
    val id: String,
    val stickerId: String,
    val x: Double = 50.0,
    val y: Double = 50.0,
    val scale: Double = 1.0,
    val rotation: Double = 0.0,
)

@Serializable
data class LetterReply(
    val id: String,
    val letterId: String = "",
    val authorName: String = "",
    val reaction: String = "♥",
    val message: String = "",
    val createdAt: String? = null,
)

@Serializable
data class NotificationItem(
    val id: String,
    val letterId: String = "",
    val type: String = "letter_opened",
    val title: String = "",
    val message: String = "",
    val isRead: Boolean = false,
    val createdAt: String? = null,
)

/**
 * Uploaded photo metadata from `/api/photos` or embedded in `LetterRecord.photos`.
 * [url] is resolved to an absolute URL using the configured server base URL.
 */
@Serializable
data class LovePhoto(
    val id: String,
    val url: String = "",
    val caption: String = "",
    val frameId: String = "polaroid",
    val filterId: String = "original",
    val createdAt: String? = null,
)

/**
 * JSON Base64 photo upload request for `POST /api/photos` (NOT multipart).
 * Server accepts `image/png`, `image/jpeg`, `image/webp` up to 10 MB decoded.
 */
data class PhotoUploadRequest(
    val imageDataUrl: String,
    val caption: String = "",
    val frameId: String = "polaroid",
    val filterId: String = "original",
)

/**
 * Request payload for `POST /api/ai/poem`.
 */
data class PoemRequest(
    val partnerName: String = "",
    val mood: String = "Romantisch & zärtlich",
    val style: String = "Sanft gereimt (Kreuzreim)",
    val length: String = "mittel",
    val memories: String = "",
    val occasion: String = "",
)

/**
 * Generated poem result from `POST /api/ai/poem`.
 */
data class PoemResult(
    val title: String = "",
    val poem: String = "",
)

/**
 * Request payload for `POST /api/ai/spellcheck`.
 */
data class SpellcheckRequest(
    val title: String = "",
    val body: String = "",
    val poem: String = "",
)

/**
 * Single spelling/grammar issue returned by `POST /api/ai/spellcheck`.
 */
@Serializable
data class SpellcheckIssue(
    val field: String = "body",
    val original: String = "",
    val suggestion: String = "",
    val reason: String = "",
)

/**
 * Spellcheck response from `POST /api/ai/spellcheck`.
 */
data class SpellcheckResult(
    val correctedTitle: String = "",
    val correctedBody: String = "",
    val correctedPoem: String = "",
    val summary: String = "",
    val issues: List<SpellcheckIssue> = emptyList(),
)

/**
 * Letter model aligned with `LetterRecord` in docs/API_SPEC.md.
 */
@Serializable
data class Letter(
    val id: String,
    val shareToken: String = "",
    val title: String = "",
    val recipientName: String = "",
    val recipientEmail: String = "",
    val senderName: String = "",
    val senderEmail: String = "",
    val body: String = "",
    val poem: String = "",
    val design: LetterDesign = LetterDesign(),
    val status: LetterStatus = LetterStatus.DRAFT,
    val scheduledAt: String? = null,
    val unlockAt: String? = null,
    val hasPin: Boolean = false,
    val sentAt: String? = null,
    val lastEmailStatus: String = "none",
    val lastEmailError: String? = null,
    val openCount: Int = 0,
    val firstOpenedAt: String? = null,
    val lastOpenedAt: String? = null,
    val createdAt: String? = null,
    val updatedAt: String? = null,
    val shareUrl: String? = null,
    val photos: List<LovePhoto> = emptyList(),
    val replies: List<LetterReply> = emptyList(),
)

/**
 * Payload for creating or updating a letter on the server.
 */
@Serializable
data class LetterDraftRequest(
    val id: String? = null,
    val title: String = "",
    val recipientName: String = "",
    val recipientEmail: String = "",
    val senderName: String? = null,
    val senderEmail: String? = null,
    val body: String = "",
    val poem: String = "",
    val design: LetterDesign = LetterDesign(),
    val status: String? = null,
    val scheduledAt: String? = null,
    val unlockAt: String? = null,
    val pin: String? = null,
)

/**
 * Offline local draft stored solely on-device so letters can be written without signal.
 */
@Serializable
data class LocalDraft(
    val localId: String,
    val remoteLetterId: String? = null,
    val title: String = "",
    val recipientName: String = "",
    val recipientEmail: String = "",
    val body: String = "",
    val poem: String = "",
    val uiThemeId: String = "classic",
    val design: LetterDesign = LetterDesign(),
    val scheduledAt: String? = null,
    val updatedAtEpochMs: Long = System.currentTimeMillis(),
)

/**
 * Maps mobile UI theme presets to valid backend `LetterDesign` IDs (and back).
 */
object LetterDesignMapper {
    fun toServerDesign(uiThemeId: String, postmarkCity: String = "Wien"): LetterDesign =
        when (uiThemeId) {
            "rose" -> LetterDesign(
                themeId = "atelier",
                paperId = "zartes-rose",
                backgroundId = "rose-seide",
                sealColorId = "rosegold",
                postmarkCity = postmarkCity,
            )
            "botanical" -> LetterDesign(
                themeId = "editorial",
                paperId = "yoga-lotus",
                backgroundId = "fruehling-morgentau",
                frameId = "botanik-linie",
                sealColorId = "yoga-salbei",
                postmarkCity = postmarkCity,
            )
            "vintage" -> LetterDesign(
                themeId = "editorial",
                paperId = "leinen-elfenbein",
                backgroundId = "morgenlicht-leinen",
                sealColorId = "champagner-gold",
                postmarkCity = postmarkCity,
            )
            "midnight" -> LetterDesign(
                themeId = "nacht",
                paperId = "samtschwarz-gold",
                backgroundId = "mitternacht-wein",
                sealColorId = "nachtviolett",
                postmarkCity = postmarkCity,
            )
            else -> LetterDesign(
                themeId = "atelier",
                paperId = "buetten-creme",
                backgroundId = "kerzenlicht-samt",
                sealColorId = "bordeaux",
                postmarkCity = postmarkCity,
            )
        }

    fun toUiThemeId(design: LetterDesign): String = when {
        design.themeId == "nacht" -> "midnight"
        design.paperId == "zartes-rose" -> "rose"
        design.frameId == "botanik-linie" || design.paperId == "yoga-lotus" -> "botanical"
        design.paperId == "leinen-elfenbein" -> "vintage"
        else -> "classic"
    }
}
