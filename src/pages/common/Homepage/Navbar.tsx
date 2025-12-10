import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Moon, Sun } from "lucide-react";
import SuperCatLogo from "@/assets/Supercat _preview_rev_1.png";

interface NavbarProps {
  light: boolean;
  setLight: (val: boolean) => void;
}

export function Navbar({ light, setLight }: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#0b1020]/80 backdrop-blur-md transition-all duration-300">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <div className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-sm transition-colors ${
            light ? "bg-gradient-to-br from-amber-400 to-orange-500" : "bg-gradient-to-br from-violet-500 to-cyan-400"
          }`}>
            <img src={SuperCatLogo} alt="Logo" className="h-6 w-6" />
          </div>
          <span className="text-lg font-bold tracking-tight text-white">SuperCat</span>
          <Badge variant="secondary" className="bg-white/10 text-white hover:bg-white/20">
            Beta
          </Badge>
        </div>

        <nav className="hidden items-center gap-8 md:flex">
          <a href="#how" className="text-sm font-medium text-white/70 transition-colors hover:text-white">Come funziona</a>
          <a href="#web3" className="text-sm font-medium text-white/70 transition-colors hover:text-white">Web3</a>
          <a href="#join" className="text-sm font-medium text-white/70 transition-colors hover:text-white">Download</a>
          
          <Separator orientation="vertical" className="h-6 bg-white/10" />
          
          <div className="flex items-center gap-2">
            <Button variant="ghost" className="text-white hover:bg-white/10 hover:text-white" asChild>
              <a href="/login">Accedi</a>
            </Button>
            <Button 
              className={`text-black transition-opacity hover:opacity-90 ${
                light ? "bg-gradient-to-r from-amber-400 to-orange-500" : "bg-gradient-to-r from-violet-500 to-cyan-400"
              }`} 
              asChild
            >
              <a href="/signup">Registrati</a>
            </Button>
            <Button 
              size="icon" 
              variant="ghost" 
              className="ml-1 text-white hover:bg-white/10 hover:text-white" 
              onClick={() => setLight(!light)}
            >
              {light ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </Button>
          </div>
        </nav>
      </div>
    </header>
  );
}