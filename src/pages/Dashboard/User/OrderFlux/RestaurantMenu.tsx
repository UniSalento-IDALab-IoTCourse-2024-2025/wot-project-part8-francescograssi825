import { useState, useEffect } from "react";
import type { RestaurantDto, MenuItemDto } from "@/lib/api";
import { getMenuByShopId } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card/*, CardContent */} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Loader2, Plus, ShoppingCart, Trash2, Utensils, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
//import { useNavigate } from "react-router-dom";

interface Props {
  restaurant: RestaurantDto;
  onBack?: () => void;
  onProceedToCheckout: (cart: MenuItemDto[]) => void;
}

export default function RestaurantMenu({ restaurant, onProceedToCheckout }: Props) {
  const { toast } = useToast();
  

  const [menuItems, setMenuItems] = useState<MenuItemDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<MenuItemDto[]>([]);
  

  const [selectedItem, setSelectedItem] = useState<MenuItemDto | null>(null);

  // Fetch del Menu 
  useEffect(() => {
    const fetchMenu = async () => {
      setLoading(true);
      if (restaurant.id) {
        const menuData = await getMenuByShopId(restaurant.id);
        if (menuData && menuData.items) {
          setMenuItems(menuData.items);
        } else {
          setMenuItems([]);
        }
      }
      setLoading(false);
    };

    fetchMenu();
  }, [restaurant.id]);

  // Gestione Carrello
  const addToCart = (item: MenuItemDto) => {
    setCart([...cart, item]);
    setSelectedItem(null); 
    toast({
      description: `Aggiunto: ${item.name}`,
      duration: 1500,
    });
  };

  const removeFromCart = (indexToRemove: number) => {
    setCart(cart.filter((_, index) => index !== indexToRemove));
  };

  const total = cart.reduce((sum, item) => sum + item.price, 0);



const handleCheckout = () => {
 onProceedToCheckout(cart);
};

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Caricamento menu di {restaurant.restaurantName}...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-150px)] min-h-[500px]">
      
      {/* --- COLONNA SINISTRA --- */}
      <div className="flex-1 flex flex-col">
        <div className="mb-4">
          <h2 className="text-3xl font-bold text-gray-800">{restaurant.restaurantName}</h2>
          <p className="text-gray-500">
             {menuItems.length > 0 
                ? "Clicca su un piatto per i dettagli" 
                : "Nessun piatto disponibile al momento."}
          </p>
        </div>
        
        <ScrollArea className="flex-1 pr-4">
            {menuItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                    <Utensils className="h-12 w-12 mb-2 opacity-50" />
                    <p>Questo ristorante non ha ancora pubblicato un menu.</p>
                </div>
            ) : (
                <div className="flex flex-col gap-4 pb-10">
                    {menuItems.map((item, idx) => (
                    <Card 
                        key={idx} 
                        className="overflow-hidden hover:shadow-md transition-all duration-200 cursor-pointer group border-l-4 border-l-transparent hover:border-l-primary"
                        onClick={() => setSelectedItem(item)}
                    >
                        <div className="flex flex-row h-32">
                            {/* Immagine Sinistra */}
                            <div className="w-32 h-32 shrink-0 bg-gray-100 relative">
                                {item.imageUrl ? (
                                    <img 
                                        src={item.imageUrl} 
                                        alt={item.name} 
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="flex items-center justify-center h-full text-gray-300 bg-gray-50">
                                        <Utensils className="h-8 w-8 opacity-30" />
                                    </div>
                                )}
                            </div>

                            {/* Contenuto Centrale */}
                            <div className="flex-1 p-4 flex flex-col justify-between">
                                <div>
                                    <div className="flex justify-between items-start">
                                        <h3 className="text-lg font-bold text-gray-800 group-hover:text-primary transition-colors">
                                            {item.name}
                                        </h3>
                                        <span className="font-bold text-gray-900">€ {item.price.toFixed(2)}</span>
                                    </div>
                                    <p className="text-sm text-gray-500 line-clamp-2 mt-1">
                                        {item.description}
                                    </p>
                                </div>
                                <div className="flex justify-between items-end mt-2">
                                    <Badge variant="secondary" className="text-xs font-normal text-gray-500">
                                        {item.category}
                                    </Badge>
                                    
                                    
                                    <Button 
                                        size="sm" 
                                        variant="ghost" 
                                        className="h-8 w-8 p-0 rounded-full hover:bg-primary hover:text-white"
                                        onClick={(e) => {
                                            e.stopPropagation(); 
                                            addToCart(item);
                                        }}
                                    >
                                        <Plus className="h-5 w-5" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </Card>
                    ))}
                </div>
            )}
        </ScrollArea>
      </div>

      {/* --- MODALE DETTAGLIO PIATTO --- */}
      <Dialog open={!!selectedItem} onOpenChange={(open) => !open && setSelectedItem(null)}>
        <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden">
            {selectedItem && (
                <>
                    {/* Header Immagine Grande */}
                    <div className="relative w-full h-64 bg-gray-100">
                         {selectedItem.imageUrl ? (
                            <img 
                                src={selectedItem.imageUrl} 
                                alt={selectedItem.name} 
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="flex items-center justify-center h-full text-gray-400 bg-gray-50 flex-col gap-2">
                                <Utensils className="h-16 w-16 opacity-20" />
                                <span className="text-sm font-medium opacity-50">Nessuna immagine</span>
                            </div>
                        )}
                        
                    </div>

                    <div className="p-6">
                        <DialogHeader>
                            <div className="flex justify-between items-center mb-2">
                                <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200 border-0">
                                    {selectedItem.category}
                                </Badge>
                                <span className="text-2xl font-bold text-primary">€ {selectedItem.price.toFixed(2)}</span>
                            </div>
                            <DialogTitle className="text-2xl font-bold">{selectedItem.name}</DialogTitle>
                            
                        </DialogHeader>

                        <div className="mt-4">
                            <DialogDescription className="text-base text-gray-600 leading-relaxed">
                                {selectedItem.description || "Nessuna descrizione disponibile per questo piatto."}
                            </DialogDescription>
                        </div>
                        
                        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-100 rounded-md flex gap-3 items-start">
                            <Info className="h-5 w-5 text-yellow-600 shrink-0 mt-0.5" />
                            <p className="text-xs text-yellow-800">
                                Hai allergie o intolleranze? Contatta il ristorante prima di ordinare.
                            </p>
                        </div>

                        <DialogFooter className="mt-8 flex gap-2 sm:justify-between w-full">
                           {/* Puoi aggiungere contatore quantità qui in futuro */}
                           <div className="flex-1"></div> 
                           <Button 
                                className="w-full sm:w-auto text-lg py-6 px-8 font-bold" 
                                onClick={() => addToCart(selectedItem)}
                            >
                                <Plus className="mr-2 h-5 w-5" /> Aggiungi all'ordine - € {selectedItem.price.toFixed(2)}
                            </Button>
                        </DialogFooter>
                    </div>
                </>
            )}
        </DialogContent>
      </Dialog>

      {/* --- COLONNA DESTRA--- */}
      <div className="w-full lg:w-96 bg-white p-6 rounded-xl border shadow-sm flex flex-col h-full sticky top-0">
        <h3 className="font-bold text-xl flex items-center gap-2 mb-6 text-gray-800 border-b pb-4">
          <ShoppingCart className="h-5 w-5" /> Il tuo ordine
        </h3>
        
        <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
          {cart.length === 0 ? (
            <div className="text-center mt-10 opacity-50">
                <ShoppingCart className="h-10 w-10 mx-auto mb-2 text-gray-300" />
                <p className="text-sm italic">Il carrello è vuoto</p>
            </div>
          ) : (
            cart.map((item, idx) => (
              <div key={idx} className="flex justify-between items-start group">
                <div className="text-sm">
                    <p className="font-medium text-gray-700">{item.name}</p>
                    <p className="text-xs text-gray-400">€ {item.price.toFixed(2)}</p>
                </div>
                <button 
                    onClick={() => removeFromCart(idx)} 
                    className="text-gray-300 hover:text-red-500 transition-colors p-1"
                >
                    <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="border-t pt-4 space-y-4">
          <div className="flex justify-between items-end">
            <span className="text-sm text-gray-500">Totale Ordine</span>
            <span className="font-bold text-2xl text-primary">€ {total.toFixed(2)}</span>
          </div>
          <Button 
            className="w-full py-6 text-lg font-bold shadow-lg shadow-blue-500/20" 
            disabled={cart.length === 0}
            onClick={handleCheckout}
          >
            Vai al pagamento
          </Button>
        </div>
      </div>
    </div>
  );
}