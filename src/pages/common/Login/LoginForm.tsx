import * as React from "react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Loader2, AlertCircle } from "lucide-react";
import { loginUser } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import type { UserRole } from "@/types/auth";

export function LoginForm({ className, ...props }: React.ComponentProps<"form">) {
  const [isLoading, setIsLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const navigate = useNavigate();
  const { login } = useAuth();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);

    const formData = new FormData(e.currentTarget);
    const username = formData.get("username") as string;
    const password = formData.get("password") as string;

    if (!username || !password) {
      setErrorMessage("Inserisci username e password.");
      setIsLoading(false);
      return;
    }

    try {
      // Chiamata all'API
      const result = await loginUser({ username, password });

      if (result.success && result.data) {
        // Casting esplicito del ruolo per sicurezza sui tipi
        const role = result.data.role as UserRole;
        
        // Salva token e ruolo nel Context/LocalStorage
        login(result.data.jwt, role);

        // Reindirizzamento in base al ruolo
        switch (role) {
          case "ADMIN":
          case "SUPER": // Gestione anche del SuperUser se previsto
            navigate("/admin/dashboard");
            break;
          case "SHOPKEEPER":
            navigate("/shopkeeper/dashboard");
            break;
          case "RIDER":
            navigate("/rider/dashboard");
            break;
          case "USER":
            navigate("/user/dashboard");
            break;
          default:
            navigate("/");
            break;
        }
      } else {
        setErrorMessage(result.message || "Credenziali non valide");
      }
    } catch (error) {
      console.error("Errore login:", error);
      setErrorMessage("Si è verificato un errore imprevisto. Riprova.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form className={cn("flex flex-col gap-6", className)} onSubmit={onSubmit} {...props}>
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Accedi al tuo account</h1>
          <p className="text-sm text-muted-foreground text-balance">
            Inserisci le tue credenziali per entrare in SuperCat Snacks
          </p>
        </div>

        {/* Messaggio di errore */}
        {errorMessage && (
          <div className="flex items-center gap-2 rounded-md bg-destructive/15 p-3 text-sm text-destructive">
            <AlertCircle className="h-4 w-4" />
            {errorMessage}
          </div>
        )}

        <Field>
          <FieldLabel htmlFor="username">Username</FieldLabel>
          <Input 
            id="username" 
            name="username" 
            type="text" 
            placeholder="Il tuo username" 
            required 
            autoComplete="username"
          />
        </Field>

        <Field>
          <div className="flex items-center">
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <a
              href="/forgot-password"
              className="ml-auto text-sm underline-offset-4 hover:underline"
            >
              Password dimenticata?
            </a>
          </div>
          <Input 
            id="password" 
            name="password" 
            type="password" 
            required 
            autoComplete="current-password"
          />
        </Field>

        <Field>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Login
          </Button>
        </Field>
        
        <Field>
          <FieldDescription className="text-center">
            Non hai un account?{" "}
            <a href="/signup" className="text-primary underline underline-offset-4">
              Registrati
            </a>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  );
}