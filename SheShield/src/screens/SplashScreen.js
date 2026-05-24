/**
 * SplashScreen.js — Welcome / Splash Screen
 * 
 * Displays the app logo and name "SheShield" with a modern design.
 * Auto-navigates to Login after 2.5 seconds, or to MainApp if already logged in.
 */

import React, {useEffect, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  StatusBar,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SplashScreen({navigation}) {
  // Animation values for fade-in and scale effect
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    // Start entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    // Check if user is already logged in, then navigate
    const timer = setTimeout(async () => {
      try {
        const user = await AsyncStorage.getItem('@sheshield_user');
        if (user) {
          // User is logged in, go to main app
          navigation.replace('MainApp');
        } else {
          // No user, go to login
          navigation.replace('Login');
        }
      } catch (error) {
        navigation.replace('Login');
      }
    }, 2500);

    return () => clearTimeout(timer);
  }, [navigation, fadeAnim, scaleAnim]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1A1A2E" />
      
      <Animated.View
        style={[
          styles.logoContainer,
          {opacity: fadeAnim, transform: [{scale: scaleAnim}]},
        ]}>
        {/* App Logo - Shield emoji as placeholder */}
        <View style={styles.logoCircle}>
          <Text style={styles.logoEmoji}>🛡️</Text>
        </View>

        {/* App Name */}
        <Text style={styles.appName}>SheShield</Text>
        <Text style={styles.tagline}>Your Safety, Our Priority</Text>
      </Animated.View>

      {/* Bottom text */}
      <Animated.Text style={[styles.footer, {opacity: fadeAnim}]}>
        Women Safety App
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A2E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
  },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(220, 38, 38, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(220, 38, 38, 0.4)',
    marginBottom: 24,
  },
  logoEmoji: {
    fontSize: 56,
  },
  appName: {
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  tagline: {
    fontSize: 16,
    color: '#A0A0C0',
    marginTop: 8,
    letterSpacing: 0.5,
  },
  footer: {
    position: 'absolute',
    bottom: 50,
    fontSize: 13,
    color: '#5A5A7A',
  },
});
