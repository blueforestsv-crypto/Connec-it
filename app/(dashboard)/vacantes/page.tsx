// src/app/vacantes/page.tsx
"use client";
import { useState } from 'react';
import Link from 'next/link';
import { Search, Plus, MoreHorizontal, Edit2, BarChart2, X, Trash2, Pause, Play } from 'lucide-react';

export default function Vacantes() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("Todos");
  const [editingVacante, setEditingVacante] = useState<any>(null);

  // Estado principal de las vacantes (Datos que ahora podemos manipular)
  const [vacantes, setVacantes] = useState([
    { id: 1, titulo: "Desarrollador Frontend", departamento: "Ingeniería", estado: "Activa", aplicantes: 12, fecha: "15 Mar 2026", salario: "$1,800", modalidad: "Remoto" },
    { id: 2, titulo: "Diseñador UX/UI", departamento: "Producto", estado: "Pausada", aplicantes: 5, fecha: "10 Mar 2026", salario: "$1,500", modalidad: "Híbrido" },
    { id: 3, titulo: "Gerente de Marketing", departamento: "Ventas", estado: "Activa", aplicantes: 28, fecha: "28 Mar 2026", salario: "$2,200", modalidad: "Presencial" },
    { id: 4, titulo: "Analista de Datos", departamento: "Operaciones", estado: "Borrador", aplicantes: 0, fecha: "Hoy", salario: "$1,600", modalidad: "Remoto" },
  ]);

  // FUNCIONES DE ACCIÓN
  const toggleEstado = (id: number) => {
    setVacantes(vacantes.map(v => {
      if (v.id === id) {
        const nuevoEstado = v.estado === "Activa" ? "Pausada" : "Activa";
        return { ...v, estado: nuevoEstado };
      }
      return v;
    }));
  };

  const eliminarVacante = (id: number) => {
    if (confirm("¿Estás seguro de que deseas eliminar esta vacante? Esta acción no se puede deshacer.")) {
      setVacantes(vacantes.filter(v => v.id !== id));
    }
  };

  const abrirEditor = (vacante: any) => {
    setEditingVacante(vacante);
    setIsModalOpen(true);
  };

  const vacantesFiltradas = vacantes.filter(vacante => {
    const coincideTexto = vacante.titulo.toLowerCase().includes(searchTerm.toLowerCase());
    const coincideEstado = filterStatus === "Todos" || vacante.estado === filterStatus;
    return coincideTexto && coincideEstado;
  });

  return (
    <main className="p-10 min-h-screen bg-neutral-900 text-white font-sans relative">
      
      <div className="flex justify-between items-center mb-10 pb-6 border-b border-neutral-700">
        <div>
          <h2 className="text-3xl font-semibold">Gestión de Vacantes</h2>
          <p className="text-neutral-400 mt-1">Control total sobre tus ofertas laborales activos.</p>
        </div>
        <button 
          onClick={() => { setEditingVacante(null); setIsModalOpen(true); }}
          className="bg-purple-600 text-white px-5 py-2.5 rounded-lg shadow hover:bg-purple-700 font-medium transition-colors flex items-center gap-2"
        >
          <Plus className="w-5 h-5" /> Nueva Vacante
        </button>
      </div>

      {/* Barra de Controles */}
      <div className="flex justify-between items-center mb-6">
        <div className="relative w-96">
          <Search className="w-5 h-5 absolute left-3 top-2.5 text-neutral-400" />
          <input 
            type="text" 
            placeholder="Buscar por título..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:border-purple-500 transition-colors"
          />
        </div>
        <select 
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="bg-neutral-800 border border-neutral-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-purple-500 cursor-pointer"
        >
          <option value="Todos">Todos los estados</option>
          <option value="Activa">Activas</option>
          <option value="Pausada">Pausadas</option>
        </select>
      </div>

      <div className="bg-neutral-800 rounded-2xl shadow-lg border border-neutral-700 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-neutral-900/50 border-b border-neutral-700">
              <th className="p-5 text-neutral-400 font-medium text-sm">VACANTE</th>
              <th className="p-5 text-neutral-400 font-medium text-sm">ESTADO</th>
              <th className="p-5 text-neutral-400 font-medium text-sm">MÉTRICAS</th>
              <th className="p-5 text-neutral-400 font-medium text-sm text-right">ACCIONES RÁPIDAS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-700">
            {vacantesFiltradas.map((vacante) => (
              <tr key={vacante.id} className="hover:bg-neutral-700/30 transition-colors group">
                <td className="p-5">
                  <Link href={`/vacantes/${vacante.id}`} className="block">
                    <p className="font-medium text-white group-hover:text-purple-400 transition-colors">{vacante.titulo}</p>
                    <p className="text-sm text-neutral-400">{vacante.departamento} • {vacante.modalidad}</p>
                  </Link>
                </td>
                <td className="p-5">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border 
                    ${vacante.estado === 'Activa' ? 'bg-emerald-900/30 text-emerald-400 border-emerald-500/50' : 'bg-yellow-900/30 text-yellow-400 border-yellow-500/50'}`}>
                    {vacante.estado}
                  </span>
                </td>
                <td className="p-5 text-neutral-300">
                  <div className="flex items-center gap-2 text-sm">
                    <BarChart2 className="w-4 h-4 text-purple-400" />
                    {vacante.aplicantes} aplicantes
                  </div>
                </td>
                <td className="p-5 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button 
                      onClick={() => toggleEstado(vacante.id)}
                      className="p-2 bg-neutral-700 hover:bg-neutral-600 rounded-lg text-neutral-300 transition-all"
                      title={vacante.estado === 'Activa' ? "Pausar vacante" : "Activar vacante"}
                    >
                      {vacante.estado === 'Activa' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>
                    <button 
                      onClick={() => abrirEditor(vacante)}
                      className="p-2 bg-neutral-700 hover:bg-purple-900/40 hover:text-purple-400 rounded-lg text-neutral-300 transition-all"
                      title="Editar datos"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => eliminarVacante(vacante.id)}
                      className="p-2 bg-neutral-700 hover:bg-red-900/40 hover:text-red-400 rounded-lg text-neutral-300 transition-all"
                      title="Eliminar permanentemente"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Reutilizable para Crear y EDITAR */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-neutral-800 border border-neutral-700 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center p-6 border-b border-neutral-700">
              <h3 className="text-xl font-semibold">{editingVacante ? 'Editar Vacante' : 'Crear Nueva Vacante'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-neutral-400 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Título del puesto</label>
                <input 
                  type="text" 
                  defaultValue={editingVacante?.titulo || ""}
                  className="w-full bg-neutral-900 border border-neutral-700 rounded-lg p-3 text-white focus:border-purple-500 outline-none" 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-1">Modalidad</label>
                  <select 
                    defaultValue={editingVacante?.modalidad || "Remoto"}
                    className="w-full bg-neutral-900 border border-neutral-700 rounded-lg p-3 text-white outline-none"
                  >
                    <option>Remoto</option>
                    <option>Híbrido</option>
                    <option>Presencial</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-1">Salario Mensual</label>
                  <input 
                    type="text" 
                    defaultValue={editingVacante?.salario || ""}
                    className="w-full bg-neutral-900 border border-neutral-700 rounded-lg p-3 text-white outline-none" 
                  />
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-neutral-700 flex justify-end gap-3 bg-neutral-800/50">
              <button onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-lg text-neutral-300 hover:bg-neutral-700 transition-colors">Cancelar</button>
              <button onClick={() => setIsModalOpen(false)} className="bg-purple-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-purple-700 transition-colors">
                {editingVacante ? 'Guardar Cambios' : 'Publicar Ahora'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}