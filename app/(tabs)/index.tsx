import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  Dimensions,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { MOCK_PRODUCTS } from '@/data/mockProducts';
import {
  addToWishlist,
  removeFromWishlist,
  isInWishlist,
  addToBag,
  imageSourceToString,
} from '@/services/storage';
import FilterModal, { FilterState } from '@/components/FilterModal';

// Color Palette
const COLORS = {
  sage: '#B2C4B2',
  cream: '#F7F5F2',
  charcoal: '#4A4A4A',
  coral: '#E57373',
  white: '#FFFFFF',
};

export default function ProductCollectionScreen() {
  const router = useRouter();
  const [wishlistStatuses, setWishlistStatuses] = useState<Record<string, boolean>>({});
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    categories: [],
    genders: [],
    ageRanges: [],
  });

  useFocusEffect(
    useCallback(() => {
      loadWishlistStatuses();
    }, [])
  );

  const loadWishlistStatuses = async () => {
    const statuses: Record<string, boolean> = {};
    for (const product of MOCK_PRODUCTS) {
      statuses[product.id] = await isInWishlist(product.id);
    }
    setWishlistStatuses(statuses);
  };

  const toggleWishlist = async (productId: string) => {
    const product = MOCK_PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    const isCurrentlyInWishlist = wishlistStatuses[productId];

    if (isCurrentlyInWishlist) {
      await removeFromWishlist(productId);
      setWishlistStatuses((prev) => ({ ...prev, [productId]: false }));
    } else {
      await addToWishlist({
        id: product.id,
        name: product.name,
        price: product.price,
        originalPrice: product.originalPrice,
        image: imageSourceToString(product.image),
        fabricType: product.fabricType,
        rating: product.rating,
      });
      setWishlistStatuses((prev) => ({ ...prev, [productId]: true }));
    }
  };

  const handleQuickShop = async (productId: string) => {
    const product = MOCK_PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    // Use default size and color for quick shop
    const defaultSize = product.sizes[0];
    const defaultColor = product.colors[0];

    await addToBag({
      id: '',
      productId: product.id,
      name: product.name,
      price: product.price,
      originalPrice: product.originalPrice,
      image: imageSourceToString(product.image),
      fabricType: product.fabricType,
      size: defaultSize,
      color: defaultColor.name,
      colorHex: defaultColor.hex,
      quantity: 1,
    });

    Alert.alert(
      'Added to Bag',
      `${product.name} (${defaultSize}, ${defaultColor.name}) has been added to your bag`,
      [
        { text: 'Continue Shopping', style: 'cancel' },
        { text: 'View Bag', onPress: () => router.push('/(tabs)/bag') },
      ]
    );
  };

  const handleApplyFilters = (newFilters: FilterState) => {
    setFilters(newFilters);
  };

  // Apply filters to products
  const filteredProducts = MOCK_PRODUCTS.filter((product) => {
    // If no filters selected, show all
    const hasAnyFilter =
      filters.categories.length > 0 ||
      filters.genders.length > 0 ||
      filters.ageRanges.length > 0;

    if (!hasAnyFilter) return true;

    // Check if product matches all selected filters (AND logic)
    const matchesCategory =
      filters.categories.length === 0 || filters.categories.includes(product.category);
    const matchesGender =
      filters.genders.length === 0 || filters.genders.includes(product.gender);
    const matchesAge =
      filters.ageRanges.length === 0 || filters.ageRanges.includes(product.ageRange);

    return matchesCategory && matchesGender && matchesAge;
  });

  const activeFilterCount =
    filters.categories.length + filters.genders.length + filters.ageRanges.length;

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

  const renderHeroSection = () => (
    <View style={styles.heroSection}>
      <Image
        source={{
          uri: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=1200&h=600&fit=crop',
        }}
        style={styles.heroImage}
        resizeMode="cover"
      />
      <View style={styles.heroContent}>
        <Text style={styles.categoryTitle}>baby pajamas</Text>
        <View style={styles.breadcrumb}>
          <Text style={styles.breadcrumbText}>Home</Text>
          <Text style={styles.breadcrumbSeparator}>  ›  </Text>
          <Text style={styles.breadcrumbText}>baby pajamas</Text>
        </View>
      </View>
    </View>
  );

  const renderFilterSection = () => (
    <View style={styles.filterSection}>
      {/* Filter and Sort Row */}
      <View style={styles.filterRow}>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setFilterModalVisible(true)}
          activeOpacity={0.7}
        >
          <Text style={styles.filterButtonText}>
            Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
          </Text>
          <Ionicons name="options-outline" size={16} color={COLORS.charcoal} />
        </TouchableOpacity>
        <View style={styles.sortContainer}>
          <Text style={styles.sortText}>sort by: </Text>
          <Text style={styles.sortValue}>popularity</Text>
        </View>
      </View>

      {/* Active Filters Summary */}
      {activeFilterCount > 0 && (
        <View style={styles.activeFiltersContainer}>
          <Text style={styles.activeFiltersText}>
            {activeFilterCount} filter{activeFilterCount !== 1 ? 's' : ''} active •{' '}
            {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''}
          </Text>
          <TouchableOpacity
            onPress={() => setFilters({ categories: [], genders: [], ageRanges: [] })}
          >
            <Text style={styles.clearFiltersText}>Clear All</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  const renderProductCard = (product: typeof MOCK_PRODUCTS[0]) => {
    const isWishlisted = wishlistStatuses[product.id] || false;

    return (
      <TouchableOpacity
        key={product.id}
        style={styles.productCard}
        onPress={() => router.push(`/product/${product.id}`)}
        activeOpacity={0.9}
      >
        <View style={styles.productImageContainer}>
          <Image
            source={typeof product.image === 'string' ? { uri: product.image } : product.image}
            style={styles.productImage}
            resizeMode="cover"
          />
          {/* Wishlist Heart Icon */}
          <TouchableOpacity
            style={styles.wishlistIconContainer}
            onPress={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons
              name={isWishlisted ? 'heart' : 'heart-outline'}
              size={22}
              color={isWishlisted ? COLORS.coral : COLORS.charcoal}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.productInfo}>
          <Text style={styles.fabricType}>{product.fabricType}</Text>
          <Text style={styles.productName}>{product.name}</Text>

          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={14} color="#FFD700" />
            <Text style={styles.ratingText}>{product.rating}</Text>
          </View>

          <View style={styles.priceContainer}>
            <Text style={styles.price}>${product.price.toFixed(2)}</Text>
            {product.originalPrice && (
              <Text style={styles.originalPrice}>
                ${product.originalPrice.toFixed(2)}
              </Text>
            )}
          </View>

          {product.discount && (
            <Text style={styles.discountText}>{product.discount}</Text>
          )}

          <View style={styles.colorSwatchesContainer}>
            <View style={styles.colorSwatches}>
              {product.colors.slice(0, 5).map((color, index) => (
                <View
                  key={index}
                  style={[
                    styles.colorSwatch,
                    { backgroundColor: color.hex },
                  ]}
                />
              ))}
              {product.availableColors > 5 && (
                <View style={styles.colorMore}>
                  <Text style={styles.colorMoreText}>
                    +{product.availableColors - 5}
                  </Text>
                </View>
              )}
            </View>
          </View>

          <TouchableOpacity
            style={styles.quickShopButton}
            onPress={(e) => {
              e.stopPropagation();
              handleQuickShop(product.id);
            }}
          >
            <Ionicons name="add-circle-outline" size={24} color={COLORS.charcoal} />
            <Text style={styles.quickShopText}>quick shop</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  const renderProductGrid = () => (
    <View style={styles.productGrid}>
      {filteredProducts.length > 0 ? (
        filteredProducts.map((product) => renderProductCard(product))
      ) : (
        <View style={styles.emptyState}>
          <Ionicons name="search-outline" size={60} color={COLORS.charcoal} opacity={0.3} />
          <Text style={styles.emptyStateText}>
            No products match your filters
          </Text>
          <TouchableOpacity
            style={styles.clearFiltersButton}
            onPress={() => setFilters({ categories: [], genders: [], ageRanges: [] })}
          >
            <Text style={styles.clearFiltersButtonText}>Clear Filters</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.sage} />
      {renderHeader()}
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {renderHeroSection()}
        {renderFilterSection()}
        {renderProductGrid()}
        <View style={styles.bottomPadding} />
      </ScrollView>

      <FilterModal
        visible={filterModalVisible}
        onClose={() => setFilterModalVisible(false)}
        filters={filters}
        onApply={handleApplyFilters}
      />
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
  heroSection: {
    width: '100%',
    marginBottom: 20,
  },
  heroImage: {
    width: '100%',
    height: 280,
  },
  heroContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  categoryTitle: {
    fontSize: 36,
    fontWeight: '700',
    color: COLORS.charcoal,
    marginBottom: 8,
  },
  breadcrumb: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  breadcrumbText: {
    fontSize: 13,
    color: COLORS.charcoal,
    opacity: 0.6,
  },
  breadcrumbSeparator: {
    fontSize: 13,
    color: COLORS.charcoal,
    opacity: 0.6,
  },
  filterSection: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: COLORS.charcoal,
    borderRadius: 8,
    gap: 8,
  },
  filterButtonText: {
    fontSize: 14,
    color: COLORS.charcoal,
    fontWeight: '500',
  },
  sortContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sortText: {
    fontSize: 14,
    color: COLORS.charcoal,
    opacity: 0.6,
  },
  sortValue: {
    fontSize: 14,
    color: COLORS.charcoal,
    fontWeight: '600',
  },
  activeFiltersContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingVertical: 8,
  },
  activeFiltersText: {
    fontSize: 13,
    color: COLORS.charcoal,
    opacity: 0.7,
  },
  clearFiltersText: {
    fontSize: 13,
    color: COLORS.sage,
    fontWeight: '600',
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    gap: 16,
  },
  productCard: {
    width: (Dimensions.get('window').width - 40) / 2,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  productImageContainer: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: COLORS.cream,
    position: 'relative',
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  wishlistIconContainer: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  productInfo: {
    padding: 12,
  },
  fabricType: {
    fontSize: 11,
    color: COLORS.charcoal,
    opacity: 0.6,
    marginBottom: 4,
    textTransform: 'lowercase',
  },
  productName: {
    fontSize: 13,
    color: COLORS.charcoal,
    fontWeight: '500',
    marginBottom: 8,
    lineHeight: 18,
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
    marginBottom: 4,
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
  discountText: {
    fontSize: 9,
    color: COLORS.coral,
    fontWeight: '600',
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  colorSwatchesContainer: {
    marginBottom: 12,
  },
  colorSwatches: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  colorSwatch: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.charcoal,
    opacity: 0.8,
  },
  colorMore: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.cream,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.charcoal,
    opacity: 0.8,
  },
  colorMoreText: {
    fontSize: 8,
    color: COLORS.charcoal,
    fontWeight: '600',
  },
  quickShopButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
  },
  quickShopText: {
    fontSize: 12,
    color: COLORS.charcoal,
    fontWeight: '500',
  },
  emptyState: {
    width: '100%',
    paddingVertical: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    color: COLORS.charcoal,
    opacity: 0.5,
    marginTop: 16,
    marginBottom: 20,
  },
  clearFiltersButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: COLORS.sage,
    borderRadius: 8,
  },
  clearFiltersButtonText: {
    fontSize: 14,
    color: COLORS.white,
    fontWeight: '600',
  },
  bottomPadding: {
    height: 40,
  },
});
