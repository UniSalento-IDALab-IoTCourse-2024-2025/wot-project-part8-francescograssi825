import type { UserRole } from "@/types/auth";

// =============================================================================
// CONFIGURAZIONE INDIRIZZI API
// =============================================================================
/*const AUTH_API_BASE = "http://localhost:8080";
const SHOP_API_BASE = "http://localhost:8083";
const RIDER_API_BASE = "http://localhost:8082";
const BLOCKCHAIN_API_BASE = "http://localhost:8085";
*/
const AUTH_API_BASE = "http://52.21.35.190:8080";
const SHOP_API_BASE = "http://18.233.248.251:8080";
const RIDER_API_BASE = "http://54.174.240.142:8080";
const BLOCKCHAIN_API_BASE = "http://18.233.248.251:8081";


const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}` 
  };
};

// =============================================================================
// DTO INTERFACES (Mappatura Java -> TypeScript)
// =============================================================================

// --- Auth & Registration ---
/*interface BaseRegistrationDto {
  name: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
  pictureUrl: string;
}
  */

export interface VehicleOption {
  value: string; 
  label: string; 
}

export interface LoginDto {
  username: string;
  password: string;
}

export interface LoginResponse {
  jwt: string;
  role: string;
}

// --- ShopKeeper Profile ---
export interface ShopKeeperInfoDto {
  id?: string;
  name: string;
  lastName: string;
  username: string;
  email: string;
  role?: string;
  status?: string;
}

// --- Restaurant ---
export interface RestaurantDto {
  id?: string;
  shopkeeperId?: string;
  restaurantName: string;
  restaurantCity: string;
  restaurantProvince: string;
  restaurantAddress: string;
  restaurantPostalCode: string;
  restaurantVatNumber: string;
  restaurantPhoneNumber: string;
  latitude?: string;
  longitude?: string;
}

// --- Menu ---
export interface MenuItemDto {
  name: string;
  price: number;
  description: string;
  category: string;
  imageUrl: string;
}

export interface MenuDto {
  id?: string;
  shopId?: string;
  items: MenuItemDto[];
}

export interface CheckNameResponseDto {
  available: boolean;
  message: string;
}

export interface UserCoordinatesDto {
  latitude: string;
  longitude: string;
  rangeInKm: string;
}

export interface AddressDto {
  street: string;
  city: string;
  zipCode: string;
}

export interface OrderDetailsDto {
  productName: string;
  quantity: number;
  priceProduct: number;
}

// =============================================================================
// RIDER DTO INTERFACES
// =============================================================================

export interface AddressDto {
  street: string;
  city: string;
  zipCode: string;
  latitude?: number;
  longitude?: number;
}

export interface OrderDetailsDto {
  productName: string;
  quantity: number;
  priceProduct: number;
}

export interface OrderDto {
  id: string;
  riderId?: string;
  usernameRider?: string;
  vehicleType?: string;
  clientId: string;
  usernameClient: string;
  shopId: string;
  shopName: string;
  shopAddress: AddressDto;
  deliveryAddress: AddressDto;
  orderDetails: OrderDetailsDto[];
  orderDate: string;     
  deliveryDate?: string;
  orderStatus: "PENDING" | "ACCEPTED" | "DELIVERING" | "DELIVERED" | "CANCELLED"  | "REJECTED" | "COMPLETED"; 
  totalPrice: number;   
}

export interface PositionDto {
  latitudeRider: number;
  longitudeRider: number;
}

interface ListOrderDto {
    orders: OrderDto[];
}

export interface OrderBlockchainDto {
    orderId: string;
    riderId: string;
    shopId: string;
    clientId: string;
    orderDate: string;
    totalPrice: number;
    result: string; 
    points: number; 
}

// =============================================================================
// AUTHENTICATION & UTILITY SERVICES (Porta 8080)
// =============================================================================

export async function uploadAvatar(file: File, username: string): Promise<string | null> {
  const uploadData = new FormData();
  uploadData.append("file", file);
  uploadData.append("username", username);

  try {
    const response = await fetch(`${AUTH_API_BASE}/registration/upload`, {
      method: "POST",
      body: uploadData,
    });

    if (response.ok) {
      const result = await response.json();
      return result.imageUrl as string;
    }
    console.error("Errore upload Cloudinary:", response.status);
    return null;
  } catch (error) {
    console.error("Errore di rete durante l'upload:", error);
    return null;
  }
}

export async function registerUser(role: UserRole, payload: any): Promise<boolean> {
  let endpoint = "";

  switch (role) {
    case "USER": endpoint = "/registration/client"; break;
    case "RIDER": endpoint = "/registration/rider"; break;
    case "SHOPKEEPER": endpoint = "/registration/shopkeeper"; break;
  }

  console.log("Registrazione utente, endpoint:", endpoint, "payload:", JSON.stringify(payload));
  try {
    const response = await fetch(`${AUTH_API_BASE}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (response.ok) {
      const result = await response.json();
      console.log("Registrazione avvenuta:", result);
      return true;
    } 
    
    const errorBody = await response.json();
    console.error(`Errore registrazione (${response.status}):`, errorBody);
    alert(`Errore registrazione: ${errorBody.message || 'Controlla i dati inseriti.'}`);
    return false;

  } catch (error) {
    console.error("Errore di rete durante la registrazione:", error);
    alert("Errore di rete. Assicurati che il server sia attivo.");
    return false;
  }
}


export async function getPicture(): Promise<string> {
  let endpoint = `${AUTH_API_BASE}/registration/picture`;

  try {
    const response = await fetch(`${endpoint}`, {
      method: "GET",
      headers: getAuthHeaders(), 
    });

    if (response.ok) {
      const result = await response.json();
      return result.pictureUrl as string;
    } 
    
    const errorBody = await response.json();
    console.error(`Errore  (${response.status}):`, errorBody);
    return "";

  } catch (error) {
    console.error("Errore di rete:", error);
    return "";
  }
}


export async function fetchVehicles(): Promise<VehicleOption[]> {
    try {
        const response = await fetch(`${AUTH_API_BASE}/registration/vehicles`);
        if (response.ok) {
            return response.json();
        }
        return [];
    } catch (error) {
        console.error("Errore recupero veicoli:", error);
        return [];
    }
}

export async function loginUser(credentials: LoginDto): Promise<{ success: boolean; data?: LoginResponse; message?: string }> {
  try {
    const response = await fetch(`${AUTH_API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });

    const resultBody = await response.json();

    if (response.ok) {
      return { success: true, data: resultBody as LoginResponse };
    } else {
      return { success: false, message: resultBody.message || "Errore durante il login" };
    }
  } catch (error) {
    console.error("Errore di rete login:", error);
    return { success: false, message: "Errore di connessione al server." };
  }
}

// =============================================================================
// SHOP SERVICES (Porta 8081)
// =============================================================================

// --- ShopKeeper Profile ---

export async function getShopKeeperProfile(): Promise<ShopKeeperInfoDto | null> {
  try {
    const response = await fetch(`${SHOP_API_BASE}/shopkeeper/profile`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (response.ok) return await response.json();
    console.error("Errore fetch profilo:", response.status);
    return null;
  } catch (error) {
    console.error("Network error getProfile:", error);
    return null;
  }
}

export async function updateShopKeeperProfile(profileData: ShopKeeperInfoDto): Promise<ShopKeeperInfoDto | null> {
  try {
    const response = await fetch(`${SHOP_API_BASE}/shopkeeper/profile`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(profileData),
    });

    if (response.ok) return await response.json();
    return null;
  } catch (error) {
    console.error("Network error updateProfile:", error);
    return null;
  }
}

// --- Restaurant Management ---

export async function getMyRestaurant(): Promise<RestaurantDto | null> {
  try {
    const response = await fetch(`${SHOP_API_BASE}/restaurants/my-restaurant`, {
      method: "GET",
      headers: getAuthHeaders(),
    });
    
    if (response.ok) return await response.json();
    return null;
  } catch (error) {
    console.error("Errore getMyRestaurant:", error);
    return null;
  }
}

export async function updateRestaurant(restaurantData: RestaurantDto): Promise<boolean> {
  try {
    const response = await fetch(`${SHOP_API_BASE}/restaurants/update`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(restaurantData),
    });
    return response.ok;
  } catch (error) {
    console.error("Errore updateRestaurant:", error);
    return false;
  }
}

// --- Menu Management ---

export async function createMenu(menuData: MenuDto): Promise<MenuDto | null> {
    try {
        const response = await fetch(`${SHOP_API_BASE}/menu/create`, {
            method: "POST",
            headers: getAuthHeaders(),
            body: JSON.stringify(menuData)
        });
        if(response.ok) return await response.json();
        return null;
    } catch (e) { return null; }
}

export async function addMenuItem(menuId: string, item: MenuItemDto): Promise<MenuDto | null> {
  try {
    const response = await fetch(`${SHOP_API_BASE}/menu/item/add`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ menuId, item }),
    });
    
    if (response.ok) return await response.json();
    
    if (response.status === 409) alert("Un piatto con questo nome esiste già nel menù.");
    return null;
  } catch (error) {
    console.error("Errore addMenuItem:", error);
    return null;
  }
}

export async function updateMenuItem(menuId: string, item: MenuItemDto): Promise<MenuDto | null> {
  try {
    const response = await fetch(`${SHOP_API_BASE}/menu/update/item`, {
      method: "PATCH", 
      headers: getAuthHeaders(),
      body: JSON.stringify({ menuId, item }),
    });

    if (response.ok) return await response.json();
    return null;
  } catch (error) { return null; }
}

export async function deleteMenuItem(menuId: string, itemName: string): Promise<MenuDto | null> {
  try {
    const response = await fetch(`${SHOP_API_BASE}/menu/item/delete`, {
      method: "DELETE",
      headers: getAuthHeaders(),
      body: JSON.stringify({ menuId, itemName }),
    });

    if (response.ok) return await response.json();
    return null;
  } catch (error) { return null; }
}

export async function checkItemNameAvailability(menuId: string, itemName: string): Promise<boolean> {
  try {
    const response = await fetch(`${SHOP_API_BASE}/menu/item/check-name`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ menuId, itemName }),
    });

    if (response.ok) {
      const result: CheckNameResponseDto = await response.json();
      return result.available;
    }
    return false;
  } catch (error) { return false; }
}

export async function fetchMyOrders(): Promise<OrderDto[]> {
  try {
    const response = await fetch(`${RIDER_API_BASE}/rider/order`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (response.ok) {
      const data: ListOrderDto = await response.json();
      return data.orders || [];
    }
    
    return [];
  } catch (error) {
    console.error("Errore fetchMyOrders:", error);
    return [];
  }
}

/**
 * Cerca ordini disponibili nelle vicinanze basandosi sulla posizione.
 * Endpoint: POST /order/getByPosition
 */
export async function fetchOrdersByPosition(lat: number, lng: number): Promise<OrderDto[]> {
  const payload: PositionDto = {
    latitudeRider: lat,
    longitudeRider: lng
  };

  try {
    const response = await fetch(`${RIDER_API_BASE}/order/getByPosition`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload)
    });

    if (response.ok) {
      const data: ListOrderDto = await response.json();
      return data.orders || [];
    }
    return [];
  } catch (error) {
    console.error("Errore fetchOrdersByPosition:", error);
    return [];
  }
}

export async function createOrder(orderData: OrderDto): Promise<boolean> {
  try {
    const token = localStorage.getItem('token');

    const response = await fetch(`${SHOP_API_BASE}/order/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify(orderData)
    });

    return response.ok;
  } catch (error) {
    console.error("Errore invio ordine:", error);
    return false;
  }
}


export async function findNearbyRestaurants(coords: UserCoordinatesDto): Promise<RestaurantDto[]> {
  try {
    const response = await fetch(`${SHOP_API_BASE}/restaurants/nearby`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(coords),
    });

    if (response.ok) {
      return await response.json();
    }
    console.error("Errore fetch nearby:", response.status);
    return [];
  } catch (error) {
    console.error("Errore di rete findNearbyRestaurants:", error);
    return [];
  }
}

export async function getMenuByShopId(shopId: string): Promise<MenuDto | null> {
  try {
    const response = await fetch(`${SHOP_API_BASE}/menu/by-shop/${shopId}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        
      },
    });

    if (response.ok) {
      return await response.json();
    }
    return null;
  } catch (error) {
    console.error("Errore recupero menu:", error);
    return null;
  }
}

export async function getMyOrders(): Promise<OrderDto[]> {
  const token = localStorage.getItem('token');

  try {
    
    const response = await fetch(`${SHOP_API_BASE}/order/my-orders`, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`, 
        "Content-Type": "application/json"
      }
    });

    if (!response.ok) {
        console.error("Errore fetch ordini, status:", response.status);
        return [];
    }
    return await response.json();
  } catch (error) {
    console.error("Errore di rete fetch ordini:", error);
    return [];
  }
}

export async function updateOrderStatus(orderId: string, newStatus: string): Promise<boolean> {
  const token = localStorage.getItem('token');
  const SHOP_API_BASE = "http://localhost:8083"; 
  
  try {
    const response = await fetch(`${SHOP_API_BASE}/order/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
    
      body: JSON.stringify({ 
        id: orderId, 
        orderStatus: newStatus 
      })
    });

    return response.ok;
  } catch (error) {
    console.error("Errore update status:", error);
    return false;
  }
}

export async function getRiderHistory(): Promise<OrderDto[]> {
  try {
    const response = await fetch(`${RIDER_API_BASE}/order/history`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (response.ok) {
     
      const data = await response.json();
      return data.orders || [];
    }
    
    return [];
  } catch (error) {
    console.error("Errore fetchRiderHistory:", error);
    return [];
  }
}

export async function verifyOrderOnBlockchain(orderId: string): Promise<OrderBlockchainDto | null> {
  try {
    const response = await fetch(`${BLOCKCHAIN_API_BASE}/api/blockchain/verify/${orderId}`, {
      method: "GET",
    });

    if (response.ok) {
      return await response.json();
    }
    return null;
  } catch (error) {
    console.error("Errore verifica blockchain:", error);
    return null;
  }
}


export interface BadgeResponseDto {
  level: "BRONZE" | "SILVER" | "GOLD";
  tokenId: string;
  publicUrl: string;
  ipfsUri: string;
  assignedAt: string;
}

export async function getRiderBadges(riderId: string): Promise<BadgeResponseDto[]> {
  try {
    const response = await fetch(`${BLOCKCHAIN_API_BASE}/api/nft/rider-badges`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
       body: JSON.stringify({ riderId }),
       //body: JSON.stringify("RIDER_PRO_95" ),
    });


    if (response.status === 204) {
      return [];
    }

    if (response.ok) {
    
      const text = await response.text();
      if (!text) return []; 
      
      const data = JSON.parse(text);



      return data.badges || [];
    }
    
    return [];
  } catch (error) {
    console.error("Errore fetchRiderBadges:", error);
    return [];
  }
}