import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getMyOrders, type OrderDto } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, CheckCircle2, XCircle, ShoppingBag, Calendar } from "lucide-react";

export default function OrdersHistory() {
  const { user } = useAuth();
  const [history, setHistory] = useState<OrderDto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchHistory() {
      if (user) {
        try {
          const data = await getMyOrders();
          
         
          const completedOrders = data.filter(o => 
            o.orderStatus === 'DELIVERED' || o.orderStatus === 'CANCELLED' || o.orderStatus === 'REJECTED' || o.orderStatus === 'COMPLETED'
          );

      
          const sorted = completedOrders.sort((a, b) => 
            new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()
          );
          
          setHistory(sorted);
        } catch (err) {
          console.error("Errore caricamento storico", err);
        }
      }
      setLoading(false);
    }

    fetchHistory();
  }, [user]);

  if (loading) return <div className="p-10 flex justify-center"><Loader2 className="animate-spin text-slate-400" /></div>;

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6 text-slate-800 flex items-center gap-2">
        <ShoppingBag className="h-8 w-8 text-slate-600"/> Storico Ordini
      </h1>

      {history.length === 0 ? (
        <div className="text-center py-16 bg-slate-50 rounded-xl border border-dashed border-slate-300">
          <p className="text-slate-500 text-lg">Non hai ancora ordini conclusi.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {history.map((order) => (
            <Card key={order.id} className="group hover:bg-slate-50 transition-colors border-slate-200">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg font-semibold text-slate-700">{order.shopName}</CardTitle>
                    <CardDescription className="flex items-center gap-1 mt-1">
                        <Calendar className="w-3 h-3"/> {new Date(order.orderDate).toLocaleDateString()} alle {new Date(order.orderDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </CardDescription>
                  </div>
                  
                  {order.orderStatus === 'DELIVERED' ? (
                      <Badge className="bg-green-100 text-green-700 border-green-200 hover:bg-green-200 gap-1 pl-1">
                        <CheckCircle2 className="w-4 h-4" /> Consegnato
                      </Badge>
                  ) : (
                      <Badge variant="destructive" className="gap-1 pl-1">
                        <XCircle className="w-4 h-4" /> Cancellato
                      </Badge>
                  )}
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="flex justify-between items-end border-t pt-3 mt-2">
                   <div className="text-sm text-slate-500">
                      {order.orderDetails.length} prodotti (
                      {order.orderDetails.map(i => i.productName).join(", ").slice(0, 30)}
                      {order.orderDetails.map(i => i.productName).join(", ").length > 30 ? "..." : ""}
                      )
                   </div>
                   <div className="font-bold text-lg text-slate-800">
                      € {order.totalPrice.toFixed(2)}
                   </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}