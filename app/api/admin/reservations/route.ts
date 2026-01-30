import { NextRequest, NextResponse } from 'next/server';
import { getProductReservations } from '@/lib/blob-db';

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
    const reservations = await getProductReservations();
    
    // Trier par date décroissante
    reservations.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return NextResponse.json({ success: true, reservations });

  } catch (error) {
    console.error('Erreur récupération réservations:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
