# 🐝 L'Abeille Barbershop

Application web moderne pour un salon de coiffure avec architecture **Serverless** et **Zero-Cost**.

![Next.js](https://img.shields.io/badge/Next.js-14+-black?logo=next.js)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4+-38B2AC?logo=tailwind-css)
![Vercel](https://img.shields.io/badge/Vercel-Blob-black?logo=vercel)

## ✨ Fonctionnalités

### Interface Client (Publique)
- 📅 **Prise de RDV** - Réservation en ligne sans compte
- 🛍️ **Boutique Click & Collect** - Réservation de produits
- 📱 **Mes RDV** - Consultation avec numéro de téléphone
- 📧 **Notifications Email** - Confirmation automatique

### Interface Admin (Secrète)
- 📊 **Dashboard** - Vue d'ensemble des stats
- 📅 **Gestion RDV** - Calendrier, confirmation, annulation
- 📦 **Gestion Produits** - CRUD avec upload d'images
- 🛒 **Réservations** - Suivi Click & Collect
- 📲 **SMS pré-rempli** - Lien `sms:` pour les annulations

## 🏗️ Architecture des Données

### READ-ONLY (GitHub)
Le fichier `services.json` est hébergé sur GitHub. Modifiez directement sur GitHub pour mettre à jour les prix !

```
https://raw.githubusercontent.com/VOTRE_USER/VOTRE_REPO/main/services.json
```

### READ/WRITE (Vercel Blob)
- `appointments.json` - Rendez-vous
- `products.json` - Produits boutique
- `reservations.json` - Réservations Click & Collect
- `products/` - Images des produits

## 🚀 Déploiement

### 1. Cloner et installer

```bash
git clone https://github.com/votre-user/labeille-barbershop.git
cd labeille-barbershop
npm install
```

### 2. Configurer les variables d'environnement

Créez un fichier `.env.local` :

```env
# Vercel Blob Storage
BLOB_READ_WRITE_TOKEN=vercel_blob_xxxxx

# GitHub Raw URL pour services.json
GITHUB_SERVICES_URL=https://raw.githubusercontent.com/USER/REPO/main/services.json

# Email Configuration (Gmail SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=votre.email@gmail.com
SMTP_PASS=xxxx xxxx xxxx xxxx

# Email du barbier
BARBER_EMAIL=labeille@gmail.com
BARBER_NAME=L'Abeille Barbershop

# Admin Secret Key
ADMIN_SECRET_KEY=votre_cle_secrete_tres_longue_2024

# URL du site
NEXT_PUBLIC_SITE_URL=https://labeille.vercel.app
```

### 3. Configurer Gmail SMTP

1. Activer la validation en 2 étapes sur votre compte Google
2. Créer un "Mot de passe d'application" : https://myaccount.google.com/apppasswords
3. Utiliser ce mot de passe dans `SMTP_PASS`

### 4. Configurer Vercel Blob

1. Créer un projet sur Vercel
2. Aller dans Storage > Create Database > Blob
3. Copier le `BLOB_READ_WRITE_TOKEN`

### 5. Déployer sur Vercel

```bash
vercel deploy --prod
```

## 📁 Structure du projet

```
├── app/
│   ├── api/
│   │   ├── admin/          # APIs protégées
│   │   ├── appointments/   # RDV
│   │   ├── reservations/   # Réservations produits
│   │   └── slots/          # Créneaux disponibles
│   ├── admin/              # Pages admin
│   ├── boutique/           # Boutique client
│   ├── mes-rdv/            # Historique client
│   └── rdv/                # Prise de RDV
├── components/
├── lib/
│   ├── blob-db.ts          # Helper Vercel Blob
│   ├── email-service.ts    # Nodemailer
│   ├── github-service.ts   # Fetch GitHub
│   └── types.ts            # TypeScript types
└── examples/               # Exemples JSON
```

## 🎨 Personnalisation

### Couleurs (tailwind.config.ts)
```typescript
colors: {
  honey: { ... },    // Jaune/Or - Couleur principale
  barber: { ... }    // Bleu foncé - Arrière-plan
}
```

### Services (GitHub)
Modifiez le fichier `services.json` sur votre repo GitHub :
```json
{
  "id": "coupe-homme",
  "name": "Coupe Homme",
  "price": 18,
  "duration": 30,
  "category": "coupe"
}
```

### Horaires d'ouverture
Modifiez dans `lib/blob-db.ts` la fonction `getAvailableTimeSlots()`.

## 🔒 Accès Admin

L'interface admin est accessible via `/admin` avec la clé secrète définie dans `ADMIN_SECRET_KEY`.

## 📱 Mobile-First

L'UI est conçue pour mobile en priorité avec :
- Gros boutons tactiles
- Navigation intuitive
- Formulaires simplifiés

## 🆓 Zero-Cost

Cette architecture utilise uniquement des services gratuits :
- **Vercel** - Hosting (Hobby plan)
- **Vercel Blob** - 1GB gratuit
- **GitHub** - Hébergement services.json
- **Gmail SMTP** - Emails gratuits

## 📄 License

MIT

---

Made with 🐝 by L'Abeille Barbershop
