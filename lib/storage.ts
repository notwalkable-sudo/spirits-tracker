import { Bottle } from './types';
import { v4 as uuidv4 } from 'uuid';

const STORAGE_KEY = 'spirits-collection';

/**
 * Get all bottles from localStorage
 */
export function getBottles(): Bottle[] {
  if (typeof window === 'undefined') return [];

  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return [];
  }
}

/**
 * Save bottles to localStorage
 */
function saveBottles(bottles: Bottle[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bottles));
    return true;
  } catch (error) {
    console.error('Error saving to localStorage:', error);
    // Handle quota exceeded error
    if (error instanceof Error && error.name === 'QuotaExceededError') {
      alert('Storage quota exceeded. Please delete some bottles or images to free up space.');
    }
    return false;
  }
}

/**
 * Add a new bottle
 */
export function addBottle(bottle: Omit<Bottle, 'id'>): Bottle | null {
  try {
    const bottles = getBottles();
    const newBottle: Bottle = {
      ...bottle,
      id: uuidv4(),
    };
    bottles.push(newBottle);
    const success = saveBottles(bottles);
    return success ? newBottle : null;
  } catch (error) {
    console.error('Error adding bottle:', error);
    return null;
  }
}

/**
 * Update an existing bottle
 */
export function updateBottle(id: string, updatedBottle: Omit<Bottle, 'id'>): boolean {
  try {
    const bottles = getBottles();
    const index = bottles.findIndex(b => b.id === id);

    if (index === -1) {
      console.error('Bottle not found:', id);
      return false;
    }

    bottles[index] = { ...updatedBottle, id };
    return saveBottles(bottles);
  } catch (error) {
    console.error('Error updating bottle:', error);
    return false;
  }
}

/**
 * Delete a bottle
 */
export function deleteBottle(id: string): boolean {
  try {
    const bottles = getBottles();
    const filtered = bottles.filter(b => b.id !== id);

    if (filtered.length === bottles.length) {
      console.error('Bottle not found:', id);
      return false;
    }

    return saveBottles(filtered);
  } catch (error) {
    console.error('Error deleting bottle:', error);
    return false;
  }
}

/**
 * Export all bottles as JSON
 */
export function exportBottles(): string {
  const bottles = getBottles();
  return JSON.stringify(bottles, null, 2);
}

/**
 * Import bottles from JSON
 */
export function importBottles(jsonString: string): boolean {
  try {
    const bottles = JSON.parse(jsonString);
    if (!Array.isArray(bottles)) {
      throw new Error('Invalid data format');
    }
    return saveBottles(bottles);
  } catch (error) {
    console.error('Error importing bottles:', error);
    return false;
  }
}
