// Types pour les services (depuis GitHub)
export interface Service {
  id: string;
  name: string;
  description: string;
  duration: number; // en minutes
  price: number;
  category: 'coupe' | 'barbe' | 'soin' | 'pack';
}

// Types pour les rendez-vous (Vercel Blob)
export interface Appointment {
  id: string;
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  serviceId: string;
  serviceName: string;
  servicePrice: number;
  date: string; // ISO string
  time: string; // HH:mm
  status: 'confirmed' | 'cancelled' | 'completed';
  createdAt: string;
  notes?: string;
}

// Types pour les produits (Vercel Blob)
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  stock: number;
  category: 'cire' | 'huile' | 'shampoing' | 'accessoire' | 'autre';
  available: boolean;
  createdAt: string;
}

// Types pour les réservations de produits
export interface ProductReservation {
  id: string;
  productId: string;
  productName: string;
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  quantity: number;
  status: 'pending' | 'ready' | 'collected' | 'cancelled';
  createdAt: string;
}

// Types pour le panier (côté client)
export interface CartItem {
  product: Product;
  quantity: number;
}

// Types pour les créneaux horaires
export interface TimeSlot {
  time: string;
  available: boolean;
}

// Types pour les données du formulaire de RDV
export interface AppointmentFormData {
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  serviceId: string;
  date: string;
  time: string;
  notes?: string;
}

// Types pour les données du formulaire de produit
export interface ProductFormData {
  name: string;
  description: string;
  price: number;
  category: Product['category'];
  stock: number;
}
