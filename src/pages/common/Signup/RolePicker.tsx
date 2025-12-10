import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User, Store, Bike } from "lucide-react";
import type { UserRole } from "@/types/auth";

interface RolePickerProps {
  onPick: (r: UserRole) => void;
}

export function RolePicker({ onPick }: RolePickerProps) {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-center text-2xl font-bold">Scegli il tipo di account</h1>
      <p className="text-center text-sm text-muted-foreground">
        Seleziona una delle opzioni per procedere alla registrazione.
      </p>

      <div className="grid gap-3">
        <Card
          className="cursor-pointer transition hover:shadow-md"
          onClick={() => onPick("USER")}
          role="button"
          tabIndex={0}
        >
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <User className="size-5" />
              Cliente
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Acquista, scopri promozioni e colleziona badge.
          </CardContent>
        </Card>

        <Card
          className="cursor-pointer transition hover:shadow-md"
          onClick={() => onPick("SHOPKEEPER")}
          role="button"
          tabIndex={0}
        >
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Store className="size-5" />
              Esercente
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Gestisci la tua attività, crea offerte e verifica ordini.
          </CardContent>
        </Card>

        <Card
          className="cursor-pointer transition hover:shadow-md"
          onClick={() => onPick("RIDER")}
          role="button"
          tabIndex={0}
        >
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Bike className="size-5" />
              Rider
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Iscriviti ed inizia a guadagnare consegnando.
          </CardContent>
        </Card>
      </div>
    </div>
  );
}