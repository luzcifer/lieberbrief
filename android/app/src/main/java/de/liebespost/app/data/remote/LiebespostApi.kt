package de.liebespost.app.data.remote

import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.DELETE
import retrofit2.http.GET
import retrofit2.http.POST
import retrofit2.http.PUT
import retrofit2.http.Path

/**
 * Retrofit API contract for Liebespost (`luzcifer/lieberbrief`).
 * Strictly aligned with docs/API_SPEC.md.
 *
 * Authentication uses `Authorization: Bearer <token>` injected by [ApiClientFactory].
 */
interface LiebespostApi {

    @GET("api/health")
    suspend fun health(): Response<HealthResponseDto>

    @GET("api/auth/status")
    suspend fun authStatus(): Response<AuthStatusResponseDto>

    @POST("api/auth/login")
    suspend fun login(@Body request: LoginRequestDto): Response<LoginResponseDto>

    @POST("api/auth/2fa/verify")
    suspend fun verifyTwoFactor(@Body request: TwoFactorVerifyRequestDto): Response<TwoFactorVerifyResponseDto>

    @POST("api/auth/logout")
    suspend fun logout(): Response<OkResponseDto>

    @GET("api/letters")
    suspend fun listLetters(): Response<LettersListResponseDto>

    @GET("api/letters/{id}")
    suspend fun getLetter(@Path("id") id: String): Response<LetterResponseDto>

    @POST("api/letters")
    suspend fun createLetter(@Body request: SaveLetterRequestDto): Response<LetterResponseDto>

    @PUT("api/letters/{id}")
    suspend fun updateLetter(
        @Path("id") id: String,
        @Body request: SaveLetterRequestDto,
    ): Response<LetterResponseDto>

    @POST("api/letters/{id}/send")
    suspend fun sendLetter(
        @Path("id") id: String,
        @Body request: SendLetterRequestDto = SendLetterRequestDto(),
    ): Response<SendLetterResponseDto>

    @DELETE("api/letters/{id}")
    suspend fun deleteLetter(@Path("id") id: String): Response<OkResponseDto>

    // Photo Studio (JSON Base64 data URL, NOT multipart)
    @GET("api/photos")
    suspend fun listPhotos(): Response<PhotosListResponseDto>

    @POST("api/photos")
    suspend fun uploadPhoto(@Body request: UploadPhotoRequestDto): Response<PhotoResponseDto>

    @DELETE("api/photos/{id}")
    suspend fun deletePhoto(@Path("id") id: String): Response<OkResponseDto>

    // AI Poem & Spellcheck
    @POST("api/ai/poem")
    suspend fun generatePoem(@Body request: PoemRequestDto): Response<PoemResponseDto>

    @POST("api/ai/spellcheck")
    suspend fun spellcheck(@Body request: SpellcheckRequestDto): Response<SpellcheckResponseDto>

    // Notifications (partner opens, replies & occasion reminders)
    @GET("api/notifications")
    suspend fun listNotifications(): Response<NotificationsListResponseDto>

    @POST("api/notifications/read-all")
    suspend fun markAllNotificationsRead(): Response<OkResponseDto>
}
