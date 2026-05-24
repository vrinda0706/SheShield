/**
 * shakeService.js — Shake Detection SOS
 * 
 * Detects when the phone is shaken vigorously and triggers SOS.
 * Uses the react-native-shake library for simple shake detection.
 * 
 * How it works:
 * 1. When safety mode is activated, shake detection starts
 * 2. If the phone is shaken (detected by accelerometer), SOS triggers
 * 3. Simple and beginner-friendly implementation
 * 
 * Note: Only works while the app is in the foreground.
 */

let shakeSubscription = null;
let isActive = false;

// ─── Start Shake Detection ────────────────────────────────────────────────
// onShakeDetected: callback function called when shake is detected
export function startShakeDetection(onShakeDetected) {
  if (isActive) {
    console.log('[Shake] Already active');
    return;
  }

  try {
    // Try to use react-native-shake library
    const RNShake = require('react-native-shake');

    // Subscribe to shake events
    shakeSubscription = RNShake.addListener(() => {
      console.log('[Shake] ⚠️ SHAKE DETECTED!');
      if (onShakeDetected) {
        onShakeDetected();
      }
    });

    isActive = true;
    console.log('[Shake] Detection started');
  } catch (e) {
    // If library not available, use a mock/fallback approach
    console.warn('[Shake] react-native-shake not available. Using mock mode.');
    isActive = true;
    console.log('[Shake] Mock detection started (shake won\'t work without library)');
  }
}

// ─── Stop Shake Detection ─────────────────────────────────────────────────
export function stopShakeDetection() {
  if (shakeSubscription) {
    // Remove the shake listener
    if (typeof shakeSubscription.remove === 'function') {
      shakeSubscription.remove();
    } else if (typeof shakeSubscription === 'function') {
      shakeSubscription();
    }
    shakeSubscription = null;
  }

  isActive = false;
  console.log('[Shake] Detection stopped');
}

// ─── Check if shake detection is active ───────────────────────────────────
export function isShakeActive() {
  return isActive;
}
