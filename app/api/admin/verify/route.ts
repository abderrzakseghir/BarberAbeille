import { NextRequest, NextResponse } from 'next/server';

const ADMIN_SECRET_KEY = process.env.ADMIN_SECRET_KEY || 'admin123';

export async function POST(request: NextRequest) {
  try {
    const { key } = await request.json();

    if (key === ADMIN_SECRET_KEY) {
      return NextResponse.json({ success: true });
    }

    return NextResponse.json(
      { success: false, error: 'Clé invalide' },
      { status: 401 }
    );

  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
