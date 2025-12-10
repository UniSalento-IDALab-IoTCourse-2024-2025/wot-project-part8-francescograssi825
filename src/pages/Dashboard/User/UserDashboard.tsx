import { useState } from "react";
import LocationPicker from "./OrderFlux/LocationPicker";
import RestaurantList from "./OrderFlux/RestaurantList";
import RestaurantMenu from "./OrderFlux/RestaurantMenu";
import { Card } from "@/components/ui/card";
import type { RestaurantDto } from "@/lib/api";

export type Coordinates = { lat: number; lng: number };


// Questo per ora lo teniamo locale, poi andrà spostato in api.ts quando faremo il menu vero
export type MenuItem = { id: string; name: string; price: number };

// Stati del flusso
type Step = "SELECT_LOCATION" | "SELECT_RESTAURANT" | "VIEW_MENU";

export default function UserDashboard() {
  const [step, setStep] = useState<Step>("SELECT_LOCATION");
  const [coords, setCoords] = useState<Coordinates | null>(null);

  const [selectedRestaurant, setSelectedRestaurant] = useState<RestaurantDto | null>(null);

  // Funzione chiamata quando l'utente conferma la posizione
  const handleLocationSelect = (location: Coordinates) => {
    setCoords(location);
    setStep("SELECT_RESTAURANT");
  };


  const handleRestaurantSelect = (restaurant: RestaurantDto) => {
    setSelectedRestaurant(restaurant);
    setStep("VIEW_MENU");
  };

  // Funzione per tornare indietro
  const goBack = () => {
    if (step === "VIEW_MENU") setStep("SELECT_RESTAURANT");
    if (step === "SELECT_RESTAURANT") setStep("SELECT_LOCATION");
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-slate-900">Ordina ora</h1>
          {step !== "SELECT_LOCATION" && (
            <button onClick={goBack} className="text-sm text-blue-600 hover:underline">
              ← Indietro
            </button>
          )}
        </div>

        <Card className="p-6 shadow-lg">
          {step === "SELECT_LOCATION" && (
            <LocationPicker onConfirm={handleLocationSelect} />
          )}
          
          {step === "SELECT_RESTAURANT" && coords && (
            <RestaurantList 
              coordinates={coords} 
              onSelectRestaurant={handleRestaurantSelect} 
            />
          )}

          {step === "VIEW_MENU" && selectedRestaurant && (
            <RestaurantMenu restaurant={selectedRestaurant} />
          )}
        </Card>
      </div>
    </div>
  );
}