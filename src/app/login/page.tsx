"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Eye, EyeOff, LogIn } from "lucide-react";

import { AuthShell } from "@/components/layout/AuthShell";
import { Button, ErrorBox, Input } from "@/components/ui";
import { loginCompany, saveSession, wakeUpApi } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Despierta la API mientras el usuario escribe sus credenciales.
  useEffect(() => {
    wakeUpApi();
  }, []);

  async function handleLogin(event: FormEvent) {
    event.preventDefault();
    try {
      setIsLoading(true);
      setErrorMessage("");
      const data = await loginCompany(email.trim(), password);
      saveSession(data.access_token, data.refresh_token);
      // El panel revisa que sea cuenta de empresa.
      router.push("/dashboard");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "No se pudo iniciar sesión. Revisa el correo y la contraseña."
      );
      setIsLoading(false);
    }
  }

  return (
    <AuthShell
      title="Iniciar sesión"
      subtitle="Entra con la cuenta de tu empresa (la misma de Connect Do)."
      footer={
        <>
          ¿Tu empresa aún no tiene cuenta?{" "}
          <Link href="/registro" className="font-semibold text-emerald-400 hover:underline">
            Créala aquí
          </Link>
        </>
      }
    >
      <form onSubmit={handleLogin} className="space-y-4">
        <Input
          label="Correo"
          type="email"
          autoComplete="email"
          placeholder="rrhh@empresa.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <div className="relative">
          <Input
            label="Contraseña"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="pr-11"
            required
          />
          <button
            type="button"
            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            onClick={() => setShowPassword((v) => !v)}
            className="absolute bottom-2.5 right-3 text-slate-500 hover:text-slate-300"
          >
            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        </div>

        {errorMessage && <ErrorBox message={errorMessage} />}

        <Button type="submit" className="w-full py-3" loading={isLoading}>
          <LogIn className="h-4 w-4" /> Entrar al panel
        </Button>
        <p className="text-center text-xs text-slate-500">
          ¿Olvidaste tu contraseña? Recupérala desde la app Connect Do.
        </p>
      </form>
    </AuthShell>
  );
}
