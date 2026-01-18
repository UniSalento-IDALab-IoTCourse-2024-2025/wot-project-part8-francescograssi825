import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getRiderBadges, type BadgeResponseDto } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Award, Calendar, ExternalLink, Hexagon, ShieldCheck, Database } from "lucide-react";

export default function RiderBadges() {
  const { user } = useAuth();
  const [badges, setBadges] = useState<BadgeResponseDto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBadges() {
      // Usiamo l'ID dell'utente loggato o quello del log "RIDER_PRO_95"
      const rId = user?.id || "RIDER_PRO_95"; 
      try {
        const data = await getRiderBadges(rId);
        setBadges(data);
      } catch (err) {
        console.error("Errore caricamento badge", err);
      }
      setLoading(false);
    }
    fetchBadges();
  }, [user]);

  // Ricostruiamo l'URL dell'immagine Robohash usato nel backend
  const getRobohashUrl = (riderId: string) => {
    return `https://robohash.org/${riderId}.png?set=set1&bgset=bg1&size=512x512`;
  };

  const getLevelStyles = (level: string) => {
    switch (level.toUpperCase()) {
      case "GOLD": return "bg-yellow-100 text-yellow-700 border-yellow-200 shadow-sm shadow-yellow-100";
      case "SILVER": return "bg-slate-100 text-slate-700 border-slate-200 shadow-sm shadow-slate-100";
      case "BRONZE": return "bg-orange-100 text-orange-700 border-orange-200 shadow-sm shadow-orange-100";
      default: return "bg-blue-100 text-blue-700 border-blue-200";
    }
  };

  if (loading) return <div className="p-10 flex justify-center"><Loader2 className="animate-spin text-slate-400" /></div>;

  return (
    <div className="container mx-auto p-6 max-w-5xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-2">
          <Award className="h-8 w-8 text-indigo-600"/> I Tuoi Badge NFT
        </h1>
        <p className="text-slate-500 mt-1">Collezione digitale certificata su rete Blockchain.</p>
      </div>

      {badges.length === 0 ? (
        <div className="text-center py-20 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
          <Hexagon className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500 text-lg">Nessun badge trovato per questo profilo.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {badges.map((badge) => (
            <Card key={badge.tokenId} className="overflow-hidden border-slate-200 hover:shadow-xl transition-all group">
              {/* IMMAGINE: Usiamo Robohash qui */}
              <div className="aspect-square relative bg-gradient-to-b from-slate-50 to-slate-200 flex items-center justify-center p-4">
                <img 
                  src={getRobohashUrl(user?.id || "RIDER_PRO_95")} 
                  alt={`Badge ${badge.level}`}
                  className="w-full h-full object-contain drop-shadow-2xl group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 right-4">
                  <Badge className={`${getLevelStyles(badge.level)} font-bold text-xs`}>
                    {badge.level}
                  </Badge>
                </div>
              </div>
              
              <CardHeader className="pb-2">
                <CardTitle className="text-xl font-bold text-slate-700 flex items-center justify-between">
                  FastGo Badge
                  <ShieldCheck className="w-5 h-5 text-emerald-500" />
                </CardTitle>
                <CardDescription className="flex items-center gap-1.5 text-xs">
                    <Calendar className="w-3.5 h-3.5"/> 
                    Assegnato: {new Date(badge.assignedAt).toLocaleDateString()}
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Token ID</span>
                    <span className="text-[10px] font-mono text-indigo-600 font-bold">#{badge.tokenId}</span>
                  </div>
                  <p className="text-[10px] font-mono text-slate-500 truncate">{badge.ipfsUri}</p>
                </div>
                
                {/* LINK AI METADATI (Pinata) */}
                <a 
                  href={badge.publicUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 text-xs font-bold py-2.5 rounded-xl bg-white border-2 border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-indigo-200 transition-all"
                >
                  <Database className="w-4 h-4 text-indigo-500" />
                  Sfoglia Metadati JSON
                  <ExternalLink className="w-3 h-3 opacity-50" />
                </a>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}