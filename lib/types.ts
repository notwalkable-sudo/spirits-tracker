export interface Bottle {
  id: string;              // UUID
  name: string;            // Bottle name
  distillery: string;      // Distillery name
  purchaseDate: string;    // ISO date string
  retailPrice: number;     // Price in dollars
  proof: number;           // Alcohol proof
  imageBase64?: string;    // Base64 encoded image (optional)
}

export interface BottleFormData {
  name: string;
  distillery: string;
  purchaseDate: string;
  retailPrice: string;
  proof: string;
  imageBase64?: string;
}
