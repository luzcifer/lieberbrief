package de.liebespost.app.ui.compose

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import android.util.Base64
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.ByteArrayOutputStream
import kotlin.math.max

/**
 * Downscales and JPEG-compresses a picked photo into a Base64 data URL
 * well below the backend's 10 MB decoded photo upload limit.
 */
object ImageDataUrlEncoder {

    private const val MAX_DIMENSION_PX = 1600
    private const val MAX_ENCODED_BYTES = 2 * 1024 * 1024 // 2 MB JPEG target

    suspend fun encodeToJpegDataUrl(
        context: Context,
        uri: Uri,
    ): Result<String> = withContext(Dispatchers.IO) {
        runCatching {
            val resolver = context.contentResolver

            // 1. Read image bounds only
            val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
            resolver.openInputStream(uri)?.use { stream ->
                BitmapFactory.decodeStream(stream, null, bounds)
            } ?: error("Foto konnte nicht gelesen werden.")

            val rawWidth = bounds.outWidth
            val rawHeight = bounds.outHeight
            if (rawWidth <= 0 || rawHeight <= 0) {
                error("Ungültiges Bildformat.")
            }

            // 2. Compute safe sample size
            var sampleSize = 1
            val longest = max(rawWidth, rawHeight)
            while (longest / sampleSize > MAX_DIMENSION_PX * 2) {
                sampleSize *= 2
            }

            val decodeOptions = BitmapFactory.Options().apply { inSampleSize = sampleSize }
            val decoded = resolver.openInputStream(uri)?.use { stream ->
                BitmapFactory.decodeStream(stream, null, decodeOptions)
            } ?: error("Foto konnte nicht dekodiert werden.")

            // 3. Scale down accurately if still above max dimension
            val scaled = scaleDownIfNeeded(decoded, MAX_DIMENSION_PX)
            if (scaled !== decoded) {
                decoded.recycle()
            }

            // 4. Compress JPEG, lowering quality if needed to stay under target size
            val output = ByteArrayOutputStream()
            var quality = 84
            do {
                output.reset()
                scaled.compress(Bitmap.CompressFormat.JPEG, quality, output)
                quality -= 10
            } while (output.size() > MAX_ENCODED_BYTES && quality >= 40)

            val bytes = output.toByteArray()
            scaled.recycle()

            if (bytes.size < 32) {
                error("Bilddatei ist leer oder beschädigt.")
            }

            val base64 = Base64.encodeToString(bytes, Base64.NO_WRAP)
            "data:image/jpeg;base64,$base64"
        }
    }

    private fun scaleDownIfNeeded(bitmap: Bitmap, maxEdge: Int): Bitmap {
        val width = bitmap.width
        val height = bitmap.height
        val longest = max(width, height)
        if (longest <= maxEdge) return bitmap
        val ratio = maxEdge.toFloat() / longest.toFloat()
        val newWidth = max(1, (width * ratio).toInt())
        val newHeight = max(1, (height * ratio).toInt())
        return Bitmap.createScaledBitmap(bitmap, newWidth, newHeight, true)
    }
}
