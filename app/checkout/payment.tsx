import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const COLORS = {
  sage: '#B2C4B2',
  cream: '#F7F5F2',
  charcoal: '#4A4A4A',
  coral: '#E57373',
  white: '#FFFFFF',
};

export default function PaymentScreen() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const formatCardNumber = (text: string) => {
    const cleaned = text.replace(/\s/g, '');
    const chunks = cleaned.match(/.{1,4}/g);
    return chunks ? chunks.join(' ') : cleaned;
  };

  const formatExpiryDate = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length >= 2) {
      return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}`;
    }
    return cleaned;
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    const cardNumberClean = formData.cardNumber.replace(/\s/g, '');
    if (!cardNumberClean) {
      newErrors.cardNumber = 'Card number is required';
    } else if (cardNumberClean.length < 13 || cardNumberClean.length > 19) {
      newErrors.cardNumber = 'Invalid card number';
    }

    if (!formData.expiryDate) {
      newErrors.expiryDate = 'Expiry date is required';
    } else if (!/^\d{2}\/\d{2}$/.test(formData.expiryDate)) {
      newErrors.expiryDate = 'Invalid format (MM/YY)';
    }

    if (!formData.cvv) {
      newErrors.cvv = 'CVV is required';
    } else if (formData.cvv.length < 3 || formData.cvv.length > 4) {
      newErrors.cvv = 'Invalid CVV';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleContinue = async () => {
    if (validateForm()) {
      await AsyncStorage.setItem(
        '@checkout_payment',
        JSON.stringify(formData)
      );
      router.push('/checkout/review');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.charcoal} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payment</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Progress Indicator */}
          <View style={styles.progressContainer}>
            <View style={[styles.progressDot, styles.progressDotComplete]} />
            <View style={[styles.progressLine, styles.progressLineComplete]} />
            <View style={styles.progressDot} />
            <View style={styles.progressLine} />
            <View style={[styles.progressDot, styles.progressDotInactive]} />
          </View>
          <Text style={styles.stepText}>Step 2 of 3</Text>

          <View style={styles.formContainer}>
            <Text style={styles.sectionTitle}>Payment Information</Text>
            <Text style={styles.sectionSubtitle}>
              Enter your card details securely
            </Text>

            {/* Payment Provider Icons */}
            <View style={styles.paymentProviders}>
              <View style={styles.providerBadge}>
                <Text style={styles.providerText}>VISA</Text>
              </View>
              <View style={styles.providerBadge}>
                <Text style={styles.providerText}>Mastercard</Text>
              </View>
              <View style={styles.providerBadge}>
                <Text style={styles.providerText}>AMEX</Text>
              </View>
            </View>

            {/* Card Number */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Card Number</Text>
              <TextInput
                style={[styles.input, errors.cardNumber && styles.inputError]}
                value={formData.cardNumber}
                onChangeText={(text) => {
                  const formatted = formatCardNumber(text.replace(/\D/g, ''));
                  if (formatted.replace(/\s/g, '').length <= 19) {
                    setFormData({ ...formData, cardNumber: formatted });
                    if (errors.cardNumber) {
                      setErrors({ ...errors, cardNumber: '' });
                    }
                  }
                }}
                placeholder="1234 5678 9012 3456"
                placeholderTextColor={`${COLORS.charcoal}80`}
                keyboardType="number-pad"
                maxLength={23}
              />
              {errors.cardNumber && (
                <Text style={styles.errorText}>{errors.cardNumber}</Text>
              )}
            </View>

            {/* Expiry and CVV */}
            <View style={styles.row}>
              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Text style={styles.label}>Expiry Date</Text>
                <TextInput
                  style={[styles.input, errors.expiryDate && styles.inputError]}
                  value={formData.expiryDate}
                  onChangeText={(text) => {
                    const formatted = formatExpiryDate(text);
                    if (formatted.replace(/\D/g, '').length <= 4) {
                      setFormData({ ...formData, expiryDate: formatted });
                      if (errors.expiryDate) {
                        setErrors({ ...errors, expiryDate: '' });
                      }
                    }
                  }}
                  placeholder="MM/YY"
                  placeholderTextColor={`${COLORS.charcoal}80`}
                  keyboardType="number-pad"
                  maxLength={5}
                />
                {errors.expiryDate && (
                  <Text style={styles.errorText}>{errors.expiryDate}</Text>
                )}
              </View>

              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Text style={styles.label}>CVV</Text>
                <TextInput
                  style={[styles.input, errors.cvv && styles.inputError]}
                  value={formData.cvv}
                  onChangeText={(text) => {
                    const cleaned = text.replace(/\D/g, '');
                    if (cleaned.length <= 4) {
                      setFormData({ ...formData, cvv: cleaned });
                      if (errors.cvv) {
                        setErrors({ ...errors, cvv: '' });
                      }
                    }
                  }}
                  placeholder="123"
                  placeholderTextColor={`${COLORS.charcoal}80`}
                  keyboardType="number-pad"
                  maxLength={4}
                  secureTextEntry
                />
                {errors.cvv && (
                  <Text style={styles.errorText}>{errors.cvv}</Text>
                )}
              </View>
            </View>

            <View style={styles.secureBox}>
              <Ionicons name="shield-checkmark" size={20} color={COLORS.sage} />
              <Text style={styles.secureText}>
                Your payment information is encrypted and secure
              </Text>
            </View>
          </View>
        </ScrollView>

        <View style={styles.bottomContainer}>
          <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
            <Text style={styles.continueButtonText}>Review Order</Text>
            <Ionicons name="arrow-forward" size={20} color={COLORS.charcoal} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  progressDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.sage,
  },
  progressDotComplete: {
    backgroundColor: COLORS.sage,
  },
  progressDotInactive: {
    backgroundColor: COLORS.cream,
    borderWidth: 2,
    borderColor: COLORS.sage,
  },
  progressLine: {
    width: 40,
    height: 2,
    backgroundColor: COLORS.sage,
    opacity: 0.3,
  },
  progressLineComplete: {
    opacity: 1,
  },
  stepText: {
    textAlign: 'center',
    fontSize: 13,
    color: COLORS.charcoal,
    opacity: 0.6,
    marginBottom: 24,
  },
  formContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: COLORS.charcoal,
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: COLORS.charcoal,
    opacity: 0.6,
    marginBottom: 20,
  },
  paymentProviders: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  providerBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: COLORS.cream,
    borderRadius: 8,
  },
  providerText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.charcoal,
    letterSpacing: 0.5,
  },
  inputContainer: {
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfWidth: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.charcoal,
    marginBottom: 8,
  },
  input: {
    backgroundColor: COLORS.cream,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: COLORS.charcoal,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  inputError: {
    borderColor: COLORS.coral,
  },
  errorText: {
    fontSize: 12,
    color: COLORS.coral,
    marginTop: 6,
    marginLeft: 4,
  },
  secureBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.sage,
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  secureText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.charcoal,
    fontWeight: '500',
  },
  bottomContainer: {
    padding: 20,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.cream,
  },
  continueButton: {
    backgroundColor: COLORS.sage,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  continueButtonText: {
    color: COLORS.charcoal,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
