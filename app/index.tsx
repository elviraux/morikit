import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

// Color Palette
const COLORS = {
  sage: '#B2C4B2',
  cream: '#F7F5F2',
  charcoal: '#4A4A4A',
  coral: '#E57373',
  white: '#FFFFFF',
};

// Mock Product Data
interface Product {
  id: string;
  image: string;
  fabricType: string;
  name: string;
  rating: number;
  price: number;
  originalPrice?: number;
  discount?: string;
  colors: string[];
  availableColors: number;
}

const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    image: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&h=800&fit=crop',
    fabricType: 'ribbed fabric',
    name: 'Ribbed Clever Zip Footed Baby Pajamas',
    rating: 4.9,
    price: 32.00,
    originalPrice: 40.00,
    discount: '20% OFF - AUTO APPLIED',
    colors: ['#8B7BA8', '#B2C4B2', '#D4A5A5', '#FFC4A3', '#FFD4B8', '#E8C9A1'],
    availableColors: 14,
  },
  {
    id: '2',
    image: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=800&h=800&fit=crop',
    fabricType: 'signature fabric',
    name: 'Clever Zip Baby Pajamas',
    rating: 4.9,
    price: 34.00,
    originalPrice: 42.50,
    discount: '20% OFF - AUTO APPLIED',
    colors: ['#F5E6D3', '#B2C4B2', '#FFFFFF', '#B8D4E8', '#A8C5D1'],
    availableColors: 13,
  },
  {
    id: '3',
    image: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?w=800&h=800&fit=crop',
    fabricType: 'organic cotton',
    name: 'Soft Knit Sleep Gown',
    rating: 4.8,
    price: 28.00,
    colors: ['#FFE4E1', '#B2C4B2', '#E8E8E8'],
    availableColors: 8,
  },
  {
    id: '4',
    image: 'https://images.unsplash.com/photo-1544179338-85f7c33c48d3?w=800&h=800&fit=crop',
    fabricType: 'ribbed fabric',
    name: 'Two-Way Zip Baby Sleeper',
    rating: 4.9,
    price: 36.00,
    colors: ['#C8A2C8', '#B2C4B2', '#FFB6C1', '#FFDAB9'],
    availableColors: 10,
  },
];

export default function ProductCollectionScreen() {
  const [cartCount] = useState(0);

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
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.iconButton}>
            <Ionicons name="menu" size={24} color={COLORS.charcoal} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton}>
            <Ionicons name="search" size={24} color={COLORS.charcoal} />
          </TouchableOpacity>
        </View>

        <Text style={styles.logo}>MORI</Text>

        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.cartButton}>
            <Ionicons name="bag-outline" size={24} color={COLORS.sage} />
            {cartCount > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{cartCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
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
        <TouchableOpacity style={styles.filterButton}>
          <Text style={styles.filterButtonText}>filter</Text>
          <Ionicons name="chevron-down" size={16} color={COLORS.charcoal} />
        </TouchableOpacity>
        <View style={styles.sortContainer}>
          <Text style={styles.sortText}>sort by: </Text>
          <Text style={styles.sortValue}>popularity</Text>
        </View>
      </View>

      {/* Age Range Pills */}
      <View style={styles.agePillsContainer}>
        {['0-2y', '3-6y', '7-8y'].map((age, index) => (
          <TouchableOpacity
            key={age}
            style={[
              styles.agePill,
              index === 0 && styles.agePillActive,
            ]}
          >
            <Text
              style={[
                styles.agePillText,
                index === 0 && styles.agePillTextActive,
              ]}
            >
              {age}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderProductCard = (product: Product) => (
    <View key={product.id} style={styles.productCard}>
      <View style={styles.productImageContainer}>
        <Image
          source={{ uri: product.image }}
          style={styles.productImage}
          resizeMode="cover"
        />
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
                  { backgroundColor: color },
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

        <TouchableOpacity style={styles.quickShopButton}>
          <Ionicons name="add-circle-outline" size={24} color={COLORS.charcoal} />
          <Text style={styles.quickShopText}>quick shop</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderProductGrid = () => (
    <View style={styles.productGrid}>
      {MOCK_PRODUCTS.map((product) => renderProductCard(product))}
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
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  headerRight: {
    flex: 1,
    alignItems: 'flex-end',
  },
  iconButton: {
    padding: 8,
  },
  logo: {
    fontSize: 28,
    fontWeight: '300',
    letterSpacing: 4,
    color: COLORS.charcoal,
  },
  cartButton: {
    padding: 8,
    position: 'relative',
  },
  cartBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#A8C5E8',
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '600',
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
    marginBottom: 16,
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
  agePillsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  agePill: {
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 24,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.sage,
  },
  agePillActive: {
    backgroundColor: COLORS.sage,
  },
  agePillText: {
    fontSize: 14,
    color: COLORS.charcoal,
    fontWeight: '500',
  },
  agePillTextActive: {
    color: COLORS.charcoal,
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
  },
  productImage: {
    width: '100%',
    height: '100%',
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
  bottomPadding: {
    height: 40,
  },
});
