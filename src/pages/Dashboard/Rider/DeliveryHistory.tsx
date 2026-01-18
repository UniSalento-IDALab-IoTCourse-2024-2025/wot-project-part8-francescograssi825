import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getRiderHistory, type OrderDto } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, CheckCircle2, XCircle, History, Calendar, MapPin, ShieldCheck } from "lucide-react";
import BlockchainDetailsModal from "./BlockchainDetailsModal";

export default function DeliveryHistory() {
  const { user } = useAuth();
  const [history, setHistory] = useState<OrderDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  useEffect(() => {
    async function fetchHistory() {
      if (user) {
        try {
          const orders = await getRiderHistory();
          const sorted = orders.sort((a, b) => 
            new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()
          );
          setHistory(sorted);
        } catch (err) {
          console.error("Errore caricamento storico consegne", err);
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
        <History className="h-8 w-8 text-blue-600"/> Storico Consegne
      </h1>

      {history.length === 0 ? (
        <div className="text-center py-16 bg-slate-50 rounded-xl border border-dashed border-slate-300">
          <p className="text-slate-500 text-lg">Non hai ancora completato alcuna consegna.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {history.map((order) => (
            <Card key={order.id} className="group hover:bg-slate-50 transition-colors border-slate-200 overflow-hidden">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg font-semibold text-slate-700">
                        {order.shopName} 
                        <span className="mx-2 text-slate-400 text-sm font-normal">→</span> 
                        {order.usernameClient}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-1 mt-1">
                        <Calendar className="w-3 h-3"/> {new Date(order.orderDate).toLocaleDateString()} alle {new Date(order.orderDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </CardDescription>
                  </div>
                  
                  {order.orderStatus === 'COMPLETED' || order.orderStatus === 'DELIVERED' ? (
                      <Badge className="bg-green-100 text-green-700 border-green-200 hover:bg-green-200 gap-1 pl-1">
                        <CheckCircle2 className="w-4 h-4" /> Completata
                      </Badge>
                  ) : (
                      <Badge variant="destructive" className="gap-1 pl-1">
                        <XCircle className="w-4 h-4" /> Annullata
                      </Badge>
                  )}
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-3">
                    <div className="flex items-start gap-2 text-sm text-slate-600">
                        <MapPin className="w-4 h-4 mt-0.5 text-slate-400"/>
                        <div>
                            <p className="font-medium text-slate-700 text-xs">Ritiro:</p>
                            <p className="text-[11px] leading-tight">{order.shopAddress.street}, {order.shopAddress.city}</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-2 text-sm text-slate-600">
                        <MapPin className="w-4 h-4 mt-0.5 text-blue-400"/>
                        <div>
                            <p className="font-medium text-slate-700 text-xs">Consegna:</p>
                            <p className="text-[11px] leading-tight">{order.deliveryAddress.street}, {order.deliveryAddress.city}</p>
                        </div>
                    </div>
                </div>

                <div className="flex justify-between items-center border-t pt-3 mt-2">
                   <div className="text-sm text-slate-500 italic">
                      {order.orderDetails.length} articoli consegnati
                   </div>
                   
                   {/* PULSANTE BLOCKCHAIN: Visibile solo se completato o consegnato */}
                   {(order.orderStatus === 'COMPLETED' || order.orderStatus === 'DELIVERED') && (
                     <button 
                       onClick={() => setSelectedOrderId(order.id)}
                       className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold hover:bg-indigo-100 transition-all border border-indigo-100 shadow-sm"
                     >
                       <ShieldCheck className="w-3.5 h-3.5" />
                       Dettagli Chain
                     </button>
                   )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <BlockchainDetailsModal 
        orderId={selectedOrderId} 
        onClose={() => setSelectedOrderId(null)} 
      />
    </div>
  );
}