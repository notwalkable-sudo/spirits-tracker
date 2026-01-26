'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
  getAllBottleTemplates,
  addBottleTemplate,
  updateBottleTemplate,
  deleteBottleTemplate,
} from '@/lib/supabase/bottle-templates';
import type { BottleTemplate } from '@/lib/types';

export default function AdminBottlesPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [templates, setTemplates] = useState<BottleTemplate[]>([]);
  const [filteredTemplates, setFilteredTemplates] = useState<BottleTemplate[]>([]);
  const [total, setTotal] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<BottleTemplate | null>(null);
  const [searchFilter, setSearchFilter] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    distillery: '',
    alcohol_type: '',
    proof: '',
    bottle_size: '',
    suggested_price: '',
    image_url: '',
    description: '',
  });

  // Check authentication
  useEffect(() => {
    async function checkAuth() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.push('/auth/login');
        return;
      }

      setUser(user);
      setLoading(false);
      loadTemplates();
    }

    checkAuth();
  }, [router]);

  async function loadTemplates() {
    const { templates: data, total: count } = await getAllBottleTemplates(1000);
    setTemplates(data);
    setFilteredTemplates(data);
    setTotal(count);
  }

  // Filter templates based on search
  useEffect(() => {
    if (!searchFilter.trim()) {
      setFilteredTemplates(templates);
      return;
    }

    const query = searchFilter.toLowerCase();
    const filtered = templates.filter((t) =>
      t.name.toLowerCase().includes(query) ||
      t.distillery.toLowerCase().includes(query) ||
      (t.alcohol_type && t.alcohol_type.toLowerCase().includes(query))
    );
    setFilteredTemplates(filtered);
  }, [searchFilter, templates]);

  function resetForm() {
    setFormData({
      name: '',
      distillery: '',
      alcohol_type: '',
      proof: '',
      bottle_size: '',
      suggested_price: '',
      image_url: '',
      description: '',
    });
    setEditingTemplate(null);
    setShowForm(false);
    setImageFile(null);
    setImagePreview('');
  }

  async function handleImageUpload(file: File) {
    if (!file || !user) return;

    setUploading(true);
    try {
      const supabase = createClient();

      // Create unique filename in user's folder (matches existing pattern)
      const fileExt = file.name.split('.').pop() || 'jpg';
      const fileName = `${user.id}/templates/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('bottle-images')
        .upload(fileName, file, {
          contentType: file.type,
          upsert: true,
        });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        alert(`Failed to upload image: ${uploadError.message}`);
        return;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('bottle-images')
        .getPublicUrl(fileName);

      // Update form with image URL
      setFormData({ ...formData, image_url: publicUrl });
      setImagePreview(URL.createObjectURL(file));
      setImageFile(file);
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Failed to upload image');
    } finally {
      setUploading(false);
    }
  }

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      handleImageUpload(file);
    }
  }

  function clearImage() {
    setImageFile(null);
    setImagePreview('');
    setFormData({ ...formData, image_url: '' });
  }

  function handleEdit(template: BottleTemplate) {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      distillery: template.distillery,
      alcohol_type: template.alcohol_type || '',
      proof: template.proof?.toString() || '',
      bottle_size: template.bottle_size || '',
      suggested_price: template.suggested_price?.toString() || '',
      image_url: template.image_url || '',
      description: template.description || '',
    });
    setImagePreview(template.image_url || '');
    setImageFile(null);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const templateData = {
      name: formData.name.trim(),
      distillery: formData.distillery.trim(),
      alcohol_type: formData.alcohol_type || undefined,
      proof: formData.proof ? parseFloat(formData.proof) : undefined,
      bottle_size: formData.bottle_size || undefined,
      suggested_price: formData.suggested_price ? parseFloat(formData.suggested_price) : undefined,
      image_url: formData.image_url || undefined,
      description: formData.description || undefined,
    };

    if (editingTemplate) {
      // Update existing
      const success = await updateBottleTemplate(editingTemplate.id, templateData);
      if (success) {
        alert('Bottle updated successfully!');
        resetForm();
        loadTemplates();
      } else {
        alert('Failed to update bottle');
      }
    } else {
      // Add new
      const newTemplate = await addBottleTemplate(templateData);
      if (newTemplate) {
        alert('Bottle added successfully!');
        resetForm();
        loadTemplates();
      } else {
        alert('Failed to add bottle');
      }
    }
  }

  async function handleDelete(template: BottleTemplate) {
    if (!confirm(`Are you sure you want to delete "${template.name}"?`)) {
      return;
    }

    const success = await deleteBottleTemplate(template.id);
    if (success) {
      alert('Bottle deleted successfully!');
      loadTemplates();
    } else {
      alert('Failed to delete bottle');
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-whiskey-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-whiskey-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Bottle Templates Admin</h1>
              <p className="text-gray-600 mt-1">
                Manage the searchable bottle database ({filteredTemplates.length} of {total} bottles shown)
              </p>
            </div>
            <button
              onClick={() => setShowForm(!showForm)}
              className="px-4 py-2 bg-whiskey-600 text-white rounded-md hover:bg-whiskey-700 transition-colors"
            >
              {showForm ? 'Cancel' : 'Add New Bottle'}
            </button>
          </div>

          {/* Search/Filter */}
          <div className="max-w-md">
            <input
              type="text"
              placeholder="Search bottles by name, distillery, or type..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-whiskey-500"
            />
          </div>
        </div>

        {/* Add/Edit Form */}
        {showForm && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              {editingTemplate ? 'Edit Bottle' : 'Add New Bottle'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Bottle Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
                    placeholder="e.g., Buffalo Trace"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Distillery *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.distillery}
                    onChange={(e) => setFormData({ ...formData, distillery: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
                    placeholder="e.g., Buffalo Trace Distillery"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Alcohol Type
                  </label>
                  <select
                    value={formData.alcohol_type}
                    onChange={(e) => setFormData({ ...formData, alcohol_type: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
                  >
                    <option value="">Select type...</option>
                    <option value="Bourbon">Bourbon</option>
                    <option value="Rye">Rye</option>
                    <option value="American Whiskey">American Whiskey</option>
                    <option value="Scotch">Scotch</option>
                    <option value="Irish Whiskey">Irish Whiskey</option>
                    <option value="Canadian Whisky">Canadian Whisky</option>
                    <option value="Japanese Whisky">Japanese Whisky</option>
                    <option value="Rum">Rum</option>
                    <option value="Vodka">Vodka</option>
                    <option value="Gin">Gin</option>
                    <option value="Tequila">Tequila</option>
                    <option value="Mezcal">Mezcal</option>
                    <option value="Brandy">Brandy</option>
                    <option value="Cognac">Cognac</option>
                    <option value="Liqueur">Liqueur</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Proof
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.proof}
                    onChange={(e) => setFormData({ ...formData, proof: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
                    placeholder="e.g., 90"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Bottle Size
                  </label>
                  <select
                    value={formData.bottle_size}
                    onChange={(e) => setFormData({ ...formData, bottle_size: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
                  >
                    <option value="">Select size...</option>
                    <option value="50ml">50ml (Miniature)</option>
                    <option value="200ml">200ml</option>
                    <option value="375ml">375ml (Half Bottle)</option>
                    <option value="500ml">500ml</option>
                    <option value="750ml">750ml (Standard)</option>
                    <option value="1L">1L</option>
                    <option value="1.75L">1.75L (Handle)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Suggested Price ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.suggested_price}
                    onChange={(e) => setFormData({ ...formData, suggested_price: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
                    placeholder="e.g., 29.99"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Bottle Image
                  </label>

                  {/* Image Preview */}
                  {imagePreview && (
                    <div className="mb-3 relative inline-block">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="h-32 w-auto object-contain border border-gray-300 rounded"
                      />
                      <button
                        type="button"
                        onClick={clearImage}
                        className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-700"
                      >
                        ×
                      </button>
                    </div>
                  )}

                  {/* Upload Button */}
                  <div className="flex gap-2 items-center">
                    <label className="cursor-pointer inline-flex items-center px-4 py-2 bg-whiskey-600 text-white rounded-md hover:bg-whiskey-700 transition-colors">
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      {uploading ? 'Uploading...' : 'Upload Image'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        disabled={uploading}
                        className="hidden"
                      />
                    </label>
                    <span className="text-sm text-gray-500">or enter URL below</span>
                  </div>

                  {/* Manual URL Input */}
                  <input
                    type="url"
                    value={formData.image_url}
                    onChange={(e) => {
                      setFormData({ ...formData, image_url: e.target.value });
                      setImagePreview(e.target.value);
                    }}
                    className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 text-sm"
                    placeholder="Or paste image URL: https://example.com/image.jpg"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900"
                    placeholder="Tasting notes and description..."
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-white bg-whiskey-600 rounded-md hover:bg-whiskey-700"
                >
                  {editingTemplate ? 'Update Bottle' : 'Add Bottle'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Bottles Table */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50 sticky top-0 z-10">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Distillery
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Proof
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Size
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredTemplates.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                      {searchFilter ? 'No bottles match your search.' : 'No bottles found.'}
                    </td>
                  </tr>
                ) : (
                  filteredTemplates.map((template) => (
                    <tr key={template.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {template.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {template.distillery}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {template.alcohol_type || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {template.proof || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {template.bottle_size || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {template.suggested_price ? `$${template.suggested_price.toFixed(2)}` : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => handleEdit(template)}
                          className="text-whiskey-600 hover:text-whiskey-900 mr-4"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(template)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
