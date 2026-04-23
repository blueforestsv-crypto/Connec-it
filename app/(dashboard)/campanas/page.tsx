"use client";
import { useState } from 'react';
import { TrendingUp, Target, DollarSign, Megaphone, X, Eye, MousePointerClick, BarChart3, Users2, ArrowUpRight, Calendar } from 'lucide-react';

export default function Campanas() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCampana, setSelectedCampana] = useState<any>(null);

  // Estados para el Modal de Impulso
  const [boostVacante, setBoostVacante] = useState("Desarrollador Frontend");
  const [presupuestoDiario, setPresupuestoDiario] = useState(5);
  const [duracionDias, setDuracionDias] = useState(7);

  // Cálculos dinámicos
  const costoTotal = presupuestoDiario * duracionDias;
  const alcanceEstimado = costoTotal * 120; // 120 personas por cada dólar invertido

  const campanasActivas = [
    { id: 1, vacante: "Desarrollador Senior", estado: "Activo", presupuesto: 50, gastado: 32.40, alcance: 4520, clics: 142, cpa: 0.22, ctr: "3.1%" },
    { id: 2, vacante: "Líder de Ventas", estado: "Finalizado", presupuesto: 100, gastado: 100, alcance: 12100, clics: 385, cpa: 0.25, ctr: "3.2%" },
    { id: 3, vacante: "Especialista en SEO", estado: "Pausado", presupuesto: 30, gastado: 12, alcance: 1200, clics: 45, cpa: 0.26, ctr: "3.7%" },
  ];

  const handleActivarCampana = () => {
    // Aquí iría la lógica para guardar en base de datos
    alert(`Campaña activada para ${boostVacante} con un total de $${costoTotal}.`);
    setIsModalOpen(false);
  };

  return (
    <main className="p-10 min-h-screen bg-neutral-900 text-white font-sans relative">
      
      <header className="flex justify-between items-center mb-10 pb-6 border-b border-neutral-700">
        <div>
          <h2 className="text-3xl font-semibold">Centro de Publicidad</h2>
          <p className="text-neutral-400 mt-1">Monitorea el rendimiento de tus anuncios en tiempo real.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-purple-600 text-white px-5 py-2.5 rounded-lg shadow hover:bg-purple-700 font-medium transition-colors flex items-center gap-2"
        >
          <Megaphone className="w-5 h-5" /> Impulsar Vacante
        </button>
      </header>

      {/* Estadísticas Detalladas */}
      {selectedCampana ? (
        <section className="mb-10 animate-in slide-in-from-top duration-300">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-purple-400 flex items-center gap-2">
              <BarChart3 className="w-5 h-5" /> Análisis: {selectedCampana.vacante}
            </h3>
            <button onClick={() => setSelectedCampana(null)} className="text-sm text-neutral-500 hover:text-white underline">Cerrar análisis</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <StatsDetailCard label="CTR (Click-Through Rate)" value={selectedCampana.ctr} desc="Efectividad del anuncio" color="text-blue-400" />
            <StatsDetailCard label="Costo por Clic (CPC)" value={`$${selectedCampana.cpa}`} desc="Promedio por interesado" color="text-emerald-400" />
            <StatsDetailCard label="Conversión Est." value="12%" desc="Candidatos finalizados" color="text-purple-400" />
            <StatsDetailCard label="Frecuencia" value="1.4x" desc="Vistas por usuario" color="text-orange-400" />
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <MetricCard title="Gasto Mensual" value="$144.40" icon={<DollarSign className="w-6 h-6 text-purple-400" />} />
          <MetricCard title="Alcance Total" value="17,820" icon={<Eye className="w-6 h-6 text-purple-400" />} />
          <MetricCard title="Clics Totales" value="572" icon={<MousePointerClick className="w-6 h-6 text-purple-400" />} />
        </div>
      )}

      {/* Tabla de Campañas */}
      <div className="bg-neutral-800 rounded-2xl shadow-lg border border-neutral-700 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-neutral-900/50 border-b border-neutral-700">
              <th className="p-5 text-neutral-400 font-medium text-sm">VACANTE</th>
              <th className="p-5 text-neutral-400 font-medium text-sm text-center">ESTADO</th>
              <th className="p-5 text-neutral-400 font-medium text-sm">INVERSIÓN</th>
              <th className="p-5 text-neutral-400 font-medium text-sm text-right">MÉTRICAS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-700">
            {campanasActivas.map((campana) => (
              <tr 
                key={campana.id} 
                onClick={() => setSelectedCampana(campana)}
                className={`cursor-pointer transition-colors ${selectedCampana?.id === campana.id ? 'bg-purple-900/20' : 'hover:bg-neutral-700/30'}`}
              >
                <td className="p-5 font-medium flex items-center gap-3">
                  <div className="bg-neutral-700 p-2 rounded-lg"><Target className="w-4 h-4 text-purple-400" /></div>
                  {campana.vacante}
                </td>
                <td className="p-5 text-center">
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase border ${campana.estado === 'Activo' ? 'text-emerald-400 border-emerald-500/50 bg-emerald-500/10' : 'text-neutral-500 border-neutral-600 bg-neutral-700/50'}`}>
                    {campana.estado}
                  </span>
                </td>
                <td className="p-5 text-neutral-300">
                  <p className="text-sm font-bold">${campana.gastado} <span className="text-neutral-500 font-normal">/ ${campana.presupuesto}</span></p>
                  <div className="w-32 bg-neutral-700 h-1 rounded-full mt-2 overflow-hidden">
                    <div className="bg-purple-500 h-full" style={{ width: `${(campana.gastado / campana.presupuesto) * 100}%` }}></div>
                  </div>
                </td>
                <td className="p-5 text-right">
                  <div className="flex flex-col items-end">
                    <span className="text-white font-bold flex items-center gap-1">
                      {campana.clics} clics <ArrowUpRight className="w-3 h-3 text-emerald-400" />
                    </span>
                    <span className="text-xs text-neutral-500">{campana.alcance} personas alcanzadas</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal de Impulso Mejorado */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in duration-200">
             
             <div className="p-6 border-b border-neutral-800 flex justify-between items-center bg-neutral-950">
               <div>
                 <h3 className="text-xl font-bold text-white flex items-center gap-2">
                   <Megaphone className="w-5 h-5 text-purple-500" /> Configurar Impulso
                 </h3>
                 <p className="text-xs text-neutral-500 mt-1">Atrae más talento publicando en el feed principal de Connect Do.</p>
               </div>
               <button onClick={() => setIsModalOpen(false)} className="text-neutral-500 hover:text-white transition-colors"><X className="w-6 h-6" /></button>
             </div>

             <div className="p-6 space-y-6">
               
               {/* Selección de Vacante */}
               <div>
                 <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest mb-2">Selecciona la vacante</label>
                 <select 
                   value={boostVacante}
                   onChange={(e) => setBoostVacante(e.target.value)}
                   className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-3.5 text-white outline-none focus:border-purple-500 cursor-pointer"
                 >
                   <option value="Desarrollador Frontend">Desarrollador Frontend</option>
                   <option value="Diseñador UX/UI">Diseñador UX/UI</option>
                   <option value="Gerente de Marketing">Gerente de Marketing</option>
                 </select>
               </div>

               {/* Controles de Presupuesto y Tiempo */}
               <div className="grid grid-cols-2 gap-4">
                 <div>
                   <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest mb-2">Presupuesto Diario</label>
                   <div className="relative">
                     <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                     <input 
                       type="number" 
                       min="1"
                       value={presupuestoDiario}
                       onChange={(e) => setPresupuestoDiario(Number(e.target.value))}
                       className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-3.5 pl-9 text-white outline-none focus:border-purple-500"
                     />
                   </div>
                 </div>
                 <div>
                   <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest mb-2">Duración (Días)</label>
                   <div className="relative">
                     <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                     <input 
                       type="number" 
                       min="1"
                       value={duracionDias}
                       onChange={(e) => setDuracionDias(Number(e.target.value))}
                       className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-3.5 pl-9 text-white outline-none focus:border-purple-500"
                     />
                   </div>
                 </div>
               </div>

               {/* Proyección de Resultados */}
               <div className="bg-purple-900/10 border border-purple-500/20 rounded-xl p-4 flex justify-between items-center">
                 <div>
                   <p className="text-xs text-neutral-400 font-medium">Inversión Total</p>
                   <p className="text-2xl font-bold text-white">${costoTotal.toFixed(2)}</p>
                 </div>
                 <div className="text-right">
                   <p className="text-xs text-neutral-400 font-medium">Alcance Estimado</p>
                   <p className="text-2xl font-bold text-emerald-400 flex items-center gap-1 justify-end">
                     <Users2 className="w-5 h-5" /> +{alcanceEstimado.toLocaleString()}
                   </p>
                 </div>
               </div>

             </div>

             <div className="p-6 border-t border-neutral-800 bg-neutral-950 flex gap-3">
               <button onClick={() => setIsModalOpen(false)} className="px-6 py-3 rounded-xl font-bold text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors">Cancelar</button>
               <button onClick={handleActivarCampana} className="flex-1 bg-purple-600 py-3 rounded-xl font-bold text-white hover:bg-purple-700 transition-all shadow-lg shadow-purple-900/20">Activar Campaña por ${costoTotal}</button>
             </div>
          </div>
        </div>
      )}
    </main>
  );
}

function MetricCard({ title, value, icon }: any) {
  return (
    <div className="bg-neutral-800 p-6 rounded-2xl border border-neutral-700 shadow-xl flex items-center justify-between">
      <div>
        <p className="text-neutral-500 text-xs font-bold mb-1 uppercase tracking-wider">{title}</p>
        <p className="text-3xl font-bold">{value}</p>
      </div>
      {icon}
    </div>
  );
}

function StatsDetailCard({ label, value, desc, color }: any) {
  return (
    <div className="bg-neutral-800/50 p-4 rounded-xl border border-neutral-700 border-t-4 border-t-purple-500">
      <p className="text-[10px] text-neutral-500 font-bold uppercase mb-1">{label}</p>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      <p className="text-[10px] text-neutral-400 mt-1">{desc}</p>
    </div>
  );
}