import { useState, useEffect } from "react";
import { type MenuItemDto, createOrder, type OrderDto, type RestaurantDto } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2, CheckCircle2, AlertCircle, MapPin } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { Coordinates } from "../UserDashboard"; 

interface Props {
  cart: MenuItemDto[];
  restaurant: RestaurantDto;
  userLocation: Coordinates | null; 
  onOrderSuccess: () => void; 
}

export default function CheckoutView({ cart, restaurant, userLocation, onOrderSuccess }: Props) {
  const { user } = useAuth();
  const { toast } = useToast();

  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [loading, setLoading] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Stato per l'indirizzo decodificato
  const [address, setAddress] = useState({
    street: "Rilevamento indirizzo in corso...",
    city: "",
    zipCode: ""
  });

  const total = cart.reduce((sum, item) => sum + item.price, 0);

  // --- Coordinate -> Indirizzo ---
  useEffect(() => {
    if (userLocation) {
      const fetchAddress = async () => {
        try {
         
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${userLocation.lat}&lon=${userLocation.lng}`
          );
          const data = await response.json();

          if (data && data.address) {
            setAddress({
              street: data.address.road || data.address.pedestrian || `Posizione GPS: ${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}`,
              city: data.address.city || data.address.town || data.address.village || "Lecce",
              zipCode: data.address.postcode || "73100"
            });
          }
        } catch (error) {
          console.error("Errore reverse geocoding:", error);
          setAddress({
            street: `Coordinate: ${userLocation.lat.toFixed(5)}, ${userLocation.lng.toFixed(5)}`,
            city: "Sconosciuta",
            zipCode: "00000"
          });
        }
      };
      fetchAddress();
    }
  }, [userLocation]);


  const handleConfirmOrder = async () => {
    setErrorMsg(null);
    
    if (!user) {
        const msg = "Utente non identificato. Effettua il login.";
        toast({ title: "Errore", description: msg, variant: "destructive" });
        setErrorMsg(msg);
        return;
    }

    setLoading(true);

    const orderPayload: OrderDto = {
        clientId: user.id,
        usernameClient: user.name,
        shopId: restaurant.id || "",
        shopName: restaurant.restaurantName,

     
        shopAddress: {
            street: restaurant.restaurantAddress || "Sede Legale",
            city: restaurant.restaurantCity || "Lecce",
            zipCode: restaurant.restaurantPostalCode || "73100"
        },

        
        deliveryAddress: {
            street: address.street,
            city: address.city || "Lecce",
            zipCode: address.zipCode || "00000"
        },

        orderDetails: cart.map(item => ({
            productName: item.name,
            quantity: 1,
            priceProduct: item.price
        })),
        orderDate: new Date().toISOString(),
        orderStatus: "PENDING",
        totalPrice: total,
        id: ""
    };

    const success = await createOrder(orderPayload);
    setLoading(false);

    if (success) {
      setOrderComplete(true);
      toast({ title: "Ordine Confermato!", description: "Il ristorante sta preparando il tuo ordine." });
    } else {
      const msg = "Impossibile inviare l'ordine. Riprova più tardi.";
      toast({ title: "Errore", description: msg, variant: "destructive" });
      setErrorMsg(msg);
    }
  };

  if (cart.length === 0) return <div className="p-4 text-center text-red-500">Errore: Carrello vuoto</div>;

  if (orderComplete) {
    return (
      <Card className="max-w-md mx-auto mt-10 text-center animate-in zoom-in-95 duration-500 border-green-200 shadow-xl">
        <CardHeader>
          <div className="mx-auto bg-green-100 p-4 rounded-full mb-4">
            <CheckCircle2 className="h-12 w-12 text-green-600" />
          </div>
          <CardTitle className="text-2xl text-green-700">Ordine Inviato!</CardTitle>
          <CardDescription>
            Il ristorante <strong>{restaurant.restaurantName}</strong> ha ricevuto la tua richiesta.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
           <p className="text-slate-600">
             Consegna prevista presso: <br/>
             <span className="font-semibold text-slate-800">{address.street}, {address.city}</span>
           </p>
           <p className="text-slate-600">
             Totale da pagare: <strong>€ {total.toFixed(2)}</strong> (Contanti)
           </p>
        </CardContent>
        <CardFooter className="flex justify-center">
          <Button size="lg" onClick={onOrderSuccess} className="w-full gap-2">
            <MapPin className="h-4 w-4" /> Torna alla Mappa
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <div className="max-w-2xl mx-auto animate-in fade-in slide-in-from-right-8 duration-500">
      <h2 className="text-2xl font-bold mb-4">Riepilogo e Pagamento</h2>
      
      {errorMsg && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Errore</AlertTitle>
          <AlertDescription>{errorMsg}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6">
        
        {/* Card Indirizzo di Consegna  */}
        <Card className="bg-blue-50/50 border-blue-100">
             <CardHeader className="pb-2">
                 <CardTitle className="text-base flex items-center gap-2 text-blue-800">
                     <MapPin className="h-4 w-4" /> Indirizzo di Consegna
                 </CardTitle>
             </CardHeader>
             <CardContent>
                 <p className="text-lg font-medium text-slate-800">{address.street}</p>
                 <p className="text-sm text-slate-500">{address.city}, {address.zipCode}</p>
             </CardContent>
        </Card>

        <Card>
            <CardHeader><CardTitle>Ordine da {restaurant.restaurantName}</CardTitle></CardHeader>
            <CardContent>
                <ul className="space-y-2 mb-4">
                    {cart.map((item, idx) => (
                        <li key={idx} className="flex justify-between text-sm border-b pb-2">
                            <span>{item.name}</span>
                            <span>€ {item.price.toFixed(2)}</span>
                        </li>
                    ))}
                </ul>
                <div className="pt-2 font-bold flex justify-between text-xl text-primary">
                    <span>Totale</span>
                    <span>€ {total.toFixed(2)}</span>
                </div>
            </CardContent>
        </Card>

        <Card>
            <CardHeader><CardTitle>Metodo di Pagamento</CardTitle></CardHeader>
            <CardContent>
                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                    <div className="flex items-center space-x-2 border p-4 rounded-md bg-green-50 border-green-200 cursor-pointer hover:bg-green-100 transition">
                        <RadioGroupItem value="CASH" id="cash" />
                        <Label htmlFor="cash" className="flex items-center gap-2 cursor-pointer w-full">
                            <CheckCircle2 className="h-5 w-5 text-green-600"/>
                            <div>
                                <span className="font-semibold block">Contanti alla consegna</span>
                                <span className="text-xs text-green-700">Paga direttamente al rider</span>
                            </div>
                        </Label>
                    </div>
                </RadioGroup>
            </CardContent>
        </Card>

        <Button size="lg" className="w-full text-lg shadow-lg" onClick={handleConfirmOrder} disabled={loading}>
            {loading ? <Loader2 className="mr-2 h-6 w-6 animate-spin"/> : "Conferma Ordine"}
        </Button>
      </div>
    </div>
  );
}