// src/app/vacantes/[id]/page.tsx
"use client";
import { ArrowLeft, Mail, Phone, FileText, CheckCircle2, Clock, UserX } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

export default function DetalleVacante() {
  const { id } = useParams();

  // Datos simulados de candidatos para esta vacante específica
  const candidatos = [
    { id: 101, nombre: "Ana García", puesto: "Frontend", fase: "Entrevista", email: "ana.g@email.com", iniciales: "AG" },
    { id: 102, nombre: "Roberto Gómez", puesto: "Frontend", fase: "Nuevo", email: "roberto.go@email.com", iniciales: "RG" },
    { id: 103, nombre: "Lucía Fernández", puesto: "Frontend", fase: "Prueba Técnica", email: "lulu.fer@email.com", iniciales: "LF" },
    { id: 104, nombre: "Marcos Peña", puesto: "Frontend", fase: "Rechazado", email: "m.pena@email.com", iniciales: "MP" },
  ];

  return (
    <main className="p-10 min-h-screen bg-neutral-900 text-white font-sans">
      
      {/* Botón de Regresar */}
      <Link href="/vacantes" className="flex items-center gap-2 text-neutral-400 hover:text-purple-400 transition-colors mb-6 w-fit">
        <ArrowLeft className="w-4 h-4" />
        Regresar a Vacantes
      </Link>

      <header className="flex justify-between items-end mb-10 pb-6 border-b border-neutral-700">
        <div>
          <span className="text-purple-400 text-sm font-bold uppercase tracking-widest">ID Vacante: #{id}</span>
          <h2 className="text-3xl font-semibold mt-1">Candidatos: Desarrollador Frontend</h2>
          <p className="text-neutral-400 mt-1">Gestiona el progreso de los aspirantes en el flujo de selección.</p>
        </div>
        <div className="flex gap-3">
          <div className="bg-neutral-800 border border-neutral-700 px-4 py-2 rounded-lg text-sm text-neutral-300">
            Total: <span className="text-white font-bold">{candidatos.length}</span>
          </div>
        </div>
      </header>

      {/* Lista de Postulados */}
      <div className="grid grid-cols-1 gap-4">
        {candidatos.map((candi) => (
          <div key={candi.id} className="bg-neutral-800 border border-neutral-700 p-5 rounded-2xl flex items-center justify-between hover:border-purple-500/50 transition-all group">
            
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 bg-purple-900/30 text-purple-400 rounded-full flex items-center justify-center font-bold text-xl border border-purple-500/20">
                {candi.iniciales}
              </div>
              <div>
                <h3 className="text-lg font-semibold group-hover:text-purple-400 transition-colors">{candi.nombre}</h3>
                <div className="flex gap-4 mt-1">
                  <span className="flex items-center gap-1.5 text-xs text-neutral-400">
                    <Mail className="w-3.5 h-3.5" /> {candi.email}
                  </span>
                  <span className={`flex items-center gap-1.5 text-xs font-bold px-2 py-0.5 rounded-md 
                    ${candi.fase === 'Nuevo' ? 'text-blue-400 bg-blue-400/10' : 
                      candi.fase === 'Entrevista' ? 'text-purple-400 bg-purple-400/10' : 
                      candi.fase === 'Rechazado' ? 'text-red-400 bg-red-400/10' : 'text-emerald-400 bg-emerald-400/10'}`}>
                    {candi.fase}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button className="p-3 bg-neutral-700/50 hover:bg-neutral-700 rounded-xl text-neutral-300 transition-colors" title="Ver CV">
                <FileText className="w-5 h-5" />
              </button>
              <button className="p-3 bg-neutral-700/50 hover:bg-emerald-900/40 hover:text-emerald-400 rounded-xl text-neutral-300 transition-colors" title="Aceptar / Siguiente Fase">
                <CheckCircle2 className="w-5 h-5" />
              </button>
              <button className="p-3 bg-neutral-700/50 hover:bg-red-900/40 hover:text-red-400 rounded-xl text-neutral-300 transition-colors" title="Descartar">
                <UserX className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}