export interface Product {
  id: string;
  image: string;
  images: string[]; // Multiple images for gallery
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
}

export interface ProductColor {
  name: string;
  hex: string;
}
