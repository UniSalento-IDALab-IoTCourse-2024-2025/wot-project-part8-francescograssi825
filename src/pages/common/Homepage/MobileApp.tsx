import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import mobileLogo from "@/assets/mobileLogo.png";

interface MobileAppProps {
  light: boolean;
}

export function MobileApp({ light }: MobileAppProps) {
  return (
    <section id="join" className="snap-start flex min-h-screen items-center py-24">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-16 px-6 md:grid-cols-12">
        <div className="md:col-span-6">
          <h2 className="text-4xl font-bold leading-tight md:text-6xl">
            Porta SuperCat <br /> in tasca
          </h2>
          <p className="mt-6 text-xl text-white/70">
            Disponibile per Android. Gestisci ordini, traccia le consegne e visualizza i tuoi NFT ovunque tu sia.
          </p>
          
          <div className="mt-10 flex flex-wrap gap-4">
            <Button 
              size="lg" 
              className={`h-14 px-8 text-lg text-black hover:opacity-90 ${
                light ? "bg-gradient-to-r from-amber-400 to-orange-500" : "bg-gradient-to-r from-violet-500 to-cyan-400"
              }`}
              asChild
            >
              <a href="https://play.google.com" target="_blank" rel="noreferrer">Scarica App</a>
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="h-14 border-white/20 bg-transparent px-8 text-lg text-white hover:bg-white/10 hover:text-white"
              asChild
            >
              <a href="/signup">Registrati Web</a>
            </Button>
          </div>
        </div>

        <motion.div 
          className="flex justify-center md:col-span-6 md:justify-end"
          animate={{ y: [0, -15, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="relative">
             <div className={`absolute inset-0 blur-3xl ${light ? "bg-orange-500/30" : "bg-cyan-500/30"}`} />
             <img 
               src={mobileLogo} 
               alt="App Preview" 
               className="relative z-10 h-[500px] w-auto rounded-[2.5rem] border-4 border-white/10 object-cover shadow-2xl" 
             />
          </div>
        </motion.div>
      </div>
    </section>
  );
}