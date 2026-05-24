/**
 * HomeScreen.js — Main Dashboard
 * 
 * Features:
 * - Large SOS emergency button (center)
 * - Quick action buttons: Safety Mode, Fake Call, Nearby Help, Emergency Contacts
 * - Voice Keyword Emergency Trigger
 * - Shake Detection SOS
 * 
 * The SOS button requires a long-press to activate (prevents accidental triggers).
 */

import React, {useState, useRef, useCallback, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Vibration,
  StatusBar,
  SafeAreaView,
  Alert,
  ScrollView,
} from 'react-native';
import {getContacts} from '../services/contactService';
import {triggerSOS} from '../services/sosService';
import {
  startVoiceListener,
  stopVoiceListener,
  getEmergencyKeyword,
} from '../services/voiceService';
import {startShakeDetection, stopShakeDetection} from '../services/shakeService';

const COUNTDOWN_SECONDS = 5;

export default function HomeScreen({navigation}) {
  const [phase, setPhase] = useState('idle'); // idle | counting | sos_active
  const [countdown, setCountdown] = useState(COUNTDOWN_SECONDS);
  const [contactCount, setContactCount] = useState(0);
  const [safetyMode, setSafetyMode] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);
  const [keyword, setKeyword] = useState('');

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const countdownRef = useRef(null);

  // Load contacts count and keyword on screen focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', async () => {
      const contacts = await getContacts();
      setContactCount(contacts.length);
      const kw = await getEmergencyKeyword();
      setKeyword(kw);
    });
    return unsubscribe;
  }, [navigation]);

  // Pulse animation for SOS button
  useEffect(() => {
    if (phase === 'idle') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.08,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ]),
      ).start();
    } else {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
    }
  }, [phase, pulseAnim]);

  // Handle SOS activation
  const handleSOSPress = useCallback(() => {
    if (phase !== 'idle') return;

    if (contactCount === 0) {
      Alert.alert(
        'No Emergency Contacts',
        'Please add at least one emergency contact before using SOS.',
        [
          {text: 'Add Now', onPress: () => navigation.navigate('Contacts')},
          {text: 'Cancel', style: 'cancel'},
        ],
      );
      return;
    }

    // Start countdown
    setPhase('counting');
    let remaining = COUNTDOWN_SECONDS;
    setCountdown(remaining);
    Vibration.vibrate([0, 200, 100, 200]);

    countdownRef.current = setInterval(() => {
      remaining -= 1;
      setCountdown(remaining);
      Vibration.vibrate(100);

      if (remaining <= 0) {
        clearInterval(countdownRef.current);
        countdownRef.current = null;
        activateSOS();
      }
    }, 1000);
  }, [phase, contactCount, navigation]);

  // Fire the SOS
  const activateSOS = async () => {
    setPhase('sos_active');
    Vibration.vibrate([0, 500, 200, 500, 200, 500]);
    await triggerSOS();

    // Reset after 4 seconds
    setTimeout(() => {
      setPhase('idle');
      setCountdown(COUNTDOWN_SECONDS);
    }, 4000);
  };

  // Cancel countdown
  const handleCancel = () => {
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
    setPhase('idle');
    setCountdown(COUNTDOWN_SECONDS);
  };

  // Toggle Safety Mode (enables voice + shake detection)
  const toggleSafetyMode = async () => {
    if (!safetyMode) {
      // Activate safety mode
      setSafetyMode(true);

      // Start shake detection
      startShakeDetection(() => {
        Alert.alert(
          '🆘 Shake Detected!',
          'Emergency SOS triggered by shake detection.',
          [{text: 'OK'}],
        );
        activateSOS();
      });

      Alert.alert(
        'Safety Mode Activated ✅',
        'Shake detection is now active. Shake your phone vigorously to trigger SOS.',
      );
    } else {
      // Deactivate safety mode
      setSafetyMode(false);
      stopShakeDetection();
      if (voiceActive) {
        stopVoiceListener();
        setVoiceActive(false);
      }
      Alert.alert('Safety Mode Deactivated', 'All detection features turned off.');
    }
  };

  // Toggle Voice Keyword Detection
  const toggleVoiceDetection = async () => {
    if (!voiceActive) {
      const kw = await getEmergencyKeyword();
      if (!kw) {
        Alert.alert(
          'No Keyword Set',
          'Please set an emergency keyword in Settings first.',
          [{text: 'Go to Settings', onPress: () => navigation.navigate('Settings')}],
        );
        return;
      }

      setVoiceActive(true);
      startVoiceListener(kw, () => {
        // Keyword detected — trigger SOS
        Alert.alert(
          '🚨 Emergency Trigger Detected!',
          `Voice keyword "${kw}" was recognized. SOS is being activated.`,
          [{text: 'OK'}],
        );
        activateSOS();
      });
    } else {
      setVoiceActive(false);
      stopVoiceListener();
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#1A1A2E" />
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.appName}>SheShield</Text>
            <View style={styles.badges}>
              {safetyMode && (
                <View style={styles.activeBadge}>
                  <Text style={styles.activeBadgeText}>🟢 Safe Mode</Text>
                </View>
              )}
              <View style={styles.contactBadge}>
                <Text style={styles.contactBadgeText}>
                  {contactCount} contacts
                </Text>
              </View>
            </View>
          </View>

          {/* Status */}
          <View style={styles.statusArea}>
            {phase === 'idle' && (
              <Text style={styles.statusText}>
                Long press the SOS button in emergency
              </Text>
            )}
            {phase === 'counting' && (
              <Text style={styles.countingLabel}>
                Sending SOS in {countdown}s…
              </Text>
            )}
            {phase === 'sos_active' && (
              <Text style={styles.activeLabel}>🆘 SOS Activated!</Text>
            )}
          </View>

          {/* SOS Button */}
          <View style={styles.sosArea}>
            <Animated.View
              style={[styles.buttonOuter, {transform: [{scale: pulseAnim}]}]}>
              <TouchableOpacity
                style={[
                  styles.sosButton,
                  phase === 'sos_active' && styles.sosButtonActive,
                  phase === 'counting' && styles.sosButtonCounting,
                ]}
                onLongPress={handleSOSPress}
                delayLongPress={500}
                onPress={() => {
                  if (phase === 'idle') {
                    Vibration.vibrate(50);
                  }
                }}
                activeOpacity={0.85}
                accessibilityLabel="SOS Emergency Button - long press to activate"
                accessibilityRole="button">
                <Text style={styles.sosLabel}>
                  {phase === 'sos_active'
                    ? '🆘'
                    : phase === 'counting'
                    ? countdown.toString()
                    : 'SOS'}
                </Text>
                {phase === 'idle' && (
                  <Text style={styles.sosHint}>Long Press</Text>
                )}
              </TouchableOpacity>
            </Animated.View>
          </View>

          {/* Cancel button during countdown */}
          {phase === 'counting' && (
            <TouchableOpacity style={styles.cancelBtn} onPress={handleCancel}>
              <Text style={styles.cancelText}>✕ Cancel</Text>
            </TouchableOpacity>
          )}

          {/* Quick Action Buttons */}
          {phase === 'idle' && (
            <View style={styles.actionsGrid}>
              {/* Safety Mode Toggle */}
              <TouchableOpacity
                style={[styles.actionCard, safetyMode && styles.actionCardActive]}
                onPress={toggleSafetyMode}>
                <Text style={styles.actionEmoji}>🛡️</Text>
                <Text style={styles.actionLabel}>
                  {safetyMode ? 'Safety ON' : 'Safety Mode'}
                </Text>
              </TouchableOpacity>

              {/* Fake Call */}
              <TouchableOpacity
                style={styles.actionCard}
                onPress={() => navigation.navigate('FakeCall')}>
                <Text style={styles.actionEmoji}>📞</Text>
                <Text style={styles.actionLabel}>Fake Call</Text>
              </TouchableOpacity>

              {/* Nearby Help */}
              <TouchableOpacity
                style={styles.actionCard}
                onPress={() => navigation.navigate('NearbyHelp')}>
                <Text style={styles.actionEmoji}>🏥</Text>
                <Text style={styles.actionLabel}>Nearby Help</Text>
              </TouchableOpacity>

              {/* Voice Trigger */}
              <TouchableOpacity
                style={[styles.actionCard, voiceActive && styles.actionCardActive]}
                onPress={toggleVoiceDetection}>
                <Text style={styles.actionEmoji}>🎤</Text>
                <Text style={styles.actionLabel}>
                  {voiceActive ? 'Voice ON' : 'Voice Trigger'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Voice keyword info */}
          {voiceActive && (
            <View style={styles.voiceInfo}>
              <Text style={styles.voiceInfoText}>
                🎤 Listening for: "{keyword}"
              </Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#1A1A2E',
  },
  safe: {flex: 1},
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingBottom: 20,
  },
  header: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  appName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  badges: {
    flexDirection: 'row',
    gap: 8,
  },
  activeBadge: {
    backgroundColor: '#064E3B',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  activeBadgeText: {
    fontSize: 11,
    color: '#6EE7B7',
    fontWeight: '600',
  },
  contactBadge: {
    backgroundColor: '#2D2D4A',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  contactBadgeText: {
    fontSize: 11,
    color: '#A0A0C0',
  },
  statusArea: {
    marginTop: 24,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  statusText: {
    fontSize: 15,
    color: '#A0A0C0',
    textAlign: 'center',
  },
  countingLabel: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FF4444',
    textAlign: 'center',
  },
  activeLabel: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FF4444',
    textAlign: 'center',
  },
  sosArea: {
    marginTop: 30,
    marginBottom: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonOuter: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(220, 38, 38, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(220, 38, 38, 0.3)',
  },
  sosButton: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#DC2626',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#DC2626',
    shadowOffset: {width: 0, height: 0},
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 12,
  },
  sosButtonActive: {
    backgroundColor: '#991B1B',
  },
  sosButtonCounting: {
    backgroundColor: '#B91C1C',
  },
  sosLabel: {
    fontSize: 40,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 2,
  },
  sosHint: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
  },
  cancelBtn: {
    marginBottom: 16,
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#5A5A8A',
    backgroundColor: '#2A2A45',
  },
  cancelText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 16,
    marginTop: 10,
  },
  actionCard: {
    width: '45%',
    backgroundColor: '#242438',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2D2D50',
  },
  actionCardActive: {
    borderColor: '#10B981',
    backgroundColor: '#1A2E28',
  },
  actionEmoji: {
    fontSize: 28,
    marginBottom: 8,
  },
  actionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  voiceInfo: {
    marginTop: 16,
    backgroundColor: '#1E2A4A',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginHorizontal: 20,
  },
  voiceInfoText: {
    color: '#8BAAD0',
    fontSize: 13,
    textAlign: 'center',
  },
});
