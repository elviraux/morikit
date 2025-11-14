import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getShoppingBag, BagItem } from '@/services/storage';
import { ShippingDetails, PaymentDetails } from '@/types/checkout';

const COLORS = {
  sage: '#B2C4B2',
  cream: '#F7F5F2',
  charcoal: '#4A4A4A',
  coral: '#E57373',
  white: '#FFFFFF',
};

export default function OrderReviewScreen() {
  const router = useRouter();
  const [bagItems, setBagItems] = useState<BagItem[]>([]);
  const [shippingDetails, setShippingDetails] = useState<ShippingDetails | null>(
    null
  );
  const [paymentDetails, setPaymentDetails] = useState<PaymentDetails | null>(
    null
  );

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    const items = await getShoppingBag();
    setBagItems(items);

    const shipping = await AsyncStorage.getItem('@checkout_shipping');
    if (shipping) {
      setShippingDetails(JSON.parse(shipping));
    }

    const payment = await AsyncStorage.getItem('@checkout_payment');
    if (payment) {
      setPaymentDetails(JSON.parse(payment));
    }
  };

  const calculateSubtotal = () => {
    return bagItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  };

  const calculateSavings = () => {
    return bagItems.reduce((total, item) => {
      if (item.originalPrice) {
        return total + (item.originalPrice - item.price) * item.quantity;
      }
      return total;
    }, 0);
  };

  const handlePlaceOrder = async () => {
    // Clear checkout data
    await AsyncStorage.removeItem('@checkout_shipping');
    await AsyncStorage.removeItem('@checkout_payment');

    router.push('/checkout/confirmation');
  };

  const subtotal = calculateSubtotal();
  const savings = calculateSavings();
  const shipping = subtotal >= 100 ? 0 : 10;
  const total = subtotal + shipping;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.charcoal} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Review Order</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Progress Indicator */}
        <View style={styles.progressContainer}>
          <View style={[styles.progressDot, styles.progressDotComplete]} />
          <View style={[styles.progressLine, styles.progressLineComplete]} />
          <View style={[styles.progressDot, styles.progressDotComplete]} />
          <View style={[styles.progressLine, styles.progressLineComplete]} />
          <View style={styles.progressDot} />
        </View>
        <Text style={styles.stepText}>Step 3 of 3</Text>

        {/* Order Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Items</Text>
          {bagItems.map((item) => (
            <View key={item.id} style={styles.itemCard}>
              <Image source={typeof item.image === 'string' ? { uri: item.image } : item.image} style={styles.itemImage} />
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemVariant}>
                  Size: {item.size} • Color: {item.color}
                </Text>
                <Text style={styles.itemQuantity}>Qty: {item.quantity}</Text>
                <Text style={styles.itemPrice}>${item.price.toFixed(2)}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Shipping Address */}
        {shippingDetails && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Shipping Address</Text>
              <TouchableOpacity onPress={() => router.push('/checkout/shipping')}>
                <Text style={styles.editButton}>Edit</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.addressCard}>
              <Text style={styles.addressName}>{shippingDetails.fullName}</Text>
              <Text style={styles.addressText}>{shippingDetails.address}</Text>
              <Text style={styles.addressText}>
                {shippingDetails.city}, {shippingDetails.postalCode}
              </Text>
              <Text style={styles.addressText}>{shippingDetails.country}</Text>
            </View>
          </View>
        )}

        {/* Payment Method */}
        {paymentDetails && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Payment Method</Text>
              <TouchableOpacity onPress={() => router.push('/checkout/payment')}>
                <Text style={styles.editButton}>Edit</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.paymentCard}>
              <Ionicons name="card" size={24} color={COLORS.sage} />
              <View style={styles.paymentInfo}>
                <Text style={styles.paymentText}>
                  Card ending in {paymentDetails.cardNumber.slice(-4)}
                </Text>
                <Text style={styles.paymentSubtext}>
                  Expires {paymentDetails.expiryDate}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Order Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Order Summary</Text>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>${subtotal.toFixed(2)}</Text>
          </View>

          {savings > 0 && (
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, styles.savingsLabel]}>
                Savings
              </Text>
              <Text style={[styles.summaryValue, styles.savingsValue]}>
                -${savings.toFixed(2)}
              </Text>
            </View>
          )}

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Shipping</Text>
            <Text style={styles.summaryValue}>
              {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
            </Text>
          </View>

          <View style={styles.summaryDivider} />

          <View style={styles.summaryRow}>
            <Text style={styles.summaryTotalLabel}>Total</Text>
            <Text style={styles.summaryTotalValue}>${total.toFixed(2)}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomContainer}>
        <TouchableOpacity style={styles.placeOrderButton} onPress={handlePlaceOrder}>
          <Text style={styles.placeOrderButtonText}>Place Order</Text>
          <Ionicons name="checkmark-circle" size={20} color={COLORS.charcoal} />
        </TouchableOpacity>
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
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.charcoal,
  },
  editButton: {
    fontSize: 14,
    color: COLORS.sage,
    fontWeight: '600',
  },
  itemCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: COLORS.cream,
  },
  itemInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  itemName: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.charcoal,
    marginBottom: 4,
  },
  itemVariant: {
    fontSize: 12,
    color: COLORS.charcoal,
    opacity: 0.6,
    marginBottom: 4,
  },
  itemQuantity: {
    fontSize: 12,
    color: COLORS.charcoal,
    opacity: 0.6,
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.coral,
  },
  addressCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  addressName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.charcoal,
    marginBottom: 8,
  },
  addressText: {
    fontSize: 14,
    color: COLORS.charcoal,
    opacity: 0.7,
    marginBottom: 4,
  },
  paymentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  paymentInfo: {
    marginLeft: 12,
  },
  paymentText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.charcoal,
    marginBottom: 4,
  },
  paymentSubtext: {
    fontSize: 12,
    color: COLORS.charcoal,
    opacity: 0.6,
  },
  summaryCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 20,
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.charcoal,
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 15,
    color: COLORS.charcoal,
    opacity: 0.7,
  },
  summaryValue: {
    fontSize: 15,
    color: COLORS.charcoal,
    fontWeight: '500',
  },
  savingsLabel: {
    color: COLORS.coral,
    opacity: 1,
  },
  savingsValue: {
    color: COLORS.coral,
    fontWeight: '600',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: COLORS.cream,
    marginVertical: 16,
  },
  summaryTotalLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.charcoal,
  },
  summaryTotalValue: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.charcoal,
  },
  bottomContainer: {
    padding: 20,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.cream,
  },
  placeOrderButton: {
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
  placeOrderButtonText: {
    color: COLORS.charcoal,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
