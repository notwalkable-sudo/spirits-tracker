/**
 * Supabase Bottles Operations
 *
 * CRUD operations for bottles using Supabase.
 * Handles image uploads to Supabase Storage.
 */

import { createClient } from './client';
import type { Bottle } from '../types';
import { v4 as uuidv4 } from 'uuid';

/**
 * Get all bottles for the current user
 */
export async function getUserBottles(userId: string): Promise<Bottle[]> {
  const supabase = createClient();

  try {
    const { data, error } = await (supabase
      .from('bottles') as any)
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching bottles:', error);
      return [];
    }

    // Convert database format to app format
    return (data || []).map((bottle: any) => ({
      id: bottle.id,
      name: bottle.name,
      distillery: bottle.distillery,
      purchaseDate: bottle.purchase_date,
      retailPrice: bottle.retail_price,
      proof: bottle.proof,
      imageBase64: bottle.image_url, // Note: Now stores URL instead of Base64
      rating: bottle.rating,
      bottleSize: bottle.bottle_size,
      alcoholType: bottle.alcohol_type,
    }));
  } catch (error) {
    console.error('Error getting bottles:', error);
    return [];
  }
}

/**
 * Upload image to Supabase Storage
 */
async function uploadBottleImage(
  userId: string,
  bottleId: string,
  file: File
): Promise<string | null> {
  const supabase = createClient();

  try {
    // Create a unique filename
    const ext = file.name.split('.').pop() || 'jpg';
    const filename = `${userId}/${bottleId}.${ext}`;

    // Upload to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from('bottle-images')
      .upload(filename, file, {
        contentType: file.type,
        upsert: true, // Overwrite if exists
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      return null;
    }

    // Get public URL
    const {
      data: { publicUrl },
    } = supabase.storage.from('bottle-images').getPublicUrl(filename);

    return publicUrl;
  } catch (error) {
    console.error('Error uploading image:', error);
    return null;
  }
}

/**
 * Delete image from Supabase Storage
 */
async function deleteBottleImage(imageUrl: string): Promise<void> {
  const supabase = createClient();

  try {
    // Extract filename from URL
    const url = new URL(imageUrl);
    const pathParts = url.pathname.split('/');
    const filename = pathParts.slice(-2).join('/'); // userId/bottleId.ext

    await supabase.storage.from('bottle-images').remove([filename]);
  } catch (error) {
    console.error('Error deleting image:', error);
  }
}

/**
 * Add a new bottle
 */
export async function addBottle(
  userId: string,
  bottle: Omit<Bottle, 'id'>,
  imageFile?: File
): Promise<Bottle | null> {
  const supabase = createClient();

  try {
    const bottleId = uuidv4();

    // Upload image if provided, or use existing URL from template
    let imageUrl: string | null = null;
    if (imageFile) {
      imageUrl = await uploadBottleImage(userId, bottleId, imageFile);
    } else if (bottle.imageBase64) {
      // Use existing URL (e.g., from template selection)
      imageUrl = bottle.imageBase64;
    }

    // Insert bottle into database
    const { data, error } = await (supabase
      .from('bottles') as any)
      .insert({
        id: bottleId,
        user_id: userId,
        name: bottle.name,
        distillery: bottle.distillery,
        purchase_date: bottle.purchaseDate,
        retail_price: bottle.retailPrice,
        proof: bottle.proof,
        image_url: imageUrl,
        rating: bottle.rating,
        bottle_size: bottle.bottleSize,
        alcohol_type: bottle.alcoholType,
      })
      .select()
      .single();

    if (error) {
      console.error('Error adding bottle:', error);
      return null;
    }

    // Convert to app format
    return {
      id: data.id,
      name: data.name,
      distillery: data.distillery,
      purchaseDate: data.purchase_date,
      retailPrice: data.retail_price,
      proof: data.proof,
      imageBase64: data.image_url,
      rating: data.rating,
      bottleSize: data.bottle_size,
      alcoholType: data.alcohol_type,
    };
  } catch (error) {
    console.error('Error adding bottle:', error);
    return null;
  }
}

/**
 * Update an existing bottle
 */
export async function updateBottle(
  userId: string,
  bottleId: string,
  updates: Omit<Bottle, 'id'>,
  imageFile?: File
): Promise<boolean> {
  const supabase = createClient();

  try {
    // Get existing bottle to check for old image
    const { data: existingBottle } = await (supabase
      .from('bottles') as any)
      .select('image_url')
      .eq('id', bottleId)
      .eq('user_id', userId)
      .single();

    // Handle image updates
    let imageUrl = existingBottle?.image_url;

    // If imageBase64 is undefined, user wants to remove the image
    if (updates.imageBase64 === undefined && existingBottle?.image_url) {
      // Delete old image
      await deleteBottleImage(existingBottle.image_url);
      imageUrl = null;
    } else if (imageFile) {
      // User uploaded a new image
      // Delete old image if exists
      if (existingBottle?.image_url) {
        await deleteBottleImage(existingBottle.image_url);
      }
      imageUrl = await uploadBottleImage(userId, bottleId, imageFile);
    } else if (updates.imageBase64 && updates.imageBase64 !== existingBottle?.image_url) {
      // User provided a new URL (e.g., from template selection)
      imageUrl = updates.imageBase64;
    }

    // Update bottle in database
    const { error } = await (supabase
      .from('bottles') as any)
      .update({
        name: updates.name,
        distillery: updates.distillery,
        purchase_date: updates.purchaseDate,
        retail_price: updates.retailPrice,
        proof: updates.proof,
        image_url: imageUrl,
        rating: updates.rating,
        bottle_size: updates.bottleSize,
        alcohol_type: updates.alcoholType,
      })
      .eq('id', bottleId)
      .eq('user_id', userId);

    if (error) {
      console.error('Error updating bottle:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error updating bottle:', error);
    return false;
  }
}

/**
 * Delete a bottle
 */
export async function deleteBottle(
  userId: string,
  bottleId: string
): Promise<boolean> {
  const supabase = createClient();

  try {
    // Get bottle to check for image
    const { data: bottle } = await (supabase
      .from('bottles') as any)
      .select('image_url')
      .eq('id', bottleId)
      .eq('user_id', userId)
      .single();

    // Delete image if exists
    if (bottle?.image_url) {
      await deleteBottleImage(bottle.image_url);
    }

    // Delete bottle from database
    const { error } = await supabase
      .from('bottles')
      .delete()
      .eq('id', bottleId)
      .eq('user_id', userId);

    if (error) {
      console.error('Error deleting bottle:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error deleting bottle:', error);
    return false;
  }
}

/**
 * Get a single bottle by ID (owned by user)
 */
export async function getBottleById(
  userId: string,
  bottleId: string
): Promise<Bottle | null> {
  const supabase = createClient();

  try {
    const { data, error } = await (supabase
      .from('bottles') as any)
      .select('*')
      .eq('id', bottleId)
      .eq('user_id', userId)
      .single();

    if (error || !data) {
      return null;
    }

    return {
      id: data.id,
      name: data.name,
      distillery: data.distillery,
      purchaseDate: data.purchase_date,
      retailPrice: data.retail_price,
      proof: data.proof,
      imageBase64: data.image_url,
      rating: data.rating,
      bottleSize: data.bottle_size,
      alcoholType: data.alcohol_type,
    };
  } catch (error) {
    console.error('Error getting bottle:', error);
    return null;
  }
}

/**
 * Get any bottle by ID (for viewing other users' bottles)
 */
export async function getAnyBottleById(bottleId: string): Promise<Bottle | null> {
  const supabase = createClient();

  try {
    const { data, error } = await (supabase
      .from('bottles') as any)
      .select('*')
      .eq('id', bottleId)
      .single();

    if (error || !data) {
      return null;
    }

    return {
      id: data.id,
      name: data.name,
      distillery: data.distillery,
      purchaseDate: data.purchase_date,
      retailPrice: data.retail_price,
      proof: data.proof,
      imageBase64: data.image_url,
      rating: data.rating,
      bottleSize: data.bottle_size,
      alcoholType: data.alcohol_type,
    };
  } catch (error) {
    console.error('Error getting bottle:', error);
    return null;
  }
}
