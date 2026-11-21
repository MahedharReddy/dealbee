export type UserRole = 'customer' | 'merchant' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  avatarUrl?: string;
  favoriteBrands: string[];
  favoriteCategories: string[];
  savedOfferIds: string[];
  shoppingHistory: ShoppingHistoryItem[];
  notificationsEnabled: boolean;
  merchantId?: string;
}

export interface ShoppingHistoryItem {
  id: string;
  offerId: string;
  storeName: string;
  brandName: string;
  title: string;
  discountPercent: number;
  redeemedAt: string;
  savingsEstimated: number;
}

export type CategoryType = 
  | 'fashion'
  | 'electronics'
  | 'malls'
  | 'food'
  | 'groceries'
  | 'health'
  | 'education'
  | 'entertainment'
  | 'travel';

export interface CategoryInfo {
  id: CategoryType;
  label: string;
  iconName: string;
  brands: string[];
  description: string;
  badgeColor: string;
}

export interface Store {
  id: string;
  merchantId: string;
  name: string;
  brandName: string;
  category: CategoryType;
  city: string;
  area: string;
  address: string;
  lat: number;
  lng: number;
  isMall: boolean;
  mallName?: string;
  phone: string;
  rating: number;
  logoUrl: string;
  verified: boolean;
  timings: string;
}

export interface Offer {
  id: string;
  storeId: string;
  storeName: string;
  brandName: string;
  title: string;
  description: string;
  discountPercent: number;
  originalPrice?: number;
  discountedPrice?: number;
  category: CategoryType;
  startDate: string;
  endDate: string;
  storeAddress: string;
  lat: number;
  lng: number;
  bannerImage: string;
  couponCode: string;
  terms: string;
  isActive: boolean;
  isApproved: boolean;
  viewsCount: number;
  clicksCount: number;
  savesCount: number;
  redemptionsCount: number;
  featured?: boolean;
  mallName?: string;
  tags: string[];
  distanceKm?: number;
  travelTimeMinutes?: number;
  rating?: number;
}

export interface CityData {
  name: string;
  state: string;
  lat: number;
  lng: number;
  popularAreas: string[];
}

export type RadiusFilter = 1 | 2 | 5 | 10 | 20 | 50;

export interface DealAlertNotification {
  id: string;
  userId?: string;
  title: string;
  message: string;
  offerId?: string;
  storeName?: string;
  brandName?: string;
  type: 'nearby' | 'new' | 'expiring' | 'brand';
  timestamp: string;
  isRead: boolean;
}

export interface MerchantVerificationData {
  merchantId: string;
  businessName: string;
  ownerName: string;
  gstin: string;
  storeLicenseNumber: string;
  documentType: string;
  status: 'pending' | 'verified' | 'rejected';
  submittedAt: string;
}

export interface PlatformAnalytics {
  totalUsers: number;
  activeMerchants: number;
  liveOffers: number;
  totalRedemptions: number;
  estimatedCustomerSavings: number;
  topCategories: { category: string; count: number }[];
  cityBreakdown: { city: string; offers: number }[];
}
