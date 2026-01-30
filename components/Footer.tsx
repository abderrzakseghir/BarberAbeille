import { MapPin, Phone, Clock, Instagram, Facebook } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-barber-dark border-t border-honey-500/20 mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Logo & Description */}
          <div className="text-center md:text-left">
            <div className="flex items-center gap-2 justify-center md:justify-start mb-4">
              <span className="text-4xl">🐝</span>
              <div>
                <h3 className="text-honey-400 font-bold text-xl">L'Abeille</h3>
                <p className="text-honey-200 text-sm tracking-wider">BARBERSHOP</p>
              </div>
            </div>
            <p className="text-gray-400 text-sm">
              Votre barbershop de confiance. Coupes soignées, ambiance chaleureuse.
            </p>
          </div>

          {/* Horaires */}
          <div className="text-center">
            <h4 className="text-honey-400 font-semibold mb-4 flex items-center justify-center gap-2">
              <Clock size={18} />
              Horaires
            </h4>
            <div className="text-gray-300 text-sm space-y-1">
              <p>Mardi - Samedi : 9h - 19h</p>
              <p>Pause : 12h - 14h</p>
              <p className="text-gray-500">Dimanche & Lundi : Fermé</p>
            </div>
          </div>

          {/* Contact */}
          <div className="text-center md:text-right">
            <h4 className="text-honey-400 font-semibold mb-4">Contact</h4>
            <div className="text-gray-300 text-sm space-y-2">
              <p className="flex items-center justify-center md:justify-end gap-2">
                <MapPin size={16} />
                123 Rue des Abeilles, 75000 Paris
              </p>
              <p className="flex items-center justify-center md:justify-end gap-2">
                <Phone size={16} />
                01 23 45 67 89
              </p>
            </div>
            <div className="flex gap-4 justify-center md:justify-end mt-4">
              <a href="#" className="text-gray-400 hover:text-honey-400 transition-colors">
                <Instagram size={24} />
              </a>
              <a href="#" className="text-gray-400 hover:text-honey-400 transition-colors">
                <Facebook size={24} />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-6 text-center text-gray-500 text-sm">
          <p>© {new Date().getFullYear()} L'Abeille Barbershop. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
}
