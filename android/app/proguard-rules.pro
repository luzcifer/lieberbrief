# Add project specific ProGuard rules here.
-keepattributes *Annotation*, InnerClasses, Signature, RuntimeVisibleAnnotations
-dontnote kotlinx.serialization.AnnotationsKt

# kotlinx.serialization (remote DTOs + local/encrypted models)
-keepclassmembers class kotlinx.serialization.json.** {
    *** Companion;
}
-keep,includedescriptorclasses class de.liebespost.app.data.remote.**$$serializer { *; }
-keepclassmembers class de.liebespost.app.data.remote.** {
    *** Companion;
}
-keepclasseswithmembers class de.liebespost.app.data.remote.** {
    kotlinx.serialization.KSerializer serializer(...);
}
-keep,includedescriptorclasses class de.liebespost.app.data.model.**$$serializer { *; }
-keepclassmembers class de.liebespost.app.data.model.** {
    *** Companion;
}
-keepclasseswithmembers class de.liebespost.app.data.model.** {
    kotlinx.serialization.KSerializer serializer(...);
}

# Retrofit / OkHttp / Security / Biometric
-dontwarn okhttp3.**
-dontwarn okio.**
-dontwarn com.google.api.client.**
-dontwarn com.google.errorprone.annotations.**
-dontwarn org.joda.time.**
-keepattributes Exceptions, InnerClasses, Signature, Deprecated, SourceFile, LineNumberTable, EnclosingMethod
-keep class androidx.biometric.** { *; }
