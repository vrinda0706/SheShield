/**
 * sosService.js — SOS Emergency Logic
 * 
 * Handles the core SOS workflow:
 * 1. Vibrate device
 * 2. Get current GPS location
 * 3. Show emergency alert
 * 4. Simulate sending SMS to emergency contacts with location
 * 5. Initiate emergency call to 112
 * 
 * Note: SMS sending is simulated (opens SMS app with pre-filled message).
 * In production, you'd use a backend service for reliable SMS delivery.
 */

import {Linking, Platform, Alert, Vibration} from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import {getContacts, formatPhoneForDial} from './contactService';

// ─── Main SOS Trigger Function ─────────────────────────────────────────────
export async function triggerSOS() {
  console.log('[SOS] 🆘 SOS Triggered!');

  // 1. Vibrate the device strongly
  Vibration.vibrate([0, 500, 200, 500, 200, 500]);

  // 2. Get current GPS location
  const location = await getCurrentLocation();

  // 3. Get emergency contacts
  const contacts = await getContacts();

  // 4. Build emergency message with location
  const locationText = location
    ? `\nMy Location: https://www.google.com/maps?q=${location.latitude},${location.longitude}`
    : '\n(Location unavailable)';

  const message = `🆘 SOS ALERT! I am in danger and need help immediately.${locationText}\n\n— Sent via SheShield App`;

  // 5. Show alert to user
  Alert.alert(
    '🆘 SOS Activated!',
    `Emergency alert sent to ${contacts.length} contact(s).\n${
      location
        ? `📍 Location: ${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`
        : '📍 Location: Fetching...'
    }\n\nCalling 112 now...`,
    [{text: 'OK'}],
  );

  // 6. Simulate sending SMS to all contacts
  await sendSMSToContacts(contacts, message);

  // 7. Call emergency number
  await callEmergencyNumber();

  return {contactsAlerted: contacts.length, location};
}

// ─── Get Current GPS Location ──────────────────────────────────────────────
function getCurrentLocation() {
  return new Promise(resolve => {
    Geolocation.getCurrentPosition(
      position => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      error => {
        console.warn('[SOS] Location error:', error);
        resolve(null); // Don't block SOS if location fails
      },
      {enableHighAccuracy: true, timeout: 10000, maximumAge: 5000},
    );
  });
}

// ─── Call Emergency Number (112 in India) ──────────────────────────────────
export async function callEmergencyNumber(number = '112') {
  const url = `tel:${number}`;
  try {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      console.warn('[SOS] Cannot open tel URL');
    }
  } catch (e) {
    console.error('[SOS] Call failed:', e);
  }
}

// ─── Send SMS to All Emergency Contacts ────────────────────────────────────
// Note: This opens the SMS app with pre-filled message (simulated sending)
async function sendSMSToContacts(contacts, message) {
  if (!contacts || contacts.length === 0) {
    console.log('[SOS] No contacts to SMS');
    return;
  }

  // Build recipients list
  const phones = contacts.map(c => formatPhoneForDial(c.phone)).join(',');

  // Open SMS app with pre-filled message and recipients
  const smsUrl = Platform.select({
    ios: `sms:${phones}&body=${encodeURIComponent(message)}`,
    android: `sms:${phones}?body=${encodeURIComponent(message)}`,
  });

  try {
    await Linking.openURL(smsUrl);
    console.log(`[SOS] SMS app opened for ${contacts.length} contacts`);
  } catch (e) {
    console.error('[SOS] SMS failed:', e);
  }
}
