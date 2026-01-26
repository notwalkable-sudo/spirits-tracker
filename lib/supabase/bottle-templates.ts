/**
 * Supabase Bottle Templates Operations
 *
 * Search and retrieve reference bottles from the template database.
 * Used for auto-populating bottle forms with common spirits data.
 */

import { createClient } from './client';
import type { BottleTemplate } from '../types';

/**
 * Search bottle templates by name or distillery using full-text search
 * @param query - Search string (minimum 2 characters)
 * @returns Array of matching bottle templates, max 10 results
 */
export async function searchBottleTemplates(
  query: string
): Promise<BottleTemplate[]> {
  const supabase = createClient();

  // Return empty array if query is too short
  if (!query || query.trim().length < 2) {
    return [];
  }

  try {
    const searchTerm = query.trim();

    // Try full-text search first
    const tsQuery = searchTerm
      .split(/\s+/)
      .filter(word => word.length > 0)
      .join(' & ');

    const { data: ftsData, error: ftsError } = await (supabase
      .from('bottle_templates') as any)
      .select('*')
      .textSearch('search_vector', tsQuery, {
        type: 'websearch',
        config: 'english'
      })
      .limit(20);

    // If full-text search succeeds and has results, sort and return them
    if (!ftsError && ftsData && ftsData.length > 0) {
      // Sort: exact matches first, then starts-with, then alphabetical
      const sortedFtsResults = ftsData.sort((a: any, b: any) => {
        const aName = a.name.toLowerCase();
        const bName = b.name.toLowerCase();
        const search = searchTerm.toLowerCase();

        if (aName === search && bName !== search) return -1;
        if (bName === search && aName !== search) return 1;
        if (aName.startsWith(search) && !bName.startsWith(search)) return -1;
        if (bName.startsWith(search) && !aName.startsWith(search)) return 1;
        return aName.localeCompare(bName);
      });

      return sortedFtsResults.map((template: any) => ({
        id: template.id,
        name: template.name,
        distillery: template.distillery,
        alcohol_type: template.alcohol_type,
        proof: template.proof,
        bottle_size: template.bottle_size,
        suggested_price: template.suggested_price,
        image_url: template.image_url,
        description: template.description,
      }));
    }

    // Fallback to ILIKE search for partial matching
    const { data: likeData, error: likeError } = await (supabase
      .from('bottle_templates') as any)
      .select('*')
      .or(`name.ilike.%${searchTerm}%,distillery.ilike.%${searchTerm}%,alcohol_type.ilike.%${searchTerm}%`)
      .limit(20);

    // Sort results: exact name matches first, then starts-with, then others
    const sortedResults = (likeData || []).sort((a: any, b: any) => {
      const aName = a.name.toLowerCase();
      const bName = b.name.toLowerCase();
      const search = searchTerm.toLowerCase();

      // Exact match comes first
      if (aName === search && bName !== search) return -1;
      if (bName === search && aName !== search) return 1;

      // Starts with comes second
      if (aName.startsWith(search) && !bName.startsWith(search)) return -1;
      if (bName.startsWith(search) && !aName.startsWith(search)) return 1;

      // Otherwise alphabetical
      return aName.localeCompare(bName);
    });

    if (likeError) {
      console.error('Error searching bottle templates:', likeError);
      return [];
    }

    return sortedResults.map((template: any) => ({
      id: template.id,
      name: template.name,
      distillery: template.distillery,
      alcohol_type: template.alcohol_type,
      proof: template.proof,
      bottle_size: template.bottle_size,
      suggested_price: template.suggested_price,
      image_url: template.image_url,
      description: template.description,
    }));
  } catch (error) {
    console.error('Error searching bottle templates:', error);
    return [];
  }
}

/**
 * Get popular/featured bottles for browsing
 * @param limit - Maximum number of results (default 20)
 * @returns Array of popular bottle templates
 */
export async function getPopularBottles(
  limit: number = 20
): Promise<BottleTemplate[]> {
  const supabase = createClient();

  try {
    const { data, error } = await (supabase
      .from('bottle_templates') as any)
      .select('*')
      .order('name', { ascending: true })
      .limit(limit);

    if (error) {
      console.error('Error fetching popular bottles:', error);
      return [];
    }

    return (data || []).map((template: any) => ({
      id: template.id,
      name: template.name,
      distillery: template.distillery,
      alcohol_type: template.alcohol_type,
      proof: template.proof,
      bottle_size: template.bottle_size,
      suggested_price: template.suggested_price,
      image_url: template.image_url,
      description: template.description,
    }));
  } catch (error) {
    console.error('Error fetching popular bottles:', error);
    return [];
  }
}

/**
 * Get a single bottle template by ID
 * @param templateId - UUID of the template
 * @returns Bottle template or null if not found
 */
export async function getBottleTemplateById(
  templateId: string
): Promise<BottleTemplate | null> {
  const supabase = createClient();

  try {
    const { data, error } = await (supabase
      .from('bottle_templates') as any)
      .select('*')
      .eq('id', templateId)
      .single();

    if (error || !data) {
      console.error('Error fetching bottle template:', error);
      return null;
    }

    return {
      id: data.id,
      name: data.name,
      distillery: data.distillery,
      alcohol_type: data.alcohol_type,
      proof: data.proof,
      bottle_size: data.bottle_size,
      suggested_price: data.suggested_price,
      image_url: data.image_url,
      description: data.description,
    };
  } catch (error) {
    console.error('Error fetching bottle template:', error);
    return null;
  }
}

// ============================================================================
// ADMIN OPERATIONS
// ============================================================================

/**
 * Get all bottle templates (admin only)
 * @param limit - Maximum number of results (default 100)
 * @param offset - Number of records to skip (default 0)
 * @returns Array of all bottle templates
 */
export async function getAllBottleTemplates(
  limit: number = 100,
  offset: number = 0
): Promise<{ templates: BottleTemplate[]; total: number }> {
  const supabase = createClient();

  try {
    // Get total count
    const { count } = await (supabase
      .from('bottle_templates') as any)
      .select('*', { count: 'exact', head: true });

    // Get paginated data
    const { data, error } = await (supabase
      .from('bottle_templates') as any)
      .select('*')
      .order('name', { ascending: true })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error('Error fetching all bottle templates:', error);
      return { templates: [], total: 0 };
    }

    const templates = (data || []).map((template: any) => ({
      id: template.id,
      name: template.name,
      distillery: template.distillery,
      alcohol_type: template.alcohol_type,
      proof: template.proof,
      bottle_size: template.bottle_size,
      suggested_price: template.suggested_price,
      image_url: template.image_url,
      description: template.description,
    }));

    return { templates, total: count || 0 };
  } catch (error) {
    console.error('Error fetching all bottle templates:', error);
    return { templates: [], total: 0 };
  }
}

/**
 * Add a new bottle template (admin only)
 * @param template - Bottle template data (without id)
 * @returns The created bottle template or null if failed
 */
export async function addBottleTemplate(
  template: Omit<BottleTemplate, 'id'>
): Promise<BottleTemplate | null> {
  const supabase = createClient();

  try {
    const { data, error } = await (supabase
      .from('bottle_templates') as any)
      .insert({
        name: template.name,
        distillery: template.distillery,
        alcohol_type: template.alcohol_type,
        proof: template.proof,
        bottle_size: template.bottle_size,
        suggested_price: template.suggested_price,
        image_url: template.image_url,
        description: template.description,
      })
      .select()
      .single();

    if (error) {
      console.error('Error adding bottle template:', error);
      return null;
    }

    return {
      id: data.id,
      name: data.name,
      distillery: data.distillery,
      alcohol_type: data.alcohol_type,
      proof: data.proof,
      bottle_size: data.bottle_size,
      suggested_price: data.suggested_price,
      image_url: data.image_url,
      description: data.description,
    };
  } catch (error) {
    console.error('Error adding bottle template:', error);
    return null;
  }
}

/**
 * Update an existing bottle template (admin only)
 * @param templateId - UUID of the template to update
 * @param updates - Fields to update
 * @returns True if successful, false otherwise
 */
export async function updateBottleTemplate(
  templateId: string,
  updates: Partial<Omit<BottleTemplate, 'id'>>
): Promise<boolean> {
  const supabase = createClient();

  try {
    const { error } = await (supabase
      .from('bottle_templates') as any)
      .update({
        name: updates.name,
        distillery: updates.distillery,
        alcohol_type: updates.alcohol_type,
        proof: updates.proof,
        bottle_size: updates.bottle_size,
        suggested_price: updates.suggested_price,
        image_url: updates.image_url,
        description: updates.description,
      })
      .eq('id', templateId);

    if (error) {
      console.error('Error updating bottle template:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error updating bottle template:', error);
    return false;
  }
}

/**
 * Delete a bottle template (admin only)
 * @param templateId - UUID of the template to delete
 * @returns True if successful, false otherwise
 */
export async function deleteBottleTemplate(templateId: string): Promise<boolean> {
  const supabase = createClient();

  try {
    const { error } = await supabase
      .from('bottle_templates')
      .delete()
      .eq('id', templateId);

    if (error) {
      console.error('Error deleting bottle template:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error deleting bottle template:', error);
    return false;
  }
}
