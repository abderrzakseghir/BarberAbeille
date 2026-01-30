'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ProductReservation } from '@/lib/types';
import { 
  ArrowLeft, ShoppingBag, Phone, Mail, User, Clock, 
  CheckCircle, Package, Loader2, XCircle
} from 'lucide-react';

export default function AdminReservationsPage() {
  const router = useRouter();
  const [reservations, setReservations] = useState<ProductReservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const adminKey = localStorage.getItem('adminKey');
    if (!adminKey) {
      router.push('/admin');
      return;
    }
    loadReservations();
  }, [router]);

  async function loadReservations() {
    try {
      const res = await fetch('/api/admin/reservations', {
        headers: {
          'x-admin-key': localStorage.getItem('adminKey') || ''
        }
      });
      const data = await res.json();
      if (data.success) {
        setReservations(data.reservations);
      }
    } catch (error) {
      console.error('Erreur:', error);
    }
    setLoading(false);
  }

  async function updateStatus(id: string, status: ProductReservation['status']) {
    setUpdatingId(id);

    try {
      const res = await fetch(`/api/admin/reservations/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': localStorage.getItem('adminKey') || ''
        },
        body: JSON.stringify({ status })
      });

      const data = await res.json();

      if (data.success) {
        setReservations(prev =>
          prev.map(r => r.id === id ? { ...r, status } : r)
        );
      } else {
        alert('Erreur: ' + data.error);
      }
    } catch (error) {
      alert('Erreur de connexion');
    }

    setUpdatingId(null);
  }

  const statusLabels: Record<ProductReservation['status'], { label: string; color: string; icon: React.ReactNode }> = {
    pending: { label: 'En attente', color: 'text-yellow-400 bg-yellow-500/20', icon: <Clock size={14} /> },
    ready: { label: 'Prêt', color: 'text-blue-400 bg-blue-500/20', icon: <Package size={14} /> },
    collected: { label: 'Récupéré', color: 'text-green-400 bg-green-500/20', icon: <CheckCircle size={14} /> },
    cancelled: { label: 'Annulé', color: 'text-red-400 bg-red-500/20', icon: <XCircle size={14} /> }
  };

  // Séparer par statut
  const pendingReservations = reservations.filter(r => r.status === 'pending' || r.status === 'ready');
  const completedReservations = reservations.filter(r => r.status === 'collected' || r.status === 'cancelled');

  function formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link
              href="/admin/dashboard"
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft size={20} />
              Retour
            </Link>
            <h1 className="text-honey-400 font-bold">Réservations Click&Collect</h1>
            <div className="w-20" />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="animate-spin text-honey-400" size={40} />
          </div>
        ) : reservations.length === 0 ? (
          <div className="text-center py-12">
            <ShoppingBag className="text-gray-600 mx-auto mb-4" size={60} />
            <h2 className="text-xl font-bold text-white mb-2">Aucune réservation</h2>
            <p className="text-gray-400">Les réservations de produits apparaîtront ici</p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Pending Reservations */}
            {pendingReservations.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-honey-400 mb-4 flex items-center gap-2">
                  <Clock size={20} />
                  À traiter ({pendingReservations.length})
                </h2>
                <div className="space-y-4">
                  {pendingReservations.map((res) => (
                    <div key={res.id} className="glass rounded-xl p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="text-white font-bold">{res.productName}</h3>
                          <p className="text-gray-400 text-sm">Qté: {res.quantity}</p>
                        </div>
                        <span className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs ${statusLabels[res.status].color}`}>
                          {statusLabels[res.status].icon}
                          {statusLabels[res.status].label}
                        </span>
                      </div>

                      <div className="space-y-2 mb-4 text-sm">
                        <p className="flex items-center gap-2 text-white">
                          <User size={14} className="text-gray-400" />
                          {res.clientName}
                        </p>
                        <p className="flex items-center gap-2 text-gray-300">
                          <Phone size={14} className="text-gray-400" />
                          <a href={`tel:${res.clientPhone}`} className="hover:text-honey-400">
                            {res.clientPhone}
                          </a>
                        </p>
                        <p className="flex items-center gap-2 text-gray-400">
                          <Clock size={14} />
                          {formatDate(res.createdAt)}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        {res.status === 'pending' && (
                          <button
                            onClick={() => updateStatus(res.id, 'ready')}
                            disabled={updatingId === res.id}
                            className="flex-1 flex items-center justify-center gap-2 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-lg transition-colors"
                          >
                            {updatingId === res.id ? (
                              <Loader2 className="animate-spin" size={16} />
                            ) : (
                              <Package size={16} />
                            )}
                            Marquer prêt
                          </button>
                        )}
                        {res.status === 'ready' && (
                          <button
                            onClick={() => updateStatus(res.id, 'collected')}
                            disabled={updatingId === res.id}
                            className="flex-1 flex items-center justify-center gap-2 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg transition-colors"
                          >
                            {updatingId === res.id ? (
                              <Loader2 className="animate-spin" size={16} />
                            ) : (
                              <CheckCircle size={16} />
                            )}
                            Récupéré
                          </button>
                        )}
                        <button
                          onClick={() => updateStatus(res.id, 'cancelled')}
                          disabled={updatingId === res.id}
                          className="flex items-center justify-center gap-2 py-2 px-4 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-colors"
                        >
                          <XCircle size={16} />
                        </button>
                        <a
                          href={`sms:${res.clientPhone}`}
                          className="flex items-center justify-center gap-2 py-2 px-4 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
                        >
                          SMS
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Completed Reservations */}
            {completedReservations.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-gray-400 mb-4 flex items-center gap-2">
                  <CheckCircle size={20} />
                  Historique
                </h2>
                <div className="space-y-3">
                  {completedReservations.slice(0, 10).map((res) => (
                    <div key={res.id} className="glass rounded-xl p-4 opacity-70">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-white font-semibold">{res.productName}</p>
                          <p className="text-gray-400 text-sm">{res.clientName} • {formatDate(res.createdAt)}</p>
                        </div>
                        <span className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs ${statusLabels[res.status].color}`}>
                          {statusLabels[res.status].icon}
                          {statusLabels[res.status].label}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
