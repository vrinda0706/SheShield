/**
 * contactService.js — Emergency Contacts Storage
 * 
 * Handles storing and retrieving emergency contacts using AsyncStorage.
 * Maximum 5 contacts allowed.
 * 
 * Contact shape:
 * {
 *   id: string,       - unique identifier
 *   name: string,     - e.g. "Mom"
 *   phone: string,    - e.g. "+919876543210"
 *   relation: string, - e.g. "Mother"
 * }
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const CONTACTS_KEY = '@sheshield_emergency_contacts';
const MAX_CONTACTS = 5;

// ─── Get all saved contacts ────────────────────────────────────────────────
export async function getContacts() {
  try {
    const raw = await AsyncStorage.getItem(CONTACTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('[Contacts] Failed to load:', e);
    return [];
  }
}

// ─── Save all contacts (replaces entire list) ─────────────────────────────
export async function saveContacts(contacts) {
  try {
    if (contacts.length > MAX_CONTACTS) {
      throw new Error(`Maximum ${MAX_CONTACTS} emergency contacts allowed`);
    }
    await AsyncStorage.setItem(CONTACTS_KEY, JSON.stringify(contacts));
    return true;
  } catch (e) {
    console.error('[Contacts] Failed to save:', e);
    return false;
  }
}

// ─── Add a single contact ──────────────────────────────────────────────────
export async function addContact(contact) {
  const existing = await getContacts();
  if (existing.length >= MAX_CONTACTS) {
    return {success: false, error: `Maximum ${MAX_CONTACTS} contacts allowed`};
  }

  const newContact = {
    id: Date.now().toString(), // Simple unique ID
    name: contact.name.trim(),
    phone: contact.phone.trim(),
    relation: contact.relation?.trim() || '',
  };

  const updated = [...existing, newContact];
  const ok = await saveContacts(updated);
  return ok ? {success: true, contact: newContact} : {success: false};
}

// ─── Update a contact by ID ───────────────────────────────────────────────
export async function updateContact(id, updates) {
  const existing = await getContacts();
  const updated = existing.map(c =>
    c.id === id
      ? {
          ...c,
          name: updates.name?.trim() ?? c.name,
          phone: updates.phone?.trim() ?? c.phone,
          relation: updates.relation?.trim() ?? c.relation,
        }
      : c,
  );
  const ok = await saveContacts(updated);
  return ok ? {success: true} : {success: false};
}

// ─── Delete a contact by ID ───────────────────────────────────────────────
export async function deleteContact(id) {
  const existing = await getContacts();
  const updated = existing.filter(c => c.id !== id);
  const ok = await saveContacts(updated);
  return ok ? {success: true} : {success: false};
}

// ─── Validate phone number (basic validation) ─────────────────────────────
export function validatePhone(phone) {
  const cleaned = phone.replace(/\s+/g, '');
  // Accept international format (+country code + number) or 10-digit Indian numbers
  const intl = /^\+[1-9]\d{6,14}$/.test(cleaned);
  const local = /^[6-9]\d{9}$/.test(cleaned); // Indian 10-digit mobile
  return intl || local;
}

// ─── Format phone for dialing (ensure + prefix) ──────────────────────────
export function formatPhoneForDial(phone) {
  const cleaned = phone.replace(/\s+/g, '');
  if (cleaned.startsWith('+')) return cleaned;
  if (cleaned.length === 10) return `+91${cleaned}`; // Default to India
  return cleaned;
}
