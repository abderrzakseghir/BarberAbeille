import { NextRequest, NextResponse } from 'next/server';
import { getAppointmentsByPhone } from '@/lib/blob-db';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const phone = searchParams.get('phone');

  if (!phone) {
    return NextResponse.json(
      { success: false, error: 'Numéro de téléphone requis' },
      { status: 400 }
    );
  }

  try {
    const appointments = await getAppointmentsByPhone(phone);

    return NextResponse.json({
      success: true,
      appointments
    });

  } catch (error) {
    console.error('Erreur recherche RDV:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
