/**
 * AppNavigator.js — Main Navigation Setup
 * 
 * Uses React Navigation with a Stack navigator for auth flow
 * and a Bottom Tab navigator for the main app screens.
 */

import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {Text} from 'react-native';

// Screens
import SplashScreen from '../screens/SplashScreen';
import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';
import HomeScreen from '../screens/HomeScreen';
import ContactsScreen from '../screens/ContactsScreen';
import NearbyHelpScreen from '../screens/NearbyHelpScreen';
import FakeCallScreen from '../screens/FakeCallScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Tab icon component using emoji (no external icon library needed)
function TabIcon({emoji, focused}) {
  return (
    <Text style={{fontSize: focused ? 22 : 18, opacity: focused ? 1 : 0.6}}>
      {emoji}
    </Text>
  );
}

// Bottom Tab Navigator — Main app screens after login
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#1A1A2E',
          borderTopColor: '#2A2A4A',
          borderTopWidth: 1,
          height: 64,
          paddingBottom: 10,
          paddingTop: 6,
        },
        tabBarActiveTintColor: '#DC2626',
        tabBarInactiveTintColor: '#5A5A8A',
        tabBarLabelStyle: {fontSize: 11, fontWeight: '600'},
      }}>
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'SOS',
          tabBarIcon: ({focused}) => <TabIcon emoji="🆘" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Contacts"
        component={ContactsScreen}
        options={{
          tabBarLabel: 'Contacts',
          tabBarIcon: ({focused}) => <TabIcon emoji="👥" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="NearbyHelp"
        component={NearbyHelpScreen}
        options={{
          tabBarLabel: 'Nearby',
          tabBarIcon: ({focused}) => <TabIcon emoji="📍" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({focused}) => <TabIcon emoji="⚙️" focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
}

// Main Stack Navigator — handles auth flow and full-screen modals
export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{headerShown: false}}
        initialRouteName="Splash">
        {/* Auth Flow */}
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Signup" component={SignupScreen} />
        
        {/* Main App */}
        <Stack.Screen name="MainApp" component={MainTabs} />
        
        {/* Full-screen modals */}
        <Stack.Screen
          name="FakeCall"
          component={FakeCallScreen}
          options={{animation: 'fade'}}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
