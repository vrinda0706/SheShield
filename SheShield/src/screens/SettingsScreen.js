/**
 * SettingsScreen.js — Profile & Settings
 * 
 * Features:
 * - Update emergency keyword for voice trigger
 * - Toggle safety mode
 * - View/manage user profile
 * - Logout functionality
 * - App information
 */

import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ScrollView,
  StatusBar,
  SafeAreaView,
  Switch,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {getEmergencyKeyword, saveEmergencyKeyword} from '../services/voiceService';

export default function SettingsScreen({navigation}) {
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [keyword, setKeyword] = useState('');
  const [newKeyword, setNewKeyword] = useState('');
  const [editingKeyword, setEditingKeyword] = useState(false);
  const [safetyMode, setSafetyMode] = useState(false);

  // Load user data and settings
  const loadData = useCallback(async () => {
    try {
      // Load user info
      const userData = await AsyncStorage.getItem('@sheshield_user');
      if (userData) {
        const user = JSON.parse(userData);
        setUserName(user.name || '');
        setUserEmail(user.email || '');
      }

      // Load emergency keyword
      const kw = await getEmergencyKeyword();
      setKeyword(kw);
      setNewKeyword(kw);
    } catch (error) {
      console.error('[Settings] Load error:', error);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Save emergency keyword
  const handleSaveKeyword = async () => {
    if (!newKeyword.trim()) {
      Alert.alert('Error', 'Please enter a keyword or phrase');
      return;
    }

    await saveEmergencyKeyword(newKeyword.trim());
    setKeyword(newKeyword.trim());
    setEditingKeyword(false);
    Alert.alert('Saved ✅', `Emergency keyword set to: "${newKeyword.trim()}"`);
  };

  // Handle logout
  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem('@sheshield_user');
            // Navigate to login screen
            navigation.getParent()?.reset({
              index: 0,
              routes: [{name: 'Login'}],
            });
          },
        },
      ],
    );
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#1A1A2E" />
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.pageTitle}>Profile & Settings</Text>

          {/* User Profile Card */}
          <View style={styles.profileCard}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>
                {userName ? userName.charAt(0).toUpperCase() : '?'}
              </Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{userName || 'User'}</Text>
              <Text style={styles.profileEmail}>{userEmail || 'No email'}</Text>
            </View>
          </View>

          {/* ── Voice Keyword Section ── */}
          <Text style={styles.sectionHeader}>Voice Emergency Trigger</Text>
          <View style={styles.card}>
            <Text style={styles.cardDescription}>
              Set a keyword/phrase that will trigger SOS when spoken while voice
              detection is active.
            </Text>

            <View style={styles.keywordDisplay}>
              <Text style={styles.keywordLabel}>Current Keyword:</Text>
              <Text style={styles.keywordValue}>
                {keyword ? `"${keyword}"` : 'Not set'}
              </Text>
            </View>

            {editingKeyword ? (
              <View style={styles.editSection}>
                <TextInput
                  style={styles.input}
                  placeholder='e.g. "Help Me" or "Save Me"'
                  placeholderTextColor="#6B6B8A"
                  value={newKeyword}
                  onChangeText={setNewKeyword}
                  autoCapitalize="none"
                />
                <View style={styles.editButtons}>
                  <TouchableOpacity
                    style={styles.cancelEditBtn}
                    onPress={() => {
                      setEditingKeyword(false);
                      setNewKeyword(keyword);
                    }}>
                    <Text style={styles.cancelEditText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.saveKeywordBtn}
                    onPress={handleSaveKeyword}>
                    <Text style={styles.saveKeywordText}>Save</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.editKeywordBtn}
                onPress={() => setEditingKeyword(true)}>
                <Text style={styles.editKeywordText}>
                  {keyword ? 'Change Keyword' : 'Set Keyword'}
                </Text>
              </TouchableOpacity>
            )}

            <Text style={styles.tipText}>
              💡 Tip: Choose a phrase you can say naturally in an emergency,
              like "Help Me" or "Call Police"
            </Text>
          </View>

          {/* ── Safety Settings ── */}
          <Text style={styles.sectionHeader}>Safety Settings</Text>
          <View style={styles.card}>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingTitle}>Shake Detection</Text>
                <Text style={styles.settingDesc}>
                  Trigger SOS by shaking phone vigorously
                </Text>
              </View>
              <Switch
                value={safetyMode}
                onValueChange={setSafetyMode}
                trackColor={{false: '#3A3A60', true: '#DC2626'}}
                thumbColor={safetyMode ? '#FFFFFF' : '#9090B0'}
              />
            </View>
          </View>

          {/* ── How It Works ── */}
          <Text style={styles.sectionHeader}>How SOS Works</Text>
          <View style={styles.card}>
            {[
              ['1️⃣', 'Long press SOS button or use voice/shake trigger'],
              ['2️⃣', '5-second countdown starts (can be cancelled)'],
              ['3️⃣', 'SMS with your location sent to emergency contacts'],
              ['4️⃣', 'Emergency call to 112 is initiated'],
            ].map(([icon, text], index) => (
              <View key={index} style={styles.stepRow}>
                <Text style={styles.stepIcon}>{icon}</Text>
                <Text style={styles.stepText}>{text}</Text>
              </View>
            ))}
          </View>

          {/* ── About Section ── */}
          <Text style={styles.sectionHeader}>About</Text>
          <View style={styles.card}>
            {[
              ['App Name', 'SheShield'],
              ['Version', '1.0.0'],
              ['Emergency Number', '112 (India)'],
              ['Max Contacts', '5'],
              ['Project', 'FSE College Evaluation'],
            ].map(([key, val]) => (
              <View key={key} style={styles.infoRow}>
                <Text style={styles.infoKey}>{key}</Text>
                <Text style={styles.infoVal}>{val}</Text>
              </View>
            ))}
          </View>

          {/* Logout Button */}
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutText}>🚪 Logout</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: '#1A1A2E'},
  safe: {flex: 1},
  scroll: {padding: 20, paddingBottom: 40},
  pageTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 20,
  },
  // Profile card
  profileCard: {
    backgroundColor: '#242438',
    borderRadius: 14,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#2D2D50',
  },
  avatarCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#7C3AED',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {fontSize: 24, fontWeight: '700', color: '#FFFFFF'},
  profileInfo: {flex: 1},
  profileName: {fontSize: 18, fontWeight: '600', color: '#FFFFFF'},
  profileEmail: {fontSize: 13, color: '#6B6B8A', marginTop: 2},
  // Section headers
  sectionHeader: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B6B8A',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
    marginTop: 4,
  },
  // Cards
  card: {
    backgroundColor: '#242438',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#2D2D50',
  },
  cardDescription: {
    fontSize: 13,
    color: '#9090B0',
    lineHeight: 18,
    marginBottom: 12,
  },
  // Keyword
  keywordDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  keywordLabel: {fontSize: 13, color: '#6B6B8A'},
  keywordValue: {fontSize: 15, fontWeight: '600', color: '#DC2626'},
  editSection: {marginTop: 8},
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
  editButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 12,
  },
  cancelEditBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#3A3A60',
  },
  cancelEditText: {color: '#9090B0', fontSize: 14},
  saveKeywordBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#DC2626',
  },
  saveKeywordText: {color: '#FFFFFF', fontSize: 14, fontWeight: '600'},
  editKeywordBtn: {
    backgroundColor: '#1E2A4A',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  editKeywordText: {color: '#8BAAD0', fontSize: 14, fontWeight: '600'},
  tipText: {
    fontSize: 12,
    color: '#6B6B8A',
    marginTop: 12,
    lineHeight: 16,
  },
  // Settings row
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingInfo: {flex: 1, marginRight: 12},
  settingTitle: {fontSize: 16, fontWeight: '600', color: '#FFFFFF'},
  settingDesc: {fontSize: 12, color: '#6B6B8A', marginTop: 2},
  // Steps
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
    gap: 10,
  },
  stepIcon: {fontSize: 16},
  stepText: {fontSize: 13, color: '#9090B0', flex: 1, lineHeight: 18},
  // Info rows
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#2D2D50',
  },
  infoKey: {fontSize: 14, color: '#9090B0'},
  infoVal: {fontSize: 14, color: '#FFFFFF', fontWeight: '500'},
  // Logout
  logoutBtn: {
    marginTop: 8,
    borderWidth: 1.5,
    borderColor: '#DC2626',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  logoutText: {color: '#DC2626', fontSize: 15, fontWeight: '600'},
});
