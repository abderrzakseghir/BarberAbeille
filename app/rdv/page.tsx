import { getServices } from '@/lib/github-service';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AppointmentForm from './AppointmentForm';

export const dynamic = 'force-dynamic';

export default async function RdvPage() {
  const services = await getServices();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-grow py-8 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Titre */}
          <div className="text-center mb-10">
            <span className="text-5xl mb-4 block">✂️</span>
            <h1 className="text-3xl md:text-4xl font-bold text-honey-400 mb-2">
              Prendre Rendez-vous
            </h1>
            <p className="text-gray-400">
              Choisissez votre prestation et réservez en quelques clics !
            </p>
          </div>

          {/* Formulaire de RDV */}
          <AppointmentForm services={services} />
        </div>
      </main>

      <Footer />
    </div>
  );
}
