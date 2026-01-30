import { NextRequest, NextResponse } from 'next/server';
import { getProducts, addProduct, updateProduct, deleteProduct, uploadProductImage } from '@/lib/blob-db';

const ADMIN_SECRET_KEY = process.env.ADMIN_SECRET_KEY || 'admin123';

function verifyAdmin(request: NextRequest): boolean {
  const key = request.headers.get('x-admin-key');
  return key === ADMIN_SECRET_KEY;
}

// GET - Liste des produits
export async function GET(request: NextRequest) {
  if (!verifyAdmin(request)) {
    return NextResponse.json({ success: false, error: 'Non autorisé' }, { status: 401 });
  }

  try {
    const products = await getProducts();
    return NextResponse.json({ success: true, products });
  } catch (error) {
    console.error('Erreur récupération produits:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}

// POST - Ajouter un produit
export async function POST(request: NextRequest) {
  if (!verifyAdmin(request)) {
    return NextResponse.json({ success: false, error: 'Non autorisé' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    
    const name = formData.get('name') as string;
    const description = formData.get('description') as string;
    const price = parseFloat(formData.get('price') as string);
    const category = formData.get('category') as string;
    const stock = parseInt(formData.get('stock') as string);
    const imageFile = formData.get('image') as File | null;

    if (!name || !description || isNaN(price)) {
      return NextResponse.json(
        { success: false, error: 'Données invalides' },
        { status: 400 }
      );
    }

    // Upload de l'image si présente
    let imageUrl = '';
    if (imageFile && imageFile.size > 0) {
      const uploadedUrl = await uploadProductImage(imageFile, imageFile.name);
      if (uploadedUrl) {
        imageUrl = uploadedUrl;
      }
    }

    const product = await addProduct({
      name,
      description,
      price,
      category: category as any,
      stock: stock || 10,
      available: true
    }, imageUrl);

    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Erreur création produit' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, product });

  } catch (error) {
    console.error('Erreur ajout produit:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}

// PUT - Modifier un produit
export async function PUT(request: NextRequest) {
  if (!verifyAdmin(request)) {
    return NextResponse.json({ success: false, error: 'Non autorisé' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    
    const id = formData.get('id') as string;
    const name = formData.get('name') as string;
    const description = formData.get('description') as string;
    const price = parseFloat(formData.get('price') as string);
    const category = formData.get('category') as string;
    const stock = parseInt(formData.get('stock') as string);
    const imageFile = formData.get('image') as File | null;

    if (!id || !name) {
      return NextResponse.json(
        { success: false, error: 'Données invalides' },
        { status: 400 }
      );
    }

    const updates: any = {
      name,
      description,
      price,
      category,
      stock,
      available: stock > 0
    };

    // Upload de la nouvelle image si présente
    if (imageFile && imageFile.size > 0) {
      const uploadedUrl = await uploadProductImage(imageFile, imageFile.name);
      if (uploadedUrl) {
        updates.imageUrl = uploadedUrl;
      }
    }

    const product = await updateProduct(id, updates);

    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Produit non trouvé' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, product });

  } catch (error) {
    console.error('Erreur modification produit:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}

// DELETE - Supprimer un produit
export async function DELETE(request: NextRequest) {
  if (!verifyAdmin(request)) {
    return NextResponse.json({ success: false, error: 'Non autorisé' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json(
      { success: false, error: 'ID requis' },
      { status: 400 }
    );
  }

  try {
    const deleted = await deleteProduct(id);

    if (!deleted) {
      return NextResponse.json(
        { success: false, error: 'Produit non trouvé' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Erreur suppression produit:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
