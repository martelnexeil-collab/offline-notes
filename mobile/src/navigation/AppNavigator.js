import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import NotesListScreen from '../screens/NotesListScreen';
import NoteDetailScreen from '../screens/NoteDetailScreen';
import NoteFormScreen from '../screens/NoteFormScreen';
import ProfileScreen from '../screens/ProfileScreen';

const AuthStack = createNativeStackNavigator();
const NotesStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function NotesNavigator() {
  return (
    <NotesStack.Navigator screenOptions={{ headerTintColor: colors.primary }}>
      <NotesStack.Screen name="NotesList" component={NotesListScreen} options={{ title: 'My Notes' }} />
      <NotesStack.Screen name="NoteDetail" component={NoteDetailScreen} options={{ title: 'Note' }} />
      <NotesStack.Screen
        name="NoteForm"
        component={NoteFormScreen}
        options={({ route }) => ({ title: route.params?.clientId ? 'Edit Note' : 'New Note' })}
      />
    </NotesStack.Navigator>
  );
}

const icon = (emoji) => ({ color }) => <Text style={{ fontSize: 20, color }}>{emoji}</Text>;

function MainTabs() {
  return (
    <Tab.Navigator screenOptions={{ tabBarActiveTintColor: colors.primary }}>
      <Tab.Screen
        name="NotesTab"
        component={NotesNavigator}
        options={{ headerShown: false, title: 'Notes', tabBarIcon: icon('📝') }}
      />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarIcon: icon('👤') }} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { user, booting } = useAuth();

  if (booting) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user ? (
        <MainTabs />
      ) : (
        <AuthStack.Navigator screenOptions={{ headerShown: false }}>
          <AuthStack.Screen name="Login" component={LoginScreen} />
          <AuthStack.Screen name="Register" component={RegisterScreen} />
        </AuthStack.Navigator>
      )}
    </NavigationContainer>
  );
}
