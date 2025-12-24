import { 
  LayoutDashboard, 
  ShoppingBag, 
  Utensils, 
  Bike, 
  Users, 
  Settings, 
  ShieldCheck 
} from "lucide-react";
import type { UserRole } from "@/types/auth";


export type NavItem = {
  title: string;
  url: string;
  icon: React.ElementType;
};

// Mappa dei menu per ruolo
export const roleNavItems: Record<UserRole, NavItem[]> = {
  ADMIN: [
    { title: "Dashboard", url: "/admin/dashboard", icon: LayoutDashboard },
    { title: "Utenti", url: "/admin/users", icon: Users },
    { title: "Impostazioni", url: "/admin/settings", icon: Settings },
  ],
  SUPER: [
    { title: "Super Dashboard", url: "/super/dashboard", icon: ShieldCheck },
    { title: "Global Users", url: "/super/users", icon: Users },
  ],
  SHOPKEEPER: [
    { title: "Dashboard", url: "/shopkeeper/dashboard", icon: LayoutDashboard },
    { title: "I Miei Prodotti", url: "/shopkeeper/products", icon: Utensils },
    { title: "Ordini", url: "/shopkeeper/orders", icon: ShoppingBag },
  ],
  RIDER: [
    { title: "Dashboard", url: "/rider/dashboard", icon: LayoutDashboard },
    { title: "Consegne Disponibili", url: "/rider/deliveries", icon: Bike },
    { title: "Storico", url: "/rider/history", icon: ShoppingBag },
  ],
  USER: [
    { title: "Home", url: "/", icon: Utensils },
    { title: "Ordini in Attesa", url: "/orders/live", icon: ShoppingBag },
    { title: "I miei Ordini", url: "/orders", icon: ShoppingBag },
    { title: "Profilo", url: "/profile", icon: Users },
  ],
};