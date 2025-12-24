import { useEffect, useState, useRef } from "react"; 
import mqtt from "mqtt"; 
import type { MqttClient } from "mqtt";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getMyRestaurant, updateOrderStatus } from "@/lib/api"; 
import { Bell, MapPin, Wifi, WifiOff, Loader2 } from "lucide-react"; 
import { useToast } from "@/hooks/use-toast";

interface IncomingOrder {
  id: string;
  usernameClient: string;
  orderDetails: { productName: string; quantity: number }[];
  totalPrice: number;
  deliveryAddress: { street: string; city: string };
  orderStatus: string; 
  timestamp: Date;
}

const MQTT_BROKER_WS = "ws://localhost:9001"; 

export default function ShopOrders() {
  const [orders, setOrders] = useState<IncomingOrder[]>([]);
  const [shopId, setShopId] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null); 
  const { toast } = useToast();
  
  const clientRef = useRef<MqttClient | null>(null);


  useEffect(() => {
    async function init() {
        const rest = await getMyRestaurant();
        if (rest && rest.id) setShopId(rest.id);
    }
    init();
  }, []);


  useEffect(() => {
    if (!shopId) return;
    if (clientRef.current) return; 

    const staticClientId = `shop_dashboard_${shopId}`;
    
    const client = mqtt.connect(MQTT_BROKER_WS, {
        clientId: staticClientId, 
        clean: false,             
        reconnectPeriod: 1000,    
        connectTimeout: 30 * 1000,
    });

    clientRef.current = client;

    client.on("connect", () => {
      setIsConnected(true);
      const topic = `shop/${shopId}/#`;
      client.subscribe(topic, { qos: 2 });
    });

    client.on("message", (topic, message) => {
      const payload = message.toString();
      if (!payload || payload.trim() === "") return;

      try {
        const orderData = JSON.parse(payload);
        if (!orderData.id) return;
        
        const newOrder: IncomingOrder = {
            ...orderData,
            timestamp: orderData.orderDate ? new Date(orderData.orderDate) : new Date()
        };

        setOrders((prev) => {

            const existingIndex = prev.findIndex(o => o.id === newOrder.id);
            
            if (existingIndex >= 0) {
                const updatedList = [...prev];
     
                if (updatedList[existingIndex].orderStatus !== newOrder.orderStatus) {
                    toast({ description: `Ordine ${newOrder.usernameClient} aggiornato: ${newOrder.orderStatus}` });
                }
                updatedList[existingIndex] = newOrder;
                return updatedList;
            }
            
      
            toast({ title: "NUOVO ORDINE!", className: "bg-green-600 text-white" });
            return [newOrder, ...prev];
        });

      } catch (e) {
        console.error("Errore MQTT", e);
      }
    });


    return () => {
        if (clientRef.current) {
            clientRef.current.end();
            clientRef.current = null;
        }
    };
  }, [shopId]);

  // --- GESTIONE AZIONI ---
  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setProcessingId(orderId);
    
    const success = await updateOrderStatus(orderId, newStatus);
    
    if (!success) {
        toast({ title: "Errore", description: "Impossibile aggiornare l'ordine", variant: "destructive" });
    }

    setProcessingId(null);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm border">
        <h1 className="text-3xl font-bold text-gray-800">Ordini in Arrivo</h1>
        <div className="flex items-center gap-2">
            {isConnected ? (
                <Badge className="bg-green-500">Online</Badge>
            ) : (
                <Badge variant="destructive">Disconnesso</Badge>
            )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {orders.map((order) => (
            <Card key={order.id} className={`border-l-4 shadow-md transition-all ${order.orderStatus === 'ACCEPTED' ? 'border-l-blue-500 opacity-70' : 'border-l-green-500'}`}>
                <CardHeader className="pb-2 border-b bg-gray-50/50">
                    <div className="flex justify-between items-center">
                        <Badge variant="outline">#{order.id.slice(-4)}</Badge>
                        <Badge className={
                            order.orderStatus === 'PENDING' ? 'bg-yellow-500' :
                            order.orderStatus === 'ACCEPTED' ? 'bg-blue-500' : 'bg-red-500'
                        }>{order.orderStatus}</Badge>
                    </div>
                    <CardTitle className="text-xl pt-1">{order.usernameClient}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-4 pt-4">
                    <div className="space-y-1">
                        {order.orderDetails.map((item, i) => (
                            <div key={i} className="flex justify-between font-medium">
                                <span>{item.quantity}x {item.productName}</span>
                            </div>
                        ))}
                    </div>
                    
                    <div className="flex items-start gap-2 text-gray-600 bg-slate-50 p-2 rounded">
                        <MapPin className="h-4 w-4 mt-1 shrink-0" />
                        <p>{order.deliveryAddress.street}, {order.deliveryAddress.city}</p>
                    </div>

                    <div className="pt-2 flex gap-2">
                        {order.orderStatus === 'PENDING' ? (
                            <>
                                <Button 
                                    className="w-full bg-green-600 hover:bg-green-700"
                                    onClick={() => handleStatusChange(order.id, "ACCEPTED")}
                                    disabled={processingId === order.id}
                                >
                                    {processingId === order.id ? <Loader2 className="animate-spin"/> : "Accetta"}
                                </Button>
                                <Button 
                                    variant="outline" 
                                    className="w-full text-red-500 border-red-200 hover:bg-red-50"
                                    onClick={() => handleStatusChange(order.id, "REJECTED")}
                                    disabled={processingId === order.id}
                                >
                                    Rifiuta
                                </Button>
                            </>
                        ) : (
                            <div className="w-full text-center font-bold text-gray-500 py-2 border rounded bg-gray-100">
                                Ordine {order.orderStatus === 'ACCEPTED' ? 'Accettato' : 'Rifiutato'}
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        ))}
      </div>
    </div>
  );
}