import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  Animated,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { MOCK_PRODUCTS } from '@/data/mockProducts';
import {
  addToWishlist,
  removeFromWishlist,
  isInWishlist,
  addToBag,
  imageSourceToString,
} from '@/services/storage';

const COLORS = {
  sage: '#B2C4B2',
  cream: '#F7F5F2',
  charcoal: '#4A4A4A',
  coral: '#E57373',
  white: '#FFFFFF',
};

const { width } = Dimensions.get('window');

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const product = MOCK_PRODUCTS.find((p) => p.id === id);

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [isWishlisted, setIsWishlisted] = useState(false);
  const heartScale = useState(new Animated.Value(1))[0];
  const heartRotate = useState(new Animated.Value(0))[0];
  const heartOpacity = useState(new Animated.Value(1))[0];

  const checkWishlistStatus = useCallback(async () => {
    if (product) {
      const inWishlist = await isInWishlist(product.id);
      setIsWishlisted(inWishlist);
    }
  }, [product]);

  useEffect(() => {
    checkWishlistStatus();
  }, [checkWishlistStatus]);

  const animateHeart = () => {
    // Reset animations
    heartScale.setValue(1);
    heartRotate.setValue(0);
    heartOpacity.setValue(1);

    // Create delightful animation sequence
    Animated.parallel([
      // Elastic scale with bounce
      Animated.sequence([
        Animated.timing(heartScale, {
          toValue: 1.4,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(heartScale, {
          toValue: 1,
          friction: 3,
          tension: 40,
          useNativeDriver: true,
        }),
      ]),
      // Playful rotation
      Animated.sequence([
        Animated.timing(heartRotate, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(heartRotate, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]),
      // Subtle opacity pulse
      Animated.sequence([
        Animated.timing(heartOpacity, {
          toValue: 0.7,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(heartOpacity, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  };

  const toggleWishlist = async () => {
    if (!product) return;

    animateHeart();

    if (isWishlisted) {
      await removeFromWishlist(product.id);
      setIsWishlisted(false);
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
      setIsWishlisted(true);
    }
  };

  const handleAddToBag = async () => {
    if (!product) return;

    if (!selectedSize) {
      Alert.alert('Select Size', 'Please select a size before adding to bag');
      return;
    }

    if (!selectedColor) {
      Alert.alert('Select Color', 'Please select a color before adding to bag');
      return;
    }

    const selectedColorObj = product.colors.find((c) => c.name === selectedColor);

    await addToBag({
      id: '',
      productId: product.id,
      name: product.name,
      price: product.price,
      originalPrice: product.originalPrice,
      image: imageSourceToString(product.image),
      fabricType: product.fabricType,
      size: selectedSize,
      color: selectedColor,
      colorHex: selectedColorObj?.hex || '#FFFFFF',
      quantity: 1,
    });

    Alert.alert('Added to Bag', `${product.name} has been added to your bag`, [
      { text: 'Continue Shopping', style: 'cancel' },
      { text: 'View Bag', onPress: () => router.push('/bag') },
    ]);
  };

  if (!product) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Product not found</Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backButton}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={24} color={COLORS.charcoal} />
      </TouchableOpacity>

      <TouchableOpacity style={styles.wishlistButton} onPress={toggleWishlist}>
        <Animated.View
          style={{
            transform: [
              { scale: heartScale },
              {
                rotate: heartRotate.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0deg', '15deg'],
                }),
              },
            ],
            opacity: heartOpacity,
          }}
        >
          <Ionicons
            name={isWishlisted ? 'heart' : 'heart-outline'}
            size={26}
            color={isWishlisted ? COLORS.coral : COLORS.charcoal}
          />
        </Animated.View>
      </TouchableOpacity>
    </View>
  );

  const renderImageGallery = () => (
    <View style={styles.galleryContainer}>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(event) => {
          const index = Math.round(
            event.nativeEvent.contentOffset.x / width
          );
          setCurrentImageIndex(index);
        }}
      >
        {product.images.map((image, index) => (
          <Image
            key={index}
            source={typeof image === 'string' ? { uri: image } : image}
            style={styles.galleryImage}
            resizeMode="cover"
          />
        ))}
      </ScrollView>

      <View style={styles.pagination}>
        {product.images.map((_, index) => (
          <View
            key={index}
            style={[
              styles.paginationDot,
              index === currentImageIndex && styles.paginationDotActive,
            ]}
          />
        ))}
      </View>
    </View>
  );

  const renderProductInfo = () => (
    <View style={styles.productInfo}>
      <Text style={styles.fabricType}>{product.fabricType}</Text>
      <Text style={styles.productName}>{product.name}</Text>

      <View style={styles.ratingContainer}>
        <Ionicons name="star" size={16} color="#FFD700" />
        <Text style={styles.ratingText}>{product.rating}</Text>
        <Text style={styles.reviewCount}>(127 reviews)</Text>
      </View>

      <View style={styles.priceContainer}>
        <Text style={styles.price}>${product.price.toFixed(2)}</Text>
        {product.originalPrice && (
          <Text style={styles.originalPrice}>
            ${product.originalPrice.toFixed(2)}
          </Text>
        )}
        {product.discount && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>20% OFF</Text>
          </View>
        )}
      </View>

      <Text style={styles.description}>{product.description}</Text>
    </View>
  );

  const renderSizeSelector = () => (
    <View style={styles.selectorSection}>
      <Text style={styles.selectorLabel}>Size</Text>
      <View style={styles.sizeGrid}>
        {product.sizes.map((size) => (
          <TouchableOpacity
            key={size}
            style={[
              styles.sizeButton,
              selectedSize === size && styles.sizeButtonActive,
            ]}
            onPress={() => setSelectedSize(size)}
          >
            <Text
              style={[
                styles.sizeButtonText,
                selectedSize === size && styles.sizeButtonTextActive,
              ]}
            >
              {size}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderColorSelector = () => (
    <View style={styles.selectorSection}>
      <Text style={styles.selectorLabel}>
        Color {selectedColor && `- ${selectedColor}`}
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.colorScrollView}
      >
        <View style={styles.colorGrid}>
          {product.colors.map((color) => (
            <TouchableOpacity
              key={color.name}
              style={[
                styles.colorButton,
                selectedColor === color.name && styles.colorButtonActive,
              ]}
              onPress={() => setSelectedColor(color.name)}
            >
              <View
                style={[
                  styles.colorSwatch,
                  { backgroundColor: color.hex },
                ]}
              />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );

  const renderAddToBagButton = () => (
    <View style={styles.bottomContainer}>
      <TouchableOpacity style={styles.addToBagButton} onPress={handleAddToBag}>
        <Text style={styles.addToBagButtonText}>Add to Bag</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {renderHeader()}
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {renderImageGallery()}
        {renderProductInfo()}
        {renderSizeSelector()}
        {renderColorSelector()}
        <View style={styles.bottomPadding} />
      </ScrollView>
      {renderAddToBagButton()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollView: {
    flex: 1,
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
  wishlistButton: {
    padding: 8,
  },
  galleryContainer: {
    width: width,
    height: width,
    backgroundColor: COLORS.cream,
  },
  galleryImage: {
    width: width,
    height: width,
  },
  pagination: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.white,
    opacity: 0.5,
  },
  paginationDotActive: {
    opacity: 1,
    backgroundColor: COLORS.sage,
  },
  productInfo: {
    padding: 20,
  },
  fabricType: {
    fontSize: 12,
    color: COLORS.charcoal,
    opacity: 0.6,
    marginBottom: 8,
    textTransform: 'lowercase',
  },
  productName: {
    fontSize: 24,
    fontWeight: '600',
    color: COLORS.charcoal,
    marginBottom: 12,
    lineHeight: 32,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 16,
  },
  ratingText: {
    fontSize: 14,
    color: COLORS.charcoal,
    fontWeight: '600',
  },
  reviewCount: {
    fontSize: 14,
    color: COLORS.charcoal,
    opacity: 0.5,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  price: {
    fontSize: 28,
    color: COLORS.coral,
    fontWeight: '700',
  },
  originalPrice: {
    fontSize: 18,
    color: COLORS.charcoal,
    opacity: 0.5,
    textDecorationLine: 'line-through',
  },
  discountBadge: {
    backgroundColor: COLORS.coral,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  discountText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  description: {
    fontSize: 15,
    color: COLORS.charcoal,
    lineHeight: 24,
    opacity: 0.8,
  },
  selectorSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  selectorLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.charcoal,
    marginBottom: 12,
  },
  sizeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  sizeButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.charcoal,
    backgroundColor: COLORS.white,
  },
  sizeButtonActive: {
    backgroundColor: COLORS.sage,
    borderColor: COLORS.sage,
  },
  sizeButtonText: {
    fontSize: 14,
    color: COLORS.charcoal,
    fontWeight: '500',
  },
  sizeButtonTextActive: {
    color: COLORS.charcoal,
    fontWeight: '600',
  },
  colorScrollView: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  colorGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  colorButton: {
    padding: 4,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorButtonActive: {
    borderColor: COLORS.charcoal,
  },
  colorSwatch: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.charcoal,
    opacity: 0.9,
  },
  bottomContainer: {
    padding: 20,
    paddingBottom: 10,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.cream,
  },
  addToBagButton: {
    backgroundColor: COLORS.sage,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  addToBagButtonText: {
    color: COLORS.charcoal,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  bottomPadding: {
    height: 20,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: COLORS.charcoal,
    marginBottom: 20,
  },
});
