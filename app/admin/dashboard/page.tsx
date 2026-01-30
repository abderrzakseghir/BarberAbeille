'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Calendar, Package, ShoppingBag, LogOut, TrendingUp, Clock, Users } from 'lucide-react';

interface Stats {
  todayAppointments: number;
  weekAppointments: number;
  totalProducts: number;
  pendingReservations: number;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Vérifier l'authentification
    const adminKey = localStorage.getItem('adminKey');
    if (!adminKey) {
      router.push('/admin');
      return;
    }

    loadStats();
  }, [router]);

  async function loadStats() {
    try {
      const res = await fetch('/api/admin/stats', {
        headers: {
          'x-admin-key': localStorage.getItem('adminKey') || ''
        }
      });
      const data = await res.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Erreur chargement stats:', error);
    }
    setLoading(false);
  }

  function handleLogout() {
    localStorage.removeItem('adminKey');
    router.push('/admin');
  }

  return (
    <div className="min-h-screen">
      {/* Header Admin */}
      <header className="glass sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <span className="text-3xl">🐝</span>
              <div>
                <span className="text-honey-400 font-bold">Admin</span>
                <span className="text-gray-400 text-sm block">L'Abeille</span>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-gray-400 hover:text-red-400 transition-colors"
            >
              <LogOut size={20} />
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Titre */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-honey-400 mb-2">Tableau de bord</h1>
          <p className="text-gray-400">Gérez votre barbershop</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          <StatCard
            icon={<Calendar className="text-honey-400" size={24} />}
            label="RDV Aujourd'hui"
            value={stats?.todayAppointments ?? '-'}
            loading={loading}
          />
          <StatCard
            icon={<TrendingUp className="text-green-400" size={24} />}
            label="RDV cette semaine"
            value={stats?.weekAppointments ?? '-'}
            loading={loading}
          />
          <StatCard
            icon={<Package className="text-blue-400" size={24} />}
            label="Produits"
            value={stats?.totalProducts ?? '-'}
            loading={loading}
          />
          <StatCard
            icon={<ShoppingBag className="text-purple-400" size={24} />}
            label="Réservations"
            value={stats?.pendingReservations ?? '-'}
            loading={loading}
          />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <QuickAction
            href="/admin/rdv"
            icon={<Calendar size={40} />}
            title="Gérer les RDV"
            description="Voir, confirmer ou annuler les rendez-vous"
            color="honey"
          />
          <QuickAction
            href="/admin/produits"
            icon={<Package size={40} />}
            title="Gérer les Produits"
            description="Ajouter, modifier ou supprimer des produits"
            color="blue"
          />
          <QuickAction
            href="/admin/reservations"
            icon={<ShoppingBag size={40} />}
            title="Réservations Click&Collect"
            description="Voir les réservations de produits"
            color="purple"
          />
        </div>

        {/* Today's Schedule Preview */}
        <div className="mt-10">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Clock className="text-honey-400" size={24} />
            Prochains RDV
          </h2>
          <Link
            href="/admin/rdv"
            className="glass rounded-xl p-6 block hover:bg-white/5 transition-colors"
          >
            <p className="text-gray-400 text-center">
              Voir le planning complet →
            </p>
          </Link>
        </div>
      </main>
    </div>
  );
}

function StatCard({ icon, label, value, loading }: { 
  icon: React.ReactNode; 
  label: string; 
  value: number | string;
  loading: boolean;
}) {
  return (
    <div className="glass rounded-xl p-4">
      <div className="flex items-center gap-3 mb-2">
        {icon}
        <span className="text-gray-400 text-sm">{label}</span>
      </div>
      <p className={`text-3xl font-bold text-white ${loading ? 'shimmer rounded' : ''}`}>
        {loading ? '...' : value}
      </p>
    </div>
  );
}

function QuickAction({ href, icon, title, description, color }: {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  color: 'honey' | 'blue' | 'purple';
}) {
  const colorClasses = {
    honey: 'text-honey-400 bg-honey-500/10 border-honey-500/30',
    blue: 'text-blue-400 bg-blue-500/10 border-blue-500/30',
    purple: 'text-purple-400 bg-purple-500/10 border-purple-500/30'
  };

  return (
    <Link
      href={href}
      className={`glass rounded-2xl p-6 border-2 ${colorClasses[color]} hover:scale-[1.02] transition-all`}
    >
      <div className={colorClasses[color].split(' ')[0]}>{icon}</div>
      <h3 className="text-white font-bold text-lg mt-4 mb-2">{title}</h3>
      <p className="text-gray-400 text-sm">{description}</p>
    </Link>
  );
}
