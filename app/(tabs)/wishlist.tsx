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
  getWishlist,
  removeFromWishlist,
  addToBag,
  WishlistItem,
} from '@/services/storage';
import { MOCK_PRODUCTS } from '@/data/mockProducts';

const COLORS = {
  sage: '#B2C4B2',
  cream: '#F7F5F2',
  charcoal: '#4A4A4A',
  coral: '#E57373',
  white: '#FFFFFF',
};

export default function WishlistScreen() {
  const router = useRouter();
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadWishlist();
    }, [])
  );

  const loadWishlist = async () => {
    const items = await getWishlist();
    setWishlistItems(items);
  };

  const handleRemoveItem = async (itemId: string) => {
    Alert.alert(
      'Remove from Wishlist',
      'Are you sure you want to remove this item?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            await removeFromWishlist(itemId);
            await loadWishlist();
          },
        },
      ]
    );
  };

  const handleMoveToBag = async (item: WishlistItem) => {
    const product = MOCK_PRODUCTS.find((p) => p.id === item.id);

    if (!product) {
      Alert.alert('Error', 'Product not found');
      return;
    }

    // For wishlist items, we'll use default size and color
    const defaultSize = product.sizes[0];
    const defaultColor = product.colors[0];

    Alert.alert(
      'Move to Bag',
      `This will add ${item.name} to your bag with default size (${defaultSize}) and color (${defaultColor.name}). You can change these in your bag.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Add to Bag',
          onPress: async () => {
            await addToBag({
              id: '',
              productId: item.id,
              name: item.name,
              price: item.price,
              originalPrice: item.originalPrice,
              image: item.image,
              fabricType: item.fabricType,
              size: defaultSize,
              color: defaultColor.name,
              colorHex: defaultColor.hex,
              quantity: 1,
            });

            // Optionally remove from wishlist after adding to bag
            await removeFromWishlist(item.id);
            await loadWishlist();

            Alert.alert('Success', 'Item added to bag', [
              { text: 'Continue Shopping', style: 'cancel' },
              { text: 'View Bag', onPress: () => router.push('/bag') },
            ]);
          },
        },
      ]
    );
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
      <Ionicons name="heart-outline" size={80} color={COLORS.charcoal} opacity={0.3} />
      <Text style={styles.emptyTitle}>Your wishlist is empty</Text>
      <Text style={styles.emptyText}>
        Save items you love to your wishlist and find them here
      </Text>
      <TouchableOpacity
        style={styles.shopButton}
        onPress={() => router.push('/')}
      >
        <Text style={styles.shopButtonText}>Start Shopping</Text>
      </TouchableOpacity>
    </View>
  );

  const renderWishlistItem = (item: WishlistItem) => (
    <View key={item.id} style={styles.itemCard}>
      <TouchableOpacity
        style={styles.itemContent}
        onPress={() => router.push(`/product/${item.id}`)}
      >
        <Image source={typeof item.image === 'string' ? { uri: item.image } : item.image} style={styles.itemImage} />
        <View style={styles.itemInfo}>
          <Text style={styles.fabricType}>{item.fabricType}</Text>
          <Text style={styles.itemName}>{item.name}</Text>
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={14} color="#FFD700" />
            <Text style={styles.ratingText}>{item.rating}</Text>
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
      </TouchableOpacity>

      <View style={styles.itemActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleMoveToBag(item)}
        >
          <Ionicons name="bag-add-outline" size={20} color={COLORS.sage} />
          <Text style={styles.actionButtonText}>Move to Bag</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => handleRemoveItem(item.id)}
        >
          <Ionicons name="trash-outline" size={20} color={COLORS.coral} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {renderHeader()}
      {wishlistItems.length === 0 ? (
        renderEmptyState()
      ) : (
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.itemCount}>
            {wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'}
          </Text>
          {wishlistItems.map(renderWishlistItem)}
          <View style={styles.bottomPadding} />
        </ScrollView>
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
  itemContent: {
    flexDirection: 'row',
    padding: 12,
  },
  itemImage: {
    width: 100,
    height: 100,
    borderRadius: 12,
    backgroundColor: COLORS.cream,
  },
  itemInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  fabricType: {
    fontSize: 11,
    color: COLORS.charcoal,
    opacity: 0.6,
    marginBottom: 4,
    textTransform: 'lowercase',
  },
  itemName: {
    fontSize: 14,
    color: COLORS.charcoal,
    fontWeight: '500',
    marginBottom: 8,
    lineHeight: 20,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
  },
  ratingText: {
    fontSize: 12,
    color: COLORS.charcoal,
    fontWeight: '600',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  price: {
    fontSize: 16,
    color: COLORS.coral,
    fontWeight: '700',
  },
  originalPrice: {
    fontSize: 13,
    color: COLORS.charcoal,
    opacity: 0.5,
    textDecorationLine: 'line-through',
  },
  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.cream,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: COLORS.sage,
    borderRadius: 8,
  },
  actionButtonText: {
    fontSize: 14,
    color: COLORS.charcoal,
    fontWeight: '600',
  },
  removeButton: {
    padding: 8,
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
