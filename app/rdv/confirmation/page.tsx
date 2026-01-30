import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getAppointmentById } from '@/lib/blob-db';
import { CheckCircle, Calendar, Clock, User, Phone, Mail, Home, Scissors } from 'lucide-react';

interface Props {
  searchParams: { id?: string };
}

export const dynamic = 'force-dynamic';

export default async function ConfirmationPage({ searchParams }: Props) {
  const appointmentId = searchParams.id;
  const appointment = appointmentId ? await getAppointmentById(appointmentId) : null;

  if (!appointment) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow flex items-center justify-center px-4">
          <div className="text-center">
            <span className="text-6xl block mb-4">😕</span>
            <h1 className="text-2xl font-bold text-white mb-2">RDV non trouvé</h1>
            <p className="text-gray-400 mb-6">
              Impossible de trouver ce rendez-vous.
            </p>
            <Link
              href="/rdv"
              className="inline-flex items-center gap-2 bg-honey-500 text-barber-dark font-bold py-3 px-6 rounded-xl"
            >
              <Scissors size={20} />
              Prendre un RDV
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const formattedDate = new Date(appointment.date).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-grow py-8 px-4">
        <div className="container mx-auto max-w-lg">
          {/* Success Animation */}
          <div className="text-center mb-8 animate-fade-in-up">
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-green-500/20 mb-4">
              <CheckCircle className="text-green-400" size={60} />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">
              RDV Confirmé !
            </h1>
            <p className="text-gray-400">
              Un email de confirmation vous a été envoyé.
            </p>
          </div>

          {/* Appointment Details Card */}
          <div className="glass rounded-2xl p-6 mb-6 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-honey-500/20">
              <span className="text-4xl">🐝</span>
              <div>
                <h2 className="text-honey-400 font-bold text-xl">L'Abeille Barbershop</h2>
                <p className="text-gray-400 text-sm">Votre RDV est enregistré</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-honey-500/20 flex items-center justify-center shrink-0">
                  <Scissors className="text-honey-400" size={20} />
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Service</p>
                  <p className="text-white font-semibold">{appointment.serviceName}</p>
                  <p className="text-honey-400 font-bold">{appointment.servicePrice} €</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-honey-500/20 flex items-center justify-center shrink-0">
                  <Calendar className="text-honey-400" size={20} />
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Date</p>
                  <p className="text-white font-semibold capitalize">{formattedDate}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-honey-500/20 flex items-center justify-center shrink-0">
                  <Clock className="text-honey-400" size={20} />
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Heure</p>
                  <p className="text-white font-semibold">{appointment.time}</p>
                </div>
              </div>

              <hr className="border-honey-500/20 my-4" />

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                  <User className="text-gray-400" size={20} />
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Nom</p>
                  <p className="text-white">{appointment.clientName}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                  <Phone className="text-gray-400" size={20} />
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Téléphone</p>
                  <p className="text-white">{appointment.clientPhone}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                  <Mail className="text-gray-400" size={20} />
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Email</p>
                  <p className="text-white">{appointment.clientEmail}</p>
                </div>
              </div>

              {appointment.notes && (
                <div className="bg-honey-500/10 rounded-lg p-4 mt-4">
                  <p className="text-honey-400 text-sm font-semibold mb-1">Notes</p>
                  <p className="text-gray-300">{appointment.notes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Info Box */}
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4 mb-6 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <p className="text-blue-300 text-sm">
              ⚠️ <strong>Important :</strong> En cas d'empêchement, merci de nous prévenir au moins 2h à l'avance.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <Link
              href="/"
              className="flex-1 inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-bold py-4 rounded-xl transition-all"
            >
              <Home size={20} />
              Accueil
            </Link>
            <Link
              href="/mes-rdv"
              className="flex-1 inline-flex items-center justify-center gap-2 bg-honey-500 hover:bg-honey-600 text-barber-dark font-bold py-4 rounded-xl transition-all"
            >
              <Calendar size={20} />
              Mes RDV
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
