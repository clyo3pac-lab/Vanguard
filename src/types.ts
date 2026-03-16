export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  images: string[];
  videoUrl?: string;
  stock: number;
  likesCount?: number;
  showLikes?: boolean;
  isFutureLaunch: boolean;
  launchDate?: string;
}

export interface Store {
  id: string;
  name: string;
  address: string;
  city: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  role: 'customer' | 'admin';
  provenance?: string;
  createdAt: string;
}

export interface WaitlistEntry {
  email: string;
  productId: string;
  createdAt: string;
}
