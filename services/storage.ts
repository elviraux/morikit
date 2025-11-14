import AsyncStorage from '@react-native-async-storage/async-storage';
import { ImageSource } from '@/types/product';
import { Image } from 'react-native';

const WISHLIST_KEY = '@morikit_wishlist';
const SHOPPING_BAG_KEY = '@morikit_shopping_bag';

// Helper function to convert ImageSource to string for storage
export const imageSourceToString = (source: ImageSource): string => {
  if (typeof source === 'string') {
    return source;
  }
  // For local images (require()), we need to resolve them to a URI
  // React Native's Image.resolveAssetSource can help with this
  const resolvedSource = Image.resolveAssetSource(source);
  return resolvedSource.uri;
};

export interface WishlistItem {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string; // Always stored as string in AsyncStorage
  fabricType: string;
  rating: number;
}

export interface BagItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string; // Always stored as string in AsyncStorage
  fabricType: string;
  size: string;
  color: string;
  colorHex: string;
  quantity: number;
}

// Wishlist Functions
export const getWishlist = async (): Promise<WishlistItem[]> => {
  try {
    const data = await AsyncStorage.getItem(WISHLIST_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting wishlist:', error);
    return [];
  }
};

export const addToWishlist = async (item: WishlistItem): Promise<void> => {
  try {
    const wishlist = await getWishlist();
    const exists = wishlist.find((i) => i.id === item.id);
    if (!exists) {
      wishlist.push(item);
      await AsyncStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    }
  } catch (error) {
    console.error('Error adding to wishlist:', error);
  }
};

export const removeFromWishlist = async (itemId: string): Promise<void> => {
  try {
    const wishlist = await getWishlist();
    const filtered = wishlist.filter((item) => item.id !== itemId);
    await AsyncStorage.setItem(WISHLIST_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error removing from wishlist:', error);
  }
};

export const isInWishlist = async (itemId: string): Promise<boolean> => {
  try {
    const wishlist = await getWishlist();
    return wishlist.some((item) => item.id === itemId);
  } catch (error) {
    console.error('Error checking wishlist:', error);
    return false;
  }
};

// Shopping Bag Functions
export const getShoppingBag = async (): Promise<BagItem[]> => {
  try {
    const data = await AsyncStorage.getItem(SHOPPING_BAG_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting shopping bag:', error);
    return [];
  }
};

export const addToBag = async (item: BagItem): Promise<void> => {
  try {
    const bag = await getShoppingBag();
    // Check if same product with same size and color exists
    const existingIndex = bag.findIndex(
      (i) =>
        i.productId === item.productId &&
        i.size === item.size &&
        i.color === item.color
    );

    if (existingIndex >= 0) {
      // Update quantity
      bag[existingIndex].quantity += item.quantity;
    } else {
      // Add new item with unique ID
      bag.push({
        ...item,
        id: `${item.productId}-${item.size}-${item.color}-${Date.now()}`,
      });
    }

    await AsyncStorage.setItem(SHOPPING_BAG_KEY, JSON.stringify(bag));
  } catch (error) {
    console.error('Error adding to bag:', error);
  }
};

export const removeFromBag = async (itemId: string): Promise<void> => {
  try {
    const bag = await getShoppingBag();
    const filtered = bag.filter((item) => item.id !== itemId);
    await AsyncStorage.setItem(SHOPPING_BAG_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error removing from bag:', error);
  }
};

export const updateBagItemQuantity = async (
  itemId: string,
  quantity: number
): Promise<void> => {
  try {
    const bag = await getShoppingBag();
    const itemIndex = bag.findIndex((item) => item.id === itemId);

    if (itemIndex >= 0) {
      if (quantity <= 0) {
        await removeFromBag(itemId);
      } else {
        bag[itemIndex].quantity = quantity;
        await AsyncStorage.setItem(SHOPPING_BAG_KEY, JSON.stringify(bag));
      }
    }
  } catch (error) {
    console.error('Error updating bag item quantity:', error);
  }
};

export const getBagItemCount = async (): Promise<number> => {
  try {
    const bag = await getShoppingBag();
    return bag.reduce((total, item) => total + item.quantity, 0);
  } catch (error) {
    console.error('Error getting bag item count:', error);
    return 0;
  }
};
