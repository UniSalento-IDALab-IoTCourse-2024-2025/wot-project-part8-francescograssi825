import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, ShieldCheck, Bike, Sparkles } from "lucide-react";
import SuperCatLogo from "@/assets/Supercat _preview_rev_1.png";

interface HeroSectionProps {
  light: boolean;
}

export function HeroSection({ light }: HeroSectionProps) {
  return (
    <section id="hero" className="relative min-h-screen snap-start pt-20">
      <div className="mx-auto grid min-h-[calc(100vh-80px)] max-w-7xl grid-cols-1 items-center gap-12 px-6 py-12 md:grid-cols-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          whileInView={{ opacity: 1, y: 0 }} 
          viewport={{ once: true }} 
          transition={{ duration: 0.5 }} 
          className="md:col-span-7"
        >
          <h1 className="text-5xl font-extrabold leading-tight tracking-tight md:text-7xl">
            Consegne che volano, <br />
            <span className={`bg-clip-text text-transparent ${
              light ? "bg-gradient-to-r from-amber-300 to-orange-200" : "bg-gradient-to-r from-violet-400 to-cyan-300"
            }`}>
              gusti che restano
            </span>
          </h1>
          
          <div className="mt-10 flex flex-wrap gap-4">
            <Button 
              size="lg" 
              className={`h-14 px-8 text-lg font-medium text-black hover:opacity-90 ${
                light ? "bg-gradient-to-r from-amber-400 to-orange-500" : "bg-gradient-to-r from-violet-500 to-cyan-400"
              }`} 
              asChild
            >
              <a href="/signup">Inizia ora <ArrowRight className="ml-2 h-5 w-5" /></a>
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="h-14 border-white/20 bg-transparent px-8 text-lg text-white hover:bg-white/10 hover:text-white" 
              asChild
            >
              <a href="/login">Ho già un account</a>
            </Button>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-6 text-sm font-medium text-white/60">
            <span className="flex items-center gap-2"><ShieldCheck className="h-5 w-5" /> Pagamenti sicuri</span>
            <span className="flex items-center gap-2"><Bike className="h-5 w-5" /> Real-time tracking</span>
            <span className="flex items-center gap-2"><Sparkles className="h-5 w-5" /> NFT Rewards</span>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }} 
          whileInView={{ opacity: 1, scale: 1 }} 
          viewport={{ once: true }} 
          transition={{ duration: 0.5 }} 
          className="flex justify-center md:col-span-5 md:justify-end"
        >
          <div className="relative z-10">
            <div className={`absolute -inset-10 -z-10 rounded-full blur-[80px] transition-colors duration-700 ${
              light ? "bg-amber-500/20" : "bg-violet-500/20"
            }`} />
            <img src={SuperCatLogo} alt="Hero" className="h-64 w-auto drop-shadow-2xl md:h-[28rem]" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}