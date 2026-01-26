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
    // Convert search query to tsquery format (simple search)
    // Replace spaces with & for AND search
    const tsQuery = query
      .trim()
      .split(/\s+/)
      .filter(word => word.length > 0)
      .join(' & ');

    const { data, error } = await (supabase
      .from('bottle_templates') as any)
      .select('*')
      .textSearch('search_vector', tsQuery, {
        type: 'websearch',
        config: 'english'
      })
      .limit(10);

    if (error) {
      console.error('Error searching bottle templates:', error);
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
