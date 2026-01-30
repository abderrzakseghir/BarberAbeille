import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Scissors, ShoppingBag, Calendar, Star, Clock, Award } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="relative overflow-hidden py-20 px-4">
          <div className="absolute inset-0 bg-gradient-to-br from-honey-900/30 via-transparent to-barber-dark/50" />
          
          <div className="container mx-auto text-center relative z-10">
            <div className="inline-block animate-buzz mb-6">
              <span className="text-8xl">🐝</span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold mb-4">
              <span className="text-honey-400">L'Abeille</span>
              <br />
              <span className="text-white">Barbershop</span>
            </h1>
            
            <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
              Bienvenue dans votre salon de coiffure. Des coupes soignées, une ambiance chaleureuse, 
              et un service de qualité pour vous sentir au top !
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/rdv"
                className="inline-flex items-center justify-center gap-3 bg-honey-500 hover:bg-honey-600 text-barber-dark font-bold py-4 px-8 rounded-xl text-lg transition-all transform hover:scale-105 btn-press"
              >
                <Scissors size={24} />
                Prendre RDV
              </Link>
              
              <Link
                href="/boutique"
                className="inline-flex items-center justify-center gap-3 bg-white/10 hover:bg-white/20 text-white font-bold py-4 px-8 rounded-xl text-lg transition-all border border-honey-500/30"
              >
                <ShoppingBag size={24} />
                Notre Boutique
              </Link>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-16 px-4">
          <div className="container mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <FeatureCard
                icon={<Clock className="text-honey-400" size={40} />}
                title="RDV Express"
                description="Réservez en 2 clics, sans créer de compte. Simple et rapide !"
              />
              <FeatureCard
                icon={<Award className="text-honey-400" size={40} />}
                title="Qualité Pro"
                description="Des coiffeurs passionnés avec des produits haut de gamme."
              />
              <FeatureCard
                icon={<ShoppingBag className="text-honey-400" size={40} />}
                title="Click & Collect"
                description="Réservez vos produits en ligne, récupérez-les au salon !"
              />
            </div>
          </div>
        </section>

        {/* Services Preview */}
        <section className="py-16 px-4 bg-barber-medium/50">
          <div className="container mx-auto text-center">
            <h2 className="text-3xl font-bold text-honey-400 mb-2">Nos Services</h2>
            <p className="text-gray-400 mb-10">Des prestations pour tous les styles</p>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              <ServicePreview emoji="✂️" name="Coupes" price="Dès 12€" />
              <ServicePreview emoji="🧔" name="Barbes" price="Dès 12€" />
              <ServicePreview emoji="✨" name="Soins" price="Dès 15€" />
              <ServicePreview emoji="👑" name="Packs" price="Dès 35€" />
            </div>
            
            <Link
              href="/rdv"
              className="inline-flex items-center gap-2 mt-10 text-honey-400 hover:text-honey-300 font-semibold text-lg transition-colors"
            >
              Voir tous nos services
              <span className="text-2xl">→</span>
            </Link>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-16 px-4">
          <div className="container mx-auto text-center">
            <h2 className="text-3xl font-bold text-honey-400 mb-10">Ce que disent nos clients</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <TestimonialCard
                name="Karim M."
                text="Meilleur barbershop de la ville ! Le dégradé est toujours parfait. 💯"
                rating={5}
              />
              <TestimonialCard
                name="Lucas D."
                text="Ambiance super sympa et le rapport qualité/prix est imbattable."
                rating={5}
              />
              <TestimonialCard
                name="Thomas R."
                text="Je ne vais plus ailleurs depuis 2 ans. Le pack complet est top !"
                rating={5}
              />
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 px-4 bg-gradient-to-r from-honey-600 to-honey-500">
          <div className="container mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-barber-dark mb-4">
              Prêt pour une nouvelle coupe ?
            </h2>
            <p className="text-barber-dark/80 mb-8 text-lg">
              Réservez maintenant et faites-vous plaisir !
            </p>
            <Link
              href="/rdv"
              className="inline-flex items-center gap-3 bg-barber-dark hover:bg-barber-medium text-white font-bold py-4 px-10 rounded-xl text-lg transition-all transform hover:scale-105"
            >
              <Calendar size={24} />
              Réserver mon créneau
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="glass rounded-2xl p-8 text-center card-hover">
      <div className="flex justify-center mb-4">{icon}</div>
      <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
      <p className="text-gray-400">{description}</p>
    </div>
  );
}

function ServicePreview({ emoji, name, price }: { emoji: string; name: string; price: string }) {
  return (
    <div className="glass rounded-xl p-6 card-hover">
      <span className="text-4xl mb-3 block">{emoji}</span>
      <h3 className="text-white font-semibold">{name}</h3>
      <p className="text-honey-400 text-sm">{price}</p>
    </div>
  );
}

function TestimonialCard({ name, text, rating }: { name: string; text: string; rating: number }) {
  return (
    <div className="glass rounded-xl p-6 text-left">
      <div className="flex gap-1 mb-3">
        {Array.from({ length: rating }).map((_, i) => (
          <Star key={i} size={18} className="text-honey-400 fill-honey-400" />
        ))}
      </div>
      <p className="text-gray-300 mb-4">"{text}"</p>
      <p className="text-honey-400 font-semibold">{name}</p>
    </div>
  );
}
