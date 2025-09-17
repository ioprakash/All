# MuscleWiki Mobile App

A mobile application clone of MuscleWiki (musclewiki.com) built with React Native.

## Features

- Browse exercises by muscle group
- View exercise details and instructions
- Save favorite exercises
- Create and track workout routines
- User profile and progress tracking

## Prerequisites

- Node.js (v16 or later)
- npm or yarn
- React Native CLI
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

## Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd MuscleWikiApp
   ```

2. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   ```

3. Install pods (iOS only):
   ```bash
   cd ios && pod install && cd ..
   ```

## Running the App

### Android

1. Start the Metro bundler:
   ```bash
   npm start
   # or
   yarn start
   ```

2. In a new terminal, run the app on an Android emulator or device:
   ```bash
   npm run android
   # or
   yarn android
   ```

### iOS (macOS only)

1. Start the Metro bundler:
   ```bash
   npm start
   # or
   yarn start
   ```

2. In a new terminal, run the app on an iOS simulator or device:
   ```bash
   cd ios && pod install && cd ..
   npm run ios
   # or
   yarn ios
   ```

## Building the APK (Android)

1. Generate a keystore (if you don't have one):
   ```bash
   keytool -genkey -v -keystore my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
   ```

2. Place the `my-release-key.keystore` file in the `android/app` directory.

3. Edit `android/gradle.properties` and add:
   ```
   MYAPP_RELEASE_STORE_FILE=my-release-key.keystore
   MYAPP_RELEASE_KEY_ALIAS=my-key-alias
   MYAPP_RELEASE_STORE_PASSWORD=your-keystore-password
   MYAPP_RELEASE_KEY_PASSWORD=your-key-password
   ```

4. Build the release APK:
   ```bash
   cd android && ./gradlew assembleRelease
   ```

5. The APK will be available at `android/app/build/outputs/apk/release/app-release.apk`

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
