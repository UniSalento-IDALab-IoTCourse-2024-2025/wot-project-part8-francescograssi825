import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Navbar } from "./Navbar";
import { HeroSection } from "./HeroSection";
import { HowItWorks } from "./HowItWorks";
import { Web3Features } from "./Web3Features";
import { MobileApp } from "./MobileApp";

export default function SuperCatLanding() {
  const [light, setLight] = useState(false);
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();


  useEffect(() => {
    if (isAuthenticated && user) {
      switch (user.role) {
        case "ADMIN":
        case "SUPER":
          navigate("/admin/dashboard", { replace: true });
          break;
        case "SHOPKEEPER":
          navigate("/shopkeeper/dashboard", { replace: true });
          break;
        case "RIDER":
          navigate("/rider/dashboard", { replace: true });
          break;
        case "USER":
          navigate("/user/dashboard", { replace: true });
          break;
        default:
          break;
      }
    }
  }, [isAuthenticated, user, navigate]);

  // Gestione tema chiaro/scuro
  useEffect(() => {
    const root = document.documentElement;
    if (light) root.classList.add("light-supercat");
    else root.classList.remove("light-supercat");
  }, [light]);

  
  if (isAuthenticated && user) return null;

  return (
    <div className="relative h-screen overflow-y-auto scroll-smooth bg-[#0b1020] text-white snap-y snap-mandatory">
      
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className={`absolute -left-[10%] -top-[10%] h-[40rem] w-[40rem] rounded-full opacity-30 blur-[100px] transition-colors duration-700 ${
          light ? "bg-amber-400" : "bg-violet-600"
        }`} />
        <div className={`absolute -bottom-[10%] -right-[10%] h-[40rem] w-[40rem] rounded-full opacity-30 blur-[100px] transition-colors duration-700 ${
          light ? "bg-orange-500" : "bg-cyan-500"
        }`} />
      </div>

      <Navbar light={light} setLight={setLight} />
      
      <main>
        <HeroSection light={light} />
        <HowItWorks light={light} />
        <Web3Features light={light} />
        <MobileApp light={light} />
      </main>

      <footer className="snap-end border-t border-white/10 bg-[#0b1020] py-8 text-center text-sm text-white/40">
        <p>&copy; {new Date().getFullYear()} SuperCat Snacks. Tutti i diritti riservati.</p>
      </footer>
    </div>
  );
}