/**
 * FakeCallScreen.js — Fake Incoming Call UI
 * 
 * Creates a realistic fake incoming call screen to help users
 * escape uncomfortable situations.
 * 
 * Features:
 * - Realistic incoming call UI
 * - Caller name display
 * - Accept/Reject buttons
 * - Vibration simulation of ringtone
 * - Auto-dismiss after accepting
 */

import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Vibration,
  StatusBar,
  Animated,
} from 'react-native';

export default function FakeCallScreen({navigation}) {
  const [callState, setCallState] = useState('ringing'); // ringing | answered | ended
  const [callDuration, setCallDuration] = useState(0);
  const ringAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const timerRef = useRef(null);

  // Simulate ringtone vibration pattern
  useEffect(() => {
    if (callState === 'ringing') {
      // Vibrate in a pattern to simulate ringtone
      const vibrationPattern = [0, 1000, 500, 1000, 500, 1000, 500];
      Vibration.vibrate(vibrationPattern, true); // repeat

      // Animate the ring icon
      Animated.loop(
        Animated.sequence([
          Animated.timing(ringAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(ringAnim, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
        ]),
      ).start();

      // Slide up animation for buttons
      Animated.spring(slideAnim, {
        toValue: 1,
        friction: 8,
        useNativeDriver: true,
      }).start();
    }

    return () => {
      Vibration.cancel();
      ringAnim.stopAnimation();
    };
  }, [callState, ringAnim, slideAnim]);

  // Call duration timer when answered
  useEffect(() => {
    if (callState === 'answered') {
      timerRef.current = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [callState]);

  // Accept the fake call
  const handleAccept = () => {
    Vibration.cancel();
    setCallState('answered');
  };

  // Reject / End the call
  const handleReject = () => {
    Vibration.cancel();
    if (timerRef.current) clearInterval(timerRef.current);
    setCallState('ended');
    // Go back after a short delay
    setTimeout(() => {
      navigation.goBack();
    }, 800);
  };

  // Format duration as MM:SS
  const formatDuration = seconds => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Ring animation rotation
  const ringRotation = ringAnim.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: ['0deg', '-15deg', '0deg', '15deg', '0deg'],
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />

      {/* Top section - Caller info */}
      <View style={styles.callerSection}>
        {callState === 'ringing' && (
          <Animated.Text
            style={[styles.ringIcon, {transform: [{rotate: ringRotation}]}]}>
            📞
          </Animated.Text>
        )}

        {callState === 'answered' && (
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>M</Text>
          </View>
        )}

        <Text style={styles.callerName}>Mom</Text>

        {callState === 'ringing' && (
          <Text style={styles.callStatus}>Incoming Call...</Text>
        )}
        {callState === 'answered' && (
          <Text style={styles.callDuration}>
            {formatDuration(callDuration)}
          </Text>
        )}
        {callState === 'ended' && (
          <Text style={styles.callEnded}>Call Ended</Text>
        )}

        <Text style={styles.phoneNumber}>+91 98765 43210</Text>
      </View>

      {/* Bottom section - Action buttons */}
      {callState === 'ringing' && (
        <Animated.View
          style={[
            styles.buttonsSection,
            {
              transform: [
                {
                  translateY: slideAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [100, 0],
                  }),
                },
              ],
            },
          ]}>
          {/* Reject Button */}
          <TouchableOpacity
            style={[styles.callButton, styles.rejectButton]}
            onPress={handleReject}>
            <Text style={styles.buttonEmoji}>📵</Text>
            <Text style={styles.buttonLabel}>Decline</Text>
          </TouchableOpacity>

          {/* Accept Button */}
          <TouchableOpacity
            style={[styles.callButton, styles.acceptButton]}
            onPress={handleAccept}>
            <Text style={styles.buttonEmoji}>📞</Text>
            <Text style={styles.buttonLabel}>Accept</Text>
          </TouchableOpacity>
        </Animated.View>
      )}

      {/* During call - End button */}
      {callState === 'answered' && (
        <View style={styles.inCallSection}>
          <View style={styles.inCallActions}>
            <View style={styles.inCallBtn}>
              <Text style={styles.inCallIcon}>🔇</Text>
              <Text style={styles.inCallLabel}>Mute</Text>
            </View>
            <View style={styles.inCallBtn}>
              <Text style={styles.inCallIcon}>🔊</Text>
              <Text style={styles.inCallLabel}>Speaker</Text>
            </View>
            <View style={styles.inCallBtn}>
              <Text style={styles.inCallIcon}>⌨️</Text>
              <Text style={styles.inCallLabel}>Keypad</Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.callButton, styles.endButton]}
            onPress={handleReject}>
            <Text style={styles.buttonEmoji}>📵</Text>
            <Text style={styles.buttonLabel}>End Call</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Swipe hint for ringing state */}
      {callState === 'ringing' && (
        <Text style={styles.hint}>
          This is a fake call to help you leave safely
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A1A',
    justifyContent: 'space-between',
    paddingVertical: 60,
  },
  callerSection: {
    alignItems: 'center',
    paddingTop: 60,
  },
  ringIcon: {
    fontSize: 48,
    marginBottom: 20,
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#7C3AED',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  callerName: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  callStatus: {
    fontSize: 16,
    color: '#10B981',
    fontWeight: '500',
  },
  callDuration: {
    fontSize: 18,
    color: '#A0A0C0',
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  callEnded: {
    fontSize: 16,
    color: '#EF4444',
    fontWeight: '500',
  },
  phoneNumber: {
    fontSize: 14,
    color: '#6B6B8A',
    marginTop: 8,
  },
  buttonsSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 40,
    paddingBottom: 40,
  },
  callButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rejectButton: {
    backgroundColor: '#DC2626',
  },
  acceptButton: {
    backgroundColor: '#10B981',
  },
  endButton: {
    backgroundColor: '#DC2626',
    alignSelf: 'center',
  },
  buttonEmoji: {
    fontSize: 28,
  },
  buttonLabel: {
    fontSize: 11,
    color: '#FFFFFF',
    marginTop: 4,
    fontWeight: '600',
  },
  inCallSection: {
    alignItems: 'center',
    paddingBottom: 40,
  },
  inCallActions: {
    flexDirection: 'row',
    gap: 40,
    marginBottom: 40,
  },
  inCallBtn: {
    alignItems: 'center',
  },
  inCallIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  inCallLabel: {
    fontSize: 11,
    color: '#9090B0',
  },
  hint: {
    textAlign: 'center',
    fontSize: 12,
    color: '#4A4A6A',
    paddingHorizontal: 40,
  },
});
