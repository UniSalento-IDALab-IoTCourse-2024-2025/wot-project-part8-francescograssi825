import { Button } from "@/components/ui/button";
import { ShieldAlert } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function UnauthorizedPage() {
  const navigate = useNavigate();

  return (
    <div className="flex h-screen flex-col items-center justify-center gap-4 bg-background text-foreground">
      <ShieldAlert className="h-20 w-20 text-destructive" />
      <h1 className="text-3xl font-bold">Accesso Negato</h1>
      <p className="text-muted-foreground">
        Non hai i permessi necessari per visualizzare questa pagina.
      </p>
      <div className="flex gap-4">
        <Button variant="outline" onClick={() => navigate(-1)}>
          Torna indietro
        </Button>
        <Button onClick={() => navigate("/")}>
          Torna alla Home
        </Button>
      </div>
    </div>
  );
}