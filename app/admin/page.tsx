'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Loader2 } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [key, setKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Vérifier si déjà connecté
  useEffect(() => {
    const adminKey = localStorage.getItem('adminKey');
    if (adminKey) {
      router.push('/admin/dashboard');
    }
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key })
      });

      const data = await res.json();

      if (data.success) {
        localStorage.setItem('adminKey', key);
        router.push('/admin/dashboard');
      } else {
        setError('Clé incorrecte');
      }
    } catch (err) {
      setError('Erreur de connexion');
    }

    setLoading(false);
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="glass rounded-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <span className="text-5xl block mb-4">🔐</span>
          <h1 className="text-2xl font-bold text-honey-400">Espace Admin</h1>
          <p className="text-gray-400 mt-2">Accès réservé au barbier</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-honey-400 font-semibold mb-2">
              <Lock className="inline mr-2" size={18} />
              Clé secrète
            </label>
            <input
              type="password"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="Entrez la clé admin"
              className="w-full p-4 rounded-xl bg-white/10 border border-honey-500/30 text-white placeholder-gray-500 focus:border-honey-500 transition-colors"
              required
            />
          </div>

          {error && (
            <p className="text-red-400 text-center bg-red-400/10 p-3 rounded-lg">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-honey-500 hover:bg-honey-600 disabled:bg-gray-700 text-barber-dark font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Vérification...
              </>
            ) : (
              'Accéder'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
