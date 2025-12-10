import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MapPin, Navigation, CheckCircle2 } from "lucide-react";
import type { Coordinates } from "../UserDashboard";


import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";

import "leaflet/dist/leaflet.css"; 

import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});
L.Marker.prototype.options.icon = DefaultIcon;


function MapClickHandler({ onLocationSelected }: { onLocationSelected: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onLocationSelected(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

interface Props {
  onConfirm: (coords: Coordinates) => void;
}

export default function LocationPicker({ onConfirm }: Props) {
  // Default Lecce 
  const defaultCenter = { lat: 40.35344, lng: 18.17197 };
  
  const [selectedCoords, setSelectedCoords] = useState<Coordinates | null>(null);
  const [isMapReady, setIsMapReady] = useState(false);


  useEffect(() => {
    setIsMapReady(true);
  }, []);

  return (
    <div className="relative w-full h-[70vh] min-h-[500px] bg-slate-100 rounded-xl overflow-hidden shadow-inner border border-slate-200 group">
      
      {/*  OVERLAY ISTRUZIONI  */}
      <div className="absolute top-4 left-0 right-0 z-[1000] flex justify-center pointer-events-none">
        <div className="bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg border border-slate-200 flex items-center gap-2 animate-in fade-in slide-in-from-top-4 duration-500">
          <Navigation className="w-4 h-4 text-blue-500" />
          <span className="text-sm font-medium text-slate-700">
            {selectedCoords ? "Posizione impostata" : "Tocca sulla mappa per scegliere la destinazione"}
          </span>
        </div>
      </div>

      {/*MAPPA  */}
      {isMapReady && (
        <MapContainer 
          center={[defaultCenter.lat, defaultCenter.lng]} 
          zoom={13} 
          className="w-full h-full z-0 outline-none" // z-0 per stare sotto
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          <MapClickHandler onLocationSelected={(lat, lng) => setSelectedCoords({ lat, lng })} />

          {selectedCoords && (
            <Marker position={[selectedCoords.lat, selectedCoords.lng]} />
          )}
        </MapContainer>
      )}

      {/*OVERLAY AZIONE  */}
      <div className="absolute bottom-6 left-4 right-4 z-[1000]">
        <Card className="p-4 shadow-xl border-t-4 border-t-blue-500 bg-white/95 backdrop-blur">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-full ${selectedCoords ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-400'}`}>
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800">Destinazione</h3>
                {selectedCoords ? (
                  <p className="text-sm text-slate-600 font-mono mt-1">
                    {selectedCoords.lat.toFixed(5)}, {selectedCoords.lng.toFixed(5)}
                  </p>
                ) : (
                  <p className="text-sm text-slate-400 italic">Nessuna posizione selezionata</p>
                )}
              </div>
            </div>

            <Button 
              size="lg" 
              className={`w-full sm:w-auto transition-all ${selectedCoords ? 'bg-blue-600 hover:bg-blue-700' : ''}`}
              disabled={!selectedCoords}
              onClick={() => selectedCoords && onConfirm(selectedCoords)}
            >
              {selectedCoords ? (
                <>Conferma e cerca ristoranti <CheckCircle2 className="ml-2 w-4 h-4" /></>
              ) : (
                "Seleziona un punto sulla mappa"
              )}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}