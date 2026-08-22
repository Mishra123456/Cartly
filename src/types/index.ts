export type Category = string;

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: Category;
  subcategory?: string;
  price: number;
  originalPrice?: number;
  unit: string;
  size: string;
  image: string;
  tags: string[];
  seasonal: boolean;
  available: boolean;
  substitutes: string[]; // array of product IDs
}

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  quantity: number;
  unit: string;
  category: Category;
  completed: boolean;
  addedAt: number;
}

export interface PurchaseHistory {
  productId: string;
  productName: string;
  purchaseCount: number;
  lastPurchased: number;
  averageQuantity: number;
}

export type Intent = 'ADD_ITEM' | 'REMOVE_ITEM' | 'UPDATE_QUANTITY' | 'SEARCH_PRODUCT' | 'FILTER_PRODUCTS' | 'SHOW_LIST' | 'CLEAR_LIST' | 'MARK_COMPLETE' | 'GET_RECOMMENDATIONS' | 'GET_SUBSTITUTES' | 'SET_BUDGET' | 'OPTIMIZE_CART' | 'COOK_RECIPE' | 'UNKNOWN';

export interface NLPItem {
  product: string;
  quantity?: number;
  unit?: string;
  name?: string;
}

export interface NLPResult {
  intent: Intent;
  product?: string;
  quantity?: number;
  unit?: string;
  brand?: string;
  category?: string;
  priceMin?: number;
  priceMax?: number;
  budgetAmount?: number;
  recipeName?: string;
  items?: NLPItem[];
  rawText: string;
}
