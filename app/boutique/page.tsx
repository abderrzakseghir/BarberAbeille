import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getAvailableProducts } from '@/lib/blob-db';
import ProductCard from './ProductCard';
import { ShoppingBag } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function BoutiquePage() {
  const products = await getAvailableProducts();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-grow py-8 px-4">
        <div className="container mx-auto">
          {/* Titre */}
          <div className="text-center mb-10">
            <span className="text-5xl mb-4 block">🛍️</span>
            <h1 className="text-3xl md:text-4xl font-bold text-honey-400 mb-2">
              Notre Boutique
            </h1>
            <p className="text-gray-400 max-w-xl mx-auto">
              Découvrez nos produits de qualité. Réservez en ligne et récupérez au salon !
            </p>
          </div>

          {/* Info Click & Collect */}
          <div className="bg-honey-500/10 border border-honey-500/30 rounded-xl p-4 mb-8 max-w-2xl mx-auto">
            <div className="flex items-start gap-3">
              <ShoppingBag className="text-honey-400 shrink-0 mt-1" size={24} />
              <div>
                <p className="text-honey-400 font-semibold">Click & Collect</p>
                <p className="text-gray-300 text-sm">
                  Réservez vos produits en ligne et venez les chercher au salon. 
                  Paiement sur place lors du retrait.
                </p>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          {products.length === 0 ? (
            <div className="text-center py-16">
              <span className="text-6xl block mb-4">📦</span>
              <h2 className="text-xl font-bold text-white mb-2">
                Boutique en préparation
              </h2>
              <p className="text-gray-400">
                Nos produits arrivent bientôt ! Revenez vite.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
