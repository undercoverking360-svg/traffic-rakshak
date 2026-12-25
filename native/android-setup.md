# Native Android Build & OS-Level Screen Record Block (`FLAG_SECURE`)

Traffic Rakshak ships pre-configured with **Capacitor** (`capacitor.config.json`) so you can wrap the built web app into a native Android APK/AAB with OS-level screenshot and screen recording prohibition.

## 1. Add Android Platform
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npm run build
npx cap sync
```

## 2. Enable OS-Level `FLAG_SECURE` (Blocks Screen Recording & Screenshots)
Open `android/app/src/main/java/in/trafficrakshak/app/MainActivity.java` and add:

```java
package in.trafficrakshak.app;

import android.os.Bundle;
import android.view.WindowManager;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Prohibits screenshots and screen recording across the entire app
        getWindow().setFlags(
            WindowManager.LayoutParams.FLAG_SECURE,
            WindowManager.LayoutParams.FLAG_SECURE
        );
    }
}
```

## 3. Required Android Permissions (`AndroidManifest.xml`)
Add these inside `<manifest>` in `android/app/src/main/AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />
<uses-permission android:name="android.permission.VIBRATE" />
```

## 4. Build APK
```bash
npx cap open android
```
Then use **Build → Build Bundle(s) / APK(s) → Build APK(s)** inside Android Studio.
