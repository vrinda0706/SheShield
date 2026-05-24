# SheShield — Women Safety App

## 📱 Project Overview

**SheShield** is a React Native mobile application focused on women safety and emergency response. Built for FSE college evaluation, it demonstrates practical mobile development skills without using ML/AI or complex backend architecture.

---

## 🌟 Features

| Feature | Description |
|---------|-------------|
| **Splash Screen** | Animated logo with auto-navigation |
| **Authentication** | Login/Signup with local mock auth (AsyncStorage) |
| **SOS Button** | Long-press emergency button with 5s countdown |
| **Voice Keyword Trigger** | Speech recognition detects custom emergency phrase |
| **Shake Detection** | Shake phone to trigger SOS |
| **Emergency Contacts** | Add/edit/delete up to 5 contacts (stored locally) |
| **Nearby Help** | GPS location + nearby police/hospitals + emergency numbers |
| **Fake Call** | Realistic incoming call UI to escape situations |
| **Profile/Settings** | Manage keyword, view profile, logout |

---

## 📁 Project Structure

```
SheShield/
├── App.js                          # Entry point
├── package.json                    # Dependencies
├── src/
│   ├── navigation/
│   │   └── AppNavigator.js         # Stack + Tab navigation setup
│   ├── screens/
│   │   ├── SplashScreen.js         # Welcome/splash screen
│   │   ├── LoginScreen.js          # User login
│   │   ├── SignupScreen.js         # User registration
│   │   ├── HomeScreen.js           # Main dashboard with SOS
│   │   ├── ContactsScreen.js       # Emergency contacts CRUD
│   │   ├── NearbyHelpScreen.js     # Map/location/nearby places
│   │   ├── FakeCallScreen.js       # Fake incoming call UI
│   │   └── SettingsScreen.js       # Profile & settings
│   └── services/
│       ├── contactService.js       # Contact storage (AsyncStorage)
│       ├── sosService.js           # SOS workflow logic
│       ├── voiceService.js         # Voice keyword detection
│       └── shakeService.js         # Shake detection
└── SETUP.md                        # This file
```

---

## 🛠️ Setup Instructions

### Prerequisites

- **Node.js** >= 18
- **React Native CLI** (not Expo)
- **Android Studio** with SDK 33+
- **JDK 17**
- A physical Android device or emulator

### Step 1: Install Dependencies

```bash
cd SheShield
npm install
```

### Step 2: Install Required Libraries

```bash
# Core navigation
npm install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs @react-navigation/stack

# Navigation dependencies
npm install react-native-screens react-native-safe-area-context react-native-gesture-handler react-native-reanimated

# Storage
npm install @react-native-async-storage/async-storage

# Location
npm install @react-native-community/geolocation

# Voice recognition (for keyword trigger)
npm install @react-native-voice/voice

# Shake detection
npm install react-native-shake

# Permissions
npm install react-native-permissions
```

### Step 3: Android Configuration

#### android/app/src/main/AndroidManifest.xml

Add these permissions:

```xml
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.CALL_PHONE" />
<uses-permission android:name="android.permission.SEND_SMS" />
<uses-permission android:name="android.permission.VIBRATE" />
<uses-permission android:name="android.permission.INTERNET" />
```

#### babel.config.js

Ensure reanimated plugin is added:

```js
module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: ['react-native-reanimated/plugin'],
};
```

### Step 4: Run the App

```bash
# Start Metro bundler
npx react-native start

# In another terminal, run on Android
npx react-native run-android
```

---

## 🔑 How Each Feature Works

### 1. Authentication (Mock)
- Uses **AsyncStorage** to store user credentials locally
- No Firebase or backend needed
- Simple email/password validation
- Persists login state across app restarts

### 2. SOS Button
- **Long press** (500ms) to activate — prevents accidental triggers
- 5-second countdown with cancel option
- On activation:
  - Vibrates device
  - Fetches GPS location
  - Opens SMS app with emergency message + location link
  - Initiates call to 112

### 3. Voice Keyword Trigger (Unique Feature)
- Uses `react-native-voice` (speech recognition API only)
- **NO machine learning** — just string matching
- User sets a custom keyword in Settings (e.g., "Help Me")
- When voice detection is active, app listens for speech
- If spoken phrase contains the keyword → SOS triggers
- Only works in foreground (no background service)

### 4. Shake Detection
- Uses `react-native-shake` library
- When Safety Mode is ON, shaking the phone triggers SOS
- Simple accelerometer-based detection
- No complex native modules

### 5. Emergency Contacts
- CRUD operations with AsyncStorage
- Maximum 5 contacts
- Phone number validation
- Relation tags (Mother, Father, Friend, etc.)

### 6. Nearby Help
- Uses `@react-native-community/geolocation` for GPS
- Shows coordinates + Google Maps link
- Displays nearby police stations, hospitals (static markers)
- Emergency numbers with one-tap calling (112, 100, 1091, 108)

### 7. Fake Call
- Full-screen fake incoming call UI
- Vibration pattern simulates ringtone
- Accept/Reject buttons
- Call duration timer when answered
- Helps users escape uncomfortable situations

---

## 📚 Libraries Used

| Library | Purpose |
|---------|---------|
| `react-navigation` | Screen navigation (Stack + Tabs) |
| `@react-native-async-storage/async-storage` | Local data storage |
| `@react-native-community/geolocation` | GPS location |
| `@react-native-voice/voice` | Speech recognition |
| `react-native-shake` | Shake detection |
| `react-native-gesture-handler` | Touch gestures |
| `react-native-reanimated` | Animations |
| `react-native-screens` | Native screen optimization |
| `react-native-safe-area-context` | Safe area handling |

---

## ⚠️ Important Notes for Evaluation

1. **No ML/AI used** — Voice detection uses speech-to-text API + string matching
2. **No complex backend** — All data stored locally with AsyncStorage
3. **No background services** — Features work only in foreground
4. **SMS is simulated** — Opens SMS app with pre-filled message (doesn't auto-send)
5. **Nearby places are static** — In production, you'd use Google Places API
6. **Authentication is mock** — Stored locally, not secure for production

---

## 🎯 Viva/Interview Talking Points

1. **Why React Native?** — Cross-platform, single codebase for Android & iOS
2. **Why AsyncStorage?** — Simple key-value storage, no backend needed
3. **How does voice trigger work?** — Speech-to-text converts audio to text, then we do simple string comparison
4. **How is this different from ML?** — We use OS-level speech recognition API, not a trained model
5. **Why long-press for SOS?** — Prevents accidental triggers
6. **Why 5-second countdown?** — Gives user time to cancel if triggered accidentally
7. **Can this work in background?** — No, requires foreground. Background would need native services.
8. **How would you improve this?** — Add Firebase for real auth, Twilio for SMS, background location tracking

---

## 🚀 Quick Demo Flow

1. Open app → Splash screen appears
2. Sign up with email/password
3. Login → Home screen with SOS button
4. Add 2-3 emergency contacts
5. Set voice keyword in Settings (e.g., "Help Me")
6. Demo SOS: Long press button → countdown → alert
7. Demo Fake Call: Tap button → realistic call UI
8. Demo Nearby Help: Shows location + emergency numbers
9. Demo Voice: Activate → say keyword → SOS triggers
10. Demo Shake: Enable Safety Mode → shake phone → SOS triggers

---

## 📝 License

This project is for educational purposes (FSE College Evaluation).
