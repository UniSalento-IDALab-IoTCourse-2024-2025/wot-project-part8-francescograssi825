import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Users, ShieldCheck, Bike, ChevronRight } from "lucide-react";

interface HowItWorksProps {
  light: boolean;
}

export function HowItWorks({ light }: HowItWorksProps) {
  const steps = [
    { id: "01", title: "Registrazione", icon: Users, desc: "Un unico account per Rider, Esercenti e Clienti." },
    { id: "02", title: "Setup", icon: ShieldCheck, desc: "Configura il menù, gli orari o la tua disponibilità in pochi click." },
    { id: "03", title: "Delivery", icon: Bike, desc: "Ordini in tempo reale, tracking preciso e ricompense immediate." },
  ];

  return (
    <section id="how" className="snap-start py-24">
      <div className="mx-auto max-w-7xl px-6">
        <h2 className="text-4xl font-bold md:text-5xl">Come funziona</h2>
        
        <div className="mt-16 grid gap-12 md:grid-cols-12">
          <div className="hidden md:col-span-4 md:block">
            <div className="mx-auto h-full w-px bg-gradient-to-b from-white/5 via-white/20 to-white/5" />
          </div>
          
          <div className="space-y-16 md:col-span-8">
            {steps.map((step) => (
              <motion.div 
                key={step.id}
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="relative pl-4"
              >
                <span className="absolute -left-4 -top-6 select-none text-8xl font-black text-white/5 md:-left-12">
                  {step.id}
                </span>
                <div className="flex gap-6">
                  <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${
                    light ? "bg-gradient-to-br from-amber-400 to-orange-500" : "bg-gradient-to-br from-violet-500 to-cyan-400"
                  }`}>
                    <step.icon className="h-7 w-7 text-black" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold">{step.title}</h3>
                    <p className="mt-2 text-lg text-white/70">{step.desc}</p>
                  </div>
                </div>
              </motion.div>
            ))}
            
            <div className="pt-8">
              <Button 
                className={`h-12 px-8 text-base text-black hover:opacity-90 ${
                  light ? "bg-gradient-to-r from-amber-400 to-orange-500" : "bg-gradient-to-r from-violet-500 to-cyan-400"
                }`}
                asChild
              >
                <a href="/signup">Crea Account <ChevronRight className="ml-2 h-4 w-4" /></a>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}