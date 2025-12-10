import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export interface Coordinates {
  lat: string;
  lon: string;
}

export async function getCoordinatesFromAddress(fullAddress: string): Promise<Coordinates | null> {
  try {
    // Encoding dell'indirizzo per l'URL
    const query = encodeURIComponent(fullAddress);
    
    // Chiamata API a Nominatim
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${query}&limit=1`;
    
    const response = await fetch(url, {
      headers: {
        // È buona norma identificare la propria app con uno User-Agent
        "User-Agent": "FastGo-App" 
      }
    });

    if (!response.ok) return null;

    const data = await response.json();

    // Se l'array ha risultati, prendiamo il primo
    if (data && data.length > 0) {
      return {
        lat: data[0].lat,
        lon: data[0].lon
      };
    }

    return null;
  } catch (error) {
    console.error("Errore durante il geocoding:", error);
    return null;
  }
}