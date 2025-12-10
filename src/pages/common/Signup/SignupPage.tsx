import * as React from "react";
import { GalleryVerticalEnd, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RolePicker } from "./RolePicker";
import { SignupForm } from "./SignupForm";
import type { UserRole } from "@/types/auth";

export default function SignupPage() {
  const [role, setRole] = React.useState<UserRole | null>(null);

  return (
    <div className="grid h-screen lg:grid-cols-2">
      <div className="flex flex-col gap-8 p-6 md:p-10">
        <div className="flex items-center justify-between">
          <div className="flex justify-center gap-4 md:justify-start">
            <a href="/" className="flex items-center gap-2 font-medium">
              <div className="flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <GalleryVerticalEnd className="size-4" />
              </div>
              SuperCat Snacks
            </a>
          </div>

          {role && (
            <Button variant="ghost" size="sm" onClick={() => setRole(null)}>
              <ArrowLeft className="mr-2 size-4" />
              Cambia ruolo
            </Button>
          )}
        </div>

        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-md">
            {!role ? (
              <RolePicker onPick={setRole} />
            ) : (
              <SignupForm role={role} />
            )}
          </div>
        </div>
      </div>

      <div className="relative hidden overflow-hidden bg-muted lg:block">
        <img
          src="src/assets/ImmagineRegistrazione.png"
          alt="Welcome"
          className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
        />
      </div>
    </div>
  );
}