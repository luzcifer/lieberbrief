# Add project specific ProGuard rules here.
-keepattributes *Annotation*, InnerClasses
-dontnote kotlinx.serialization.AnnotationsKt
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
