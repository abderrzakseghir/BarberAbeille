import { NextRequest, NextResponse } from 'next/server';
import { cancelAppointment, getAppointmentById } from '@/lib/blob-db';
import { sendAppointmentCancellation, generateSmsLink, getDefaultCancellationSms } from '@/lib/email-service';

const ADMIN_SECRET_KEY = process.env.ADMIN_SECRET_KEY || 'admin123';

function verifyAdmin(request: NextRequest): boolean {
  const key = request.headers.get('x-admin-key');
  return key === ADMIN_SECRET_KEY;
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!verifyAdmin(request)) {
    return NextResponse.json({ success: false, error: 'Non autorisé' }, { status: 401 });
  }

  try {
    const appointmentId = params.id;
    
    // Récupérer le RDV avant annulation pour les infos
    const appointment = await getAppointmentById(appointmentId);
    
    if (!appointment) {
      return NextResponse.json(
        { success: false, error: 'RDV non trouvé' },
        { status: 404 }
      );
    }

    // Annuler le RDV
    const cancelled = await cancelAppointment(appointmentId);
    
    if (!cancelled) {
      return NextResponse.json(
        { success: false, error: 'Erreur lors de l\'annulation' },
        { status: 500 }
      );
    }

    // Envoyer l'email d'annulation
    sendAppointmentCancellation(appointment)
      .catch(err => console.error('Erreur email annulation:', err));

    // Générer le lien SMS pré-rempli
    const smsMessage = getDefaultCancellationSms(
      appointment.clientName,
      appointment.date,
      appointment.time
    );
    const smsLink = generateSmsLink(appointment.clientPhone, smsMessage);

    return NextResponse.json({
      success: true,
      smsLink,
      message: 'RDV annulé. Un email a été envoyé au client.'
    });

  } catch (error) {
    console.error('Erreur annulation RDV:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
