import { NextRequest, NextResponse } from 'next/server';
import { getAvailableTimeSlots } from '@/lib/blob-db';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date');
  const duration = parseInt(searchParams.get('duration') || '30');

  if (!date) {
    return NextResponse.json(
      { success: false, error: 'Date requise' },
      { status: 400 }
    );
  }

  // Vérifier que la date n'est pas dans le passé
  const selectedDate = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (selectedDate < today) {
    return NextResponse.json({
      success: true,
      slots: []
    });
  }

  // Vérifier le jour de la semaine (fermé dimanche = 0 et lundi = 1)
  const dayOfWeek = selectedDate.getDay();
  if (dayOfWeek === 0 || dayOfWeek === 1) {
    return NextResponse.json({
      success: true,
      slots: []
    });
  }

  try {
    const slots = await getAvailableTimeSlots(date, duration);

    // Si c'est aujourd'hui, filtrer les créneaux passés
    if (selectedDate.toDateString() === today.toDateString()) {
      const now = new Date();
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      
      const filteredSlots = slots.filter(slot => slot > currentTime);
      
      return NextResponse.json({
        success: true,
        slots: filteredSlots
      });
    }

    return NextResponse.json({
      success: true,
      slots
    });

  } catch (error) {
    console.error('Erreur récupération créneaux:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
