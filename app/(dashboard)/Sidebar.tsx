"use client";
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  X, User, Building, Settings, LogOut, ArrowLeft, Save, 
  ShieldCheck, CreditCard, Users, Bell, Globe, Camera, Smartphone 
} from 'lucide-react';

export default function Sidebar() {
  const router = useRouter();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("main"); 

  const closeProfile = () => {
    setIsProfileOpen(false);
    setActiveTab("main");
  };

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    router.push('/login');
  };

  return (
    <>
      <aside className="w-64 bg-neutral-950 border-r border-neutral-800 p-6 flex flex-col min-h-screen shrink-0">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center font-bold text-xl shadow-lg shadow-purple-900/50 text-white">C</div>
          <h1 className="text-2xl font-bold tracking-wide text-white">Connect It</h1>
        </div>
        
        <nav className="flex-1">
          <ul className="space-y-2 text-sm font-medium text-neutral-400">
            <li><Link href="/" className="flex items-center gap-3 p-3 rounded-lg hover:bg-neutral-800 hover:text-purple-400 transition-all">Panel General</Link></li>
            <li><Link href="/mensajes" className="flex items-center gap-3 p-3 rounded-lg hover:bg-neutral-800 hover:text-purple-400 transition-all">Bandeja de Mensajes</Link></li>
            <li><Link href="/vacantes" className="flex items-center gap-3 p-3 rounded-lg hover:bg-neutral-800 hover:text-purple-400 transition-all">Gestión de Vacantes</Link></li>
            <li><Link href="/campanas" className="flex items-center gap-3 p-3 rounded-lg hover:bg-neutral-800 hover:text-purple-400 transition-all">Campañas y Publicidad</Link></li>
          </ul>
        </nav>

        <div className="mt-auto pt-6 border-t border-neutral-800">
          <div onClick={() => setIsProfileOpen(true)} className="flex items-center gap-3 p-3 hover:bg-neutral-800 rounded-lg transition-colors cursor-pointer group">
            <div className="w-10 h-10 bg-neutral-800 rounded-full border border-neutral-700 flex items-center justify-center font-bold text-neutral-300 group-hover:border-purple-500">ES</div>
            <div>
              <p className="text-sm font-medium text-white">Empresa S.A.</p>
              <p className="text-xs text-neutral-500">Plan Premium</p>
            </div>
          </div>
        </div>
      </aside>

      {/* MODAL DE PERFIL ROBUSTO */}
      {isProfileOpen && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm p-4">
          <div className="bg-neutral-800 border border-neutral-700 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in duration-200 flex flex-col max-h-[90vh]">
            
            {/* Cabecera dinámica */}
            <div className="p-6 border-b border-neutral-700 flex justify-between items-center bg-neutral-900/50 text-white shrink-0">
              <div className="flex items-center gap-3">
                {activeTab !== "main" && (
                  <button onClick={() => setActiveTab("main")} className="p-1 hover:bg-neutral-700 rounded-full transition-colors">
                    <ArrowLeft className="w-5 h-5 text-purple-400" />
                  </button>
                )}
                <h3 className="font-bold text-lg">
                  {activeTab === "main" ? "Mi Perfil" : 
                   activeTab === "editar" ? "Información Personal" : 
                   activeTab === "empresa" ? "Perfil Corporativo" : 
                   activeTab === "equipo" ? "Gestión de Equipo" :
                   activeTab === "facturacion" ? "Facturación y Planes" : "Seguridad y Ajustes"}
                </h3>
              </div>
              <button onClick={closeProfile} className="text-neutral-500 hover:text-white transition-colors"><X className="w-6 h-6" /></button>
            </div>

            {/* Contenedor con scroll interno */}
            <div className="p-6 overflow-y-auto">
              
              {/* --- VISTA 1: MENÚ PRINCIPAL --- */}
              {activeTab === "main" && (
                <div className="space-y-3">
                  <div className="flex items-center gap-4 mb-6 p-4 bg-neutral-900/30 rounded-xl border border-neutral-700">
                    <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center text-2xl font-bold text-white relative group cursor-pointer">
                      ES
                      <div className="absolute inset-0 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        <Camera className="w-6 h-6 text-white" />
                      </div>
                    </div>
                    <div>
                      <p className="font-bold text-white text-lg">Empresa S.A. de C.V.</p>
                      <p className="text-sm text-neutral-400">ID Socio: #882910 • Cuenta Administrador</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-2">
                    <ProfileButton icon={<User />} label="Información Personal" desc="Tus datos de acceso y contacto" onClick={() => setActiveTab("editar")} />
                    <ProfileButton icon={<Building />} label="Perfil Corporativo" desc="Dirección, rubro y detalles legales" onClick={() => setActiveTab("empresa")} />
                    <ProfileButton icon={<Users />} label="Gestión de Equipo" desc="Invita reclutadores y asigna roles" onClick={() => setActiveTab("equipo")} />
                    <ProfileButton icon={<CreditCard />} label="Facturación y Planes" desc="Métodos de pago e historial" onClick={() => setActiveTab("facturacion")} />
                    <ProfileButton icon={<Settings />} label="Seguridad y Ajustes" desc="Contraseñas, 2FA y notificaciones" onClick={() => setActiveTab("config")} />
                  </div>
                  
                  <button onClick={handleLogout} className="w-full mt-6 flex items-center justify-center gap-2 p-3 text-red-400 bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 rounded-xl transition-colors font-bold text-sm">
                    <LogOut className="w-4 h-4" /> Cerrar Sesión Segura
                  </button>
                </div>
              )}

              {/* --- VISTA 2: EDITAR PERSONAL --- */}
              {activeTab === "editar" && (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 gap-4">
                    <InputGroup label="Nombres" placeholder="Ej. Juan Carlos" />
                    <InputGroup label="Apellidos" placeholder="Ej. Pérez" />
                  </div>
                  <InputGroup label="Correo Electrónico" placeholder="juan@empresa.com" icon={<Globe className="w-4 h-4" />} />
                  <InputGroup label="Teléfono Directo" placeholder="+503 7000-0000" icon={<Smartphone className="w-4 h-4" />} />
                  <div>
                    <label className="block text-xs font-bold text-neutral-500 uppercase mb-1 ml-1">Rol en la Plataforma</label>
                    <select className="w-full bg-neutral-900 border border-neutral-700 rounded-xl p-3 text-white outline-none focus:border-purple-500 transition-colors">
                      <option>Propietario / CEO</option>
                      <option>Director de RRHH</option>
                      <option>Reclutador Senior</option>
                    </select>
                  </div>
                  <button onClick={() => setActiveTab("main")} className="w-full bg-purple-600 text-white p-3.5 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-purple-700 mt-4">
                    <Save className="w-4 h-4" /> Guardar Cambios Personales
                  </button>
                </div>
              )}

              {/* --- VISTA 3: EMPRESA --- */}
              {activeTab === "empresa" && (
                <div className="space-y-5">
                  <InputGroup label="Razón Social Completa" placeholder="Ej. Soluciones Tecnológicas S.A. de C.V." />
                  <div className="grid grid-cols-2 gap-4">
                    <InputGroup label="NIT / Registro Fiscal" placeholder="0000-000000-000-0" />
                    <InputGroup label="Tamaño de Empresa" placeholder="Ej. 50-200 empleados" />
                  </div>
                  <InputGroup label="Dirección Operativa" placeholder="Ej. Blvd. del Ejército, Soyapango, San Salvador" />
                  <InputGroup label="Sitio Web Corporativo" placeholder="https://www.tuempresa.com" />
                  <button onClick={() => setActiveTab("main")} className="w-full bg-purple-600 text-white p-3.5 rounded-xl font-bold hover:bg-purple-700 mt-4">
                    Actualizar Perfil Corporativo
                  </button>
                </div>
              )}

              {/* --- VISTA 4: EQUIPO (Mockup) --- */}
              {activeTab === "equipo" && (
                <div className="space-y-5">
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-sm text-neutral-400">Usuarios con acceso a tu panel.</p>
                    <button className="text-xs font-bold bg-purple-600/20 text-purple-400 px-3 py-1.5 rounded-lg hover:bg-purple-600/30">+ Invitar</button>
                  </div>
                  <div className="space-y-3">
                    <div className="bg-neutral-900/50 p-3 rounded-xl border border-neutral-700 flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-xs font-bold text-white">TÚ</div>
                        <div><p className="text-sm font-bold text-white">Tú (Propietario)</p><p className="text-xs text-neutral-500">juan@empresa.com</p></div>
                      </div>
                    </div>
                    <div className="bg-neutral-900/50 p-3 rounded-xl border border-neutral-700 flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-neutral-700 rounded-full flex items-center justify-center text-xs font-bold text-white">MR</div>
                        <div><p className="text-sm font-bold text-white">María Reyes</p><p className="text-xs text-neutral-500">Reclutadora</p></div>
                      </div>
                      <button className="text-xs text-red-400 hover:underline">Remover</button>
                    </div>
                  </div>
                </div>
              )}

              {/* --- VISTA 5: FACTURACIÓN --- */}
              {activeTab === "facturacion" && (
                <div className="space-y-5">
                  <div className="bg-gradient-to-br from-purple-900/40 to-neutral-900 p-5 rounded-xl border border-purple-500/30">
                    <p className="text-xs text-purple-400 font-bold uppercase mb-1">Plan Actual</p>
                    <p className="text-2xl font-bold text-white mb-2">Connect Premium</p>
                    <p className="text-sm text-neutral-400 mb-4">Próximo cobro: $49.99 el 1 de Mayo, 2026</p>
                    <button className="bg-white text-black text-sm font-bold px-4 py-2 rounded-lg hover:bg-neutral-200">Gestionar Plan</button>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white mb-3">Método de Pago</p>
                    <div className="flex items-center gap-3 bg-neutral-900 border border-neutral-700 p-3 rounded-xl">
                      <CreditCard className="text-neutral-400 w-5 h-5" />
                      <p className="text-sm text-white flex-1">Visa terminada en •••• 4242</p>
                      <button className="text-xs text-purple-400 font-bold">Editar</button>
                    </div>
                  </div>
                </div>
              )}

              {/* --- VISTA 6: CONFIGURACIÓN --- */}
              {activeTab === "config" && (
                <div className="space-y-4">
                  <ToggleSetting icon={<ShieldCheck />} title="Verificación de Dos Pasos (2FA)" desc="Requiere un código SMS para iniciar sesión." active={true} />
                  <ToggleSetting icon={<Bell />} title="Notificaciones por Correo" desc="Recibe alertas de nuevos candidatos y mensajes." active={true} />
                  <ToggleSetting icon={<Globe />} title="Perfil Público de Empresa" desc="Permite que los candidatos vean tu página de empresa." active={false} />
                  <div className="pt-4 mt-4 border-t border-neutral-700">
                    <button className="text-sm text-neutral-400 hover:text-white transition-colors border border-neutral-700 px-4 py-2 rounded-lg w-full">Cambiar Contraseña</button>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}
    </>
  );
}

// Sub-componentes para limpiar el código
function ProfileButton({ icon, label, desc, onClick }: any) {
  return (
    <button onClick={onClick} className="w-full flex items-center justify-between p-4 bg-neutral-900/20 hover:bg-neutral-800 border border-neutral-800 rounded-xl transition-all group text-left">
      <div className="flex items-center gap-4">
        <div className="p-2 bg-neutral-800 rounded-lg text-neutral-400 group-hover:text-purple-400 group-hover:bg-purple-500/10 transition-colors">
          {icon}
        </div>
        <div>
          <p className="text-sm font-bold text-white group-hover:text-purple-400 transition-colors">{label}</p>
          <p className="text-xs text-neutral-500 mt-0.5">{desc}</p>
        </div>
      </div>
      <ArrowLeft className="w-5 h-5 rotate-180 text-neutral-600 group-hover:text-purple-400 transition-colors" />
    </button>
  );
}

function InputGroup({ label, placeholder, icon }: any) {
  return (
    <div>
      <label className="block text-xs font-bold text-neutral-500 uppercase mb-1.5 ml-1">{label}</label>
      <div className="relative">
        {icon && <div className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500">{icon}</div>}
        <input 
          type="text" 
          placeholder={placeholder} 
          className={`w-full bg-neutral-900 border border-neutral-700 rounded-xl py-2.5 ${icon ? 'pl-10' : 'pl-3'} pr-3 text-white outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all text-sm`} 
        />
      </div>
    </div>
  );
}

function ToggleSetting({ icon, title, desc, active }: any) {
  return (
    <div className="flex items-center justify-between p-4 bg-neutral-900/50 rounded-xl border border-neutral-700">
      <div className="flex items-start gap-3 flex-1 pr-4">
        <div className="mt-0.5 text-neutral-400">{icon}</div>
        <div>
          <p className="text-sm font-bold text-white">{title}</p>
          <p className="text-xs text-neutral-500 mt-0.5 leading-relaxed">{desc}</p>
        </div>
      </div>
      <div className={`w-11 h-6 rounded-full relative cursor-pointer transition-colors ${active ? 'bg-purple-600' : 'bg-neutral-600'}`}>
        <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${active ? 'right-0.5' : 'left-0.5'}`}></div>
      </div>
    </div>
  );
}