import { useEffect, useState, useRef } from "react";
import mqtt from "mqtt";
import type { MqttClient } from "mqtt";
import { useAuth } from "@/context/AuthContext";
import { getMyOrders, type OrderDto } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Package, Truck, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { MapPin } from "lucide-react";
import OrderDetailsDialog from "./OrderDetailsDialog"; 

const MQTT_BROKER_WS = "ws://98.95.66.15:9001";

const getStatusColor = (status: string) => {
  switch (status) {
    case "PENDING": return "bg-yellow-500";
    case "ACCEPTED": return "bg-blue-500";
    case "DELIVERING": return "bg-purple-500";
    default: return "bg-gray-500";
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case "PENDING": return <Clock className="w-4 h-4 mr-1" />;
    case "ACCEPTED": return <Package className="w-4 h-4 mr-1" />;
    case "DELIVERING": return <Truck className="w-4 h-4 mr-1" />;
    default: return <Clock className="w-4 h-4 mr-1" />;
  }
};

export default function LiveOrders() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [orders, setOrders] = useState<OrderDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<OrderDto | null>(null); 

  const clientRef = useRef<MqttClient | null>(null);

  useEffect(() => {
    async function fetchOrders() {
      if (user) {
        try {
          const data = await getMyOrders();

          const activeOrders = data.filter(o =>
            o.orderStatus !== 'DELIVERED' && o.orderStatus !== 'CANCELLED' && o.orderStatus !== 'REJECTED' && o.orderStatus !== 'COMPLETED'
          );

          const sorted = activeOrders.sort((a, b) =>
            new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()
          );
          setOrders(sorted);
        } catch (err) {
          console.error(err);
        }
      }
      setLoading(false);
    }
    fetchOrders();
  }, [user]);

  useEffect(() => {
    if (loading || orders.length === 0) return;
    if (clientRef.current) return;

    const clientIdMqtt = `user_live_${user?.id}_${Date.now()}`;
    const client = mqtt.connect(MQTT_BROKER_WS, {
      clientId: clientIdMqtt,
      clean: true,
      reconnectPeriod: 2000,
    });

    clientRef.current = client;

    client.on("connect", () => {
      console.log("MQTT User Connesso");

      orders.forEach(order => {
        const topic = `shop/${order.shopId}/${order.id}`;
        client.subscribe(topic, { qos: 0 });
      });
    });

    client.on("message", (topic, message) => {
      console.log("Messaggio ricevuto:", topic, message.toString());
      const payload = message.toString();
      try {
        const updatedOrder = JSON.parse(payload) as OrderDto;

        if (updatedOrder.orderStatus === 'DELIVERED' || (updatedOrder.orderStatus === 'CANCELLED' || updatedOrder.orderStatus === 'REJECTED')) {
          toast({
            title: "Ordine Concluso",
            description: `L'ordine è stato ${updatedOrder.orderStatus === 'DELIVERED' ? 'consegnato' : 'cancellato'}. Lo trovi nello storico.`,
            className: "bg-green-600 text-white border-none"
          });

          setOrders(prev => prev.filter(o => o.id !== updatedOrder.id));
          if (selectedOrder?.id === updatedOrder.id) setSelectedOrder(null);
          return;
        }

        setOrders(prevOrders => prevOrders.map(o => {
          if (o.id === updatedOrder.id) {
            if (o.orderStatus !== updatedOrder.orderStatus) {
              toast({
                title: "Aggiornamento Ordine!",
                description: `L'ordine è ora: ${updatedOrder.orderStatus}`,
              });
            }

            if (selectedOrder?.id === updatedOrder.id) {
              setSelectedOrder(updatedOrder);
            }
            return updatedOrder;
          }
          return o;
        }));

      } catch (e) {
        console.error("Errore parse update", e);
      }
    });

    return () => {
      if (clientRef.current) {
        clientRef.current.end();
        clientRef.current = null;
      }
    };
  }, [orders.length, loading, user?.id, selectedOrder?.id]);

  if (loading) return <div className="p-10 flex justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6 text-blue-900">Ordini in Corso</h1>

      {orders.length === 0 ? (
        <div className="text-center bg-blue-50 border border-blue-100 rounded-xl p-10">
          <Package className="w-12 h-12 text-blue-300 mx-auto mb-3" />
          <p className="text-blue-700 font-medium">Nessun ordine attivo al momento.</p>
          <p className="text-sm text-blue-500">Controlla lo storico per gli ordini passati.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card
              key={order.id}
              className="relative overflow-hidden transition-all hover:shadow-lg border-blue-100 cursor-pointer"
              onClick={() => setSelectedOrder(order)} // APRE IL MODALE
            >
              <div className={`absolute left-0 top-0 bottom-0 w-2 ${getStatusColor(order.orderStatus)}`} />

              <CardHeader className="pl-6 pb-2">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl">{order.shopName}</CardTitle>
                    <CardDescription>{new Date(order.orderDate).toLocaleString()}</CardDescription>
                  </div>
                  <Badge className={`${getStatusColor(order.orderStatus)} flex items-center px-3 py-1 text-sm`}>
                    {getStatusIcon(order.orderStatus)}
                    {order.orderStatus}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="pl-6">
                <div className="text-sm text-gray-600 mb-4 bg-slate-50 p-3 rounded-md">
                  {order.orderDetails.map((item, idx) => (
                    <div key={idx} className="flex justify-between py-1 border-b border-dashed border-gray-200 last:border-0">
                      <span>{item.quantity}x {item.productName}</span>
                      <span className="font-mono">€ {item.priceProduct.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-end">
                  <div className="text-xs text-gray-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {order.deliveryAddress?.street}, {order.deliveryAddress?.city}
                  </div>
                  <div className="font-bold text-xl text-primary">
                    Totale: € {order.totalPrice.toFixed(2)}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}


      <OrderDetailsDialog
        order={selectedOrder}
        open={!!selectedOrder}
        onOpenChange={(open) => !open && setSelectedOrder(null)}
      />

    </div>
  );
}