import { NextRequest, NextResponse } from 'next/server';
import { getAppointments, getProducts, getProductReservations } from '@/lib/blob-db';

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
    const [appointments, products, reservations] = await Promise.all([
      getAppointments(),
      getProducts(),
      getProductReservations()
    ]);

    const today = new Date().toISOString().split('T')[0];
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);

    const stats = {
      todayAppointments: appointments.filter(a => 
        a.date === today && a.status === 'confirmed'
      ).length,
      weekAppointments: appointments.filter(a => {
        const date = new Date(a.date);
        return date >= weekStart && date < weekEnd && a.status === 'confirmed';
      }).length,
      totalProducts: products.length,
      pendingReservations: reservations.filter(r => 
        r.status === 'pending' || r.status === 'ready'
      ).length
    };

    return NextResponse.json({ success: true, stats });

  } catch (error) {
    console.error('Erreur stats:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
