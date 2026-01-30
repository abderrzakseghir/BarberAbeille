/**
 * Service pour récupérer les services depuis GitHub
 * Le fichier services.json est hébergé sur un repo GitHub public
 * Permet au coiffeur de modifier les prix directement sur GitHub
 */

import { Service } from './types';

const GITHUB_SERVICES_URL = process.env.GITHUB_SERVICES_URL || '';

// Services par défaut si GitHub n'est pas configuré
const DEFAULT_SERVICES: Service[] = [
  {
    id: 'coupe-homme',
    name: 'Coupe Homme',
    description: 'Coupe classique avec tondeuse et ciseaux',
    duration: 30,
    price: 18,
    category: 'coupe'
  },
  {
    id: 'coupe-enfant',
    name: 'Coupe Enfant (-12 ans)',
    description: 'Coupe adaptée aux plus jeunes',
    duration: 20,
    price: 12,
    category: 'coupe'
  },
  {
    id: 'coupe-degrade',
    name: 'Coupe Dégradé',
    description: 'Dégradé américain, fade ou skin fade',
    duration: 45,
    price: 22,
    category: 'coupe'
  },
  {
    id: 'barbe',
    name: 'Taille de Barbe',
    description: 'Taille et sculpture de barbe au rasoir',
    duration: 20,
    price: 12,
    category: 'barbe'
  },
  {
    id: 'barbe-royale',
    name: 'Barbe Royale',
    description: 'Taille barbe + serviette chaude + huile',
    duration: 35,
    price: 20,
    category: 'barbe'
  },
  {
    id: 'pack-complet',
    name: 'Pack Complet',
    description: 'Coupe + Barbe + Soin visage',
    duration: 60,
    price: 35,
    category: 'pack'
  },
  {
    id: 'soin-visage',
    name: 'Soin du Visage',
    description: 'Nettoyage, gommage et hydratation',
    duration: 25,
    price: 15,
    category: 'soin'
  },
  {
    id: 'coloration',
    name: 'Coloration Barbe/Cheveux',
    description: 'Coloration naturelle ou fantaisie',
    duration: 45,
    price: 25,
    category: 'soin'
  }
];

/**
 * Récupère les services depuis GitHub
 * Utilise revalidate: 0 pour toujours avoir les données à jour
 */
export async function getServices(): Promise<Service[]> {
  // Si pas d'URL GitHub configurée, retourne les services par défaut
  if (!GITHUB_SERVICES_URL) {
    console.log('⚠️ GITHUB_SERVICES_URL non configurée, utilisation des services par défaut');
    return DEFAULT_SERVICES;
  }

  try {
    const response = await fetch(GITHUB_SERVICES_URL, {
      next: { revalidate: 0 }, // Pas de cache
      headers: {
        'Accept': 'application/json',
        'Cache-Control': 'no-cache'
      }
    });

    if (!response.ok) {
      console.error(`❌ Erreur GitHub: ${response.status}`);
      return DEFAULT_SERVICES;
    }

    const services: Service[] = await response.json();
    
    // Validation basique
    if (!Array.isArray(services) || services.length === 0) {
      console.error('❌ Format de services invalide');
      return DEFAULT_SERVICES;
    }

    console.log(`✅ ${services.length} services chargés depuis GitHub`);
    return services;

  } catch (error) {
    console.error('❌ Erreur lors du fetch GitHub:', error);
    return DEFAULT_SERVICES;
  }
}

/**
 * Récupère un service par son ID
 */
export async function getServiceById(id: string): Promise<Service | null> {
  const services = await getServices();
  return services.find(s => s.id === id) || null;
}

/**
 * Récupère les services par catégorie
 */
export async function getServicesByCategory(category: Service['category']): Promise<Service[]> {
  const services = await getServices();
  return services.filter(s => s.category === category);
}

/**
 * Formate le prix en euros
 */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR'
  }).format(price);
}

/**
 * Formate la durée en texte lisible
 */
export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h${mins}` : `${hours}h`;
}
