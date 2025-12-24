import { useState } from "react";
import { Card } from "@/components/ui/card";
import type { RestaurantDto, MenuItemDto } from "@/lib/api"; 


import LocationPicker from "./OrderFlux/LocationPicker";
import RestaurantList from "./OrderFlux/RestaurantList";
import RestaurantMenu from "./OrderFlux/RestaurantMenu";
import CheckoutView from "./OrderFlux/CheckoutView"; 


export type Coordinates = { lat: number; lng: number };

type Step = "SELECT_LOCATION" | "SELECT_RESTAURANT" | "VIEW_MENU" | "CHECKOUT";

export default function UserDashboard() {
  const [step, setStep] = useState<Step>("SELECT_LOCATION");
  
  const [coords, setCoords] = useState<Coordinates | null>(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState<RestaurantDto | null>(null);
  const [finalCart, setFinalCart] = useState<MenuItemDto[]>([]); 

  const handleLocationSelect = (location: Coordinates) => {
    setCoords(location);
    setStep("SELECT_RESTAURANT");
  };

  const handleRestaurantSelect = (restaurant: RestaurantDto) => {
    setSelectedRestaurant(restaurant);
    setStep("VIEW_MENU");
  };

  const handleGoToCheckout = (cart: MenuItemDto[]) => {
    setFinalCart(cart); 
    setStep("CHECKOUT");
  };

  const handleOrderComplete = () => {
    setStep("SELECT_LOCATION");
    setCoords(null);
    setSelectedRestaurant(null);
    setFinalCart([]);
  };

  const goBack = () => {
    if (step === "CHECKOUT") setStep("VIEW_MENU");
    if (step === "VIEW_MENU") setStep("SELECT_RESTAURANT");
    if (step === "SELECT_RESTAURANT") setStep("SELECT_LOCATION");
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-slate-900">
            {step === "SELECT_LOCATION" && "Dove vuoi ricevere l'ordine?"}
            {step === "SELECT_RESTAURANT" && "Scegli un ristorante"}
            {step === "VIEW_MENU" && "Scegli i piatti"}
            {step === "CHECKOUT" && "Concludi l'ordine"}
          </h1>
          
          {step !== "SELECT_LOCATION" && (
            <button 
              onClick={goBack} 
              className="text-sm font-medium text-blue-600 hover:underline flex items-center gap-1"
            >
              ← Indietro
            </button>
          )}
        </div>

        <Card className="p-4 md:p-6 shadow-xl border-slate-200 bg-white min-h-[600px]">
          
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
            <RestaurantMenu 
              restaurant={selectedRestaurant} 
              onBack={goBack}
              onProceedToCheckout={handleGoToCheckout} 
            />
          )}

          
          {step === "CHECKOUT" && selectedRestaurant && (
            <CheckoutView 
                cart={finalCart}
                restaurant={selectedRestaurant}
                userLocation={coords} 
                onOrderSuccess={handleOrderComplete}
            />
          )}

        </Card>
      </div>
    </div>
  );
}