import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: "L'Abeille Barbershop - Votre coiffeur de confiance",
  description: "Prenez rendez-vous en ligne chez L'Abeille Barbershop. Coupes, barbes, soins. Click & Collect pour nos produits.",
  keywords: ['barbershop', 'coiffeur', 'coupe homme', 'barbe', 'rdv en ligne'],
  authors: [{ name: "L'Abeille Barbershop" }],
  openGraph: {
    title: "L'Abeille Barbershop",
    description: "Votre barbershop de confiance. Réservez en ligne !",
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <body className={`${inter.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  )
}
