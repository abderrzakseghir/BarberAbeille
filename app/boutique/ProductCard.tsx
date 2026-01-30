'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Product } from '@/lib/types';
import { ShoppingBag, X, User, Phone, Mail, Loader2, CheckCircle } from 'lucide-react';

interface Props {
  product: Product;
}

export default function ProductCard({ product }: Props) {
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    clientName: '',
    clientPhone: '',
    clientEmail: '',
    quantity: 1
  });

  async function handleReserve(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          productName: product.name,
          ...formData
        })
      });

      const data = await res.json();

      if (data.success) {
        setSuccess(true);
        setTimeout(() => {
          setShowModal(false);
          setSuccess(false);
          setFormData({ clientName: '', clientPhone: '', clientEmail: '', quantity: 1 });
        }, 2000);
      } else {
        alert('Erreur: ' + (data.error || 'Impossible de réserver'));
      }
    } catch (error) {
      alert('Erreur de connexion');
    }

    setLoading(false);
  }

  const categoryLabels: Record<string, string> = {
    cire: '💇 Coiffant',
    huile: '✨ Soin',
    shampoing: '🧴 Shampoing',
    accessoire: '🪒 Accessoire',
    autre: '📦 Autre'
  };

  return (
    <>
      <div className="glass rounded-2xl overflow-hidden card-hover flex flex-col">
        {/* Image */}
        <div className="relative aspect-square bg-barber-medium">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-6xl opacity-50">📦</span>
            </div>
          )}
          
          {/* Category Badge */}
          <span className="absolute top-3 left-3 bg-barber-dark/80 text-honey-400 text-xs px-2 py-1 rounded-full">
            {categoryLabels[product.category] || product.category}
          </span>

          {/* Stock indicator */}
          {product.stock <= 3 && product.stock > 0 && (
            <span className="absolute top-3 right-3 bg-red-500/80 text-white text-xs px-2 py-1 rounded-full">
              Plus que {product.stock} !
            </span>
          )}
        </div>

        {/* Content */}
        <div className="p-4 flex-grow flex flex-col">
          <h3 className="text-white font-bold text-lg mb-1">{product.name}</h3>
          <p className="text-gray-400 text-sm mb-4 flex-grow line-clamp-2">
            {product.description}
          </p>

          <div className="flex items-center justify-between">
            <span className="text-honey-400 font-bold text-xl">
              {product.price.toFixed(2)} €
            </span>
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 bg-honey-500 hover:bg-honey-600 text-barber-dark font-semibold py-2 px-4 rounded-lg transition-all btn-press"
            >
              <ShoppingBag size={18} />
              Réserver
            </button>
          </div>
        </div>
      </div>

      {/* Modal de réservation */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
          <div className="glass rounded-2xl w-full max-w-md p-6 animate-fade-in-up">
            {success ? (
              <div className="text-center py-8">
                <CheckCircle className="text-green-400 mx-auto mb-4" size={60} />
                <h3 className="text-xl font-bold text-white mb-2">Réservation confirmée !</h3>
                <p className="text-gray-400">Un email de confirmation vous a été envoyé.</p>
              </div>
            ) : (
              <>
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-honey-400">Réserver ce produit</h3>
                  <button
                    onClick={() => setShowModal(false)}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <X className="text-gray-400" size={24} />
                  </button>
                </div>

                {/* Product Summary */}
                <div className="flex gap-4 mb-6 p-4 bg-white/5 rounded-xl">
                  <div className="w-16 h-16 rounded-lg bg-barber-medium overflow-hidden shrink-0">
                    {product.imageUrl ? (
                      <Image
                        src={product.imageUrl}
                        alt={product.name}
                        width={64}
                        height={64}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-2xl">📦</span>
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-white font-semibold">{product.name}</p>
                    <p className="text-honey-400 font-bold">{product.price.toFixed(2)} €</p>
                  </div>
                </div>

                {/* Form */}
                <form onSubmit={handleReserve} className="space-y-4">
                  <div>
                    <label className="block text-honey-400 font-semibold mb-2 text-sm">
                      <User className="inline mr-1" size={16} />
                      Votre nom
                    </label>
                    <input
                      type="text"
                      value={formData.clientName}
                      onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                      placeholder="Jean Dupont"
                      className="w-full p-3 rounded-xl bg-white/10 border border-honey-500/30 text-white placeholder-gray-500 focus:border-honey-500 transition-colors"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-honey-400 font-semibold mb-2 text-sm">
                      <Phone className="inline mr-1" size={16} />
                      Téléphone
                    </label>
                    <input
                      type="tel"
                      value={formData.clientPhone}
                      onChange={(e) => setFormData({ ...formData, clientPhone: e.target.value })}
                      placeholder="06 12 34 56 78"
                      className="w-full p-3 rounded-xl bg-white/10 border border-honey-500/30 text-white placeholder-gray-500 focus:border-honey-500 transition-colors"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-honey-400 font-semibold mb-2 text-sm">
                      <Mail className="inline mr-1" size={16} />
                      Email
                    </label>
                    <input
                      type="email"
                      value={formData.clientEmail}
                      onChange={(e) => setFormData({ ...formData, clientEmail: e.target.value })}
                      placeholder="jean@email.com"
                      className="w-full p-3 rounded-xl bg-white/10 border border-honey-500/30 text-white placeholder-gray-500 focus:border-honey-500 transition-colors"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-honey-400 font-semibold mb-2 text-sm">
                      Quantité
                    </label>
                    <select
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) })}
                      className="w-full p-3 rounded-xl bg-white/10 border border-honey-500/30 text-white focus:border-honey-500 transition-colors"
                    >
                      {Array.from({ length: Math.min(product.stock, 5) }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={n} className="bg-barber-dark">
                          {n}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Total */}
                  <div className="flex justify-between items-center py-3 border-t border-honey-500/20">
                    <span className="text-gray-400">Total à payer au retrait</span>
                    <span className="text-honey-400 font-bold text-xl">
                      {(product.price * formData.quantity).toFixed(2)} €
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-honey-500 hover:bg-honey-600 disabled:bg-gray-700 text-barber-dark font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="animate-spin" size={20} />
                        Réservation...
                      </>
                    ) : (
                      <>
                        <ShoppingBag size={20} />
                        Confirmer la réservation
                      </>
                    )}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
