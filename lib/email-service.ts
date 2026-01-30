/**
 * Service d'envoi d'emails avec Nodemailer
 * Utilise Gmail SMTP gratuit
 */

import nodemailer from 'nodemailer';
import { Appointment, Product, ProductReservation } from './types';

// Configuration du transporteur
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const BARBER_EMAIL = process.env.BARBER_EMAIL || '';
const BARBER_NAME = process.env.BARBER_NAME || "L'Abeille Barbershop";
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

/**
 * Template de base pour les emails
 */
function emailTemplate(content: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #1a1a2e; margin: 0; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; }
        .header { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 30px; text-align: center; }
        .header h1 { color: #1a1a2e; margin: 0; font-size: 28px; }
        .header .bee { font-size: 40px; margin-bottom: 10px; }
        .content { padding: 30px; }
        .info-box { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 0 8px 8px 0; }
        .info-row { display: flex; margin: 10px 0; }
        .info-label { font-weight: bold; color: #78350f; min-width: 120px; }
        .info-value { color: #1a1a2e; }
        .btn { display: inline-block; background: #f59e0b; color: #1a1a2e; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 10px 5px; }
        .btn-danger { background: #e94560; color: white; }
        .footer { background: #1a1a2e; color: #fef3c7; padding: 20px; text-align: center; font-size: 14px; }
        .footer a { color: #fbbf24; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="bee">🐝</div>
          <h1>${BARBER_NAME}</h1>
        </div>
        <div class="content">
          ${content}
        </div>
        <div class="footer">
          <p>📍 Votre barbershop de confiance</p>
          <p><a href="${SITE_URL}">${SITE_URL}</a></p>
        </div>
      </div>
    </body>
    </html>
  `;
}

/**
 * Formate une date en français
 */
function formatDateFr(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

/**
 * Email de confirmation de RDV au client
 */
export async function sendAppointmentConfirmation(appointment: Appointment): Promise<boolean> {
  const content = `
    <h2 style="color: #78350f;">✅ Rendez-vous confirmé !</h2>
    <p>Bonjour <strong>${appointment.clientName}</strong>,</p>
    <p>Votre rendez-vous a bien été enregistré. Nous avons hâte de vous accueillir !</p>
    
    <div class="info-box">
      <div class="info-row">
        <span class="info-label">📅 Date :</span>
        <span class="info-value">${formatDateFr(appointment.date)}</span>
      </div>
      <div class="info-row">
        <span class="info-label">🕐 Heure :</span>
        <span class="info-value">${appointment.time}</span>
      </div>
      <div class="info-row">
        <span class="info-label">✂️ Service :</span>
        <span class="info-value">${appointment.serviceName}</span>
      </div>
      <div class="info-row">
        <span class="info-label">💰 Prix :</span>
        <span class="info-value">${appointment.servicePrice} €</span>
      </div>
    </div>

    <p><strong>📱 Besoin de modifier votre RDV ?</strong><br>
    Retrouvez vos rendez-vous sur notre site avec votre numéro de téléphone.</p>
    
    <p style="text-align: center;">
      <a href="${SITE_URL}/mes-rdv" class="btn">Voir mes RDV</a>
    </p>

    <p style="color: #666; font-size: 14px;">
      ⚠️ En cas d'empêchement, merci de nous prévenir au moins 2h à l'avance.
    </p>
  `;

  try {
    await transporter.sendMail({
      from: `"${BARBER_NAME}" <${process.env.SMTP_USER}>`,
      to: appointment.clientEmail,
      subject: `✅ RDV confirmé - ${formatDateFr(appointment.date)} à ${appointment.time}`,
      html: emailTemplate(content),
    });
    console.log('✅ Email confirmation envoyé à', appointment.clientEmail);
    return true;
  } catch (error) {
    console.error('❌ Erreur envoi email confirmation:', error);
    return false;
  }
}

/**
 * Email de notification au barbier pour un nouveau RDV
 */
export async function sendNewAppointmentNotification(appointment: Appointment): Promise<boolean> {
  if (!BARBER_EMAIL) return false;

  const content = `
    <h2 style="color: #78350f;">🆕 Nouveau rendez-vous !</h2>
    
    <div class="info-box">
      <div class="info-row">
        <span class="info-label">👤 Client :</span>
        <span class="info-value">${appointment.clientName}</span>
      </div>
      <div class="info-row">
        <span class="info-label">📞 Téléphone :</span>
        <span class="info-value">${appointment.clientPhone}</span>
      </div>
      <div class="info-row">
        <span class="info-label">📧 Email :</span>
        <span class="info-value">${appointment.clientEmail}</span>
      </div>
      <div class="info-row">
        <span class="info-label">📅 Date :</span>
        <span class="info-value">${formatDateFr(appointment.date)}</span>
      </div>
      <div class="info-row">
        <span class="info-label">🕐 Heure :</span>
        <span class="info-value">${appointment.time}</span>
      </div>
      <div class="info-row">
        <span class="info-label">✂️ Service :</span>
        <span class="info-value">${appointment.serviceName} (${appointment.servicePrice} €)</span>
      </div>
      ${appointment.notes ? `
      <div class="info-row">
        <span class="info-label">📝 Notes :</span>
        <span class="info-value">${appointment.notes}</span>
      </div>
      ` : ''}
    </div>

    <p style="text-align: center;">
      <a href="${SITE_URL}/admin/rdv" class="btn">Gérer les RDV</a>
    </p>
  `;

  try {
    await transporter.sendMail({
      from: `"${BARBER_NAME}" <${process.env.SMTP_USER}>`,
      to: BARBER_EMAIL,
      subject: `🆕 Nouveau RDV: ${appointment.clientName} - ${appointment.date} ${appointment.time}`,
      html: emailTemplate(content),
    });
    console.log('✅ Notification envoyée au barbier');
    return true;
  } catch (error) {
    console.error('❌ Erreur notification barbier:', error);
    return false;
  }
}

/**
 * Email d'annulation de RDV au client
 */
export async function sendAppointmentCancellation(appointment: Appointment): Promise<boolean> {
  const content = `
    <h2 style="color: #e94560;">❌ Rendez-vous annulé</h2>
    <p>Bonjour <strong>${appointment.clientName}</strong>,</p>
    <p>Nous sommes désolés de vous informer que votre rendez-vous a été annulé.</p>
    
    <div class="info-box" style="background: #fee2e2; border-color: #e94560;">
      <div class="info-row">
        <span class="info-label">📅 Date :</span>
        <span class="info-value">${formatDateFr(appointment.date)}</span>
      </div>
      <div class="info-row">
        <span class="info-label">🕐 Heure :</span>
        <span class="info-value">${appointment.time}</span>
      </div>
      <div class="info-row">
        <span class="info-label">✂️ Service :</span>
        <span class="info-value">${appointment.serviceName}</span>
      </div>
    </div>

    <p>N'hésitez pas à reprendre rendez-vous à une date qui vous convient mieux !</p>
    
    <p style="text-align: center;">
      <a href="${SITE_URL}/rdv" class="btn">Reprendre RDV</a>
    </p>
  `;

  try {
    await transporter.sendMail({
      from: `"${BARBER_NAME}" <${process.env.SMTP_USER}>`,
      to: appointment.clientEmail,
      subject: `❌ RDV annulé - ${formatDateFr(appointment.date)}`,
      html: emailTemplate(content),
    });
    console.log('✅ Email annulation envoyé');
    return true;
  } catch (error) {
    console.error('❌ Erreur email annulation:', error);
    return false;
  }
}

/**
 * Email de confirmation de réservation produit
 */
export async function sendProductReservationConfirmation(
  reservation: ProductReservation,
  product: Product
): Promise<boolean> {
  const content = `
    <h2 style="color: #78350f;">🛍️ Réservation confirmée !</h2>
    <p>Bonjour <strong>${reservation.clientName}</strong>,</p>
    <p>Votre réservation Click & Collect a bien été enregistrée.</p>
    
    <div class="info-box">
      <div class="info-row">
        <span class="info-label">📦 Produit :</span>
        <span class="info-value">${product.name}</span>
      </div>
      <div class="info-row">
        <span class="info-label">🔢 Quantité :</span>
        <span class="info-value">${reservation.quantity}</span>
      </div>
      <div class="info-row">
        <span class="info-label">💰 Prix total :</span>
        <span class="info-value">${(product.price * reservation.quantity).toFixed(2)} €</span>
      </div>
    </div>

    <p><strong>📍 Comment récupérer votre commande ?</strong></p>
    <p>Passez au salon aux heures d'ouverture. Nous vous contacterons quand votre commande sera prête !</p>

    <p style="color: #666; font-size: 14px;">
      💳 Le paiement s'effectue sur place lors du retrait.
    </p>
  `;

  try {
    await transporter.sendMail({
      from: `"${BARBER_NAME}" <${process.env.SMTP_USER}>`,
      to: reservation.clientEmail,
      subject: `🛍️ Réservation confirmée - ${product.name}`,
      html: emailTemplate(content),
    });
    console.log('✅ Email réservation produit envoyé');
    return true;
  } catch (error) {
    console.error('❌ Erreur email réservation:', error);
    return false;
  }
}

/**
 * Génère le lien SMS pré-rempli pour annulation
 */
export function generateSmsLink(phone: string, message: string): string {
  const cleanPhone = phone.replace(/\s/g, '');
  const encodedMessage = encodeURIComponent(message);
  return `sms:${cleanPhone}?body=${encodedMessage}`;
}

/**
 * Message SMS par défaut pour annulation
 */
export function getDefaultCancellationSms(clientName: string, date: string, time: string): string {
  return `Bonjour ${clientName}, votre RDV du ${formatDateFr(date)} à ${time} chez ${BARBER_NAME} a été annulé. Désolé pour ce désagrément. N'hésitez pas à reprendre RDV !`;
}
