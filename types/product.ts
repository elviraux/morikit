// Image source can be either a remote URL (string) or a local require (number)
export type ImageSource = string | number;

export interface Product {
  id: string;
  image: ImageSource;
  images: ImageSource[]; // Multiple images for gallery
  fabricType: string;
  name: string;
  rating: number;
  price: number;
  originalPrice?: number;
  discount?: string;
  colors: ProductColor[];
  availableColors: number;
  sizes: string[];
  description: string;
  ageRange: '0-2y' | '3-6y' | '7-8y'; // Age range for filtering
  category: 'Pajamas' | 'Bodysuits' | 'Dresses' | 'Tops' | 'Bottoms' | 'Two-Piece Sets' | 'Outerwear' | 'Rompers'; // Product category
  gender: 'Girls' | 'Boys' | 'Unisex'; // Gender classification
}

export interface ProductColor {
  name: string;
  hex: string;
}
