import { NextRequest, NextResponse } from 'next/server';
import { getAppointments } from '@/lib/blob-db';

const ADMIN_SECRET_KEY = process.env.ADMIN_SECRET_KEY || 'admin123';

function verifyAdmin(request: NextRequest): boolean {
  const key = request.headers.get('x-admin-key');
  return key === ADMIN_SECRET_KEY;
}

export async function GET(request: NextRequest) {
  if (!verifyAdmin(request)) {
    return NextResponse.json({ success: false, error: 'Non autorisé' }, { status: 401 });
  }

  try {
    const appointments = await getAppointments();
    
    // Trier par date décroissante
    appointments.sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.time}`);
      const dateB = new Date(`${b.date}T${b.time}`);
      return dateB.getTime() - dateA.getTime();
    });

    return NextResponse.json({ success: true, appointments });

  } catch (error) {
    console.error('Erreur récupération RDV:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
