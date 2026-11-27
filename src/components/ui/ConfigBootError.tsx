/**
 * Cold-start config failure screen.
 *
 * This is the ONE place that uses literal colours: it renders when `/config`
 * failed AND there is no cached config, so there is no theme to read from yet.
 * It uses the brand teal directly so the very first screen still looks like
 * Tapza, then hands control back once a retry succeeds.
 */
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';

const BRAND = {
  bg: '#F5F8F7',
  primary: '#0F7A6B',
  text: '#0B1A17',
  sub: '#5C6B67',
  onPrimary: '#FFFFFF',
};

export function ConfigBootError({ onRetry }: { onRetry: () => void }): React.ReactElement {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.badge}>
        <Text style={styles.badgeText}>!</Text>
      </View>
      <Text style={styles.title}>We couldn&apos;t reach Tapza Care</Text>
      <Text style={styles.body}>
        Please check your internet connection and try again.
      </Text>
      <Pressable
        onPress={onRetry}
        accessibilityRole="button"
        accessibilityLabel="Try again"
        style={styles.button}
        hitSlop={8}
      >
        <Text style={styles.buttonText}>Try again</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BRAND.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  badge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: BRAND.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  badgeText: { color: BRAND.onPrimary, fontSize: 36, fontWeight: '700' },
  title: {
    color: BRAND.text,
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  body: {
    color: BRAND.sub,
    fontSize: 15,
    textAlign: 'center',
    maxWidth: 300,
    marginBottom: 24,
  },
  button: {
    backgroundColor: BRAND.primary,
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 16,
    minHeight: 44,
    justifyContent: 'center',
  },
  buttonText: { color: BRAND.onPrimary, fontSize: 17, fontWeight: '600' },
});
