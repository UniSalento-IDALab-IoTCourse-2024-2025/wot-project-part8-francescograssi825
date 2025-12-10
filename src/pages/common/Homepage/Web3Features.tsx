import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Coins, ShieldCheck, Sparkles } from "lucide-react";

interface Web3FeaturesProps {
  light: boolean;
}

export function Web3Features({ light }: Web3FeaturesProps) {
  return (
    <section id="web3" className="snap-start py-24">
      <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-tr px-6 py-20 ${
        light ? "from-amber-900/20 to-orange-900/10" : "from-violet-900/20 to-cyan-900/10"
      }`}>
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h2 className="text-4xl font-bold md:text-5xl">Blockchain & NFT</h2>
              <p className="mt-4 text-xl text-white/80">Il tuo impegno ha valore. Trasformiamo la fiducia in asset digitali verificabili.</p>
            </div>
            <Badge variant="outline" className="border-white/20 px-3 py-1 text-sm text-white">Web3 Ready</Badge>
          </div>

          <div className="mt-16 grid gap-10 md:grid-cols-3">
            {[
              { icon: Coins, title: "NFT Rewards", text: "Colleziona badge unici per le tue consegne e sblocca sconti esclusivi." },
              { icon: ShieldCheck, title: "Trasparenza", text: "Ogni step è registrato on-chain per garantire la massima fiducia." },
              { icon: Sparkles, title: "Livelli", text: "Sali di livello e ottieni vantaggi reali sulla piattaforma." }
            ].map((item, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="rounded-2xl border border-white/5 bg-white/5 p-8 backdrop-blur-sm"
              >
                <item.icon className="mb-4 h-10 w-10 text-white/90" />
                <h3 className="mb-2 text-xl font-bold">{item.title}</h3>
                <p className="text-white/60">{item.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}