// src/app/page.tsx
"use client"; // Necesario para que funcionen los clics y ventanas emergentes
import { useState } from 'react';
import Link from 'next/link';
import { BriefcaseBusiness, Users, CalendarDays, BarChart3, Clock3, X } from 'lucide-react';

export default function Dashboard() {
  // Estado para controlar si la ventana emergente está abierta o cerrada
  const [isModalOpen, setIsModalOpen] = useState(false);

  const aplicacionesRecientes = [
    { id: 1, nombre: "Ana García", iniciales: "AG", puesto: "Desarrolladora Frontend", fecha: "Hace 2h", estado: "Nuevo" },
    { id: 2, nombre: "Carlos Ruiz", iniciales: "CR", puesto: "Diseñador UI/UX", fecha: "Hace 5h", estado: "Revisando" },
    { id: 3, nombre: "Sofía Martínez", iniciales: "SM", puesto: "Gerente de Marketing", fecha: "Ayer", estado: "Entrevista" },
    { id: 4, nombre: "Roberto Gómez", iniciales: "RG", puesto: "Analista de Datos", fecha: "Ayer", estado: "Revisando" },
  ];

  const vacantesDestacadas = [
    { id: 1, titulo: "Desarrollador Senior", progreso: 75, candidatos: 24, dias: 12 },
    { id: 2, titulo: "Especialista en SEO", progreso: 30, candidatos: 8, dias: 5 },
    { id: 3, titulo: "Líder de Ventas", progreso: 90, candidatos: 41, dias: 20 },
  ];

  return (
    <main className="p-10 min-h-screen bg-neutral-900 text-white font-sans relative">
      <header className="flex justify-between items-center mb-10 pb-6 border-b border-neutral-700">
        <div>
          <h2 className="text-3xl font-semibold">Bienvenido, Empresa S.A.</h2>
          <p className="text-neutral-400 mt-1">Este es tu resumen ejecutivo de talento (Datos Simulados).</p>
        </div>
        {/* Botón que abre el Modal */}
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-purple-600 text-white px-5 py-2.5 rounded-lg shadow hover:bg-purple-700 font-medium transition-colors"
        >
          + Publicar Nueva Vacante
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        <MetricCard title="Candidatos Nuevos" value="24" change="+15%" icon={<Users className="w-6 h-6 text-purple-400" />} />
        <MetricCard title="Vacantes Activas" value="3" change="0" icon={<BriefcaseBusiness className="w-6 h-6 text-purple-400" />} />
        <MetricCard title="Entrevistas Esta Semana" value="7" change="+3" icon={<CalendarDays className="w-6 h-6 text-purple-400" />} />
        <MetricCard title="Gasto Publicitario" value="$150.00" change="$0" icon={<BarChart3 className="w-6 h-6 text-purple-400" />} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 bg-neutral-800 p-6 rounded-2xl shadow-lg border border-neutral-700">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-medium">Solicitudes Recientes</h3>
            {/* Botón conectado a la ruta de vacantes */}
            <Link href="/vacantes" className="text-purple-400 cursor-pointer text-sm hover:underline">
              Ver todo
            </Link>
          </div>
          <div className="space-y-4">
            {aplicacionesRecientes.map(app => (
              <div key={app.id} className="flex items-center gap-4 bg-neutral-700/50 p-4 rounded-xl border border-neutral-600 hover:border-purple-500 transition-colors cursor-pointer">
                <div className="w-12 h-12 bg-purple-900 text-purple-200 rounded-full flex items-center justify-center font-bold text-lg border border-purple-500">{app.iniciales}</div>
                <div className="flex-1">
                  <p className="font-medium">{app.nombre}</p>
                  <p className="text-sm text-neutral-400">Puesto: {app.puesto}</p>
                </div>
                <div className="text-right flex items-center gap-4">
                  <div className="flex items-center gap-1.5 text-xs text-neutral-400">
                    <Clock3 className="w-3.5 h-3.5" />
                    {app.fecha}
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${app.estado === 'Nuevo' ? 'bg-purple-900/50 text-purple-200 border border-purple-500' : 'bg-neutral-600 text-neutral-100'}`}>
                    {app.estado}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-neutral-800 p-6 rounded-2xl shadow-lg border border-neutral-700">
          <h3 className="text-xl font-medium mb-6">Estado de Vacantes</h3>
          <div className="space-y-6">
            {vacantesDestacadas.map(vac => (
              <div key={vac.id}>
                <div className="flex justify-between items-center mb-2">
                  <p className="font-medium">{vac.titulo}</p>
                  <p className="text-xs text-neutral-400">Hace {vac.dias} días</p>
                </div>
                <div className="w-full bg-neutral-700 rounded-full h-2.5 mb-2 relative">
                  <div className="bg-purple-600 h-2.5 rounded-full" style={{ width: `${vac.progreso}%` }}></div>
                </div>
                <p className="text-sm text-neutral-400">{vac.progreso}% cubierto • {vac.candidatos} candidatos</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Ventana Emergente (Modal) para Nueva Vacante */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-neutral-800 border border-neutral-700 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center p-6 border-b border-neutral-700">
              <h3 className="text-xl font-semibold">Crear Nueva Vacante</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-neutral-400 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Título del puesto</label>
                <input type="text" placeholder="Ej. Desarrollador Fullstack" className="w-full bg-neutral-900 border border-neutral-700 rounded-lg p-3 text-white focus:outline-none focus:border-purple-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-1">Modalidad</label>
                  <select className="w-full bg-neutral-900 border border-neutral-700 rounded-lg p-3 text-white focus:outline-none focus:border-purple-500">
                    <option>Remoto</option>
                    <option>Híbrido</option>
                    <option>Presencial</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-1">Salario (Opcional)</label>
                  <input type="text" placeholder="Ej. $1,500" className="w-full bg-neutral-900 border border-neutral-700 rounded-lg p-3 text-white focus:outline-none focus:border-purple-500" />
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-neutral-700 flex justify-end gap-3 bg-neutral-800/50">
              <button onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-lg font-medium text-neutral-300 hover:bg-neutral-700 transition-colors">
                Cancelar
              </button>
              <button onClick={() => setIsModalOpen(false)} className="bg-purple-600 text-white px-5 py-2.5 rounded-lg shadow hover:bg-purple-700 font-medium transition-colors">
                Publicar Ahora
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function MetricCard({ title, value, change, icon }) {
  const isPositiveChange = change.startsWith('+');
  return (
    <div className="bg-neutral-800 p-6 rounded-2xl shadow-lg border-l-4 border-l-purple-600 border border-neutral-700 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-neutral-400 text-sm font-medium uppercase tracking-wider">{title}</h4>
        {icon}
      </div>
      <div className="flex items-end justify-between">
        <p className="text-4xl font-bold text-white">{value}</p>
        {change !== '0' && (
          <span className={`text-sm font-medium ${isPositiveChange ? 'text-green-400' : 'text-neutral-500'}`}>
            {change}
          </span>
        )}
      </div>
    </div>
  );
}