import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  getShoppingBag,
  removeFromBag,
  updateBagItemQuantity,
  BagItem,
} from '@/services/storage';

const COLORS = {
  sage: '#B2C4B2',
  cream: '#F7F5F2',
  charcoal: '#4A4A4A',
  coral: '#E57373',
  white: '#FFFFFF',
};

export default function ShoppingBagScreen() {
  const router = useRouter();
  const [bagItems, setBagItems] = useState<BagItem[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadBag();
    }, [])
  );

  const loadBag = async () => {
    const items = await getShoppingBag();
    setBagItems(items);
  };

  const handleRemoveItem = async (itemId: string) => {
    Alert.alert('Remove Item', 'Are you sure you want to remove this item?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          await removeFromBag(itemId);
          await loadBag();
        },
      },
    ]);
  };

  const handleUpdateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) {
      handleRemoveItem(itemId);
    } else {
      await updateBagItemQuantity(itemId, newQuantity);
      await loadBag();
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

  const renderHeader = () => (
    <>
      {/* Top Banner */}
      <View style={styles.topBanner}>
        <Text style={styles.bannerText}>
          FREE SHIPPING WHEN YOU SPEND ABOVE $100
        </Text>
      </View>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>MORI</Text>
      </View>
    </>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons
        name="bag-outline"
        size={80}
        color={COLORS.charcoal}
        opacity={0.3}
      />
      <Text style={styles.emptyTitle}>Your bag is empty</Text>
      <Text style={styles.emptyText}>
        Add items to your bag to get started with your order
      </Text>
      <TouchableOpacity
        style={styles.shopButton}
        onPress={() => router.push('/')}
      >
        <Text style={styles.shopButtonText}>Start Shopping</Text>
      </TouchableOpacity>
    </View>
  );

  const renderBagItem = (item: BagItem) => (
    <View key={item.id} style={styles.itemCard}>
      <Image source={typeof item.image === 'string' ? { uri: item.image } : item.image} style={styles.itemImage} />

      <View style={styles.itemContent}>
        <View style={styles.itemHeader}>
          <View style={styles.itemInfo}>
            <Text style={styles.fabricType}>{item.fabricType}</Text>
            <Text style={styles.itemName}>{item.name}</Text>

            <View style={styles.variantContainer}>
              <View style={styles.variantItem}>
                <Text style={styles.variantLabel}>Size: </Text>
                <Text style={styles.variantValue}>{item.size}</Text>
              </View>
              <View style={styles.variantItem}>
                <Text style={styles.variantLabel}>Color: </Text>
                <View
                  style={[
                    styles.colorIndicator,
                    { backgroundColor: item.colorHex },
                  ]}
                />
                <Text style={styles.variantValue}>{item.color}</Text>
              </View>
            </View>

            <View style={styles.priceContainer}>
              <Text style={styles.price}>${item.price.toFixed(2)}</Text>
              {item.originalPrice && (
                <Text style={styles.originalPrice}>
                  ${item.originalPrice.toFixed(2)}
                </Text>
              )}
            </View>
          </View>

          <TouchableOpacity
            style={styles.removeButton}
            onPress={() => handleRemoveItem(item.id)}
          >
            <Ionicons name="trash-outline" size={22} color={COLORS.coral} />
          </TouchableOpacity>
        </View>

        <View style={styles.quantityContainer}>
          <Text style={styles.quantityLabel}>Quantity</Text>
          <View style={styles.quantityControls}>
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={() => handleUpdateQuantity(item.id, item.quantity - 1)}
            >
              <Ionicons name="remove" size={18} color={COLORS.charcoal} />
            </TouchableOpacity>
            <Text style={styles.quantityText}>{item.quantity}</Text>
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={() => handleUpdateQuantity(item.id, item.quantity + 1)}
            >
              <Ionicons name="add" size={18} color={COLORS.charcoal} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );

  const renderSummary = () => {
    const subtotal = calculateSubtotal();
    const savings = calculateSavings();
    const shipping = subtotal >= 100 ? 0 : 10;
    const total = subtotal + shipping;

    return (
      <View style={styles.summaryContainer}>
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

        {subtotal < 100 && subtotal > 0 && (
          <View style={styles.shippingNotice}>
            <Ionicons name="information-circle" size={16} color={COLORS.sage} />
            <Text style={styles.shippingNoticeText}>
              Add ${(100 - subtotal).toFixed(2)} more for free shipping
            </Text>
          </View>
        )}

        <View style={styles.summaryDivider} />

        <View style={styles.summaryRow}>
          <Text style={styles.summaryTotalLabel}>Total</Text>
          <Text style={styles.summaryTotalValue}>${total.toFixed(2)}</Text>
        </View>

        <TouchableOpacity
          style={styles.checkoutButton}
          onPress={() => router.push('/checkout/shipping')}
        >
          <Text style={styles.checkoutButtonText}>Proceed to Checkout</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {renderHeader()}
      {bagItems.length === 0 ? (
        renderEmptyState()
      ) : (
        <>
          <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
          >
            <Text style={styles.itemCount}>
              {bagItems.length} {bagItems.length === 1 ? 'item' : 'items'}
            </Text>
            {bagItems.map(renderBagItem)}
            {renderSummary()}
            <View style={styles.bottomPadding} />
          </ScrollView>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream,
  },
  scrollView: {
    flex: 1,
  },
  topBanner: {
    backgroundColor: COLORS.sage,
    paddingVertical: 12,
    alignItems: 'center',
  },
  bannerText: {
    color: COLORS.charcoal,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
  },
  logo: {
    fontSize: 28,
    fontWeight: '300',
    letterSpacing: 4,
    color: COLORS.charcoal,
  },
  itemCount: {
    fontSize: 14,
    color: COLORS.charcoal,
    opacity: 0.6,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  itemCard: {
    backgroundColor: COLORS.white,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  itemImage: {
    width: '100%',
    height: 200,
    backgroundColor: COLORS.cream,
  },
  itemContent: {
    padding: 12,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  itemInfo: {
    flex: 1,
  },
  fabricType: {
    fontSize: 11,
    color: COLORS.charcoal,
    opacity: 0.6,
    marginBottom: 4,
    textTransform: 'lowercase',
  },
  itemName: {
    fontSize: 15,
    color: COLORS.charcoal,
    fontWeight: '500',
    marginBottom: 12,
    lineHeight: 22,
  },
  variantContainer: {
    marginBottom: 12,
    gap: 6,
  },
  variantItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  variantLabel: {
    fontSize: 13,
    color: COLORS.charcoal,
    opacity: 0.6,
  },
  variantValue: {
    fontSize: 13,
    color: COLORS.charcoal,
    fontWeight: '500',
  },
  colorIndicator: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.charcoal,
    marginRight: 6,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  price: {
    fontSize: 18,
    color: COLORS.coral,
    fontWeight: '700',
  },
  originalPrice: {
    fontSize: 14,
    color: COLORS.charcoal,
    opacity: 0.5,
    textDecorationLine: 'line-through',
  },
  removeButton: {
    padding: 4,
  },
  quantityContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.cream,
  },
  quantityLabel: {
    fontSize: 14,
    color: COLORS.charcoal,
    fontWeight: '500',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  quantityButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityText: {
    fontSize: 16,
    color: COLORS.charcoal,
    fontWeight: '600',
    minWidth: 30,
    textAlign: 'center',
  },
  summaryContainer: {
    backgroundColor: COLORS.white,
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 16,
    padding: 20,
    borderRadius: 16,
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
  shippingNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.sage,
    padding: 12,
    borderRadius: 8,
    marginVertical: 8,
  },
  shippingNoticeText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.charcoal,
    fontWeight: '500',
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
  checkoutButton: {
    backgroundColor: COLORS.sage,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  checkoutButtonText: {
    color: COLORS.charcoal,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: COLORS.charcoal,
    marginTop: 20,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 15,
    color: COLORS.charcoal,
    opacity: 0.6,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  shopButton: {
    backgroundColor: COLORS.sage,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
  },
  shopButtonText: {
    color: COLORS.charcoal,
    fontSize: 16,
    fontWeight: '600',
  },
  bottomPadding: {
    height: 40,
  },
});
