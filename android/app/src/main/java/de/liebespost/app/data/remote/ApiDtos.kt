package de.liebespost.app.data.remote

import de.liebespost.app.data.model.AudioAttachment
import de.liebespost.app.data.model.LetterDesign
import de.liebespost.app.data.model.PlacedSticker
import de.liebespost.app.data.model.ScratchSecret
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

/**
 * Retrofit / Kotlinx Serialization DTOs strictly aligned with docs/API_SPEC.md
 * (`luzcifer/lieberbrief` server.ts).
 */

@Serializable
data class HealthResponseDto(
    val status: String = "",
    val service: String? = null,
    val database: String? = null,
)

@Serializable
data class AuthStatusResponseDto(
    val hasUsers: Boolean = false,
    val authenticated: Boolean = false,
    val user: UserProfileDto? = null,
    val registrationOpen: Boolean = false,
    val gmailNotice: String? = null,
)

@Serializable
data class LoginRequestDto(
    val username: String,
    val password: String,
)

@Serializable
data class TwoFactorSetupPayloadDto(
    val setupToken: String = "",
    val qrCodeDataUrl: String = "",
    val manualKey: String = "",
    val username: String = "",
    val displayName: String = "",
)

@Serializable
data class LoginResponseDto(
    @SerialName("requires2fa") val requires2fa: Boolean = false,
    @SerialName("requires2faSetup") val requires2faSetup: Boolean = false,
    val challengeToken: String? = null,
    val username: String? = null,
    val displayName: String? = null,
    val setup: TwoFactorSetupPayloadDto? = null,
)

@Serializable
data class TwoFactorVerifyRequestDto(
    val challengeToken: String,
    val code: String,
)

@Serializable
data class TwoFactorVerifyResponseDto(
    val token: String = "",
    val user: UserProfileDto? = null,
    val usedRecoveryCode: Boolean = false,
    val remainingRecoveryCodes: Int? = null,
)

@Serializable
data class OkResponseDto(
    val ok: Boolean = true,
)

@Serializable
data class UserProfileDto(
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

@Serializable
data class LetterDesignDto(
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
) {
    fun toDomain(): LetterDesign = LetterDesign(
        themeId = themeId,
        paperId = paperId,
        backgroundId = backgroundId,
        frameId = frameId,
        stampId = stampId,
        postmarkCity = postmarkCity,
        sealColorId = sealColorId,
        sealMotifId = sealMotifId,
        sealInitials = sealInitials,
        fontStyle = fontStyle,
        closingText = closingText,
        stickers = stickers,
        envelopeStickers = envelopeStickers,
        photoIds = photoIds,
        audioAttachment = audioAttachment,
        scratchSecret = scratchSecret,
    )

    companion object {
        fun fromDomain(design: LetterDesign): LetterDesignDto = LetterDesignDto(
            themeId = design.themeId,
            paperId = design.paperId,
            backgroundId = design.backgroundId,
            frameId = design.frameId,
            stampId = design.stampId,
            postmarkCity = design.postmarkCity,
            sealColorId = design.sealColorId,
            sealMotifId = design.sealMotifId,
            sealInitials = design.sealInitials,
            fontStyle = design.fontStyle,
            closingText = design.closingText,
            stickers = design.stickers,
            envelopeStickers = design.envelopeStickers,
            photoIds = design.photoIds,
            audioAttachment = design.audioAttachment,
            scratchSecret = design.scratchSecret,
        )
    }
}

@Serializable
data class LetterReplyDto(
    val id: String,
    val letterId: String = "",
    val authorName: String = "",
    val reaction: String = "♥",
    val message: String = "",
    val createdAt: String? = null,
)

@Serializable
data class NotificationDto(
    val id: String,
    val letterId: String = "",
    val type: String = "letter_opened",
    val title: String = "",
    val message: String = "",
    val isRead: Boolean = false,
    val createdAt: String? = null,
)

@Serializable
data class NotificationsListResponseDto(
    val notifications: List<NotificationDto> = emptyList(),
    val unreadCount: Int = 0,
)

@Serializable
data class LetterRecordDto(
    val id: String,
    val shareToken: String = "",
    val title: String = "",
    val recipientName: String = "",
    val recipientEmail: String = "",
    val senderName: String = "",
    val senderEmail: String = "",
    val body: String = "",
    val poem: String = "",
    val design: LetterDesignDto? = null,
    val status: String = "draft",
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
    val photos: List<LovePhotoDto> = emptyList(),
    val replies: List<LetterReplyDto> = emptyList(),
)

@Serializable
data class LovePhotoDto(
    val id: String,
    val url: String = "",
    val caption: String = "",
    val frameId: String = "polaroid",
    val filterId: String = "original",
    val createdAt: String? = null,
)

@Serializable
data class PhotosListResponseDto(
    val photos: List<LovePhotoDto> = emptyList(),
)

@Serializable
data class PhotoResponseDto(
    val photo: LovePhotoDto,
)

@Serializable
data class UploadPhotoRequestDto(
    val imageDataUrl: String,
    val caption: String = "",
    val frameId: String = "polaroid",
    val filterId: String = "original",
)

@Serializable
data class PoemRequestDto(
    val partnerName: String = "",
    val mood: String = "Romantisch & zärtlich",
    val style: String = "Sanft gereimt (Kreuzreim)",
    val length: String = "mittel",
    val memories: String = "",
    val occasion: String = "",
)

@Serializable
data class PoemResponseDto(
    val title: String = "",
    val poem: String = "",
)

@Serializable
data class SpellcheckRequestDto(
    val title: String = "",
    val body: String = "",
    val poem: String = "",
)

@Serializable
data class SpellcheckIssueDto(
    val field: String = "body",
    val original: String = "",
    val suggestion: String = "",
    val reason: String = "",
)

@Serializable
data class SpellcheckResponseDto(
    val correctedTitle: String = "",
    val correctedBody: String = "",
    val correctedPoem: String = "",
    val summary: String = "",
    val issues: List<SpellcheckIssueDto> = emptyList(),
)

@Serializable
data class LettersListResponseDto(
    val letters: List<LetterRecordDto> = emptyList(),
)

@Serializable
data class LetterResponseDto(
    val letter: LetterRecordDto,
)

@Serializable
data class SendLetterRequestDto(
    val scheduledAt: String? = null,
)

@Serializable
data class SendLetterResponseDto(
    val letter: LetterRecordDto,
    val mode: String = "sent",
)

@Serializable
data class SaveLetterRequestDto(
    val title: String? = null,
    val recipientName: String? = null,
    val recipientEmail: String? = null,
    val senderName: String? = null,
    val senderEmail: String? = null,
    val body: String? = null,
    val poem: String? = null,
    val design: LetterDesignDto? = null,
    val status: String? = null,
    val scheduledAt: String? = null,
    val unlockAt: String? = null,
    val pin: String? = null,
)

@Serializable
data class ErrorResponseDto(
    val error: String? = null,
)
