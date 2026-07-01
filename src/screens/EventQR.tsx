import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Pressable,
  SafeAreaView,
  ActivityIndicator,
  Linking,
  Alert,
  StyleSheet,
} from 'react-native';
import Material from 'react-native-vector-icons/MaterialIcons';
import QRCode from 'react-native-qrcode-svg';

const BACKEND_URL = 'http://localhost:3000';
const QR_REFRESH_INTERVAL = 30000;

export default function EventQR({ navigation, route }: any) {
  const { userId, qrValue: initialQrValue, saveUrl, event, attendeeName } = route.params;

  const [qrValue, setQrValue] = useState(initialQrValue);
  const [countdown, setCountdown] = useState(30);
  const [refreshing, setRefreshing] = useState(false);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const refreshQR = async () => {
    setRefreshing(true);
    try {
      const response = await fetch(`${BACKEND_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
      const data = await response.json();
      if (data.qrValue) {
        setQrValue(data.qrValue);
        setCountdown(30);
      }
    } catch (err) {
      console.error('QR refresh error:', err);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    countdownRef.current = setInterval(() => {
      setCountdown((prev) => (prev <= 1 ? 30 : prev - 1));
    }, 1000);

    intervalRef.current = setInterval(() => {
      refreshQR();
    }, QR_REFRESH_INTERVAL);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, []);

  const handleAddToWallet = async () => {
    if (!saveUrl) {
      Alert.alert('Error', 'Google Wallet configuration is missing.');
      return;
    }
    try {
      const supported = await Linking.canOpenURL(saveUrl);
      if (supported) {
        await Linking.openURL(saveUrl);
      } else {
        Alert.alert('Error', 'Google Wallet is not supported on this device system.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const countdownColor = countdown > 20 ? '#4CAF50' : countdown > 10 ? '#FF9800' : '#F44336';

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.appBar}>
        <Pressable onPress={() => navigation.popToTop()} style={styles.closeButton}>
          <Material name="close" size={24} color="#0B3158" />
        </Pressable>
        <Text style={styles.appBarTitle}>Your Access Pass</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.content}>
        <Text style={styles.welcomeText}>
          You're registered, {attendeeName?.split(' ')[0] || 'there'}!
        </Text>
        <Text style={styles.eventTitle} numberOfLines={1}>
          {event?.title}
        </Text>

        <View style={styles.qrCard}>
          {refreshing && (
            <View style={styles.overlay}>
              <ActivityIndicator color="#0B3158" size="large" />
            </View>
          )}

          <QRCode value={qrValue || 'loading'} size={210} color="#0B3158" backgroundColor="#FAFBFC" />

          <View style={styles.timerRow}>
            <View style={[styles.dot, { backgroundColor: countdownColor }]} />
            <Text style={[styles.timerText, { color: countdownColor }]}>
              Refreshes in {countdown}s
            </Text>
          </View>
        </View>

        <Pressable onPress={handleAddToWallet} style={styles.walletButton}>
          <Text style={styles.walletButtonText}>Add to Google Wallet</Text>
        </Pressable>

        <Pressable onPress={() => navigation.popToTop()} style={styles.homeButton}>
          <Text style={styles.homeButtonText}>Return Home</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  closeButton: {
    padding: 4,
  },
  appBarTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0B3158',
    textAlign: 'center',
    flex: 1,
  },
  placeholder: {
    width: 32,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  welcomeText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#0B3158',
    marginBottom: 4,
    textAlign: 'center',
  },
  eventTitle: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 24,
    textAlign: 'center',
  },
  qrCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    width: '100%',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 20,
    position: 'relative',
  },
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(249, 250, 251, 0.9)',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  timerText: {
    fontSize: 12,
    fontWeight: '500',
  },
  walletButton: {
    backgroundColor: '#1A73E8',
    borderRadius: 12,
    paddingVertical: 14,
    width: '100%',
    alignItems: 'center',
    marginBottom: 12,
  },
  walletButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
  homeButton: {
    paddingVertical: 8,
  },
  homeButtonText: {
    color: '#6B7280',
    fontSize: 14,
  },
});