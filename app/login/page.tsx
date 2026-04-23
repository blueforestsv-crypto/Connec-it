"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Mail, Eye, EyeOff, ChevronRight, ShieldCheck, AlertCircle } from 'lucide-react';

export default function Login() {
  const router = useRouter();
  const [mostrarClave, setMostrarClave] = useState(false);
  const [estaCargando, setEstaCargando] = useState(false);
  
  // Variables simples para los datos y errores
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [errorMensaje, setErrorMensaje] = useState("");

  useEffect(() => {
    if (localStorage.getItem("isLoggedIn")) {
      router.push('/');
    }
  }, [router]);

  // Función sencilla para validar antes de enviar
  const validarDatos = () => {
    setErrorMensaje(""); // Limpiamos errores previos
    
    if (!correo.includes("@") || !correo.includes(".")) {
      setErrorMensaje("Por favor ingresa un correo corporativo válido.");
      return false;
    }
    if (clave.length < 6) {
      setErrorMensaje("La contraseña debe tener al menos 6 caracteres.");
      return false;
    }
    return true;
  };

  const procesarLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validarDatos()) {
      return; // Si no pasa la validación, detenemos todo aquí
    }

    setEstaCargando(true);

    // Simulamos la espera del servidor
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Simulamos un error para que veas cómo funciona (puedes borrar este if después)
    if (correo === "error@empresa.com") {
      setErrorMensaje("Credenciales incorrectas. Verifica tu acceso.");
      setEstaCargando(false);
      return;
    }

    localStorage.setItem("isLoggedIn", "true");
    router.push('/');
  };

  return (
    <main className="min-h-screen bg-neutral-950 flex items-center justify-center p-4 relative overflow-hidden">
      
      {/* Fondo decorativo */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-900/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-900/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-[440px] z-10">
        
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-700 rounded-2xl flex items-center justify-center shadow-2xl mb-4 ring-1 ring-white/20">
            <ShieldCheck className="text-white w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Connect It</h1>
          <p className="text-neutral-500 text-sm mt-1 font-medium">Acceso seguro a tu portal</p>
        </div>

        <div className="bg-neutral-900/50 backdrop-blur-xl border border-neutral-800 rounded-3xl p-8 shadow-2xl">
          
          {/* Mensaje de Error Dinámico */}
          {errorMensaje && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-xl flex items-start gap-3 text-red-400">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <p className="text-sm font-medium">{errorMensaje}</p>
            </div>
          )}

          <form onSubmit={procesarLogin} className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest ml-1">Correo de Empresa</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-600 group-focus-within:text-purple-500 transition-colors" />
                <input 
                  type="email" 
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  disabled={estaCargando}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl py-3.5 pl-12 pr-4 text-white focus:border-purple-500 outline-none transition-all disabled:opacity-50"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Contraseña</label>
                <button type="button" className="text-[10px] font-bold text-purple-400 hover:text-purple-300 uppercase">¿Olvidaste la clave?</button>
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-600 group-focus-within:text-purple-500 transition-colors" />
                <input 
                  type={mostrarClave ? "text" : "password"}
                  value={clave}
                  onChange={(e) => setClave(e.target.value)}
                  disabled={estaCargando}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl py-3.5 pl-12 pr-12 text-white focus:border-purple-500 outline-none transition-all disabled:opacity-50"
                />
                <button 
                  type="button"
                  onClick={() => setMostrarClave(!mostrarClave)}
                  disabled={estaCargando}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-600 hover:text-neutral-400 disabled:opacity-50"
                >
                  {mostrarClave ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button 
              disabled={estaCargando}
              className="w-full bg-white text-black font-bold py-4 rounded-xl mt-4 flex items-center justify-center gap-2 hover:bg-neutral-200 transition-all disabled:opacity-50"
            >
              {estaCargando ? (
                <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
              ) : (
                <>Iniciar Sesión <ChevronRight size={18} /></>
              )}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}