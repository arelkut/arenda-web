import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const COLORS = {
  primaryDark: '#1a1a2e',
  accentBlue: '#4361ee',
  textPrimary: '#1a1a2e',
  textSecondary: '#6b7280',
  bgWhite: '#ffffff',
};

export default function NotificationsScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.empty}>
        <Ionicons name="notifications-outline" size={80} color={COLORS.textSecondary} />
        <Text style={styles.title}>Уведомления</Text>
        <Text style={styles.subtitle}>Здесь будут ваши уведомления</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgWhite,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 24,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
});
