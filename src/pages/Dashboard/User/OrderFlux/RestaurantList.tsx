// RestaurantList.tsx
import { useEffect, useState } from "react";
import type { Coordinates } from "../UserDashboard";
import { findNearbyRestaurants, type RestaurantDto } from "@/lib/api"; // Assicurati che il percorso di api.ts sia corretto
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, MapPin, Phone } from "lucide-react";

interface Props {
  coordinates: Coordinates;
  onSelectRestaurant: (restaurant: RestaurantDto) => void;
}

export default function RestaurantList({ coordinates, onSelectRestaurant }: Props) {
  // Ora usiamo RestaurantDto che rispecchia il JSON del backend
  const [restaurants, setRestaurants] = useState<RestaurantDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(false);

      try {
        // Convertiamo le coordinate in stringa come richiesto dal Body del backend
        const payload = {
          latitude: coordinates.lat.toString(),
          longitude: coordinates.lng.toString(),
          rangeInKm: "100" // Hardcoded come da tua richiesta
        };

        const data = await findNearbyRestaurants(payload);
        setRestaurants(data);
      } catch (err) {
        console.error("Errore nel caricamento ristoranti", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    if (coordinates) {
      fetchData();
    }
  }, [coordinates]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
        <p className="mt-2 text-slate-500">Cercando ristoranti vicino a te...</p>
      </div>
    );
  }

  if (error) {
    return (
        <div className="text-center py-10 text-red-500">
            Si è verificato un errore nel caricamento dei ristoranti.
        </div>
    )
  }

  if (restaurants.length === 0) {
    return (
      <div className="text-center py-10 text-slate-500">
        Nessun ristorante trovato nel raggio di 100km.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Ristoranti trovati ({restaurants.length})</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {restaurants.map((res) => (
          <div 
            key={res.id} 
            className="border rounded-lg p-4 hover:shadow-md transition cursor-pointer flex flex-col justify-between bg-white gap-3"
            onClick={() => onSelectRestaurant(res)}
          >
            <div>
              <div className="flex justify-between items-start">
                <h3 className="font-bold text-lg">{res.restaurantName}</h3>
                <Badge variant="outline" className="text-xs">{res.restaurantCity}</Badge>
              </div>
              
              <div className="text-sm text-slate-500 mt-2 space-y-1">
                <p className="flex items-center gap-2">
                    <MapPin className="w-3 h-3" /> 
                    {res.restaurantAddress} ({res.restaurantProvince})
                </p>
                {res.restaurantPhoneNumber && (
                    <p className="flex items-center gap-2">
                        <Phone className="w-3 h-3" /> 
                        {res.restaurantPhoneNumber}
                    </p>
                )}
              </div>
            </div>
            
            <Button size="sm" className="w-full mt-2" variant="secondary">
                Vedi Menu
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}