import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const COLORS = {
  sage: '#B2C4B2',
  cream: '#F7F5F2',
  charcoal: '#4A4A4A',
  white: '#FFFFFF',
};

export default function HelpScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.charcoal} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Help & FAQs</Text>
        <View style={styles.headerPlaceholder} />
      </View>
      <View style={styles.content}>
        <Ionicons name="help-circle-outline" size={80} color={COLORS.charcoal} opacity={0.3} />
        <Text style={styles.title}>Help & FAQs</Text>
        <Text style={styles.subtitle}>Help resources coming soon</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.charcoal,
  },
  headerPlaceholder: {
    width: 40,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: COLORS.charcoal,
    marginTop: 20,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.charcoal,
    opacity: 0.6,
    textAlign: 'center',
  },
});
