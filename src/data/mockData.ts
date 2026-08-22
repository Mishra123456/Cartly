import { Product, PurchaseHistory, Category } from '../types';

export const mockCategories: Category[] = [
  'Produce', 'Dairy', 'Bakery', 'Beverages', 'Snacks',
  'Meat', 'Household', 'Personal Care', 'Pantry', 'Frozen', 'Other'
];

export const categoryEmoji: Record<string, string> = {
  'Produce': '🥬',
  'Dairy': '🥛',
  'Bakery': '🍞',
  'Beverages': '☕',
  'Snacks': '🍿',
  'Meat': '🥩',
  'Household': '🧹',
  'Personal Care': '🧴',
  'Pantry': '🫙',
  'Frozen': '🧊',
  'Other': '📦',
};

export const mockProducts: Product[] = [
  {
    id: 'p1', name: 'Full Cream Milk', brand: 'Amul', category: 'Dairy',
    price: 65, unit: 'packet', size: '1 Litre',
    image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&h=400&fit=crop',
    tags: ['milk', 'dairy', 'doodh', 'fresh', 'amul'],
    seasonal: false, available: true, substitutes: ['p2', 'p3']
  },
  {
    id: 'p2', name: 'Almond Milk', brand: 'Raw Pressery', category: 'Dairy',
    price: 150, unit: 'bottle', size: '1 Litre',
    image: 'https://images.unsplash.com/photo-1600788886242-5c96aabe3757?w=400&h=400&fit=crop',
    tags: ['milk', 'dairy-free', 'vegan', 'almond', 'almond milk'],
    seasonal: false, available: true, substitutes: ['p1', 'p3']
  },
  {
    id: 'p3', name: 'Oat Milk', brand: 'Oatly', category: 'Dairy',
    price: 180, unit: 'carton', size: '1 Litre',
    image: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=400&h=400&fit=crop',
    tags: ['milk', 'dairy-free', 'vegan', 'oat', 'oat milk'],
    seasonal: false, available: false, substitutes: ['p1', 'p2']
  },
  {
    id: 'p14', name: 'Paneer', brand: 'Amul', category: 'Dairy',
    price: 90, unit: 'packet', size: '200g',
    image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&h=400&fit=crop',
    tags: ['paneer', 'cheese', 'dairy', 'amul'],
    seasonal: false, available: true, substitutes: ['p15']
  },
  {
    id: 'p15', name: 'Cheddar Cheese', brand: 'Amul', category: 'Dairy',
    price: 120, unit: 'packet', size: '200g',
    image: 'https://images.unsplash.com/photo-1618164436241-4473940d1f5c?w=400&h=400&fit=crop',
    tags: ['cheese', 'cheddar', 'dairy'],
    seasonal: false, available: true, substitutes: ['p14']
  },
  {
    id: 'p16', name: 'Greek Yogurt', brand: 'Epigamia', category: 'Dairy',
    price: 60, unit: 'cup', size: '90g',
    image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400&h=400&fit=crop',
    tags: ['yogurt', 'curd', 'dahi', 'greek yogurt'],
    seasonal: false, available: true, substitutes: []
  },
  {
    id: 'p17', name: 'Butter', brand: 'Amul', category: 'Dairy',
    price: 55, unit: 'packet', size: '100g',
    image: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=400&h=400&fit=crop',
    tags: ['butter', 'makhan', 'dairy', 'amul'],
    seasonal: false, available: true, substitutes: []
  },
  {
    id: 'p25', name: 'Eggs', brand: 'Fresh Farm', category: 'Dairy',
    price: 72, unit: 'dozen', size: '12 pieces',
    image: 'https://images.unsplash.com/photo-1598965675045-45c5e72c7d05?w=400&h=400&fit=crop',
    tags: ['egg', 'eggs', 'anda', 'ande'],
    seasonal: false, available: true, substitutes: []
  },

  {
    id: 'p4', name: 'Royal Gala Apples', brand: 'Imported', category: 'Produce',
    price: 180, unit: 'kg', size: '1 kg',
    image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400&h=400&fit=crop',
    tags: ['apple', 'apples', 'fruit', 'seb', 'fresh'],
    seasonal: false, available: true, substitutes: ['p5']
  },
  {
    id: 'p5', name: 'Alphonso Mangoes', brand: 'Ratnagiri', category: 'Produce',
    price: 450, unit: 'dozen', size: '12 pieces',
    image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=400&h=400&fit=crop',
    tags: ['mango', 'mangoes', 'fruit', 'aam', 'fresh', 'summer', 'alphonso'],
    seasonal: true, available: true, substitutes: ['p4']
  },
  {
    id: 'p11', name: 'Bananas', brand: 'Local Farm', category: 'Produce',
    price: 40, unit: 'dozen', size: '12 pieces',
    image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&h=400&fit=crop',
    tags: ['banana', 'bananas', 'kela', 'fruit', 'fresh'],
    seasonal: false, available: true, substitutes: []
  },
  {
    id: 'p12', name: 'Tomatoes', brand: 'Fresh Farm', category: 'Produce',
    price: 30, unit: 'kg', size: '1 kg',
    image: 'https://images.unsplash.com/photo-1546470427-0d4db154c816?w=400&h=400&fit=crop',
    tags: ['tomato', 'tomatoes', 'tamatar', 'vegetable'],
    seasonal: false, available: true, substitutes: []
  },
  {
    id: 'p13', name: 'Onions', brand: 'Local Farm', category: 'Produce',
    price: 35, unit: 'kg', size: '1 kg',
    image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=400&h=400&fit=crop',
    tags: ['onion', 'onions', 'pyaz', 'pyaaz', 'vegetable'],
    seasonal: false, available: true, substitutes: []
  },
  {
    id: 'p29', name: 'Fresh Green Grapes', brand: 'Fresh Farm', category: 'Produce',
    price: 90, unit: 'kg', size: '1 kg',
    image: 'https://images.unsplash.com/photo-1596363505729-c190a9ce46ce?w=400&h=400&fit=crop',
    tags: ['grape', 'grapes', 'angur', 'angoor', 'fruit', 'fresh'],
    seasonal: false, available: true, substitutes: ['p30']
  },
  {
    id: 'p30', name: 'Black Seedless Grapes', brand: 'Fresh Farm', category: 'Produce',
    price: 110, unit: 'kg', size: '1 kg',
    image: 'https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=400&h=400&fit=crop',
    tags: ['grape', 'grapes', 'angur', 'angoor', 'black grapes', 'fruit'],
    seasonal: false, available: true, substitutes: ['p29']
  },
  {
    id: 'p31', name: 'Fresh Potatoes', brand: 'Local Farm', category: 'Produce',
    price: 28, unit: 'kg', size: '1 kg',
    image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400&h=400&fit=crop',
    tags: ['potato', 'potatoes', 'aloo', 'alu', 'vegetable'],
    seasonal: false, available: true, substitutes: []
  },
  {
    id: 'p32', name: 'Fresh Ginger', brand: 'Fresh Farm', category: 'Produce',
    price: 45, unit: 'packet', size: '250g',
    image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=400&h=400&fit=crop',
    tags: ['ginger', 'adrak', 'vegetable'],
    seasonal: false, available: true, substitutes: []
  },
  {
    id: 'p33', name: 'Fresh Garlic', brand: 'Fresh Farm', category: 'Produce',
    price: 50, unit: 'packet', size: '250g',
    image: 'https://images.unsplash.com/photo-1615477041757-550a316086f6?w=400&h=400&fit=crop',
    tags: ['garlic', 'lahsun', 'lasan', 'vegetable'],
    seasonal: false, available: true, substitutes: []
  },
  {
    id: 'p26', name: 'Spinach', brand: 'Fresh Farm', category: 'Produce',
    price: 25, unit: 'bunch', size: '250g',
    image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&h=400&fit=crop',
    tags: ['spinach', 'palak', 'green', 'vegetable'],
    seasonal: false, available: true, substitutes: []
  },

  {
    id: 'p8', name: 'Whole Wheat Bread', brand: 'Britannia', category: 'Bakery',
    price: 45, unit: 'packet', size: '400g',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&h=400&fit=crop',
    tags: ['bread', 'bakery', 'breakfast', 'wheat'],
    seasonal: false, available: true, substitutes: []
  },

  {
    id: 'p9', name: 'Mineral Water', brand: 'Aquafina', category: 'Beverages',
    price: 20, unit: 'bottle', size: '1 Litre',
    image: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=400&h=400&fit=crop',
    tags: ['water', 'pani', 'bottle', 'aquafina'],
    seasonal: false, available: true, substitutes: ['p10']
  },
  {
    id: 'p10', name: 'Mineral Water', brand: 'Kinley', category: 'Beverages',
    price: 20, unit: 'bottle', size: '1 Litre',
    image: 'https://images.unsplash.com/photo-1560023907-5f339617ea30?w=400&h=400&fit=crop',
    tags: ['water', 'pani', 'bottle', 'kinley'],
    seasonal: false, available: true, substitutes: ['p9']
  },
  {
    id: 'p18', name: 'Green Tea', brand: 'Lipton', category: 'Beverages',
    price: 195, unit: 'box', size: '25 bags',
    image: 'https://images.unsplash.com/photo-1556881286-fc6915169721?w=400&h=400&fit=crop',
    tags: ['tea', 'chai', 'green tea'],
    seasonal: false, available: true, substitutes: []
  },
  {
    id: 'p19', name: 'Orange Juice', brand: 'Tropicana', category: 'Beverages',
    price: 100, unit: 'carton', size: '1 Litre',
    image: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=400&h=400&fit=crop',
    tags: ['juice', 'orange', 'orange juice'],
    seasonal: false, available: true, substitutes: []
  },

  {
    id: 'p6', name: 'Strong Teeth Toothpaste', brand: 'Colgate', category: 'Personal Care',
    price: 99, unit: 'tube', size: '200g',
    image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&h=400&fit=crop',
    tags: ['toothpaste', 'dental', 'colgate'],
    seasonal: false, available: true, substitutes: ['p7']
  },
  {
    id: 'p7', name: 'Rapid Relief Toothpaste', brand: 'Sensodyne', category: 'Personal Care',
    price: 180, unit: 'tube', size: '150g',
    image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&h=400&fit=crop',
    tags: ['toothpaste', 'dental', 'sensodyne'],
    seasonal: false, available: true, substitutes: ['p6']
  },
  {
    id: 'p20', name: 'Daily Moisture Shampoo', brand: 'Dove', category: 'Personal Care',
    price: 210, unit: 'bottle', size: '340ml',
    image: 'https://images.unsplash.com/photo-1615397349754-cfa2066a298e?w=400&h=400&fit=crop',
    tags: ['shampoo', 'dove', 'hair'],
    seasonal: false, available: true, substitutes: []
  },
  {
    id: 'p21', name: 'Hand Wash', brand: 'Dettol', category: 'Personal Care',
    price: 85, unit: 'bottle', size: '200ml',
    image: 'https://images.unsplash.com/photo-1584305574647-0cc949a2bb9f?w=400&h=400&fit=crop',
    tags: ['hand wash', 'soap', 'dettol'],
    seasonal: false, available: true, substitutes: []
  },

  {
    id: 'p22', name: 'Basmati Rice', brand: 'India Gate', category: 'Pantry',
    price: 280, unit: 'bag', size: '5 kg',
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&h=400&fit=crop',
    tags: ['rice', 'chawal', 'basmati'],
    seasonal: false, available: true, substitutes: []
  },
  {
    id: 'p23', name: 'Refined Oil', brand: 'Fortune', category: 'Pantry',
    price: 160, unit: 'bottle', size: '1 Litre',
    image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&h=400&fit=crop',
    tags: ['oil', 'cooking oil', 'tel'],
    seasonal: false, available: true, substitutes: []
  },
  {
    id: 'p24', name: 'Wheat Flour', brand: 'Aashirvaad', category: 'Pantry',
    price: 350, unit: 'bag', size: '10 kg',
    image: 'https://images.unsplash.com/photo-1627485937980-221c8bc3c8a3?w=400&h=400&fit=crop',
    tags: ['atta', 'flour', 'wheat', 'aata'],
    seasonal: false, available: true, substitutes: []
  },

  {
    id: 'p27', name: 'Classic Salted Chips', brand: 'Lays', category: 'Snacks',
    price: 30, unit: 'packet', size: '52g',
    image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400&h=400&fit=crop',
    tags: ['chips', 'lays', 'snack', 'namkeen'],
    seasonal: false, available: true, substitutes: []
  },
  {
    id: 'p28', name: 'Dark Chocolate', brand: 'Cadbury', category: 'Snacks',
    price: 110, unit: 'bar', size: '140g',
    image: 'https://images.unsplash.com/photo-1549007994-cb92caefdbc4?w=400&h=400&fit=crop',
    tags: ['chocolate', 'cadbury', 'snack'],
    seasonal: false, available: true, substitutes: []
  },
];

export const mockHistory: PurchaseHistory[] = [
  { productId: '1', productName: 'Essence Mascara Lash Princess', purchaseCount: 12, lastPurchased: Date.now() - 2 * 86400000, averageQuantity: 2 },
  { productId: '2', productName: 'Eyeshadow Palette with Mirror', purchaseCount: 8, lastPurchased: Date.now() - 3 * 86400000, averageQuantity: 1 },
  { productId: '3', productName: 'Powder Canister', purchaseCount: 7, lastPurchased: Date.now() - 4 * 86400000, averageQuantity: 1 },
  { productId: '4', productName: 'Red Lipstick', purchaseCount: 5, lastPurchased: Date.now() - 7 * 86400000, averageQuantity: 2 },
  { productId: '5', productName: 'Red Nail Polish', purchaseCount: 6, lastPurchased: Date.now() - 5 * 86400000, averageQuantity: 1 },
  { productId: '6', productName: 'Calvin Klein CK One', purchaseCount: 4, lastPurchased: Date.now() - 10 * 86400000, averageQuantity: 1 },
  { productId: '7', productName: 'Chanel Coco Mademoiselle Intense', purchaseCount: 3, lastPurchased: Date.now() - 14 * 86400000, averageQuantity: 1 },
];
