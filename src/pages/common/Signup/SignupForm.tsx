import * as React from "react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Loader2, MapPin } from "lucide-react";
import { AddressAutocomplete, type AddressData } from "@/lib/AddressAutocomplete";
import { registerUser, uploadAvatar, fetchVehicles, type VehicleOption } from "@/lib/api";
import type { UserRole } from "@/types/auth";

interface SignupFormProps extends React.ComponentProps<"form"> {
  role: UserRole;
}

export function SignupForm({ role, className, ...props }: SignupFormProps) {
  const [avatarPreview, setAvatarPreview] = React.useState<string | null>(null);
  const [avatarFile, setAvatarFile] = React.useState<File | null>(null);
  const [vehicle, setVehicle] = React.useState<string>("");
  const [vehicleOptions, setVehicleOptions] = React.useState<VehicleOption[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const navigate = useNavigate();

  const [shopAddress, setShopAddress] = React.useState({
    address: "",
    houseNumber: "",
    city: "",
    province: "",
    zip: "",
    lat: "0.0",
    lon: "0.0"
  });

  React.useEffect(() => {
    if (role === 'RIDER') {
      fetchVehicles().then(setVehicleOptions);
    }
  }, [role]);

  const handleAddressSelect = (data: AddressData) => {
    setShopAddress(prev => ({
      ...prev,
      address: data.road.split(',')[0],
      city: data.city,
      province: data.province,
      zip: data.zip,
      lat: data.lat,
      lon: data.lon
    }));
  };

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setShopAddress(prev => ({ ...prev, [name]: value }));
  };

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) {
      setAvatarFile(null);
      setAvatarPreview(null);
      return;
    }
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);

    const form = e.currentTarget;
    const formData = new FormData(form);
    
    const username = formData.get("username") as string;
    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirmPassword") as string;
    
    if (password !== confirmPassword) {
      alert("Le password non corrispondono.");
      setIsLoading(false);
      return;
    }

    let pictureUrl = "";
    if (avatarFile && username) {
      const url = await uploadAvatar(avatarFile, username);
      if (url) pictureUrl = url;
      else {
        alert("Errore durante l'upload della foto.");
        setIsLoading(false);
        return;
      }
    }

    let payload: any = {
      name: formData.get("name"),
      lastName: formData.get("lastName"),
      username: username,
      email: formData.get("email"),
      password: password,
      pictureUrl: pictureUrl,
    };

    switch (role) {
      case "RIDER":
        payload = {
          ...payload,
          role: "RIDER",
          vehicleType: vehicle,
          status: "ACTIVE"
        };
        break;

      case "SHOPKEEPER":
        const fullAddress = `${shopAddress.address.trim()}, ${shopAddress.houseNumber.trim()}`;
        payload = {
          ...payload,
          role: "SHOPKEEPER",
          restaurantName: formData.get("restaurantName"),
          restaurantPhoneNumber: formData.get("restaurantPhoneNumber"),
          restaurantVatNumber: formData.get("restaurantVatNumber"),
          restaurantAddress: fullAddress,
          restaurantCity: shopAddress.city,
          restaurantProvince: shopAddress.province,
          restaurantPostalCode: shopAddress.zip,
          latitude: shopAddress.lat,
          longitude: shopAddress.lon
        };
        break;
      
      case "USER":
      default:
        payload = { ...payload, role: "USER" };
    }
    
    const success = await registerUser(role, payload);

    if (success) {
      alert("Registrazione avvenuta con successo!");
      navigate('/login', { replace: true });
    }
    
    setIsLoading(false);
  }

  const getTitle = () => {
    if (role === "SHOPKEEPER") return "Registrazione Esercente";
    if (role === "RIDER") return "Diventa un Rider";
    return "Registrazione Utente";
  };

  return (
    <form className={cn("flex flex-col gap-6", className)} onSubmit={onSubmit} {...props}>
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">{getTitle()}</h1>
          <p className="text-sm text-muted-foreground text-balance">
            Inserisci i tuoi dati per accedere a FastGo
          </p>
        </div>

        <Field>
          <FieldLabel>Foto profilo</FieldLabel>
          <div className="flex items-center gap-8">
            <Avatar className="h-14 w-14 border bg-muted">
              <AvatarImage src={avatarPreview ?? undefined} className="object-cover" />
              <AvatarFallback className="bg-transparent">
                <User className="h-8 w-8 text-muted-foreground" />
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <Input id="avatar" name="avatar" type="file" accept="image/*" onChange={handleAvatarChange} />
              <FieldDescription>Carica Immagine (Opzionale)</FieldDescription>
            </div>
          </div>
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field>
            <FieldLabel htmlFor="name">Nome</FieldLabel>
            <Input id="name" name="name" type="text" required />
          </Field>
          <Field>
            <FieldLabel htmlFor="lastName">Cognome</FieldLabel>
            <Input id="lastName" name="lastName" type="text" required />
          </Field>
        </div>

        <Field>
          <FieldLabel htmlFor="username">Username</FieldLabel>
          <Input id="username" name="username" type="text" required />
        </Field>

        {role === "SHOPKEEPER" && (
          <div className="my-2 space-y-4 border-l-2 border-primary/20 pl-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-primary">
               <MapPin className="h-4 w-4" /> Dati Attività
            </h3>
            
            <Field>
              <FieldLabel htmlFor="restaurantName">Nome Attività</FieldLabel>
              <Input id="restaurantName" name="restaurantName" required />
            </Field>

            <Field>
              <FieldLabel htmlFor="restaurantVatNumber">Partita IVA</FieldLabel>
              <Input id="restaurantVatNumber" name="restaurantVatNumber" required />
            </Field>

            <Field>
              <FieldLabel htmlFor="restaurantPhoneNumber">Telefono Attività</FieldLabel>
              <Input id="restaurantPhoneNumber" name="restaurantPhoneNumber" required />
            </Field>

            <div className="space-y-4 rounded-md bg-muted/20 p-3">
                <Field>
                    <FieldLabel>Ricerca Indirizzo</FieldLabel>
                    <AddressAutocomplete onSelect={handleAddressSelect} />
                    <FieldDescription>Cerca la via per compilare, poi inserisci il civico.</FieldDescription>
                </Field>

                <div className="grid grid-cols-[3fr_1fr] gap-4">
                    <Field>
                        <FieldLabel htmlFor="restaurantAddress">Indirizzo</FieldLabel>
                        <Input id="restaurantAddress" name="address" value={shopAddress.address} onChange={handleAddressChange} required />
                    </Field>
                    <Field>
                        <FieldLabel htmlFor="houseNumber">Civico</FieldLabel>
                        <Input id="houseNumber" name="houseNumber" value={shopAddress.houseNumber} onChange={handleAddressChange} required />
                    </Field>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <Field>
                        <FieldLabel htmlFor="restaurantCity">Città</FieldLabel>
                        <Input id="restaurantCity" name="city" value={shopAddress.city} onChange={handleAddressChange} required />
                    </Field>
                    <Field>
                        <FieldLabel htmlFor="restaurantProvince">Provincia</FieldLabel>
                        <Input id="restaurantProvince" name="province" value={shopAddress.province} onChange={handleAddressChange} maxLength={2} required />
                    </Field>
                </div>
                
                <Field>
                    <FieldLabel htmlFor="restaurantPostalCode">CAP</FieldLabel>
                    <Input id="restaurantPostalCode" name="zip" value={shopAddress.zip} onChange={handleAddressChange} required />
                </Field>
            </div>
          </div>
        )}

        {role === "RIDER" && (
           <div className="my-2 space-y-4 border-l-2 border-primary/20 pl-4">
             <h3 className="text-sm font-semibold text-primary">Veicolo</h3>
             <Field>
               <FieldLabel htmlFor="vehicleType">Mezzo di trasporto</FieldLabel>
               <select 
                 id="vehicleType" 
                 className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-ring"
                 value={vehicle}
                 onChange={(e) => setVehicle(e.target.value)}
                 required
                 disabled={vehicleOptions.length === 0}
               >
                 <option value="" disabled>
                    {vehicleOptions.length === 0 ? "Caricamento veicoli..." : "Seleziona un veicolo"}
                 </option>
                 {vehicleOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                 ))}
               </select>
             </Field>
           </div>
        )}

        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input id="email" name="email" type="email" required />
        </Field>

        <Field>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <Input id="password" name="password" type="password" required />
        </Field>

        <Field>
          <FieldLabel htmlFor="confirmPassword">Conferma password</FieldLabel>
          <Input id="confirmPassword" name="confirmPassword" type="password" required />
        </Field>

        <Field>
          <Button type="submit" className="mt-4 w-full" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Registrati
          </Button>
        </Field>

        <Field>
          <FieldDescription className="px-6 text-center">
            Hai già un account? <a href="/login" className="font-medium text-primary hover:underline">Accedi</a>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  );
}