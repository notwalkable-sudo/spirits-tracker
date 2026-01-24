/**
 * Data Migration Utility
 *
 * Migrates existing localStorage bottles to Supabase.
 * Handles:
 * - Reading bottles from localStorage
 * - Converting Base64 images to Blobs
 * - Uploading images to Supabase Storage
 * - Inserting bottles into database
 * - Error handling and recovery
 */

import { createClient } from '@/lib/supabase/client';
import type { Bottle } from '@/lib/types';

const STORAGE_KEY = 'spirits-collection';
const MIGRATION_COMPLETED_KEY = 'migration-completed';
const MIGRATION_BACKUP_KEY = 'migration-backup';

export interface MigrationProgress {
  total: number;
  completed: number;
  failed: number;
  current?: string;
}

export interface MigrationResult {
  success: boolean;
  migrated: number;
  failed: number;
  errors: string[];
}

/**
 * Check if migration has already been completed
 */
export function isMigrationCompleted(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(MIGRATION_COMPLETED_KEY) === 'true';
}

/**
 * Mark migration as completed
 */
function markMigrationCompleted() {
  localStorage.setItem(MIGRATION_COMPLETED_KEY, 'true');
}

/**
 * Get bottles from localStorage
 */
function getLocalStorageBottles(): Bottle[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading localStorage:', error);
    return [];
  }
}

/**
 * Create backup of localStorage bottles
 */
function createBackup(bottles: Bottle[]) {
  try {
    localStorage.setItem(MIGRATION_BACKUP_KEY, JSON.stringify(bottles));
  } catch (error) {
    console.error('Error creating backup:', error);
  }
}

/**
 * Convert Base64 to Blob
 */
function base64ToBlob(base64: string): Blob | null {
  try {
    // Remove data URL prefix if present
    const base64Data = base64.includes(',') ? base64.split(',')[1] : base64;

    // Decode base64
    const byteString = atob(base64Data);
    const arrayBuffer = new ArrayBuffer(byteString.length);
    const uint8Array = new Uint8Array(arrayBuffer);

    for (let i = 0; i < byteString.length; i++) {
      uint8Array[i] = byteString.charCodeAt(i);
    }

    // Determine MIME type
    const mimeMatch = base64.match(/data:([^;]+);/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';

    return new Blob([arrayBuffer], { type: mimeType });
  } catch (error) {
    console.error('Error converting base64 to blob:', error);
    return null;
  }
}

/**
 * Upload image to Supabase Storage
 */
async function uploadImage(
  userId: string,
  bottleId: string,
  base64Image: string
): Promise<string | null> {
  const supabase = createClient();

  try {
    const blob = base64ToBlob(base64Image);
    if (!blob) {
      throw new Error('Failed to convert image');
    }

    // Create a unique filename
    const ext = blob.type.split('/')[1] || 'jpg';
    const filename = `${userId}/${bottleId}.${ext}`;

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from('bottle-images')
      .upload(filename, blob, {
        contentType: blob.type,
        upsert: true,
      });

    if (error) {
      throw error;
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
 * Migrate a single bottle
 */
async function migrateBottle(
  bottle: Bottle,
  userId: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = createClient();

  try {
    // Upload image if present
    let imageUrl: string | null = null;
    if (bottle.imageBase64) {
      imageUrl = await uploadImage(userId, bottle.id, bottle.imageBase64);
      if (!imageUrl) {
        console.warn(`Failed to upload image for bottle ${bottle.id}, continuing without image`);
      }
    }

    // Insert bottle into database
    const { error } = await (supabase.from('bottles') as any).insert({
      id: bottle.id,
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
    });

    if (error) {
      // Check if this is a duplicate key error (bottle already migrated)
      if (error.code === '23505') {
        return { success: true }; // Already migrated, consider it success
      }
      throw error;
    }

    return { success: true };
  } catch (error) {
    console.error(`Error migrating bottle ${bottle.id}:`, error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Migrate all bottles from localStorage to Supabase
 */
export async function migrateBottles(
  userId: string,
  onProgress?: (progress: MigrationProgress) => void
): Promise<MigrationResult> {
  const bottles = getLocalStorageBottles();

  if (bottles.length === 0) {
    return {
      success: true,
      migrated: 0,
      failed: 0,
      errors: [],
    };
  }

  // Create backup
  createBackup(bottles);

  const result: MigrationResult = {
    success: true,
    migrated: 0,
    failed: 0,
    errors: [],
  };

  // Migrate bottles one by one
  for (let i = 0; i < bottles.length; i++) {
    const bottle = bottles[i];

    // Report progress
    if (onProgress) {
      onProgress({
        total: bottles.length,
        completed: i,
        failed: result.failed,
        current: bottle.name,
      });
    }

    // Migrate the bottle
    const migrationResult = await migrateBottle(bottle, userId);

    if (migrationResult.success) {
      result.migrated++;
    } else {
      result.failed++;
      result.errors.push(
        `${bottle.name}: ${migrationResult.error || 'Unknown error'}`
      );
    }
  }

  // Final progress update
  if (onProgress) {
    onProgress({
      total: bottles.length,
      completed: bottles.length,
      failed: result.failed,
    });
  }

  // Mark migration as completed if all succeeded
  if (result.failed === 0) {
    markMigrationCompleted();
  }

  result.success = result.failed === 0;

  return result;
}

/**
 * Skip migration (user chooses not to migrate)
 */
export function skipMigration() {
  markMigrationCompleted();
}

/**
 * Get migration backup (for recovery)
 */
export function getMigrationBackup(): Bottle[] {
  try {
    const data = localStorage.getItem(MIGRATION_BACKUP_KEY);
    if (!data) return [];
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading backup:', error);
    return [];
  }
}
