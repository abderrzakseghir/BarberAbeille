/**
 * Helper pour simuler une base de données avec Vercel Blob
 * Gère les fichiers JSON pour les RDV et les produits
 * Gère aussi l'upload des images
 */

import { put, list, del } from '@vercel/blob';
import { Appointment, Product, ProductReservation } from './types';

// Noms des fichiers JSON dans le Blob
const APPOINTMENTS_FILE = 'data/appointments.json';
const PRODUCTS_FILE = 'data/products.json';
const RESERVATIONS_FILE = 'data/reservations.json';

// ============================================
// UTILITAIRES GÉNÉRIQUES
// ============================================

/**
 * Lit un fichier JSON depuis le Blob
 */
async function readJsonFile<T>(filename: string, defaultValue: T[]): Promise<T[]> {
  try {
    const { blobs } = await list({ prefix: filename });
    
    if (blobs.length === 0) {
      console.log(`📄 Fichier ${filename} non trouvé, création...`);
      await writeJsonFile(filename, defaultValue);
      return defaultValue;
    }

    const response = await fetch(blobs[0].url, {
      cache: 'no-store'
    });

    if (!response.ok) {
      throw new Error(`Erreur fetch: ${response.status}`);
    }

    const data = await response.json();
    return data as T[];

  } catch (error) {
    console.error(`❌ Erreur lecture ${filename}:`, error);
    return defaultValue;
  }
}

/**
 * Écrit un fichier JSON dans le Blob
 */
async function writeJsonFile<T>(filename: string, data: T[]): Promise<boolean> {
  try {
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });

    await put(filename, blob, {
      access: 'public',
      addRandomSuffix: false
    });

    console.log(`✅ Fichier ${filename} sauvegardé`);
    return true;

  } catch (error) {
    console.error(`❌ Erreur écriture ${filename}:`, error);
    return false;
  }
}

// ============================================
// GESTION DES RENDEZ-VOUS
// ============================================

/**
 * Récupère tous les rendez-vous
 */
export async function getAppointments(): Promise<Appointment[]> {
  return readJsonFile<Appointment>(APPOINTMENTS_FILE, []);
}

/**
 * Récupère les RDV d'un client par téléphone
 */
export async function getAppointmentsByPhone(phone: string): Promise<Appointment[]> {
  const appointments = await getAppointments();
  const normalizedPhone = phone.replace(/\s/g, '');
  return appointments.filter(a => 
    a.clientPhone.replace(/\s/g, '') === normalizedPhone
  );
}

/**
 * Récupère un RDV par son ID
 */
export async function getAppointmentById(id: string): Promise<Appointment | null> {
  const appointments = await getAppointments();
  return appointments.find(a => a.id === id) || null;
}

/**
 * Récupère les RDV d'une date donnée
 */
export async function getAppointmentsByDate(date: string): Promise<Appointment[]> {
  const appointments = await getAppointments();
  return appointments.filter(a => a.date === date && a.status !== 'cancelled');
}

/**
 * Ajoute un nouveau rendez-vous
 */
export async function addAppointment(appointment: Omit<Appointment, 'id' | 'createdAt'>): Promise<Appointment | null> {
  try {
    const appointments = await getAppointments();
    
    const newAppointment: Appointment = {
      ...appointment,
      id: `rdv-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString()
    };

    appointments.push(newAppointment);
    const success = await writeJsonFile(APPOINTMENTS_FILE, appointments);

    return success ? newAppointment : null;

  } catch (error) {
    console.error('❌ Erreur ajout RDV:', error);
    return null;
  }
}

/**
 * Met à jour le statut d'un RDV
 */
export async function updateAppointmentStatus(
  id: string, 
  status: Appointment['status']
): Promise<Appointment | null> {
  try {
    const appointments = await getAppointments();
    const index = appointments.findIndex(a => a.id === id);

    if (index === -1) {
      return null;
    }

    appointments[index].status = status;
    const success = await writeJsonFile(APPOINTMENTS_FILE, appointments);

    return success ? appointments[index] : null;

  } catch (error) {
    console.error('❌ Erreur mise à jour RDV:', error);
    return null;
  }
}

/**
 * Supprime un RDV (soft delete = cancelled)
 */
export async function cancelAppointment(id: string): Promise<Appointment | null> {
  return updateAppointmentStatus(id, 'cancelled');
}

// ============================================
// GESTION DES PRODUITS
// ============================================

/**
 * Récupère tous les produits
 */
export async function getProducts(): Promise<Product[]> {
  return readJsonFile<Product>(PRODUCTS_FILE, []);
}

/**
 * Récupère les produits disponibles
 */
export async function getAvailableProducts(): Promise<Product[]> {
  const products = await getProducts();
  return products.filter(p => p.available && p.stock > 0);
}

/**
 * Récupère un produit par son ID
 */
export async function getProductById(id: string): Promise<Product | null> {
  const products = await getProducts();
  return products.find(p => p.id === id) || null;
}

/**
 * Ajoute un nouveau produit
 */
export async function addProduct(
  product: Omit<Product, 'id' | 'createdAt' | 'imageUrl'>,
  imageUrl: string
): Promise<Product | null> {
  try {
    const products = await getProducts();

    const newProduct: Product = {
      ...product,
      id: `prod-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      imageUrl,
      createdAt: new Date().toISOString()
    };

    products.push(newProduct);
    const success = await writeJsonFile(PRODUCTS_FILE, products);

    return success ? newProduct : null;

  } catch (error) {
    console.error('❌ Erreur ajout produit:', error);
    return null;
  }
}

/**
 * Met à jour un produit
 */
export async function updateProduct(
  id: string, 
  updates: Partial<Omit<Product, 'id' | 'createdAt'>>
): Promise<Product | null> {
  try {
    const products = await getProducts();
    const index = products.findIndex(p => p.id === id);

    if (index === -1) {
      return null;
    }

    products[index] = { ...products[index], ...updates };
    const success = await writeJsonFile(PRODUCTS_FILE, products);

    return success ? products[index] : null;

  } catch (error) {
    console.error('❌ Erreur mise à jour produit:', error);
    return null;
  }
}

/**
 * Supprime un produit
 */
export async function deleteProduct(id: string): Promise<boolean> {
  try {
    const products = await getProducts();
    const product = products.find(p => p.id === id);

    if (!product) {
      return false;
    }

    // Supprimer l'image du Blob si elle existe
    if (product.imageUrl && product.imageUrl.includes('blob.vercel-storage.com')) {
      try {
        await del(product.imageUrl);
      } catch (e) {
        console.warn('⚠️ Image non supprimée:', e);
      }
    }

    const filteredProducts = products.filter(p => p.id !== id);
    return writeJsonFile(PRODUCTS_FILE, filteredProducts);

  } catch (error) {
    console.error('❌ Erreur suppression produit:', error);
    return false;
  }
}

// ============================================
// GESTION DES IMAGES
// ============================================

/**
 * Upload une image de produit
 */
export async function uploadProductImage(
  file: File | Blob,
  filename: string
): Promise<string | null> {
  try {
    const cleanFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_');
    const path = `products/${Date.now()}-${cleanFilename}`;

    const blob = await put(path, file, {
      access: 'public',
      addRandomSuffix: false
    });

    console.log(`✅ Image uploadée: ${blob.url}`);
    return blob.url;

  } catch (error) {
    console.error('❌ Erreur upload image:', error);
    return null;
  }
}

// ============================================
// GESTION DES RÉSERVATIONS DE PRODUITS
// ============================================

/**
 * Récupère toutes les réservations de produits
 */
export async function getProductReservations(): Promise<ProductReservation[]> {
  return readJsonFile<ProductReservation>(RESERVATIONS_FILE, []);
}

/**
 * Ajoute une réservation de produit
 */
export async function addProductReservation(
  reservation: Omit<ProductReservation, 'id' | 'createdAt'>
): Promise<ProductReservation | null> {
  try {
    const reservations = await getProductReservations();

    const newReservation: ProductReservation = {
      ...reservation,
      id: `res-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString()
    };

    reservations.push(newReservation);
    const success = await writeJsonFile(RESERVATIONS_FILE, reservations);

    return success ? newReservation : null;

  } catch (error) {
    console.error('❌ Erreur ajout réservation:', error);
    return null;
  }
}

/**
 * Met à jour le statut d'une réservation
 */
export async function updateReservationStatus(
  id: string,
  status: ProductReservation['status']
): Promise<ProductReservation | null> {
  try {
    const reservations = await getProductReservations();
    const index = reservations.findIndex(r => r.id === id);

    if (index === -1) {
      return null;
    }

    reservations[index].status = status;
    const success = await writeJsonFile(RESERVATIONS_FILE, reservations);

    return success ? reservations[index] : null;

  } catch (error) {
    console.error('❌ Erreur mise à jour réservation:', error);
    return null;
  }
}

// ============================================
// UTILITAIRES CRÉNEAUX HORAIRES
// ============================================

/**
 * Génère les créneaux horaires disponibles pour une date
 */
export async function getAvailableTimeSlots(
  date: string,
  serviceDuration: number
): Promise<string[]> {
  // Horaires d'ouverture (9h-19h, pause 12h-14h)
  const openingSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
    '17:00', '17:30', '18:00', '18:30'
  ];

  // Récupérer les RDV existants pour cette date
  const existingAppointments = await getAppointmentsByDate(date);

  // Filtrer les créneaux déjà pris
  const bookedSlots = existingAppointments.map(a => a.time);

  return openingSlots.filter(slot => !bookedSlots.includes(slot));
}
