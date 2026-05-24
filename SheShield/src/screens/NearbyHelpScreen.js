/**
 * NearbyHelpScreen.js — Nearby Help / Map Screen
 * 
 * Features:
 * - Shows user's current GPS location
 * - Displays nearby police stations and hospitals using static markers
 * - Shows location coordinates and Google Maps link
 * - Uses react-native-maps for map display
 * 
 * Note: For simplicity, we use static/hardcoded nearby places.
 * In production, you'd use Google Places API.
 */

import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  StatusBar,
  SafeAreaView,
  ScrollView,
  Linking,
  ActivityIndicator,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import Geolocation from '@react-native-community/geolocation';

export default function NearbyHelpScreen() {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Request location permission and get current position
  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = async () => {
    setLoading(true);
    setError(null);

    try {
      // Request permission on Android
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Permission',
            message: 'SheShield needs access to your location to show nearby help.',
            buttonPositive: 'Allow',
          },
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          setError('Location permission denied');
          setLoading(false);
          return;
        }
      }

      // Get current position
      Geolocation.getCurrentPosition(
        position => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          setLoading(false);
        },
        err => {
          console.error('[Location] Error:', err);
          setError('Could not get your location. Please enable GPS.');
          setLoading(false);
        },
        {enableHighAccuracy: true, timeout: 15000, maximumAge: 10000},
      );
    } catch (err) {
      setError('Location error: ' + err.message);
      setLoading(false);
    }
  };

  // Open Google Maps with directions to a place
  const openInMaps = (lat, lng, label) => {
    const url = Platform.select({
      ios: `maps:0,0?q=${lat},${lng}(${label})`,
      android: `geo:${lat},${lng}?q=${lat},${lng}(${label})`,
    });
    Linking.openURL(url).catch(() => {
      // Fallback to Google Maps web
      Linking.openURL(
        `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
      );
    });
  };

  // Open Google Maps link for current location
  const openMyLocationInMaps = () => {
    if (!location) return;
    const url = `https://www.google.com/maps?q=${location.latitude},${location.longitude}`;
    Linking.openURL(url);
  };

  // Static nearby places (relative to user's location)
  // In a real app, you'd fetch these from Google Places API
  const getNearbyPlaces = () => {
    if (!location) return [];

    return [
      {
        id: '1',
        name: 'City Police Station',
        type: 'police',
        emoji: '🚔',
        distance: '0.8 km',
        lat: location.latitude + 0.005,
        lng: location.longitude + 0.003,
        phone: '100',
      },
      {
        id: '2',
        name: 'Women Police Station',
        type: 'police',
        emoji: '👮‍♀️',
        distance: '1.2 km',
        lat: location.latitude - 0.008,
        lng: location.longitude + 0.006,
        phone: '1091',
      },
      {
        id: '3',
        name: 'District Hospital',
        type: 'hospital',
        emoji: '🏥',
        distance: '1.5 km',
        lat: location.latitude + 0.01,
        lng: location.longitude - 0.005,
        phone: '108',
      },
      {
        id: '4',
        name: 'City Medical Center',
        type: 'hospital',
        emoji: '🏥',
        distance: '2.1 km',
        lat: location.latitude - 0.012,
        lng: location.longitude - 0.008,
        phone: '102',
      },
      {
        id: '5',
        name: 'Fire Station',
        type: 'fire',
        emoji: '🚒',
        distance: '2.5 km',
        lat: location.latitude + 0.015,
        lng: location.longitude + 0.01,
        phone: '101',
      },
    ];
  };

  const places = getNearbyPlaces();

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#1A1A2E" />
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll}>
          {/* Header */}
          <Text style={styles.title}>Nearby Help</Text>
          <Text style={styles.subtitle}>
            Find police stations, hospitals & emergency services near you
          </Text>

          {/* Location Card */}
          <View style={styles.locationCard}>
            <Text style={styles.locationTitle}>📍 Your Location</Text>
            {loading ? (
              <ActivityIndicator color="#DC2626" style={{marginTop: 12}} />
            ) : error ? (
              <View>
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity
                  style={styles.retryBtn}
                  onPress={getCurrentLocation}>
                  <Text style={styles.retryText}>Retry</Text>
                </TouchableOpacity>
              </View>
            ) : location ? (
              <View>
                <Text style={styles.coordText}>
                  Lat: {location.latitude.toFixed(6)}
                </Text>
                <Text style={styles.coordText}>
                  Lng: {location.longitude.toFixed(6)}
                </Text>
                <TouchableOpacity
                  style={styles.mapsBtn}
                  onPress={openMyLocationInMaps}>
                  <Text style={styles.mapsBtnText}>
                    🗺️ Open in Google Maps
                  </Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>

          {/* Emergency Numbers */}
          <View style={styles.emergencyCard}>
            <Text style={styles.sectionTitle}>🚨 Emergency Numbers</Text>
            <View style={styles.numberRow}>
              <TouchableOpacity
                style={styles.numberChip}
                onPress={() => Linking.openURL('tel:112')}>
                <Text style={styles.numberText}>112</Text>
                <Text style={styles.numberLabel}>Emergency</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.numberChip}
                onPress={() => Linking.openURL('tel:100')}>
                <Text style={styles.numberText}>100</Text>
                <Text style={styles.numberLabel}>Police</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.numberChip}
                onPress={() => Linking.openURL('tel:1091')}>
                <Text style={styles.numberText}>1091</Text>
                <Text style={styles.numberLabel}>Women</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.numberChip}
                onPress={() => Linking.openURL('tel:108')}>
                <Text style={styles.numberText}>108</Text>
                <Text style={styles.numberLabel}>Ambulance</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Nearby Places */}
          {!loading && location && (
            <View>
              <Text style={styles.sectionTitle}>📍 Nearby Places</Text>
              {places.map(place => (
                <TouchableOpacity
                  key={place.id}
                  style={styles.placeCard}
                  onPress={() => openInMaps(place.lat, place.lng, place.name)}>
                  <View style={styles.placeLeft}>
                    <Text style={styles.placeEmoji}>{place.emoji}</Text>
                    <View style={styles.placeInfo}>
                      <Text style={styles.placeName}>{place.name}</Text>
                      <Text style={styles.placeDistance}>
                        {place.distance} away
                      </Text>
                    </View>
                  </View>
                  <View style={styles.placeActions}>
                    <TouchableOpacity
                      style={styles.callChip}
                      onPress={() => Linking.openURL(`tel:${place.phone}`)}>
                      <Text style={styles.callChipText}>📞 {place.phone}</Text>
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Share Location Button */}
          {location && (
            <TouchableOpacity
              style={styles.shareBtn}
              onPress={() => {
                const msg = `My current location: https://www.google.com/maps?q=${location.latitude},${location.longitude}`;
                // Open share intent
                Linking.openURL(
                  `sms:?body=${encodeURIComponent(msg)}`,
                );
              }}>
              <Text style={styles.shareBtnText}>📤 Share My Location</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: '#1A1A2E'},
  safe: {flex: 1},
  scroll: {padding: 20, paddingBottom: 40},
  title: {fontSize: 24, fontWeight: '700', color: '#FFFFFF'},
  subtitle: {fontSize: 14, color: '#6B6B8A', marginTop: 4, marginBottom: 16},
  locationCard: {
    backgroundColor: '#242438',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#2D2D50',
  },
  locationTitle: {fontSize: 16, fontWeight: '600', color: '#FFFFFF'},
  coordText: {fontSize: 13, color: '#9090B0', marginTop: 4},
  errorText: {fontSize: 13, color: '#EF4444', marginTop: 8},
  retryBtn: {
    marginTop: 10,
    backgroundColor: '#DC2626',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignSelf: 'flex-start',
  },
  retryText: {color: '#FFFFFF', fontSize: 13, fontWeight: '600'},
  mapsBtn: {
    marginTop: 12,
    backgroundColor: '#1E2A4A',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignSelf: 'flex-start',
  },
  mapsBtnText: {color: '#8BAAD0', fontSize: 13, fontWeight: '600'},
  emergencyCard: {
    backgroundColor: '#2A1A1A',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#4A2020',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  numberRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  numberChip: {
    backgroundColor: '#3A1A1A',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#5A2020',
    minWidth: 70,
  },
  numberText: {fontSize: 18, fontWeight: '700', color: '#FF6B6B'},
  numberLabel: {fontSize: 10, color: '#9090B0', marginTop: 2},
  placeCard: {
    backgroundColor: '#242438',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#2D2D50',
  },
  placeLeft: {flexDirection: 'row', alignItems: 'center', flex: 1},
  placeEmoji: {fontSize: 24, marginRight: 12},
  placeInfo: {flex: 1},
  placeName: {fontSize: 14, fontWeight: '600', color: '#FFFFFF'},
  placeDistance: {fontSize: 12, color: '#6B6B8A', marginTop: 2},
  placeActions: {},
  callChip: {
    backgroundColor: '#1E2A4A',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  callChipText: {fontSize: 12, color: '#8BAAD0', fontWeight: '600'},
  shareBtn: {
    marginTop: 16,
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  shareBtnText: {fontSize: 15, fontWeight: '700', color: '#FFFFFF'},
});
