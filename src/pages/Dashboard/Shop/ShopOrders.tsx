import { useEffect, useState, useRef } from "react"; 
import mqtt from "mqtt"; 
import type { MqttClient } from "mqtt";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getMyRestaurant, updateOrderStatus } from "@/lib/api"; 
import { MapPin, Loader2, Package, Truck, CheckCircle2, Clock, XCircle, Bell } from "lucide-react"; 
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

const MQTT_BROKER_WS = "ws://98.95.66.15:9001"; 

// Helper per colori e icone in base allo stato
const getStatusStyle = (status: string) => {
    switch (status) {
        case 'PENDING': 
            return { color: 'bg-yellow-500', label: 'In Attesa', icon: <Clock className="w-4 h-4 mr-1"/> };
        case 'ACCEPTED': 
        case 'IN_PROGRESS':
            return { color: 'bg-blue-500', label: 'In Preparazione', icon: <Package className="w-4 h-4 mr-1"/> };
        case 'DELIVER':
        case 'DELIVERING':
            return { color: 'bg-purple-500', label: 'In Consegna', icon: <Truck className="w-4 h-4 mr-1"/> };
        case 'DELIVERED': 
        case 'COMPLETED':
            return { color: 'bg-green-500', label: 'Consegnato', icon: <CheckCircle2 className="w-4 h-4 mr-1"/> };
        case 'REJECTED': 
        case 'CANCELLED':
            return { color: 'bg-red-500', label: 'Annullato', icon: <XCircle className="w-4 h-4 mr-1"/> };
        default: 
            return { color: 'bg-gray-500', label: status, icon: <Clock className="w-4 h-4 mr-1"/> };
    }
};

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

    client.on("message", (_topic, message) => {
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
                    toast({ description: `Ordine aggiornato: ${newOrder.orderStatus}` });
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

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setProcessingId(orderId);
    const success = await updateOrderStatus(orderId, newStatus);
    if (!success) {
        toast({ title: "Errore", description: "Impossibile aggiornare l'ordine", variant: "destructive" });
    }
    setProcessingId(null);
  };

  // --- FILTRO ORDINI ---
  const pendingOrders = orders.filter(o => o.orderStatus === 'PENDING');
  
  // Accettati o In Consegna
  const activeOrders = orders.filter(o => 
    ['ACCEPTED', 'IN_PROGRESS', 'DELIVER', 'DELIVERING'].includes(o.orderStatus)
  ).sort((a,b) => b.timestamp.getTime() - a.timestamp.getTime());

  // Storico (Consegnati o Rifiutati)
  const historyOrders = orders.filter(o => 
    ['DELIVERED', 'COMPLETED', 'REJECTED', 'CANCELLED'].includes(o.orderStatus)
  ).sort((a,b) => b.timestamp.getTime() - a.timestamp.getTime());

  return (
    <div className="p-6 space-y-8 bg-gray-50 min-h-screen">
      
      {/* HEADER */}
      <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard Ristorante</h1>
        <div className="flex items-center gap-2">
            {isConnected ? <Badge className="bg-green-600">Online</Badge> : <Badge variant="destructive">Disconnesso</Badge>}
        </div>
      </div>

      {/* SEZIONE 1: NUOVI ORDINI (Richiede Azione) */}
      <section>
        <h2 className="text-xl font-bold text-gray-700 mb-4 flex items-center gap-2">
            <Bell className="text-yellow-600" /> Nuovi Ordini ({pendingOrders.length})
        </h2>
        {pendingOrders.length === 0 ? (
            <div className="text-gray-400 text-center py-8 border-2 border-dashed rounded-lg">Nessun nuovo ordine in attesa.</div>
        ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {pendingOrders.map((order) => (
                    <OrderCard 
                        key={order.id} 
                        order={order} 
                        processingId={processingId} 
                        onAction={handleStatusChange} 
                        showActions={true}
                    />
                ))}
            </div>
        )}
      </section>

      <hr className="border-gray-200" />

      {/* SEZIONE 2: IN LAVORAZIONE / CONSEGNA */}
      <section>
        <h2 className="text-xl font-bold text-gray-700 mb-4 flex items-center gap-2">
            <Truck className="text-blue-600" /> In Corso ({activeOrders.length})
        </h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {activeOrders.map((order) => (
                <OrderCard 
                    key={order.id} 
                    order={order} 
                    processingId={processingId} 
                    onAction={handleStatusChange} 
                    showActions={false}
                />
            ))}
        </div>
      </section>

      {/* SEZIONE 3: STORICO */}
      {historyOrders.length > 0 && (
          <section className="opacity-75">
            <h2 className="text-xl font-bold text-gray-700 mb-4 mt-8 flex items-center gap-2">
                <CheckCircle2 className="text-green-600" /> Storico Recente
            </h2>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {historyOrders.map((order) => (
                    <OrderCard 
                        key={order.id} 
                        order={order} 
                        processingId={processingId} 
                        onAction={handleStatusChange} 
                        showActions={false}
                    />
                ))}
            </div>
          </section>
      )}
    </div>
  );
}

// Sotto-componente per le Card
function OrderCard({ order, processingId, onAction, showActions }: { 
    order: IncomingOrder, 
    processingId: string | null, 
    onAction: (id: string, status: string) => void,
    showActions: boolean 
}) {
    const style = getStatusStyle(order.orderStatus);

    return (
        <Card className={`border-l-4 shadow-sm hover:shadow-md transition-shadow ${showActions ? 'border-l-yellow-500' : 'border-l-gray-300'}`}>
            <CardHeader className="pb-2 border-b bg-gray-50/50 p-4">
                <div className="flex justify-between items-center mb-1">
                    <Badge variant="outline" className="text-xs">#{order.id.slice(0, 8)}</Badge>
                    <Badge className={`${style.color} flex items-center`}>
                        {style.icon} {style.label}
                    </Badge>
                </div>
                <CardTitle className="text-lg font-bold text-gray-800">{order.usernameClient}</CardTitle>
                <div className="text-xs text-gray-500">{order.timestamp.toLocaleTimeString()}</div>
            </CardHeader>
            
            <CardContent className="text-sm space-y-4 pt-4 p-4">
                {/* Lista Prodotti */}
                <div className="space-y-1 bg-white border rounded p-2 max-h-32 overflow-y-auto">
                    {order.orderDetails.map((item, i) => (
                        <div key={i} className="flex justify-between border-b last:border-0 border-dashed py-1">
                            <span className="font-semibold text-gray-700">{item.quantity}x {item.productName}</span>
                        </div>
                    ))}
                </div>
                
                {/* Totale e Indirizzo */}
                <div className="flex justify-between items-end">
                    <div className="flex items-start gap-1 text-gray-600 text-xs w-2/3">
                        <MapPin className="h-3 w-3 mt-0.5 shrink-0" />
                        <p className="truncate">{order.deliveryAddress.street}</p>
                    </div>
                    <div className="font-bold text-lg text-blue-600">€ {order.totalPrice.toFixed(2)}</div>
                </div>

                {/* Bottoni Azione (Solo per Pending) */}
                {showActions && (
                    <div className="pt-2 flex gap-2">
                        <Button 
                            className="flex-1 bg-green-600 hover:bg-green-700 h-9"
                            onClick={() => onAction(order.id, "ACCEPTED")}
                            disabled={processingId === order.id}
                        >
                            {processingId === order.id ? <Loader2 className="animate-spin h-4 w-4"/> : "Accetta"}
                        </Button>
                        <Button 
                            variant="outline" 
                            className="flex-1 text-red-600 border-red-200 hover:bg-red-50 h-9"
                            onClick={() => onAction(order.id, "REJECTED")}
                            disabled={processingId === order.id}
                        >
                            Rifiuta
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}