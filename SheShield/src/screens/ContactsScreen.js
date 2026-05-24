/**
 * ContactsScreen.js — Emergency Contacts Management
 * 
 * Features:
 * - Add, edit, delete emergency contacts
 * - Store contacts locally using AsyncStorage
 * - Display saved contacts in cards
 * - Maximum 5 contacts allowed
 */

import React, {useState, useCallback, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import {
  getContacts,
  addContact,
  updateContact,
  deleteContact,
  validatePhone,
} from '../services/contactService';

const MAX_CONTACTS = 5;
const RELATION_OPTIONS = ['Mother', 'Father', 'Sister', 'Brother', 'Friend', 'Partner', 'Other'];

export default function ContactsScreen() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  const [form, setForm] = useState({name: '', phone: '', relation: ''});
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  // Load contacts from AsyncStorage
  const loadContacts = useCallback(async () => {
    setLoading(true);
    const list = await getContacts();
    setContacts(list);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  // Open modal to add new contact
  const openAddModal = () => {
    setEditingContact(null);
    setForm({name: '', phone: '', relation: 'Mother'});
    setErrors({});
    setModalVisible(true);
  };

  // Open modal to edit existing contact
  const openEditModal = contact => {
    setEditingContact(contact);
    setForm({name: contact.name, phone: contact.phone, relation: contact.relation});
    setErrors({});
    setModalVisible(true);
  };

  // Form validation
  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = 'Name is required';
    if (!form.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!validatePhone(form.phone)) {
      newErrors.phone = 'Enter a valid phone number (e.g. +919876543210)';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Save contact (add or update)
  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);

    try {
      if (editingContact) {
        await updateContact(editingContact.id, form);
      } else {
        const result = await addContact(form);
        if (!result.success) {
          Alert.alert('Error', result.error || 'Could not add contact');
          setSaving(false);
          return;
        }
      }
      await loadContacts();
      setModalVisible(false);
    } catch (e) {
      Alert.alert('Error', e.message || 'Something went wrong');
    } finally {
      setSaving(false);
    }
  };

  // Delete contact with confirmation
  const handleDelete = contact => {
    Alert.alert(
      'Remove Contact',
      `Remove ${contact.name} from emergency contacts?`,
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            await deleteContact(contact.id);
            await loadContacts();
          },
        },
      ],
    );
  };

  // Render individual contact card
  const renderContact = ({item, index}) => (
    <View style={styles.card}>
      <View style={styles.cardLeft}>
        <View style={[styles.avatar, {backgroundColor: AVATAR_COLORS[index % AVATAR_COLORS.length]}]}>
          <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.contactName}>{item.name}</Text>
          <Text style={styles.contactPhone}>{item.phone}</Text>
          {!!item.relation && (
            <Text style={styles.contactRelation}>{item.relation}</Text>
          )}
        </View>
      </View>
      <View style={styles.cardActions}>
        <TouchableOpacity
          style={styles.editBtn}
          onPress={() => openEditModal(item)}
          accessibilityLabel={`Edit ${item.name}`}>
          <Text style={styles.actionIcon}>✏️</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => handleDelete(item)}
          accessibilityLabel={`Delete ${item.name}`}>
          <Text style={styles.actionIcon}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // Empty state when no contacts
  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyIcon}>👤</Text>
      <Text style={styles.emptyTitle}>No emergency contacts yet</Text>
      <Text style={styles.emptySubtitle}>
        Add people who'll be alerted when you trigger SOS
      </Text>
    </View>
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#1A1A2E" />
      <SafeAreaView style={styles.safe}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Emergency Contacts</Text>
          <Text style={styles.subtitle}>
            {contacts.length}/{MAX_CONTACTS} contacts added
          </Text>
        </View>

        {/* Info banner */}
        <View style={styles.infoBanner}>
          <Text style={styles.infoText}>
            📱 These contacts will receive an SMS with your location when SOS is triggered.
          </Text>
        </View>

        {/* Contact list */}
        {loading ? (
          <ActivityIndicator color="#DC2626" style={{marginTop: 48}} />
        ) : (
          <FlatList
            data={contacts}
            keyExtractor={item => item.id}
            renderItem={renderContact}
            ListEmptyComponent={renderEmpty}
            contentContainerStyle={styles.list}
          />
        )}

        {/* Add button */}
        {contacts.length < MAX_CONTACTS && !loading && (
          <TouchableOpacity
            style={styles.addButton}
            onPress={openAddModal}
            accessibilityLabel="Add emergency contact">
            <Text style={styles.addButtonText}>+ Add Contact</Text>
          </TouchableOpacity>
        )}
      </SafeAreaView>

      {/* Add / Edit Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingContact ? 'Edit Contact' : 'Add Contact'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Name input */}
            <Text style={styles.label}>Name *</Text>
            <TextInput
              style={[styles.input, errors.name && styles.inputError]}
              placeholder="e.g. Mom"
              placeholderTextColor="#6B6B8A"
              value={form.name}
              onChangeText={v => setForm(f => ({...f, name: v}))}
              autoCapitalize="words"
            />
            {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}

            {/* Phone input */}
            <Text style={styles.label}>Phone Number *</Text>
            <TextInput
              style={[styles.input, errors.phone && styles.inputError]}
              placeholder="+91 98765 43210"
              placeholderTextColor="#6B6B8A"
              value={form.phone}
              onChangeText={v => setForm(f => ({...f, phone: v}))}
              keyboardType="phone-pad"
            />
            {errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}

            {/* Relation chips */}
            <Text style={styles.label}>Relation</Text>
            <View style={styles.chips}>
              {RELATION_OPTIONS.map(rel => (
                <TouchableOpacity
                  key={rel}
                  style={[styles.chip, form.relation === rel && styles.chipActive]}
                  onPress={() => setForm(f => ({...f, relation: rel}))}>
                  <Text
                    style={[
                      styles.chipText,
                      form.relation === rel && styles.chipTextActive,
                    ]}>
                    {rel}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Save button */}
            <TouchableOpacity
              style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
              onPress={handleSave}
              disabled={saving}>
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.saveBtnText}>
                  {editingContact ? 'Save Changes' : 'Add Contact'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const AVATAR_COLORS = ['#7C3AED', '#DC2626', '#2563EB', '#059669', '#D97706'];

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: '#1A1A2E'},
  safe: {flex: 1},
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 8,
  },
  title: {fontSize: 24, fontWeight: '700', color: '#FFFFFF'},
  subtitle: {fontSize: 13, color: '#6B6B8A', marginTop: 2},
  infoBanner: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 4,
    backgroundColor: '#1E2A4A',
    borderRadius: 10,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#3B82F6',
  },
  infoText: {color: '#8BAAD0', fontSize: 13, lineHeight: 18},
  list: {paddingHorizontal: 16, paddingTop: 12, flexGrow: 1},
  card: {
    backgroundColor: '#242438',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#2D2D50',
  },
  cardLeft: {flexDirection: 'row', alignItems: 'center', flex: 1},
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {fontSize: 18, fontWeight: '700', color: '#FFFFFF'},
  cardInfo: {flex: 1},
  contactName: {fontSize: 16, fontWeight: '600', color: '#FFFFFF'},
  contactPhone: {fontSize: 13, color: '#9090B0', marginTop: 2},
  contactRelation: {
    fontSize: 11,
    color: '#6060A0',
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  cardActions: {flexDirection: 'row', gap: 8},
  editBtn: {padding: 8},
  deleteBtn: {padding: 8},
  actionIcon: {fontSize: 16},
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    paddingHorizontal: 40,
  },
  emptyIcon: {fontSize: 48, marginBottom: 16},
  emptyTitle: {fontSize: 18, fontWeight: '600', color: '#FFFFFF', textAlign: 'center'},
  emptySubtitle: {fontSize: 14, color: '#6B6B8A', textAlign: 'center', marginTop: 8},
  addButton: {
    margin: 16,
    marginBottom: 28,
    backgroundColor: '#DC2626',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  addButtonText: {fontSize: 16, fontWeight: '700', color: '#FFFFFF'},
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#1E1E35',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 36,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {fontSize: 20, fontWeight: '700', color: '#FFFFFF'},
  closeBtn: {fontSize: 18, color: '#6B6B8A', padding: 4},
  label: {
    fontSize: 13,
    color: '#9090B0',
    marginBottom: 6,
    marginTop: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: '#2A2A45',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#3A3A60',
    color: '#FFFFFF',
    fontSize: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  inputError: {borderColor: '#DC2626'},
  errorText: {fontSize: 12, color: '#DC2626', marginTop: 4},
  chips: {flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4},
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#2A2A45',
    borderWidth: 1,
    borderColor: '#3A3A60',
  },
  chipActive: {backgroundColor: '#3B0764', borderColor: '#7C3AED'},
  chipText: {fontSize: 13, color: '#9090B0'},
  chipTextActive: {color: '#C084FC', fontWeight: '600'},
  saveBtn: {
    marginTop: 24,
    backgroundColor: '#DC2626',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveBtnDisabled: {opacity: 0.6},
  saveBtnText: {fontSize: 16, fontWeight: '700', color: '#FFFFFF'},
});
