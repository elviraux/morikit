import { Product } from '@/types/product';

export const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    image: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&h=800&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1519689680058-324335c77eba?w=800&h=800&fit=crop',
    ],
    fabricType: 'ribbed fabric',
    name: 'Ribbed Clever Zip Footed Baby Pajamas',
    rating: 4.9,
    price: 32.0,
    originalPrice: 40.0,
    discount: '20% OFF - AUTO APPLIED',
    colors: [
      { name: 'Lavender', hex: '#8B7BA8' },
      { name: 'Sage', hex: '#B2C4B2' },
      { name: 'Rose', hex: '#D4A5A5' },
      { name: 'Peach', hex: '#FFC4A3' },
      { name: 'Cream', hex: '#FFD4B8' },
      { name: 'Sand', hex: '#E8C9A1' },
      { name: 'Sky', hex: '#A8C5D1' },
      { name: 'Mint', hex: '#B8E8D1' },
    ],
    availableColors: 14,
    sizes: ['0-3M', '3-6M', '6-9M', '9-12M', '12-18M', '18-24M'],
    description:
      'Super soft ribbed fabric with a clever two-way zipper for easy diaper changes. Made from 100% organic cotton for ultimate comfort and breathability. Perfect for day and night wear.',
  },
  {
    id: '2',
    image: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=800&h=800&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1519689680058-324335c77eba?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&h=800&fit=crop',
    ],
    fabricType: 'signature fabric',
    name: 'Clever Zip Baby Pajamas',
    rating: 4.9,
    price: 34.0,
    originalPrice: 42.5,
    discount: '20% OFF - AUTO APPLIED',
    colors: [
      { name: 'Natural', hex: '#F5E6D3' },
      { name: 'Sage', hex: '#B2C4B2' },
      { name: 'White', hex: '#FFFFFF' },
      { name: 'Blue', hex: '#B8D4E8' },
      { name: 'Aqua', hex: '#A8C5D1' },
    ],
    availableColors: 13,
    sizes: ['0-3M', '3-6M', '6-9M', '9-12M', '12-18M', '18-24M'],
    description:
      'Our signature fabric combines softness with durability. Features a clever zip design that makes dressing quick and easy. Temperature-regulating for year-round comfort.',
  },
  {
    id: '3',
    image: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?w=800&h=800&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1519689680058-324335c77eba?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1544179338-85f7c33c48d3?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&h=800&fit=crop',
    ],
    fabricType: 'organic cotton',
    name: 'Soft Knit Sleep Gown',
    rating: 4.8,
    price: 28.0,
    colors: [
      { name: 'Blush', hex: '#FFE4E1' },
      { name: 'Sage', hex: '#B2C4B2' },
      { name: 'Grey', hex: '#E8E8E8' },
    ],
    availableColors: 8,
    sizes: ['0-6M', '6-12M', '12-18M'],
    description:
      'Gentle sleep gown made from certified organic cotton. Elastic bottom keeps baby cozy while allowing freedom of movement. Perfect for nighttime diaper changes.',
  },
  {
    id: '4',
    image: 'https://images.unsplash.com/photo-1544179338-85f7c33c48d3?w=800&h=800&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1544179338-85f7c33c48d3?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=800&h=800&fit=crop',
      'https://images.unsplash.com/photo-1519689680058-324335c77eba?w=800&h=800&fit=crop',
    ],
    fabricType: 'ribbed fabric',
    name: 'Two-Way Zip Baby Sleeper',
    rating: 4.9,
    price: 36.0,
    colors: [
      { name: 'Lilac', hex: '#C8A2C8' },
      { name: 'Sage', hex: '#B2C4B2' },
      { name: 'Pink', hex: '#FFB6C1' },
      { name: 'Apricot', hex: '#FFDAB9' },
    ],
    availableColors: 10,
    sizes: ['0-3M', '3-6M', '6-9M', '9-12M', '12-18M', '18-24M'],
    description:
      'Premium two-way zipper sleeper in soft ribbed fabric. Easy access for diaper changes without full undressing. Fold-over mittens and non-slip footies included.',
  },
];
