/**
 * voiceService.js — Voice Keyword Emergency Trigger
 * 
 * UNIQUE FEATURE: Uses speech recognition to detect emergency keywords.
 * 
 * How it works:
 * 1. User saves a custom emergency keyword (e.g., "Help Me")
 * 2. When voice detection is active, the app listens for speech
 * 3. If the spoken phrase matches the keyword, SOS is triggered
 * 4. Shows popup: "Emergency Trigger Detected"
 * 
 * Important: This only works while the app is open in foreground.
 * Uses react-native-voice library (speech recognition API only, NO ML).
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYWORD_KEY = '@sheshield_emergency_keyword';

// Variable to track if voice is active
let isListening = false;
let voiceCallback = null;
let Voice = null;

// ─── Get saved emergency keyword ──────────────────────────────────────────
export async function getEmergencyKeyword() {
  try {
    const keyword = await AsyncStorage.getItem(KEYWORD_KEY);
    return keyword || '';
  } catch (e) {
    console.error('[Voice] Failed to get keyword:', e);
    return '';
  }
}

// ─── Save emergency keyword ───────────────────────────────────────────────
export async function saveEmergencyKeyword(keyword) {
  try {
    await AsyncStorage.setItem(KEYWORD_KEY, keyword.toLowerCase().trim());
    console.log(`[Voice] Keyword saved: "${keyword}"`);
    return true;
  } catch (e) {
    console.error('[Voice] Failed to save keyword:', e);
    return false;
  }
}

// ─── Start Voice Listener ─────────────────────────────────────────────────
// Listens for speech and checks if it matches the emergency keyword
export function startVoiceListener(keyword, onKeywordDetected) {
  try {
    // Dynamically require react-native-voice
    Voice = require('@react-native-voice/voice').default || require('react-native-voice').default;
  } catch (e) {
    console.warn('[Voice] react-native-voice not available. Using mock mode.');
    // If library not available, set up mock listener for demo
    isListening = true;
    voiceCallback = onKeywordDetected;
    console.log(`[Voice] Mock listener started for keyword: "${keyword}"`);
    return;
  }

  if (isListening) {
    console.log('[Voice] Already listening');
    return;
  }

  isListening = true;
  voiceCallback = onKeywordDetected;
  const targetKeyword = keyword.toLowerCase().trim();

  // Set up voice recognition event handlers
  Voice.onSpeechResults = event => {
    if (!event.value || !isListening) return;

    // Check each recognized phrase against the keyword
    const results = event.value;
    console.log('[Voice] Heard:', results);

    for (const phrase of results) {
      if (phrase.toLowerCase().includes(targetKeyword)) {
        console.log(`[Voice] ⚠️ KEYWORD DETECTED: "${phrase}"`);
        // Trigger the callback (SOS activation)
        if (voiceCallback) {
          voiceCallback();
        }
        // Stop listening after detection
        stopVoiceListener();
        return;
      }
    }

    // If no match, restart listening (continuous mode)
    restartListening();
  };

  Voice.onSpeechError = error => {
    console.log('[Voice] Error:', error);
    // Restart on error (keeps listening)
    if (isListening) {
      restartListening();
    }
  };

  Voice.onSpeechEnd = () => {
    // Speech ended, restart to keep listening
    if (isListening) {
      restartListening();
    }
  };

  // Start listening
  startRecognition();
  console.log(`[Voice] Listener started for keyword: "${targetKeyword}"`);
}

// ─── Start speech recognition ─────────────────────────────────────────────
function startRecognition() {
  if (!Voice) return;
  try {
    Voice.start('en-IN'); // Indian English locale
  } catch (e) {
    console.error('[Voice] Start error:', e);
  }
}

// ─── Restart listening (for continuous detection) ─────────────────────────
function restartListening() {
  if (!Voice || !isListening) return;
  // Small delay before restarting
  setTimeout(() => {
    if (isListening) {
      startRecognition();
    }
  }, 500);
}

// ─── Stop Voice Listener ──────────────────────────────────────────────────
export function stopVoiceListener() {
  isListening = false;
  voiceCallback = null;

  if (Voice) {
    try {
      Voice.stop();
      Voice.destroy();
      Voice.removeAllListeners();
    } catch (e) {
      console.error('[Voice] Stop error:', e);
    }
  }

  console.log('[Voice] Listener stopped');
}

// ─── Check if voice is currently listening ────────────────────────────────
export function isVoiceListening() {
  return isListening;
}
