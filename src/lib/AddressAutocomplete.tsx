import  { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Loader2, MapPin } from "lucide-react";

export interface AddressData {
  display_name: string;
  road: string;
  city: string;
  province: string;
  zip: string;
  lat: string;
  lon: string;
}

interface Props {
  onSelect: (data: AddressData) => void;
}

export function AddressAutocomplete({ onSelect }: Props) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  

  const skipSearch = useRef(false);
  
  const API_BASE = "http://52.21.35.190:8080"; 

  useEffect(() => {
    
    if (skipSearch.current) {
        skipSearch.current = false; 
        return;
    }

    const timer = setTimeout(() => {
      if (query.length > 2) {
        fetchSuggestions(query);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [query]);

  const fetchSuggestions = async (input: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(
        `${API_BASE}/registration/geocode?query=${encodeURIComponent(input)}`,
        { headers: { "Content-Type": "application/json" } }
      );
      
      if (!res.ok) throw new Error("Errore backend");
      
      const data = await res.json();
      setSuggestions(data);

      if (data.length > 0) setShowSuggestions(true);
    } catch (error) {
      console.error("Errore autocomplete:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelect = (item: any) => {
    skipSearch.current = true;

    const addr = item.address;
    
 
    const road = addr.road || addr.pedestrian || addr.street || "";
    const houseNumber = addr.house_number ? `, ${addr.house_number}` : "";
    const fullStreetString = `${road}${houseNumber}`;

    const selectedData: AddressData = {
      display_name: item.display_name,
      road: fullStreetString, // Salviamo via + numero
      city: addr.city || addr.town || addr.village || addr.municipality || "",
      province: addr.province || addr.county || "", 
      zip: addr.postcode || "",
      lat: item.lat,
      lon: item.lon
    };

    
    setQuery(fullStreetString); 
    
    
    setSuggestions([]);
    setShowSuggestions(false);
    
    onSelect(selectedData); 
  };

  return (
    <div className="relative w-full">
      <div className="relative">
        <Input
          value={query}
          onChange={(e) => {
             setQuery(e.target.value);
             
             if (!showSuggestions && e.target.value.length > 2) {
                 setShowSuggestions(true);
             }
          }}
          
          onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
          placeholder="Inizia a scrivere l'indirizzo (es. Via Roma 10)..."
          className="pr-10"
          autoComplete="off"
        />
        {isLoading && (
          <div className="absolute right-3 top-2.5">
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          </div>
        )}
      </div>

      {showSuggestions && suggestions.length > 0 && (
        <ul className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border border-gray-200 bg-white p-1 text-black shadow-xl dark:bg-slate-950 dark:text-white dark:border-slate-800">
          {suggestions.map((item) => (
            <li
              key={item.place_id}
              
              onMouseDown={(e) => {
                  e.preventDefault(); 
                  handleSelect(item);
              }}
              className="cursor-pointer select-none rounded-sm px-2 py-2 text-sm outline-none hover:bg-gray-100 dark:hover:bg-slate-800 flex items-start gap-2 transition-colors"
            >
              <MapPin className="h-4 w-4 mt-0.5 shrink-0 opacity-50 text-primary" />
              <div className="flex flex-col">
                  <span className="font-medium">
                      
                      {item.address.road || item.display_name.split(',')[0]} 
                      {item.address.house_number ? `, ${item.address.house_number}` : ''}
                  </span>
                  <span className="text-xs text-muted-foreground line-clamp-1">
                      
                      {item.display_name}
                  </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}