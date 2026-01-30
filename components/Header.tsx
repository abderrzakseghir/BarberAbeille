'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Scissors, ShoppingBag, Calendar, Home, Menu, X } from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { href: '/', label: 'Accueil', icon: Home },
  { href: '/rdv', label: 'Prendre RDV', icon: Scissors },
  { href: '/boutique', label: 'Boutique', icon: ShoppingBag },
  { href: '/mes-rdv', label: 'Mes RDV', icon: Calendar },
];

export default function Header() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 glass">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <span className="text-3xl animate-buzz">🐝</span>
            <div className="flex flex-col">
              <span className="text-honey-400 font-bold text-lg leading-tight">L'Abeille</span>
              <span className="text-honey-200 text-xs tracking-wider">BARBERSHOP</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                    isActive
                      ? 'bg-honey-500 text-barber-dark font-semibold'
                      : 'text-honey-100 hover:bg-honey-500/20 hover:text-honey-400'
                  }`}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 text-honey-400 hover:bg-honey-500/20 rounded-lg transition-colors"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <nav className="md:hidden py-4 border-t border-honey-500/20">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                    isActive
                      ? 'bg-honey-500 text-barber-dark font-semibold'
                      : 'text-honey-100 hover:bg-honey-500/20'
                  }`}
                >
                  <Icon size={20} />
                  <span className="text-lg">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        )}
      </div>
    </header>
  );
}
