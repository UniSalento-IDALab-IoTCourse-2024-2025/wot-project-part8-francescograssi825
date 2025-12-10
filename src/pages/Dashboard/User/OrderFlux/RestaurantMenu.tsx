// RestaurantMenu.tsx
import { useState } from "react";
import type { RestaurantDto } from "@/lib/api";
import type { MenuItem } from "../UserDashboard";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Plus, ShoppingCart, Trash2 } from "lucide-react";

interface Props {
  restaurant: RestaurantDto;
}

// Dati simulati del menu
const DUMMY_MENU: MenuItem[] = [
  { id: "m1", name: "Margherita", price: 8.0 },
  { id: "m2", name: "Diavola", price: 9.5 },
  { id: "m3", name: "Bibita 33cl", price: 3.0 },
  { id: "m4", name: "Tiramisù", price: 5.0 },
];

export default function RestaurantMenu({ restaurant }: Props) {
  const [cart, setCart] = useState<MenuItem[]>([]);

  const addToCart = (item: MenuItem) => {
    setCart([...cart, item]);
  };

  const removeFromCart = (indexToRemove: number) => {
    setCart(cart.filter((_, index) => index !== indexToRemove));
  };

  const total = cart.reduce((sum, item) => sum + item.price, 0);

  return (
    <div className="flex flex-col md:flex-row gap-6 h-[500px]">
      {/* Colonna Sinistra: Lista Piatti */}
      <div className="flex-1">
        <h2 className="text-2xl font-bold mb-2">{restaurant.restaurantName} - Menu</h2>
        <p className="text-slate-500 mb-4">Scegli i tuoi piatti preferiti</p>
        
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-3">
            {DUMMY_MENU.map((item) => (
              <div key={item.id} className="flex justify-between items-center p-3 border rounded-lg bg-white">
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-slate-500">€ {item.price.toFixed(2)}</p>
                </div>
                <Button size="icon" variant="ghost" onClick={() => addToCart(item)}>
                  <Plus className="h-5 w-5" />
                </Button>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Colonna Destra: Carrello */}
      <div className="w-full md:w-1/3 bg-slate-50 p-4 rounded-xl border flex flex-col">
        <h3 className="font-semibold flex items-center gap-2 mb-4">
          <ShoppingCart className="h-5 w-5" /> Il tuo ordine
        </h3>
        
        <div className="flex-1 overflow-y-auto space-y-2 mb-4">
          {cart.length === 0 ? (
            <p className="text-sm text-slate-400 text-center italic mt-10">Il carrello è vuoto</p>
          ) : (
            cart.map((item, idx) => (
              <div key={idx} className="flex justify-between text-sm items-center">
                <span>{item.name}</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono">€{item.price}</span>
                  <button onClick={() => removeFromCart(idx)} className="text-red-500 hover:text-red-700">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="border-t pt-4">
          <div className="flex justify-between font-bold text-lg mb-4">
            <span>Totale</span>
            <span>€ {total.toFixed(2)}</span>
          </div>
          <Button className="w-full" disabled={cart.length === 0}>
            Procedi al Checkout
          </Button>
        </div>
      </div>
    </div>
  );
}