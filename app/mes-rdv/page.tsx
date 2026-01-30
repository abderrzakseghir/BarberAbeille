'use client';

import { useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Appointment } from '@/lib/types';
import { Search, Calendar, Clock, Scissors, CheckCircle, XCircle, Loader2 } from 'lucide-react';

export default function MesRdvPage() {
  const [phone, setPhone] = useState('');
  const [appointments, setAppointments] = useState<Appointment[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setSearched(true);

    try {
      const res = await fetch(`/api/appointments/by-phone?phone=${encodeURIComponent(phone)}`);
      const data = await res.json();
      setAppointments(data.appointments || []);
    } catch (error) {
      console.error('Erreur:', error);
      setAppointments([]);
    }

    setLoading(false);
  }

  // Séparer les RDV futurs et passés
  const now = new Date();
  const futureAppointments = appointments?.filter(a => {
    const rdvDate = new Date(`${a.date}T${a.time}`);
    return rdvDate >= now && a.status === 'confirmed';
  }).sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime()) || [];

  const pastAppointments = appointments?.filter(a => {
    const rdvDate = new Date(`${a.date}T${a.time}`);
    return rdvDate < now || a.status !== 'confirmed';
  }).sort((a, b) => new Date(`${b.date}T${b.time}`).getTime() - new Date(`${a.date}T${a.time}`).getTime()) || [];

  function formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }

  function getStatusBadge(appointment: Appointment) {
    const rdvDate = new Date(`${appointment.date}T${appointment.time}`);
    const isPast = rdvDate < now;

    if (appointment.status === 'cancelled') {
      return (
        <span className="flex items-center gap-1 text-red-400 bg-red-400/10 px-2 py-1 rounded-full text-xs">
          <XCircle size={14} />
          Annulé
        </span>
      );
    }

    if (appointment.status === 'completed' || isPast) {
      return (
        <span className="flex items-center gap-1 text-green-400 bg-green-400/10 px-2 py-1 rounded-full text-xs">
          <CheckCircle size={14} />
          Terminé
        </span>
      );
    }

    return (
      <span className="flex items-center gap-1 text-honey-400 bg-honey-400/10 px-2 py-1 rounded-full text-xs">
        <Calendar size={14} />
        Confirmé
      </span>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-grow py-8 px-4">
        <div className="container mx-auto max-w-2xl">
          {/* Titre */}
          <div className="text-center mb-10">
            <span className="text-5xl mb-4 block">📅</span>
            <h1 className="text-3xl md:text-4xl font-bold text-honey-400 mb-2">
              Mes Rendez-vous
            </h1>
            <p className="text-gray-400">
              Retrouvez tous vos RDV avec votre numéro de téléphone
            </p>
          </div>

          {/* Search Form */}
          <form onSubmit={handleSearch} className="mb-8">
            <div className="glass rounded-2xl p-6">
              <label className="block text-honey-400 font-semibold mb-3 text-center">
                Entrez votre numéro de téléphone
              </label>
              <div className="flex gap-3">
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="06 12 34 56 78"
                  className="flex-1 p-4 rounded-xl bg-white/10 border border-honey-500/30 text-white text-center text-lg placeholder-gray-500 focus:border-honey-500 transition-colors"
                  required
                />
                <button
                  type="submit"
                  disabled={loading || !phone.trim()}
                  className="bg-honey-500 hover:bg-honey-600 disabled:bg-gray-700 text-barber-dark font-bold px-6 rounded-xl transition-all flex items-center gap-2"
                >
                  {loading ? (
                    <Loader2 className="animate-spin" size={24} />
                  ) : (
                    <Search size={24} />
                  )}
                </button>
              </div>
            </div>
          </form>

          {/* Results */}
          {searched && !loading && (
            <>
              {appointments && appointments.length === 0 ? (
                <div className="text-center py-12">
                  <span className="text-6xl block mb-4">🔍</span>
                  <h2 className="text-xl font-bold text-white mb-2">
                    Aucun RDV trouvé
                  </h2>
                  <p className="text-gray-400">
                    Vérifiez le numéro ou prenez votre premier RDV !
                  </p>
                </div>
              ) : (
                <div className="space-y-8">
                  {/* Future Appointments */}
                  {futureAppointments.length > 0 && (
                    <div>
                      <h2 className="text-lg font-bold text-honey-400 mb-4 flex items-center gap-2">
                        <Calendar size={20} />
                        Prochains RDV
                      </h2>
                      <div className="space-y-3">
                        {futureAppointments.map((apt) => (
                          <div
                            key={apt.id}
                            className="glass rounded-xl p-4 border-l-4 border-honey-500"
                          >
                            <div className="flex justify-between items-start mb-2">
                              <h3 className="font-bold text-white">{apt.serviceName}</h3>
                              {getStatusBadge(apt)}
                            </div>
                            <div className="flex flex-wrap gap-4 text-sm text-gray-300">
                              <span className="flex items-center gap-1">
                                <Calendar size={14} className="text-honey-400" />
                                {formatDate(apt.date)}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock size={14} className="text-honey-400" />
                                {apt.time}
                              </span>
                            </div>
                            <p className="text-honey-400 font-bold mt-2">
                              {apt.servicePrice} €
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Past Appointments */}
                  {pastAppointments.length > 0 && (
                    <div>
                      <h2 className="text-lg font-bold text-gray-400 mb-4 flex items-center gap-2">
                        <Scissors size={20} />
                        Historique
                      </h2>
                      <div className="space-y-3">
                        {pastAppointments.map((apt) => (
                          <div
                            key={apt.id}
                            className="glass rounded-xl p-4 opacity-70"
                          >
                            <div className="flex justify-between items-start mb-2">
                              <h3 className="font-semibold text-white">{apt.serviceName}</h3>
                              {getStatusBadge(apt)}
                            </div>
                            <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                              <span className="flex items-center gap-1">
                                <Calendar size={14} />
                                {formatDate(apt.date)}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock size={14} />
                                {apt.time}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
