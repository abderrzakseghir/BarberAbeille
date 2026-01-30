'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Product } from '@/lib/types';
import { 
  ArrowLeft, Plus, Trash2, Edit2, Package, Loader2, 
  Upload, X, Save, Euro, Hash, FileText
} from 'lucide-react';

export default function AdminProduitsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'autre' as Product['category'],
    stock: '10'
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    const adminKey = localStorage.getItem('adminKey');
    if (!adminKey) {
      router.push('/admin');
      return;
    }
    loadProducts();
  }, [router]);

  async function loadProducts() {
    try {
      const res = await fetch('/api/admin/products', {
        headers: {
          'x-admin-key': localStorage.getItem('adminKey') || ''
        }
      });
      const data = await res.json();
      if (data.success) {
        setProducts(data.products);
      }
    } catch (error) {
      console.error('Erreur:', error);
    }
    setLoading(false);
  }

  function resetForm() {
    setFormData({
      name: '',
      description: '',
      price: '',
      category: 'autre',
      stock: '10'
    });
    setImageFile(null);
    setImagePreview(null);
    setEditingProduct(null);
  }

  function openAddForm() {
    resetForm();
    setShowForm(true);
  }

  function openEditForm(product: Product) {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      category: product.category,
      stock: product.stock.toString()
    });
    setImagePreview(product.imageUrl);
    setShowForm(true);
  }

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('price', formData.price);
      formDataToSend.append('category', formData.category);
      formDataToSend.append('stock', formData.stock);
      
      if (imageFile) {
        formDataToSend.append('image', imageFile);
      }

      if (editingProduct) {
        formDataToSend.append('id', editingProduct.id);
      }

      const res = await fetch('/api/admin/products', {
        method: editingProduct ? 'PUT' : 'POST',
        headers: {
          'x-admin-key': localStorage.getItem('adminKey') || ''
        },
        body: formDataToSend
      });

      const data = await res.json();

      if (data.success) {
        setShowForm(false);
        resetForm();
        loadProducts();
      } else {
        alert('Erreur: ' + data.error);
      }
    } catch (error) {
      alert('Erreur de connexion');
    }

    setSaving(false);
  }

  async function handleDelete(productId: string) {
    if (!confirm('Supprimer ce produit ?')) return;

    setDeletingId(productId);

    try {
      const res = await fetch(`/api/admin/products?id=${productId}`, {
        method: 'DELETE',
        headers: {
          'x-admin-key': localStorage.getItem('adminKey') || ''
        }
      });

      const data = await res.json();

      if (data.success) {
        setProducts(prev => prev.filter(p => p.id !== productId));
      } else {
        alert('Erreur: ' + data.error);
      }
    } catch (error) {
      alert('Erreur de connexion');
    }

    setDeletingId(null);
  }

  const categoryLabels: Record<string, string> = {
    cire: '💇 Coiffant',
    huile: '✨ Huile/Soin',
    shampoing: '🧴 Shampoing',
    accessoire: '🪒 Accessoire',
    autre: '📦 Autre'
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link
              href="/admin/dashboard"
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft size={20} />
              Retour
            </Link>
            <h1 className="text-honey-400 font-bold">Gestion Produits</h1>
            <button
              onClick={openAddForm}
              className="flex items-center gap-1 bg-honey-500 text-barber-dark px-3 py-2 rounded-lg font-semibold"
            >
              <Plus size={18} />
              Ajouter
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Products List */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="animate-spin text-honey-400" size={40} />
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12">
            <Package className="text-gray-600 mx-auto mb-4" size={60} />
            <h2 className="text-xl font-bold text-white mb-2">Aucun produit</h2>
            <p className="text-gray-400 mb-6">Ajoutez votre premier produit !</p>
            <button
              onClick={openAddForm}
              className="inline-flex items-center gap-2 bg-honey-500 text-barber-dark px-6 py-3 rounded-xl font-bold"
            >
              <Plus size={20} />
              Ajouter un produit
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {products.map((product) => (
              <div key={product.id} className="glass rounded-xl overflow-hidden">
                <div className="flex gap-4 p-4">
                  {/* Image */}
                  <div className="w-24 h-24 rounded-lg bg-barber-medium overflow-hidden shrink-0">
                    {product.imageUrl ? (
                      <Image
                        src={product.imageUrl}
                        alt={product.name}
                        width={96}
                        height={96}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="text-gray-600" size={32} />
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-grow min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-white font-bold truncate">{product.name}</h3>
                        <span className="text-xs text-gray-400">
                          {categoryLabels[product.category]}
                        </span>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        product.available && product.stock > 0
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-red-500/20 text-red-400'
                      }`}>
                        {product.stock > 0 ? `Stock: ${product.stock}` : 'Épuisé'}
                      </span>
                    </div>
                    <p className="text-gray-400 text-sm mt-1 line-clamp-2">
                      {product.description}
                    </p>
                    <p className="text-honey-400 font-bold mt-2">
                      {product.price.toFixed(2)} €
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex border-t border-white/10">
                  <button
                    onClick={() => openEditForm(product)}
                    className="flex-1 flex items-center justify-center gap-2 py-3 text-white hover:bg-white/10 transition-colors"
                  >
                    <Edit2 size={16} />
                    Modifier
                  </button>
                  <button
                    onClick={() => handleDelete(product.id)}
                    disabled={deletingId === product.id}
                    className="flex-1 flex items-center justify-center gap-2 py-3 text-red-400 hover:bg-red-500/10 transition-colors border-l border-white/10"
                  >
                    {deletingId === product.id ? (
                      <Loader2 className="animate-spin" size={16} />
                    ) : (
                      <Trash2 size={16} />
                    )}
                    Supprimer
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 overflow-y-auto">
          <div className="glass rounded-2xl w-full max-w-md p-6 my-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-honey-400">
                {editingProduct ? 'Modifier le produit' : 'Nouveau produit'}
              </h2>
              <button
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="text-gray-400" size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Image Upload */}
              <div>
                <label className="block text-honey-400 font-semibold mb-2 text-sm">
                  <Upload className="inline mr-1" size={16} />
                  Photo du produit
                </label>
                <div className="flex gap-4 items-center">
                  <div className="w-20 h-20 rounded-xl bg-barber-medium overflow-hidden shrink-0 border-2 border-dashed border-honey-500/30">
                    {imagePreview ? (
                      <Image
                        src={imagePreview}
                        alt="Preview"
                        width={80}
                        height={80}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Upload className="text-gray-600" size={24} />
                      </div>
                    )}
                  </div>
                  <div className="flex-grow">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                      id="image-upload"
                    />
                    <label
                      htmlFor="image-upload"
                      className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg cursor-pointer transition-colors"
                    >
                      <Upload size={16} />
                      Choisir une image
                    </label>
                    {imageFile && (
                      <p className="text-gray-400 text-xs mt-2 truncate">
                        {imageFile.name}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="block text-honey-400 font-semibold mb-2 text-sm">
                  <Package className="inline mr-1" size={16} />
                  Nom du produit
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ex: Cire Coiffante Premium"
                  className="w-full p-3 rounded-xl bg-white/10 border border-honey-500/30 text-white placeholder-gray-500 focus:border-honey-500 transition-colors"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-honey-400 font-semibold mb-2 text-sm">
                  <FileText className="inline mr-1" size={16} />
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Décrivez le produit..."
                  rows={3}
                  className="w-full p-3 rounded-xl bg-white/10 border border-honey-500/30 text-white placeholder-gray-500 focus:border-honey-500 transition-colors resize-none"
                  required
                />
              </div>

              {/* Price & Stock */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-honey-400 font-semibold mb-2 text-sm">
                    <Euro className="inline mr-1" size={16} />
                    Prix (€)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="12.50"
                    className="w-full p-3 rounded-xl bg-white/10 border border-honey-500/30 text-white placeholder-gray-500 focus:border-honey-500 transition-colors"
                    required
                  />
                </div>
                <div>
                  <label className="block text-honey-400 font-semibold mb-2 text-sm">
                    <Hash className="inline mr-1" size={16} />
                    Stock
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    placeholder="10"
                    className="w-full p-3 rounded-xl bg-white/10 border border-honey-500/30 text-white placeholder-gray-500 focus:border-honey-500 transition-colors"
                    required
                  />
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="block text-honey-400 font-semibold mb-2 text-sm">
                  Catégorie
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value as Product['category'] })}
                  className="w-full p-3 rounded-xl bg-white/10 border border-honey-500/30 text-white focus:border-honey-500 transition-colors"
                >
                  {Object.entries(categoryLabels).map(([value, label]) => (
                    <option key={value} value={value} className="bg-barber-dark">
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={saving}
                className="w-full bg-honey-500 hover:bg-honey-600 disabled:bg-gray-700 text-barber-dark font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 mt-6"
              >
                {saving ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Enregistrement...
                  </>
                ) : (
                  <>
                    <Save size={20} />
                    {editingProduct ? 'Mettre à jour' : 'Ajouter le produit'}
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
