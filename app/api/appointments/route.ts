import { NextRequest, NextResponse } from 'next/server';
import { addAppointment, getAppointmentsByDate } from '@/lib/blob-db';
import { sendAppointmentConfirmation, sendNewAppointmentNotification } from '@/lib/email-service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { clientName, clientPhone, clientEmail, serviceId, serviceName, servicePrice, date, time, notes } = body;

    // Validation
    if (!clientName || !clientPhone || !clientEmail || !serviceId || !date || !time) {
      return NextResponse.json(
        { success: false, error: 'Tous les champs obligatoires doivent être remplis' },
        { status: 400 }
      );
    }

    // Vérifier que le créneau est toujours disponible
    const existingAppointments = await getAppointmentsByDate(date);
    const slotTaken = existingAppointments.some(a => a.time === time);

    if (slotTaken) {
      return NextResponse.json(
        { success: false, error: 'Ce créneau vient d\'être pris. Veuillez en choisir un autre.' },
        { status: 409 }
      );
    }

    // Créer le RDV
    const appointment = await addAppointment({
      clientName,
      clientPhone,
      clientEmail,
      serviceId,
      serviceName,
      servicePrice,
      date,
      time,
      status: 'confirmed',
      notes: notes || ''
    });

    if (!appointment) {
      return NextResponse.json(
        { success: false, error: 'Erreur lors de la création du RDV' },
        { status: 500 }
      );
    }

    // Envoyer les emails (sans bloquer la réponse)
    Promise.all([
      sendAppointmentConfirmation(appointment),
      sendNewAppointmentNotification(appointment)
    ]).catch(err => console.error('Erreur envoi emails:', err));

    return NextResponse.json({
      success: true,
      appointment
    });

  } catch (error) {
    console.error('Erreur API appointments:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
