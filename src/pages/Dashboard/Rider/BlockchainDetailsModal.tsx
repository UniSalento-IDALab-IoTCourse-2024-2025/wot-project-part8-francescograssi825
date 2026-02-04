import /*React, */{ useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Loader2, /*ShieldCheck, */Coins, Database, Info, CheckCircle2 } from "lucide-react";
import { verifyOrderOnBlockchain, type OrderBlockchainDto } from "@/lib/api";

interface BlockchainDetailsModalProps {
  orderId: string | null;
  onClose: () => void;
}

export default function BlockchainDetailsModal({ orderId, onClose }: BlockchainDetailsModalProps) {
  const [data, setData] = useState<OrderBlockchainDto | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (orderId) {
      fetchBlockchainData();
    } else {
      setData(null);
      setError(false);
    }
  }, [orderId]);

  const fetchBlockchainData = async () => {
    setLoading(true);
    setError(false);
    try {
      const result = await verifyOrderOnBlockchain(orderId!);
      if (result) {
        setData(result);
      } else {
        setError(true);
      }
    } catch (err) {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={!!orderId} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px] border-slate-200">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-slate-800">
            <Database className="w-5 h-5 text-indigo-600" />
            Dati Blockchain
          </DialogTitle>
          <DialogDescription>
            Certificazione immutabile dell'ordine #{orderId?.slice(-6)}
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-indigo-500" />
            <p className="text-sm text-slate-500 animate-pulse font-medium">
              Interrogazione della rete in corso...
            </p>
          </div>
        ) : error ? (
          <div className="py-8 text-center space-y-3">
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-100">
              Record non ancora disponibile sulla blockchain.
            </div>
            <p className="text-xs text-slate-400">
              La sincronizzazione potrebbe richiedere alcuni secondi dopo il completamento.
            </p>
          </div>
        ) : data ? (
          <div className="space-y-6 pt-2">
            {/* Box Punti */}
            <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl p-6 text-white shadow-md">
              <div className="relative z-10 flex justify-between items-center">
                <div>
                  <p className="text-indigo-100 text-[10px] uppercase font-bold tracking-[0.1em] mb-1">
                    Bonus Consegna
                  </p>
                  <p className="text-4xl font-black tracking-tight">
                    {data.points} <span className="text-lg font-medium opacity-80">PT</span>
                  </p>
                </div>
                <div className="bg-white/20 p-3 rounded-full backdrop-blur-sm">
                  <Coins className="w-8 h-8 text-yellow-300" />
                </div>
              </div>
              {/* Decorazione di sfondo */}
              <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/10 rounded-full blur-2xl" />
            </div>

            {/* Dettagli Tecnici */}
            <div className="grid grid-cols-1 gap-3">
              <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-sm text-slate-500">Esito Transazione</span>
                <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-100 gap-1 capitalize">
                  <CheckCircle2 className="w-3 h-3" /> {data.result?.toLowerCase() || "success"}
                </Badge>
              </div>
              
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
                <div className="flex justify-between text-[11px] uppercase font-bold text-slate-400 tracking-wider">
                  <span>Dati Validati</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Prezzo Totale:</span>
                  <span className="font-semibold text-slate-700">€ {data.totalPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Data Chain:</span>
                  <span className="text-slate-700">{data.orderDate}</span>
                </div>
              </div>
            </div>

            {/* Avviso Blockchain */}
            <div className="flex gap-3 p-4 bg-amber-50 rounded-xl border border-amber-100">
              <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-[11px] text-amber-800 leading-relaxed">
                Questi dati sono scritti in modo permanente. I punti accumulati verranno sommati al tuo profilo.
              </p>
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}