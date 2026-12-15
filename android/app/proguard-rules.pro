# App-specific R8 rules (release has minifyEnabled true, see build.gradle).
#
# Nothing is needed here for Capacitor (checked for Capacitor 9.2.0 / @capacitor/app 9.0.2):
# - node_modules/@capacitor/android/capacitor/build.gradle declares
#   consumerProguardFiles 'proguard-rules.pro', and that file keeps every class extending
#   com.getcapacitor.Plugin (with its name, so PluginManager's Class.forName on
#   assets/capacitor.plugins.json works), the @CapacitorPlugin / @PluginMethod /
#   @ActivityCallback / @PermissionCallback members and the annotation types read by
#   reflection. These consumer rules apply to the whole app, so they also cover
#   com.capacitorjs.plugins.app.AppPlugin.
# - node_modules/@capacitor/app/android/build.gradle declares consumerProguardFiles too,
#   but its proguard-rules.pro is the empty template; the core rules above cover it.
# - The WebView bridge methods (MessageHandler, CapacitorHttp, CapacitorCookies) are
#   @JavascriptInterface, kept by the default proguard-android-optimize.txt.
# - MainActivity is kept by the rules AAPT generates from AndroidManifest.xml.
# Add rules here only for new native code that is reached by reflection.

# Uncomment this to preserve the line number information for
# debugging stack traces.
#-keepattributes SourceFile,LineNumberTable

# If you keep the line number information, uncomment this to
# hide the original source file name.
#-renamesourcefileattribute SourceFile
