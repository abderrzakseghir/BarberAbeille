import { NextRequest, NextResponse } from 'next/server';
import { addProductReservation, getProductById, updateProduct } from '@/lib/blob-db';
import { sendProductReservationConfirmation } from '@/lib/email-service';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, productName, clientName, clientPhone, clientEmail, quantity = 1 } = body;

    // Validation
    if (!productId || !clientName || !clientPhone || !clientEmail) {
      return NextResponse.json(
        { success: false, error: 'Tous les champs obligatoires doivent être remplis' },
        { status: 400 }
      );
    }

    // Vérifier le stock
    const product = await getProductById(productId);
    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Produit non trouvé' },
        { status: 404 }
      );
    }

    if (product.stock < quantity) {
      return NextResponse.json(
        { success: false, error: 'Stock insuffisant' },
        { status: 400 }
      );
    }

    // Créer la réservation
    const reservation = await addProductReservation({
      productId,
      productName,
      clientName,
      clientPhone,
      clientEmail,
      quantity,
      status: 'pending'
    });

    if (!reservation) {
      return NextResponse.json(
        { success: false, error: 'Erreur lors de la création de la réservation' },
        { status: 500 }
      );
    }

    // Mettre à jour le stock
    await updateProduct(productId, {
      stock: product.stock - quantity
    });

    // Envoyer l'email de confirmation
    sendProductReservationConfirmation(reservation, product)
      .catch(err => console.error('Erreur envoi email réservation:', err));

    return NextResponse.json({
      success: true,
      reservation
    });

  } catch (error) {
    console.error('Erreur API reservations:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
