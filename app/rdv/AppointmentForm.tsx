'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Service } from '@/lib/types';
import { formatPrice, formatDuration } from '@/lib/github-service';
import { Check, Clock, Euro, User, Phone, Mail, Calendar, ChevronRight, Loader2 } from 'lucide-react';

interface Props {
  services: Service[];
}

export default function AppointmentForm({ services }: Props) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);

  const [formData, setFormData] = useState({
    serviceId: '',
    date: '',
    time: '',
    clientName: '',
    clientPhone: '',
    clientEmail: '',
    notes: ''
  });

  const selectedService = services.find(s => s.id === formData.serviceId);

  // Charger les créneaux quand la date change
  useEffect(() => {
    if (formData.date && formData.serviceId) {
      loadAvailableSlots();
    }
  }, [formData.date, formData.serviceId]);

  async function loadAvailableSlots() {
    setSlotsLoading(true);
    try {
      const res = await fetch(`/api/slots?date=${formData.date}&duration=${selectedService?.duration || 30}`);
      const data = await res.json();
      setAvailableSlots(data.slots || []);
    } catch (error) {
      console.error('Erreur chargement créneaux:', error);
      setAvailableSlots([]);
    }
    setSlotsLoading(false);
  }

  // Date minimum = aujourd'hui
  const today = new Date().toISOString().split('T')[0];
  // Date maximum = dans 30 jours
  const maxDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedService) return;

    setLoading(true);
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          serviceName: selectedService.name,
          servicePrice: selectedService.price
        })
      });

      const data = await res.json();

      if (data.success) {
        router.push(`/rdv/confirmation?id=${data.appointment.id}`);
      } else {
        alert('Erreur: ' + (data.error || 'Impossible de créer le RDV'));
      }
    } catch (error) {
      alert('Erreur de connexion. Veuillez réessayer.');
    }
    setLoading(false);
  }

  const categories = [
    { id: 'coupe', name: 'Coupes', emoji: '✂️' },
    { id: 'barbe', name: 'Barbes', emoji: '🧔' },
    { id: 'soin', name: 'Soins', emoji: '✨' },
    { id: 'pack', name: 'Packs', emoji: '👑' },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Progress Steps */}
      <div className="flex justify-center mb-8">
        <div className="flex items-center gap-2">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${
                  step >= s
                    ? 'bg-honey-500 text-barber-dark'
                    : 'bg-gray-700 text-gray-400'
                }`}
              >
                {step > s ? <Check size={20} /> : s}
              </div>
              {s < 3 && (
                <div
                  className={`w-12 h-1 mx-1 rounded ${
                    step > s ? 'bg-honey-500' : 'bg-gray-700'
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Step 1: Service Selection */}
      {step === 1 && (
        <div className="animate-fade-in-up">
          <h2 className="text-xl font-bold text-white mb-6 text-center">
            Choisissez votre prestation
          </h2>

          {categories.map((category) => {
            const categoryServices = services.filter(s => s.category === category.id);
            if (categoryServices.length === 0) return null;

            return (
              <div key={category.id} className="mb-6">
                <h3 className="text-honey-400 font-semibold mb-3 flex items-center gap-2">
                  <span>{category.emoji}</span>
                  {category.name}
                </h3>
                <div className="grid gap-3">
                  {categoryServices.map((service) => (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, serviceId: service.id })}
                      className={`w-full p-4 rounded-xl text-left transition-all flex justify-between items-center ${
                        formData.serviceId === service.id
                          ? 'bg-honey-500 text-barber-dark'
                          : 'glass hover:bg-white/10'
                      }`}
                    >
                      <div>
                        <p className="font-semibold">{service.name}</p>
                        <p className={`text-sm ${formData.serviceId === service.id ? 'text-barber-dark/70' : 'text-gray-400'}`}>
                          {service.description}
                        </p>
                      </div>
                      <div className="text-right ml-4 shrink-0">
                        <p className="font-bold text-lg">{formatPrice(service.price)}</p>
                        <p className={`text-sm flex items-center gap-1 ${formData.serviceId === service.id ? 'text-barber-dark/70' : 'text-gray-400'}`}>
                          <Clock size={14} />
                          {formatDuration(service.duration)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}

          <button
            type="button"
            disabled={!formData.serviceId}
            onClick={() => setStep(2)}
            className="w-full mt-6 bg-honey-500 hover:bg-honey-600 disabled:bg-gray-700 disabled:text-gray-500 text-barber-dark font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2"
          >
            Continuer
            <ChevronRight size={20} />
          </button>
        </div>
      )}

      {/* Step 2: Date & Time */}
      {step === 2 && (
        <div className="animate-fade-in-up">
          <h2 className="text-xl font-bold text-white mb-6 text-center">
            Choisissez la date et l'heure
          </h2>

          {/* Service sélectionné */}
          {selectedService && (
            <div className="glass rounded-xl p-4 mb-6 flex items-center justify-between">
              <div>
                <p className="text-honey-400 font-semibold">{selectedService.name}</p>
                <p className="text-gray-400 text-sm">{formatDuration(selectedService.duration)}</p>
              </div>
              <p className="text-white font-bold">{formatPrice(selectedService.price)}</p>
            </div>
          )}

          {/* Date */}
          <div className="mb-6">
            <label className="block text-honey-400 font-semibold mb-2">
              <Calendar className="inline mr-2" size={18} />
              Date
            </label>
            <input
              type="date"
              min={today}
              max={maxDate}
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value, time: '' })}
              className="w-full p-4 rounded-xl bg-white/10 border border-honey-500/30 text-white focus:border-honey-500 transition-colors"
              required
            />
          </div>

          {/* Time Slots */}
          {formData.date && (
            <div className="mb-6">
              <label className="block text-honey-400 font-semibold mb-2">
                <Clock className="inline mr-2" size={18} />
                Créneau horaire
              </label>

              {slotsLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="animate-spin text-honey-400" size={32} />
                </div>
              ) : availableSlots.length === 0 ? (
                <p className="text-center text-gray-400 py-8">
                  Aucun créneau disponible ce jour. Essayez une autre date.
                </p>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {availableSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setFormData({ ...formData, time: slot })}
                      className={`p-3 rounded-xl font-semibold transition-all ${
                        formData.time === slot
                          ? 'bg-honey-500 text-barber-dark'
                          : 'glass hover:bg-white/10 text-white'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex gap-4 mt-6">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="flex-1 bg-white/10 hover:bg-white/20 text-white font-bold py-4 rounded-xl transition-all"
            >
              Retour
            </button>
            <button
              type="button"
              disabled={!formData.date || !formData.time}
              onClick={() => setStep(3)}
              className="flex-1 bg-honey-500 hover:bg-honey-600 disabled:bg-gray-700 disabled:text-gray-500 text-barber-dark font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2"
            >
              Continuer
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Contact Info */}
      {step === 3 && (
        <div className="animate-fade-in-up">
          <h2 className="text-xl font-bold text-white mb-6 text-center">
            Vos coordonnées
          </h2>

          {/* Récapitulatif */}
          {selectedService && (
            <div className="glass rounded-xl p-4 mb-6">
              <p className="text-honey-400 font-semibold">{selectedService.name}</p>
              <p className="text-gray-400 text-sm">
                {new Date(formData.date).toLocaleDateString('fr-FR', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long'
                })} à {formData.time}
              </p>
              <p className="text-white font-bold mt-2">{formatPrice(selectedService.price)}</p>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-honey-400 font-semibold mb-2">
                <User className="inline mr-2" size={18} />
                Votre nom
              </label>
              <input
                type="text"
                value={formData.clientName}
                onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                placeholder="Jean Dupont"
                className="w-full p-4 rounded-xl bg-white/10 border border-honey-500/30 text-white placeholder-gray-500 focus:border-honey-500 transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-honey-400 font-semibold mb-2">
                <Phone className="inline mr-2" size={18} />
                Téléphone
              </label>
              <input
                type="tel"
                value={formData.clientPhone}
                onChange={(e) => setFormData({ ...formData, clientPhone: e.target.value })}
                placeholder="06 12 34 56 78"
                className="w-full p-4 rounded-xl bg-white/10 border border-honey-500/30 text-white placeholder-gray-500 focus:border-honey-500 transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-honey-400 font-semibold mb-2">
                <Mail className="inline mr-2" size={18} />
                Email
              </label>
              <input
                type="email"
                value={formData.clientEmail}
                onChange={(e) => setFormData({ ...formData, clientEmail: e.target.value })}
                placeholder="jean@email.com"
                className="w-full p-4 rounded-xl bg-white/10 border border-honey-500/30 text-white placeholder-gray-500 focus:border-honey-500 transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-honey-400 font-semibold mb-2">
                Notes (optionnel)
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Une précision à nous donner ?"
                rows={3}
                className="w-full p-4 rounded-xl bg-white/10 border border-honey-500/30 text-white placeholder-gray-500 focus:border-honey-500 transition-colors resize-none"
              />
            </div>
          </div>

          <div className="flex gap-4 mt-6">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="flex-1 bg-white/10 hover:bg-white/20 text-white font-bold py-4 rounded-xl transition-all"
            >
              Retour
            </button>
            <button
              type="submit"
              disabled={loading || !formData.clientName || !formData.clientPhone || !formData.clientEmail}
              className="flex-1 bg-honey-500 hover:bg-honey-600 disabled:bg-gray-700 disabled:text-gray-500 text-barber-dark font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Réservation...
                </>
              ) : (
                <>
                  <Check size={20} />
                  Confirmer le RDV
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
