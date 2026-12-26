const fs = require("fs");
const path = require("path");

const root = process.cwd();
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const androidApp = path.join(root, "android", "app");
const androidMain = path.join(androidApp, "src", "main");
const resDir = path.join(androidMain, "res");

// 1. Patch AndroidManifest.xml -> sensorLandscape + hardwareAccelerated
const manifestPath = path.join(androidMain, "AndroidManifest.xml");
if (fs.existsSync(manifestPath)) {
  let manifest = fs.readFileSync(manifestPath, "utf8");
  if (!manifest.includes("android:hardwareAccelerated=")) {
    manifest = manifest.replace("<application", '<application android:hardwareAccelerated="true"');
  }
  if (manifest.includes("android:screenOrientation=")) {
    manifest = manifest.replace(/android:screenOrientation="[^"]*"/g, 'android:screenOrientation="sensorLandscape"');
  } else {
    manifest = manifest.replace(
      /(android:name="(?:\.MainActivity|com\.rizaldinervin\.hrdsimulator\.MainActivity)")/,
      '$1\n            android:screenOrientation="sensorLandscape"'
    );
  }
  fs.writeFileSync(manifestPath, manifest, "utf8");
  console.log("Patched AndroidManifest.xml (sensorLandscape + hardwareAccelerated)");
}

// 2. Patch android/app/build.gradle -> Auto-increment versionCode + Fixed Persistent Keystore
//    so future APKs UPDATE IN-PLACE without uninstalling the installed game!
const buildGradlePath = path.join(androidApp, "build.gradle");
const srcKeystore = path.join(root, "signing", "hrd-fixed-debug.jks");
const dstKeystore = path.join(androidApp, "hrd-fixed-debug.jks");
if (!fs.existsSync(srcKeystore)) {
  console.error("ERROR: signing/hrd-fixed-debug.jks tidak ditemukan! Pastikan folder signing/ ikut ter-upload agar APK bisa Update tanpa Uninstall.");
  process.exit(1);
}
fs.copyFileSync(srcKeystore, dstKeystore);
console.log("Copied persistent signing keystore -> android/app/hrd-fixed-debug.jks");
if (fs.existsSync(buildGradlePath)) {
  let gradle = fs.readFileSync(buildGradlePath, "utf8");
  const baseCode = Number(pkg.androidVersionCode) || 10800;
  const runNum = parseInt(process.env.GITHUB_RUN_NUMBER || "0", 10) || 0;
  const finalVersionCode = baseCode + runNum;
  const finalVersionName = pkg.version || "1.8.0";

  gradle = gradle.replace(/versionCode\s+\d+/, "versionCode " + finalVersionCode);
  gradle = gradle.replace(/versionName\s+"[^"]*"/, 'versionName "' + finalVersionName + '"');

  const storePass = process.env.KEYSTORE_PASSWORD || "hrdsim2026";
  const keyAlias = process.env.KEY_ALIAS || "hrdsimulator";
  const keyPass = process.env.KEY_PASSWORD || "hrdsim2026";

  if (fs.existsSync(dstKeystore) && !gradle.includes("signingConfigs {")) {
    const signingBlock = `    signingConfigs {
        fixedUpdate {
            storeFile file("hrd-fixed-debug.jks")
            storePassword "${storePass}"
            keyAlias "${keyAlias}"
            keyPassword "${keyPass}"
        }
    }
    buildTypes {
        debug {
            signingConfig signingConfigs.fixedUpdate
        }`;
    gradle = gradle.replace("    buildTypes {", signingBlock);
    gradle = gradle.replace("        release {", "        release {\n            signingConfig signingConfigs.fixedUpdate");
  }

  fs.writeFileSync(buildGradlePath, gradle, "utf8");
  console.log("Patched android/app/build.gradle -> versionCode=" + finalVersionCode + ", versionName=" + finalVersionName + " (Persistent Keystore)");
}

// 3. Patch strings.xml -> App Name
const stringsPath = path.join(resDir, "values", "strings.xml");
if (fs.existsSync(stringsPath)) {
  let strXml = fs.readFileSync(stringsPath, "utf8");
  strXml = strXml.replace(/<string name="app_name">[^<]*<\/string>/, '<string name="app_name">HRD Simulator</string>');
  strXml = strXml.replace(/<string name="title_activity_main">[^<]*<\/string>/, '<string name="title_activity_main">HRD Simulator</string>');
  fs.writeFileSync(stringsPath, strXml, "utf8");
  console.log("Patched strings.xml");
}

// 4. Patch ic_launcher_background.xml -> Branded Navy #1B2A4A
const valuesDir = path.join(resDir, "values");
fs.mkdirSync(valuesDir, { recursive: true });
fs.writeFileSync(
  path.join(valuesDir, "ic_launcher_background.xml"),
  '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#1B2A4A</color>\n</resources>\n',
  "utf8"
);

// 5. Copy pre-generated crisp mipmap launcher icons
const densities = ["mdpi", "hdpi", "xhdpi", "xxhdpi", "xxxhdpi"];
const iconSrc = path.join(root, "resources", "icon_sizes");
for (const d of densities) {
  const destDir = path.join(resDir, "mipmap-" + d);
  fs.mkdirSync(destDir, { recursive: true });
  const pairs = [
    ["ic_launcher_" + d + ".png", "ic_launcher.png"],
    ["ic_launcher_round_" + d + ".png", "ic_launcher_round.png"],
    ["ic_launcher_foreground_" + d + ".png", "ic_launcher_foreground.png"]
  ];
  for (const [srcFile, dstFile] of pairs) {
    const sp = path.join(iconSrc, srcFile);
    if (fs.existsSync(sp)) {
      fs.copyFileSync(sp, path.join(destDir, dstFile));
    }
  }
}
console.log("Copied branded launcher icons (mdpi..xxxhdpi)");

// 6. Write MainActivity.java -> Sticky Immersive Fullscreen + DOM Storage + Back Button
const javaPkgDir = path.join(androidMain, "java", "com", "rizaldinervin", "hrdsimulator");
fs.mkdirSync(javaPkgDir, { recursive: true });
const mainActivityJava = `package com.rizaldinervin.hrdsimulator;

import android.os.Bundle;
import android.view.View;
import android.webkit.WebSettings;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (getBridge() != null && getBridge().getWebView() != null) {
            WebSettings settings = getBridge().getWebView().getSettings();
            settings.setDomStorageEnabled(true);
            settings.setMediaPlaybackRequiresUserGesture(false);
        }
        hideSystemUI();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            hideSystemUI();
        }
    }

    @SuppressWarnings("deprecation")
    private void hideSystemUI() {
        View decorView = getWindow().getDecorView();
        decorView.setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_FULLSCREEN
        );
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().evaluateJavascript(
                "(function(){ return window.__hrdHandleBack ? window.__hrdHandleBack() : false; })()",
                value -> {
                    if (!"true".equals(value)) {
                        runOnUiThread(() -> MainActivity.super.onBackPressed());
                    }
                }
            );
            return;
        }
        super.onBackPressed();
    }
}
`;
fs.writeFileSync(path.join(javaPkgDir, "MainActivity.java"), mainActivityJava, "utf8");
console.log("Wrote MainActivity.java (fullscreen + domStorage + back handler)");
