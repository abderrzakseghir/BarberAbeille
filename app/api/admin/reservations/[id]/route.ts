import { NextRequest, NextResponse } from 'next/server';
import { updateReservationStatus, getProductById, updateProduct } from '@/lib/blob-db';
import { ProductReservation } from '@/lib/types';

const ADMIN_SECRET_KEY = process.env.ADMIN_SECRET_KEY || 'admin123';

function verifyAdmin(request: NextRequest): boolean {
  const key = request.headers.get('x-admin-key');
  return key === ADMIN_SECRET_KEY;
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!verifyAdmin(request)) {
    return NextResponse.json({ success: false, error: 'Non autorisé' }, { status: 401 });
  }

  try {
    const { status } = await request.json();
    const reservationId = params.id;

    if (!['pending', 'ready', 'collected', 'cancelled'].includes(status)) {
      return NextResponse.json(
        { success: false, error: 'Statut invalide' },
        { status: 400 }
      );
    }

    const reservation = await updateReservationStatus(
      reservationId, 
      status as ProductReservation['status']
    );

    if (!reservation) {
      return NextResponse.json(
        { success: false, error: 'Réservation non trouvée' },
        { status: 404 }
      );
    }

    // Si annulé, remettre le stock
    if (status === 'cancelled') {
      const product = await getProductById(reservation.productId);
      if (product) {
        await updateProduct(reservation.productId, {
          stock: product.stock + reservation.quantity
        });
      }
    }

    return NextResponse.json({ success: true, reservation });

  } catch (error) {
    console.error('Erreur mise à jour réservation:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
