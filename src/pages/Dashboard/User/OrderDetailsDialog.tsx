import { useEffect, useState, useRef, useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import type { OrderDto } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import mqtt from "mqtt";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Activity } from "lucide-react";

// Icona Ristorante 
const shopIcon = L.divIcon({
  className: 'custom-shop-icon',
  html: `<div style="background-color: white; border-radius: 50%; padding: 5px; border: 2px solid #2563EB; box-shadow: 0 2px 5px rgba(0,0,0,0.3); display: flex; justify-content: center; align-items: center; width: 30px; height: 30px;">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>
         </div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15]
});

// Icona Casa 
const homeIcon = L.divIcon({
  className: 'custom-home-icon',
  html: `<div style="background-color: white; border-radius: 50%; padding: 5px; border: 2px solid #16A34A; box-shadow: 0 2px 5px rgba(0,0,0,0.3); display: flex; justify-content: center; align-items: center; width: 30px; height: 30px;">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#16A34A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
         </div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15]
});

// Icona Rider 
const bikeIcon = L.divIcon({
  className: 'custom-bike-icon',
  html: `<div style="background-color: white; border-radius: 50%; padding: 5px; border: 2px solid #7E22CE; box-shadow: 0 2px 5px rgba(0,0,0,0.3); display: flex; justify-content: center; align-items: center; width: 30px; height: 30px;">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7E22CE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18.5" cy="17.5" r="3.5"/><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/></svg>
         </div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15]
});

const getHealthColor = (status: string) => {
    const cleanStatus = status.trim();
    switch (cleanStatus) {
        case 'VERY_POSITIVE': return '#16A34A'; 
        case 'POSITIVE': return '#84CC16';      
        case 'MEDIUM': return '#EAB308';        
        case 'NEGATIVE': return '#F97316';      
        case 'VERY_NEGATIVE': return '#DC2626'; 
        default: return '#64748B';              
    }
};

const MQTT_BROKER_WS = "ws://localhost:9001";

interface Props {
    order: OrderDto | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

interface Coords {
    lat: number;
    lng: number;
}

// Componente helper per aggiornare lo zoom della mappa
function MapUpdater({ bounds }: { bounds: L.LatLngBoundsExpression | null }) {
    const map = useMap();
    useEffect(() => {
        if (bounds) {
            map.fitBounds(bounds, { padding: [50, 50] });
        }
        setTimeout(() => {
            map.invalidateSize();
        }, 200);
    }, [bounds, map]);
    return null;
}

export default function OrderDetailsDialog({ order, open, onOpenChange }: Props) {
    const [shopCoords, setShopCoords] = useState<Coords | null>(null);
    const [deliveryCoords, setDeliveryCoords] = useState<Coords | null>(null);
    const [riderCoords, setRiderCoords] = useState<Coords | null>(null);
    const [healthStatus, setHealthStatus] = useState<string>('WAITING');
    const mqttClientRef = useRef<mqtt.MqttClient | null>(null);

    // Geocoding
    useEffect(() => {
        if (open && order) {
            const fetchCoords = async () => {
                const getCoords = async (addr: string) => {
                    try {
                        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(addr)}`);
                        const data = await res.json();
                        if (data && data[0]) return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
                    } catch (e) { console.error(e); }
                    return null;
                };

                const shop = await getCoords(`${order.shopAddress.street}, ${order.shopAddress.city}`);
                const delivery = await getCoords(`${order.deliveryAddress.street}, ${order.deliveryAddress.city}`);
                
                setShopCoords(shop);
                setDeliveryCoords(delivery);
            };
            fetchCoords();
            setHealthStatus('WAITING');
        } else {
            setShopCoords(null);
            setDeliveryCoords(null);
            setRiderCoords(null);
            setHealthStatus('WAITING');
        }
    }, [open, order]);

    // MQTT
    useEffect(() => {
        if (!open || !order) return;

        const client = mqtt.connect(MQTT_BROKER_WS, {
            clientId: `web_map_${Math.random().toString(16).substr(2, 8)}`,
            keepalive: 60
        });

        mqttClientRef.current = client;

        client.on('connect', () => {
            console.log("MQTT Map Connected");
            // Posizione Rider
            client.subscribe(`rider/position/${order.shopId}/${order.id}`);
            // Inferenza Salute
            client.subscribe(`inference/${order.id}/+`);
        });

        client.on('message', (topic, message) => {
            try {
                const payload = JSON.parse(message.toString());

                // Gestione Posizione
                if (topic.includes('rider/position')) {
                    setRiderCoords({ lat: payload.latitude, lng: payload.longitude });
                }

                // Gestione Inferenza
                if (topic.startsWith('inference/')) {
                     if (payload.status_raw) {
                        const rawString = payload.status_raw.toString();
                        if (rawString.includes(',')) {
                            const parts = rawString.split(',');
                            const label = parts[parts.length - 1]; 
                            setHealthStatus(label.trim());
                        } else {
                            setHealthStatus(rawString.trim());
                        }
                    }
                }

            } catch (e) { console.error(e); }
        });

        return () => {
            client.end();
        };
    }, [open, order]);

    // Zoom
    const bounds: L.LatLngBoundsExpression | null = useMemo(() => {
        if (shopCoords && deliveryCoords) {
            const points: [number, number][] = [
                [shopCoords.lat, shopCoords.lng], 
                [deliveryCoords.lat, deliveryCoords.lng]
            ];
            if (riderCoords) {
                points.push([riderCoords.lat, riderCoords.lng]);
            }
            return points;
        }
        return null;
    }, [shopCoords, deliveryCoords, riderCoords]);

    // Calcolo Percorso 
    const polylinePositions = useMemo(() => {
        if (!shopCoords || !deliveryCoords) return [];
        
        if (riderCoords) {
            // Ristorante -> Rider -> Casa
            return [
                [shopCoords.lat, shopCoords.lng],
                [riderCoords.lat, riderCoords.lng],
                [deliveryCoords.lat, deliveryCoords.lng]
            ] as L.LatLngExpression[];
        }
        
        // Ristorante -> Casa
        return [
            [shopCoords.lat, shopCoords.lng],
            [deliveryCoords.lat, deliveryCoords.lng]
        ] as L.LatLngExpression[];
    }, [shopCoords, deliveryCoords, riderCoords]);

    if (!order) return null;

    const isDelivering = order.orderStatus === 'DELIVERING';

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl h-[85vh] flex flex-col p-0 overflow-hidden bg-white">
                
                <div className="p-6 border-b">
                    <DialogHeader>
                        <div className="flex justify-between items-start">
                            <div>
                                <DialogTitle className="text-2xl font-bold text-blue-900">{order.shopName}</DialogTitle>
                                <DialogDescription>Ordine #{order.id.slice(0, 8)}</DialogDescription>
                            </div>
                            <Badge className="bg-blue-600 text-lg px-3 py-1">{order.orderStatus}</Badge>
                        </div>
                    </DialogHeader>
                </div>

                <div className="flex-1 flex flex-col md:flex-row h-full overflow-hidden">
                    
                    {/* SINISTRA: TIMELINE & INFO */}
                    <div className="w-full md:w-1/3 bg-slate-50 p-6 overflow-y-auto border-r">
                        
                        {/* BARRA DELLA SALUTE */}
                        {isDelivering && (
                            <div className="mb-6">
                                <h3 className="font-semibold mb-2 text-slate-700">Qualità Guida</h3>
                                <div 
                                    className="p-3 rounded-lg text-white font-bold flex items-center justify-center gap-2 shadow-md transition-colors duration-300"
                                    style={{ backgroundColor: getHealthColor(healthStatus) }}
                                >
                                    <Activity className="w-5 h-5" />
                                    <span>{healthStatus.replace('_', ' ')}</span>
                                </div>
                            </div>
                        )}

                        <div className="mb-6">
                            <h3 className="font-semibold mb-4 text-slate-700">Stato Consegna</h3>
                            <div className="space-y-4 relative pl-2">
                                <div className="absolute left-[11px] top-2 bottom-4 w-0.5 bg-gray-200"></div>
                                <StatusStep title="Confermato" active={true} />
                                <StatusStep title="In Preparazione" active={['ACCEPTED', 'IN_PROGRESS', 'DELIVERING', 'DELIVERED'].includes(order.orderStatus)} />
                                <StatusStep title="In Consegna" active={['DELIVERING', 'DELIVERED'].includes(order.orderStatus)} />
                                <StatusStep title="Consegnato" active={order.orderStatus === 'DELIVERED'} last={true} />
                            </div>
                        </div>

                        <div className="mb-6">
                            <h3 className="font-semibold mb-2 text-slate-700">Dettagli</h3>
                            <div className="bg-white p-3 rounded-lg border border-slate-200 text-sm space-y-2 shadow-sm">
                                {order.orderDetails.map((item, i) => (
                                    <div key={i} className="flex justify-between">
                                        <span>{item.quantity}x {item.productName}</span>
                                        <span className="font-mono">€{item.priceProduct}</span>
                                    </div>
                                ))}
                                <div className="border-t pt-2 mt-2 flex justify-between font-bold text-lg">
                                    <span>Totale</span>
                                    <span>€{order.totalPrice.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* DESTRA: MAPPA */}
                    <div className="w-full md:w-2/3 h-full bg-slate-200 relative">
                        {typeof window !== 'undefined' && shopCoords && deliveryCoords ? (
                            <MapContainer center={[shopCoords.lat, shopCoords.lng]} zoom={13} style={{ height: '100%', width: '100%' }}>
                                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                <MapUpdater bounds={bounds} />
                                
                                {/* MARKER RISTORANTE  */}
                                <Marker position={[shopCoords.lat, shopCoords.lng]} icon={shopIcon}>
                                    <Popup><strong>Ristorante</strong><br/>{order.shopName}</Popup>
                                </Marker>
                                
                                {/* MARKER CONSEGNA  */}
                                <Marker position={[deliveryCoords.lat, deliveryCoords.lng]} icon={homeIcon}>
                                    <Popup><strong>Consegna</strong><br/>{order.deliveryAddress.street}</Popup>
                                </Marker>

                                {/* MARKER RIDER  */}
                                {riderCoords && (
                                    <Marker position={[riderCoords.lat, riderCoords.lng]} icon={bikeIcon} zIndexOffset={1000}>
                                        <Popup>Rider in movimento</Popup>
                                    </Marker>
                                )}

                                {/* LINEA PERCORSO */}
                                <Polyline 
                                    positions={polylinePositions} 
                                    color="#7E22CE" 
                                    weight={4} 
                                    dashArray={riderCoords ? undefined : "10, 10"} 
                                />

                            </MapContainer>
                        ) : (
                            <div className="flex h-full items-center justify-center text-slate-400 bg-slate-100">
                                {shopCoords ? "Caricamento mappa..." : "Geocoding in corso..."}
                            </div>
                        )}
                    </div>

                </div>
            </DialogContent>
        </Dialog>
    );
}

function StatusStep({ title, active, last }: { title: string, active: boolean, last?: boolean }) {
    return (
        <div className="flex items-center gap-3 relative z-10">
            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center bg-white ${active ? 'border-blue-500' : 'border-gray-300'}`}>
                <div className={`w-2.5 h-2.5 rounded-full ${active ? 'bg-blue-500' : 'bg-transparent'}`} />
            </div>
            <span className={`text-sm ${active ? 'font-semibold text-slate-800' : 'text-slate-400'}`}>{title}</span>
        </div>
    );
}