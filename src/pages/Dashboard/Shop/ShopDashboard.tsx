import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  type ShopKeeperInfoDto,
  type RestaurantDto,
  type MenuDto,
  type MenuItemDto,
  getShopKeeperProfile,
  updateShopKeeperProfile,
  getMyRestaurant,
  updateRestaurant,
  createMenu,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
  checkItemNameAvailability,
  getMenuByShopId, 
  uploadAvatar 
} from "@/lib/api"; 
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, Store, User, Utensils, Trash2, Edit, Save, Upload, Image as ImageIcon } from "lucide-react";

export default function ShopDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();

  // --- State ---
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<ShopKeeperInfoDto>({
    name: "", lastName: "", username: "", email: ""
  });
  const [restaurant, setRestaurant] = useState<RestaurantDto>({
    restaurantName: "", restaurantCity: "", restaurantProvince: "",
    restaurantAddress: "", restaurantPostalCode: "", restaurantVatNumber: "",
    restaurantPhoneNumber: ""
  });
  
  // Menu State
  const [menu, setMenu] = useState<MenuDto | null>(null);
  const [isItemDialogOpen, setIsItemDialogOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<MenuItemDto>({
    name: "", price: 0, description: "", category: "", imageUrl: ""
  });
  const [isEditingItem, setIsEditingItem] = useState(false);

  // --- STATI PER L'IMMAGINE ---
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // --- Init ---
  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        // Fetch Profile
        const profileData = await getShopKeeperProfile();
        if (profileData) setProfile(profileData);

        // Fetch Restaurant
        const restData = await getMyRestaurant();
        if (restData) {
          setRestaurant(restData);
          
          // FETCH MENU  
          if (restData.id) {
             const existingMenu = await getMenuByShopId(restData.id);
             if (existingMenu) {
               setMenu(existingMenu);
             } else {
               setMenu({ shopId: restData.id, items: [] });
             }
          }
        }
      } catch (error) {
        console.error("Error loading dashboard data", error);
      } finally {
        setLoading(false);
      }
    }
    if (user) fetchData();
  }, [user]);

  // --- Handlers: Profile & Restaurant ---

  const handleUpdateProfile = async () => {
    setLoading(true);
    const updated = await updateShopKeeperProfile(profile);
    setLoading(false);
    if (updated) {
      toast({ title: "Profilo aggiornato", description: "I tuoi dati sono stati salvati." });
    } else {
      toast({ variant: "destructive", title: "Errore", description: "Impossibile aggiornare il profilo." });
    }
  };

  const handleUpdateRestaurant = async () => {
    setLoading(true);
    const success = await updateRestaurant(restaurant);
    setLoading(false);
    if (success) {
      toast({ title: "Ristorante aggiornato", description: "I dati del negozio sono stati salvati." });
    } else {
      toast({ variant: "destructive", title: "Errore", description: "Impossibile aggiornare il ristorante." });
    }
  };

  // --- Handlers: Menu ---

  const handleCreateMenu = async () => {
    if (!restaurant.id) return;
    setLoading(true);
    const newMenu = await createMenu({ shopId: restaurant.id, items: [] });
    setLoading(false);
    if (newMenu) {
      setMenu(newMenu);
      toast({ title: "Menu Inizializzato", description: "Ora puoi aggiungere piatti." });
    }
  };

  const handleOpenItemDialog = (item?: MenuItemDto) => {
    // Reset stati immagine
    setImageFile(null);
    
    if (item) {
      setCurrentItem(item);
      setImagePreview(item.imageUrl || null); // Mostra l'immagine esistente se c'è
      setIsEditingItem(true);
    } else {
      setCurrentItem({ name: "", price: 0, description: "", category: "", imageUrl: "" });
      setImagePreview(null);
      setIsEditingItem(false);
    }
    setIsItemDialogOpen(true);
  };

  // Handler per quando l'utente seleziona un file
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file)); // Crea anteprima locale
    }
  };

 const handleSaveItem = async () => {
    console.log("Tentativo salvataggio...", { menu, currentItem });

    if (!currentItem.name || currentItem.price <= 0) {
      toast({ variant: "destructive", title: "Dati invalidi", description: "Controlla nome e prezzo." });
      return;
    }

    setLoading(true);

    let finalImageUrl = currentItem.imageUrl;

    if (imageFile) {
        // Genera numero casuale di 6 cifre
        const randomNum = Math.floor(100000 + Math.random() * 900000);
        
        // Pulisci le stringhe
        const cleanUsername = profile.username.replace(/[^a-zA-Z0-9]/g, '');
        const cleanDishName = currentItem.name.replace(/[^a-zA-Z0-9]/g, '');
        const cleanFileName = imageFile.name.replace(/[^a-zA-Z0-9.]/g, ''); 

        // Costruisci la stringa univoca
        const customKey = `${cleanUsername}_${cleanDishName}_${cleanFileName}_${randomNum}`;

        console.log("Upload immagine con chiave:", customKey);

        const uploadedUrl = await uploadAvatar(imageFile, customKey);

        if (uploadedUrl) {
            finalImageUrl = uploadedUrl;
        } else {
            setLoading(false);
            toast({ variant: "destructive", title: "Errore Upload", description: "Impossibile caricare l'immagine." });
            return;
        }
    }

    const itemToSave = { ...currentItem, imageUrl: finalImageUrl };

    let currentMenuId = menu?.id;
    
    if (!currentMenuId && menu?.shopId) {
        console.log("Menu non esistente, lo creo ora...");
        const newMenu = await createMenu({ shopId: menu.shopId, items: [] });
        if (newMenu && newMenu.id) {
            currentMenuId = newMenu.id;
            setMenu(newMenu); 
        } else {
            setLoading(false);
            toast({ variant: "destructive", title: "Errore", description: "Impossibile creare il menu." });
            return;
        }
    }

    if (!currentMenuId) {
        setLoading(false);
        toast({ variant: "destructive", title: "Errore", description: "ID Menu mancante." });
        return;
    }

    let updatedMenu: MenuDto | null = null;

    if (isEditingItem) {
      updatedMenu = await updateMenuItem(currentMenuId, itemToSave);
    } else {
      const isAvailable = await checkItemNameAvailability(currentMenuId, itemToSave.name);
      if (!isAvailable) {
        setLoading(false);
        toast({ variant: "destructive", title: "Nome duplicato", description: "Esiste già un piatto con questo nome." });
        return;
      }
      updatedMenu = await addMenuItem(currentMenuId, itemToSave);
    }

    setLoading(false);

    if (updatedMenu) {
      setMenu(updatedMenu);
      setIsItemDialogOpen(false);
      setImageFile(null); // Resetta il file dopo il salvataggio
      setImagePreview(null);
      toast({ title: "Successo", description: `Piatto ${isEditingItem ? 'aggiornato' : 'aggiunto'} correttamente.` });
    } else {
      toast({ variant: "destructive", title: "Errore", description: "Operazione fallita lato server." });
    }
  };

  const handleDeleteItem = async (itemName: string) => {
    if (!menu?.id) return;
    if (!confirm("Sei sicuro di voler eliminare questo piatto?")) return;

    setLoading(true);
    const updatedMenu = await deleteMenuItem(menu.id, itemName);
    setLoading(false);

    if (updatedMenu) {
      setMenu(updatedMenu);
      toast({ title: "Eliminato", description: "Il piatto è stato rimosso dal menu." });
    } else {
      toast({ variant: "destructive", title: "Errore", description: "Impossibile eliminare il piatto." });
    }
  };

  if (!user) return <div className="p-8 text-center">Accesso non autorizzato.</div>;

  return (
    <div className="container mx-auto p-6 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gestione Negozio</h1>
          <p className="text-muted-foreground">Benvenuto, {user.name}. Gestisci il tuo profilo e il menu.</p>
        </div>
      </div>

      <Tabs defaultValue="details" className="space-y-4">
        <TabsList>
          <TabsTrigger value="details" className="flex items-center gap-2">
            <Store className="h-4 w-4" /> Dettagli Locale
          </TabsTrigger>
          <TabsTrigger value="menu" className="flex items-center gap-2">
            <Utensils className="h-4 w-4" /> Menu Digitale
          </TabsTrigger>
        </TabsList>

        {/* --- DETTAGLI LOCALE & PROFILO --- */}
        <TabsContent value="details" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            
            {/* Profilo ShopKeeper */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><User className="h-5 w-5"/> Profilo Gestore</CardTitle>
                <CardDescription>I tuoi dati personali di accesso.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label htmlFor="name">Nome</Label>
                    <Input id="name" value={profile.name} onChange={(e) => setProfile({...profile, name: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="lastName">Cognome</Label>
                    <Input id="lastName" value={profile.lastName} onChange={(e) => setProfile({...profile, lastName: e.target.value})} />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="username">Username</Label>
                  <Input id="username" disabled value={profile.username} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" value={profile.email} onChange={(e) => setProfile({...profile, email: e.target.value})} />
                </div>
              </CardContent>
              <CardFooter>
                <Button onClick={handleUpdateProfile} disabled={loading}>
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Salva Profilo
                </Button>
              </CardFooter>
            </Card>

            {/* Dettagli Ristorante */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Store className="h-5 w-5"/> Info Ristorante</CardTitle>
                <CardDescription>Queste informazioni saranno visibili ai clienti.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="space-y-1">
                  <Label>Nome Attività</Label>
                  <Input value={restaurant.restaurantName} onChange={(e) => setRestaurant({...restaurant, restaurantName: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label>Città</Label>
                    <Input value={restaurant.restaurantCity} onChange={(e) => setRestaurant({...restaurant, restaurantCity: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <Label>Provincia</Label>
                    <Input value={restaurant.restaurantProvince} onChange={(e) => setRestaurant({...restaurant, restaurantProvince: e.target.value})} />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label>Indirizzo</Label>
                  <Input value={restaurant.restaurantAddress} onChange={(e) => setRestaurant({...restaurant, restaurantAddress: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label>P.IVA</Label>
                    <Input value={restaurant.restaurantVatNumber} onChange={(e) => setRestaurant({...restaurant, restaurantVatNumber: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <Label>Telefono</Label>
                    <Input value={restaurant.restaurantPhoneNumber} onChange={(e) => setRestaurant({...restaurant, restaurantPhoneNumber: e.target.value})} />
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button onClick={handleUpdateRestaurant} disabled={loading} variant="secondary">
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Aggiorna Ristorante
                </Button>
              </CardFooter>
            </Card>
          </div>
        </TabsContent>

        {/* --- GESTIONE MENU --- */}
        <TabsContent value="menu" className="space-y-4">
          <div className="flex justify-between items-center">
             <h2 className="text-xl font-semibold">Il tuo Menu</h2>
             {!menu && (
               <Button onClick={handleCreateMenu} disabled={loading}>Crea Primo Menu</Button>
             )}
             {menu && (
               <Button onClick={() => handleOpenItemDialog()} className="flex gap-2">
                 <Plus className="h-4 w-4" /> Aggiungi Piatto
               </Button>
             )}
          </div>

          {menu && (!menu.items || menu.items.length === 0) && (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-10 text-muted-foreground">
                <Utensils className="h-10 w-10 mb-4 opacity-50" />
                <p>Il menu è vuoto. Aggiungi il tuo primo piatto!</p>
              </CardContent>
            </Card>
          )}

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {menu?.items?.map((item, index) => (
              <Card key={index} className="overflow-hidden">
                <div className="aspect-video w-full bg-gray-100 relative group">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} className="object-cover w-full h-full" />
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-400 bg-gray-200">
                        <ImageIcon className="h-10 w-10 opacity-20"/>
                    </div>
                  )}
                  <div className="absolute top-2 right-2 bg-black/70 text-white px-2 py-1 rounded text-sm font-bold">
                    € {item.price.toFixed(2)}
                  </div>
                </div>
                <CardHeader className="p-4 pb-2">
                  <CardTitle className="text-lg">{item.name}</CardTitle>
                  <div className="text-xs font-semibold text-primary uppercase tracking-wide">{item.category}</div>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
                </CardContent>
                <CardFooter className="p-4 border-t flex justify-end gap-2 bg-gray-50/50">
                  <Button variant="ghost" size="icon" onClick={() => handleOpenItemDialog(item)}>
                    <Edit className="h-4 w-4 text-blue-600" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDeleteItem(item.name)}>
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* --- DIALOG AGGIUNTA/MODIFICA PIATTO --- */}
      <Dialog open={isItemDialogOpen} onOpenChange={setIsItemDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{isEditingItem ? "Modifica Piatto" : "Nuovo Piatto"}</DialogTitle>
            <DialogDescription>
              {isEditingItem ? "Modifica i dettagli del piatto. Il nome non può essere cambiato." : "Compila i dettagli per aggiungere un nuovo piatto al menu."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">

            {/* --- SEZIONE UPLOAD IMMAGINE --- */}
            <div className="flex flex-col items-center gap-4 mb-2">
                <div className="relative h-40 w-full overflow-hidden rounded-md border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center group hover:border-primary/50 transition-colors">
                    {imagePreview ? (
                        <img src={imagePreview} alt="Preview" className="h-full w-full object-cover" />
                    ) : (
                        <div className="flex flex-col items-center text-muted-foreground">
                            <Upload className="h-8 w-8 mb-2 opacity-50" />
                            <span className="text-xs">Carica immagine</span>
                        </div>
                    )}
                    <Input 
                        type="file" 
                        accept="image/*" 
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        onChange={handleImageChange}
                    />
                </div>
                {imageFile && <p className="text-xs text-green-600">Nuova immagine selezionata</p>}
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="itemName" className="text-right">Nome</Label>
              <Input 
                id="itemName" 
                value={currentItem.name} 
                onChange={(e) => setCurrentItem({...currentItem, name: e.target.value})} 
                disabled={isEditingItem} 
                className="col-span-3" 
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="itemPrice" className="text-right">Prezzo (€)</Label>
              <Input 
                id="itemPrice" 
                type="number" 
                value={currentItem.price} 
                onChange={(e) => setCurrentItem({...currentItem, price: parseFloat(e.target.value)})} 
                className="col-span-3" 
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="itemCategory" className="text-right">Categoria</Label>
              <Input 
                id="itemCategory" 
                placeholder="es. Primi, Pizze..."
                value={currentItem.category} 
                onChange={(e) => setCurrentItem({...currentItem, category: e.target.value})} 
                className="col-span-3" 
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="itemDesc" className="text-right">Descrizione</Label>
              <Textarea 
                id="itemDesc" 
                value={currentItem.description} 
                onChange={(e) => setCurrentItem({...currentItem, description: e.target.value})} 
                className="col-span-3" 
              />
            </div>
          </div>
          <DialogFooter>
             <Button variant="outline" onClick={() => setIsItemDialogOpen(false)}>Annulla</Button>
             <Button onClick={handleSaveItem} disabled={loading}>
               {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
               Salva
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}