'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Appointment } from '@/lib/types';
import { 
  ArrowLeft, Calendar, ChevronLeft, ChevronRight, Clock, Phone, Mail, 
  User, XCircle, CheckCircle, MessageSquare, Loader2 
} from 'lucide-react';

export default function AdminRdvPage() {
  const router = useRouter();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    const adminKey = localStorage.getItem('adminKey');
    if (!adminKey) {
      router.push('/admin');
      return;
    }
    loadAppointments();
  }, [router]);

  async function loadAppointments() {
    try {
      const res = await fetch('/api/admin/appointments', {
        headers: {
          'x-admin-key': localStorage.getItem('adminKey') || ''
        }
      });
      const data = await res.json();
      if (data.success) {
        setAppointments(data.appointments);
      }
    } catch (error) {
      console.error('Erreur:', error);
    }
    setLoading(false);
  }

  async function handleCancel(appointment: Appointment) {
    if (!confirm(`Annuler le RDV de ${appointment.clientName} ?`)) return;

    setCancellingId(appointment.id);

    try {
      const res = await fetch(`/api/admin/appointments/${appointment.id}/cancel`, {
        method: 'POST',
        headers: {
          'x-admin-key': localStorage.getItem('adminKey') || ''
        }
      });

      const data = await res.json();

      if (data.success) {
        // Mettre à jour la liste
        setAppointments(prev => 
          prev.map(a => a.id === appointment.id ? { ...a, status: 'cancelled' } : a)
        );

        // Ouvrir le lien SMS
        if (data.smsLink) {
          window.open(data.smsLink, '_blank');
        }
      } else {
        alert('Erreur: ' + data.error);
      }
    } catch (error) {
      alert('Erreur de connexion');
    }

    setCancellingId(null);
  }

  // Navigation dates
  function changeDate(days: number) {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + days);
    setSelectedDate(date.toISOString().split('T')[0]);
  }

  // Filtrer les RDV pour la date sélectionnée
  const dayAppointments = appointments
    .filter(a => a.date === selectedDate)
    .sort((a, b) => a.time.localeCompare(b.time));

  // Dates avec RDV (pour les indicateurs)
  const datesWithAppointments = new Set(
    appointments
      .filter(a => a.status === 'confirmed')
      .map(a => a.date)
  );

  function formatDateLabel(dateStr: string): string {
    const date = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return "Aujourd'hui";
    }
    if (date.toDateString() === tomorrow.toDateString()) {
      return "Demain";
    }
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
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
            <h1 className="text-honey-400 font-bold">Gestion RDV</h1>
            <div className="w-20" />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        {/* Date Navigation */}
        <div className="glass rounded-xl p-4 mb-6">
          <div className="flex items-center justify-between">
            <button
              onClick={() => changeDate(-1)}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <ChevronLeft className="text-honey-400" size={24} />
            </button>

            <div className="text-center">
              <p className="text-white font-bold text-lg capitalize">
                {formatDateLabel(selectedDate)}
              </p>
              <p className="text-gray-400 text-sm">
                {new Date(selectedDate).toLocaleDateString('fr-FR', { 
                  day: 'numeric', 
                  month: 'long',
                  year: 'numeric'
                })}
              </p>
            </div>

            <button
              onClick={() => changeDate(1)}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <ChevronRight className="text-honey-400" size={24} />
            </button>
          </div>

          {/* Quick Date Picker */}
          <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
            {Array.from({ length: 7 }).map((_, i) => {
              const date = new Date();
              date.setDate(date.getDate() + i);
              const dateStr = date.toISOString().split('T')[0];
              const isSelected = dateStr === selectedDate;
              const hasAppointments = datesWithAppointments.has(dateStr);

              return (
                <button
                  key={dateStr}
                  onClick={() => setSelectedDate(dateStr)}
                  className={`flex flex-col items-center p-2 rounded-lg min-w-[60px] transition-all ${
                    isSelected 
                      ? 'bg-honey-500 text-barber-dark' 
                      : 'bg-white/5 hover:bg-white/10 text-white'
                  }`}
                >
                  <span className="text-xs uppercase">
                    {date.toLocaleDateString('fr-FR', { weekday: 'short' })}
                  </span>
                  <span className="text-lg font-bold">{date.getDate()}</span>
                  {hasAppointments && !isSelected && (
                    <span className="w-2 h-2 rounded-full bg-honey-400 mt-1" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Appointments List */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="animate-spin text-honey-400" size={40} />
          </div>
        ) : dayAppointments.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="text-gray-600 mx-auto mb-4" size={60} />
            <h2 className="text-xl font-bold text-white mb-2">Aucun RDV</h2>
            <p className="text-gray-400">Pas de rendez-vous ce jour</p>
          </div>
        ) : (
          <div className="space-y-4">
            {dayAppointments.map((apt) => (
              <div
                key={apt.id}
                className={`glass rounded-xl p-4 ${
                  apt.status === 'cancelled' ? 'opacity-50' : ''
                }`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-honey-500/20 flex items-center justify-center">
                      <Clock className="text-honey-400" size={24} />
                    </div>
                    <div>
                      <p className="text-white font-bold text-lg">{apt.time}</p>
                      <p className="text-honey-400">{apt.serviceName}</p>
                    </div>
                  </div>
                  
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    apt.status === 'confirmed' 
                      ? 'bg-green-500/20 text-green-400'
                      : apt.status === 'cancelled'
                      ? 'bg-red-500/20 text-red-400'
                      : 'bg-gray-500/20 text-gray-400'
                  }`}>
                    {apt.status === 'confirmed' && <CheckCircle className="inline mr-1" size={14} />}
                    {apt.status === 'cancelled' && <XCircle className="inline mr-1" size={14} />}
                    {apt.status === 'confirmed' ? 'Confirmé' : apt.status === 'cancelled' ? 'Annulé' : 'Terminé'}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <p className="flex items-center gap-2 text-white">
                    <User size={16} className="text-gray-400" />
                    {apt.clientName}
                  </p>
                  <p className="flex items-center gap-2 text-gray-300">
                    <Phone size={16} className="text-gray-400" />
                    <a href={`tel:${apt.clientPhone}`} className="hover:text-honey-400">
                      {apt.clientPhone}
                    </a>
                  </p>
                  <p className="flex items-center gap-2 text-gray-300">
                    <Mail size={16} className="text-gray-400" />
                    {apt.clientEmail}
                  </p>
                </div>

                {apt.notes && (
                  <div className="bg-white/5 rounded-lg p-3 mb-4">
                    <p className="text-gray-400 text-sm">{apt.notes}</p>
                  </div>
                )}

                <div className="flex items-center justify-between pt-3 border-t border-white/10">
                  <span className="text-honey-400 font-bold text-lg">
                    {apt.servicePrice} €
                  </span>

                  {apt.status === 'confirmed' && (
                    <div className="flex gap-2">
                      <a
                        href={`sms:${apt.clientPhone}`}
                        className="flex items-center gap-1 px-3 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-colors"
                      >
                        <MessageSquare size={16} />
                        SMS
                      </a>
                      <button
                        onClick={() => handleCancel(apt)}
                        disabled={cancellingId === apt.id}
                        className="flex items-center gap-1 px-3 py-2 bg-red-500/20 hover:bg-red-500/30 rounded-lg text-red-400 transition-colors"
                      >
                        {cancellingId === apt.id ? (
                          <Loader2 className="animate-spin" size={16} />
                        ) : (
                          <XCircle size={16} />
                        )}
                        Annuler
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
