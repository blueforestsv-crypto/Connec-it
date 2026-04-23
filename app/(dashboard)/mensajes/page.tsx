// src/app/mensajes/page.tsx
"use client";
import { useState } from 'react';
import { Search, Send, UserCircle2, MoreVertical, Paperclip, Plus, X } from 'lucide-react';

export default function Mensajes() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeChatId, setActiveChatId] = useState(1);
  const [inputMensaje, setInputMensaje] = useState("");

  const conversacionesIniciales = [
    { id: 1, nombre: "Ana García", puesto: "Desarrolladora Frontend", ultimoMensaje: "Me interesa mucho la vacante.", hora: "10:30 AM", unread: true, iniciales: "AG" },
    { id: 2, nombre: "Carlos Ruiz", puesto: "Diseñador UI/UX", ultimoMensaje: "¿Tienen modalidad remota?", hora: "Ayer", unread: false, iniciales: "CR" },
    { id: 3, nombre: "Sofía Martínez", puesto: "Gerente de Marketing", ultimoMensaje: "Gracias por la oportunidad, nos vemos.", hora: "Ayer", unread: false, iniciales: "SM" }
  ];

  const mensajesPorDefecto = {
    1: [
      { id: 101, emisor: "Candidato", texto: "Hola, vi su publicación y me interesa mucho la vacante de Frontend.", hora: "10:25 AM" },
      { id: 102, emisor: "Tú", texto: "¡Hola Ana! Gracias por aplicar. ¿Tienes el enlace a tu portafolio a la mano?", hora: "10:28 AM" },
      { id: 103, emisor: "Candidato", texto: "Me interesa mucho la vacante.", hora: "10:30 AM" }
    ],
    2: [
      { id: 201, emisor: "Candidato", texto: "Hola, me gustaría saber algo antes de aplicar. ¿Tienen modalidad remota?", hora: "Ayer" }
    ],
    3: [
      { id: 301, emisor: "Tú", texto: "Agendemos una entrevista para mañana a las 3 PM.", hora: "Ayer" },
      { id: 302, emisor: "Candidato", texto: "Gracias por la oportunidad, nos vemos.", hora: "Ayer" }
    ]
  };

  const [historiales, setHistoriales] = useState(mensajesPorDefecto);
  const activeChat = conversacionesIniciales.find(c => c.id === activeChatId);
  const mensajesActuales = historiales[activeChatId as keyof typeof historiales] || [];

  const enviarMensaje = () => {
    if (inputMensaje.trim() === "") return;
    
    const nuevoMensaje = {
      id: Date.now(),
      emisor: "Tú",
      texto: inputMensaje,
      hora: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setHistoriales({
      ...historiales,
      [activeChatId]: [...mensajesActuales, nuevoMensaje]
    });
    
    setInputMensaje("");
  };

  return (
    <main className="h-screen flex flex-col bg-neutral-900 text-white font-sans overflow-hidden relative">
      
      {/* Cabecera Principal con Botón de Nueva Vacante */}
      <header className="p-6 border-b border-neutral-700 bg-neutral-900 z-10 flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Bandeja de Entrada</h2>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-purple-600 text-white px-5 py-2.5 rounded-lg shadow hover:bg-purple-700 font-medium transition-colors flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Nueva Vacante
        </button>
      </header>

      {/* Contenedor del Chat Dividido */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Panel Izquierdo: Lista de Chats */}
        <aside className="w-1/3 min-w-[320px] max-w-[400px] border-r border-neutral-700 bg-neutral-800 flex flex-col">
          <div className="p-4 border-b border-neutral-700">
            <div className="relative">
              <Search className="w-5 h-5 absolute left-3 top-2.5 text-neutral-400" />
              <input 
                type="text" 
                placeholder="Buscar candidato o puesto..." 
                className="w-full bg-neutral-900 border border-neutral-700 text-white rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:border-purple-500 transition-colors"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {conversacionesIniciales.map((chat) => (
              <div 
                key={chat.id} 
                onClick={() => setActiveChatId(chat.id)}
                className={`p-4 border-b border-neutral-700 cursor-pointer flex gap-4 transition-colors ${activeChatId === chat.id ? 'bg-purple-900/40 border-l-4 border-l-purple-500' : 'hover:bg-neutral-700/50 border-l-4 border-l-transparent'}`}
              >
                <div className="w-12 h-12 bg-neutral-700 text-neutral-300 rounded-full flex items-center justify-center font-bold text-lg border border-neutral-600 flex-shrink-0">
                  {chat.iniciales}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline mb-1">
                    <h4 className={`font-medium truncate ${chat.unread ? 'text-white' : 'text-neutral-300'}`}>{chat.nombre}</h4>
                    <span className="text-xs text-neutral-500 whitespace-nowrap ml-2">{chat.hora}</span>
                  </div>
                  <p className="text-xs text-purple-400 mb-1 truncate">{chat.puesto}</p>
                  <p className={`text-sm truncate ${chat.unread ? 'text-neutral-200 font-medium' : 'text-neutral-500'}`}>{chat.ultimoMensaje}</p>
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Panel Derecho: Chat Activo */}
        <section className="flex-1 flex flex-col bg-neutral-900">
          {activeChat ? (
            <>
              {/* Cabecera del Chat Activo */}
              <div className="p-4 border-b border-neutral-700 flex justify-between items-center bg-neutral-800">
                <div className="flex items-center gap-3">
                  <UserCircle2 className="w-10 h-10 text-neutral-400" />
                  <div>
                    <h3 className="font-semibold text-lg">{activeChat.nombre}</h3>
                    <p className="text-sm text-neutral-400">Aplicando a: {activeChat.puesto}</p>
                  </div>
                </div>
                <button className="p-2 hover:bg-neutral-700 rounded-full text-neutral-400 transition-colors">
                  <MoreVertical className="w-5 h-5" />
                </button>
              </div>

              {/* Área de Mensajes */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {mensajesActuales.map((msg) => (
                  <div key={msg.id} className={`flex flex-col ${msg.emisor === "Tú" ? "items-end" : "items-start"}`}>
                    <div className={`max-w-[70%] p-4 rounded-2xl shadow-sm ${msg.emisor === "Tú" ? "bg-purple-600 text-white rounded-br-none" : "bg-neutral-800 text-neutral-100 rounded-bl-none border border-neutral-700"}`}>
                      <p className="leading-relaxed">{msg.texto}</p>
                    </div>
                    <span className="text-xs text-neutral-500 mt-2 mx-1">{msg.hora}</span>
                  </div>
                ))}
              </div>

              {/* Input de Envío */}
              <div className="p-4 bg-neutral-800 border-t border-neutral-700">
                <div className="flex items-center gap-3 bg-neutral-900 border border-neutral-600 rounded-xl p-2 focus-within:border-purple-500 transition-colors">
                  <button className="p-2 text-neutral-400 hover:text-purple-400 transition-colors">
                    <Paperclip className="w-5 h-5" />
                  </button>
                  <input 
                    type="text" 
                    value={inputMensaje}
                    onChange={(e) => setInputMensaje(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && enviarMensaje()}
                    placeholder={`Responder a ${activeChat.nombre}...`} 
                    className="flex-1 bg-transparent border-none text-white focus:outline-none p-2"
                  />
                  <button 
                    onClick={enviarMensaje}
                    className="bg-purple-600 p-3 rounded-lg text-white hover:bg-purple-700 transition-colors flex items-center justify-center shadow-lg"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-neutral-500">
              Selecciona una conversación para empezar a chatear.
            </div>
          )}
        </section>
      </div>

      {/* Ventana Emergente (Modal) */}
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
                  <select className="w-full bg-neutral-900 border border-neutral-700 rounded-lg p-3 text-white focus:outline-none focus:border-purple-500 cursor-pointer">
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