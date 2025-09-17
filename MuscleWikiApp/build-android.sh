#!/bin/bash

# Create android directory if it doesn't exist
mkdir -p android/app/src/main/assets

# Clean build
cd android
./gradlew clean

# Create assets directory for React Native bundle
react-native bundle --platform android --dev false --entry-file index.js --bundle-output android/app/src/main/assets/index.android.bundle --assets-dest android/app/src/main/res/

# Generate debug APK
./gradlew assembleDebug -x bundleDebugJsAndAssets

# Move APK to project root
mv app/build/outputs/apk/debug/app-debug.apk ../musclewiki-debug.apk

echo "APK generated: musclewiki-debug.apk"
