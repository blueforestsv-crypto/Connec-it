import Link from "next/link";

import { DashboardLayout } from "@/components/layout/DashboardLayout";

const conversations = [
  {
    id: "conv-001",
    candidate: "Valeria Cruz",
    href: "/candidatos/valeria-cruz",
    role: "Desarrollo de Software",
    job: "Pasantía en Desarrollo Frontend",
    time: "10:45 AM",
    unread: true,
    match: "94%",
    lastMessage:
      "Muchas gracias por contactarme, sí tengo disponibilidad para una entrevista esta semana.",
    messages: [
      {
        from: "company",
        text: "Hola Valeria, revisamos tu perfil y nos gustaría conversar contigo sobre la pasantía frontend.",
        time: "10:20 AM",
      },
      {
        from: "candidate",
        text: "¡Hola! Muchas gracias por tomarme en cuenta. Me interesa mucho la oportunidad.",
        time: "10:31 AM",
      },
      {
        from: "company",
        text: "Excelente. ¿Tendrías disponibilidad para una entrevista breve esta semana?",
        time: "10:38 AM",
      },
      {
        from: "candidate",
        text: "Muchas gracias por contactarme, sí tengo disponibilidad para una entrevista esta semana.",
        time: "10:45 AM",
      },
    ],
  },
  {
    id: "conv-002",
    candidate: "Mario Escobar",
    href: "/candidatos/mario-escobar",
    role: "Diseño UX/UI",
    job: "Diseñador UX/UI Junior",
    time: "Ayer",
    unread: false,
    match: "89%",
    lastMessage:
      "Puedo compartir mi portafolio y algunos prototipos que he trabajado en Figma.",
    messages: [
      {
        from: "company",
        text: "Hola Mario, vimos tu perfil para la vacante de Diseñador UX/UI Junior.",
        time: "Ayer",
      },
      {
        from: "candidate",
        text: "Hola, muchas gracias. Me interesa bastante la oportunidad.",
        time: "Ayer",
      },
      {
        from: "company",
        text: "¿Tienes portafolio actualizado o algún prototipo que podamos revisar?",
        time: "Ayer",
      },
      {
        from: "candidate",
        text: "Puedo compartir mi portafolio y algunos prototipos que he trabajado en Figma.",
        time: "Ayer",
      },
    ],
  },
  {
    id: "conv-003",
    candidate: "Gabriela Flores",
    href: "/candidatos/gabriela-flores",
    role: "Marketing Digital",
    job: "Apoyo en Marketing Digital",
    time: "Hace 2 días",
    unread: false,
    match: "83%",
    lastMessage:
      "Sí, tengo experiencia creando contenido para redes y calendarizando publicaciones.",
    messages: [
      {
        from: "company",
        text: "Hola Gabriela, queremos validar tu interés en la oportunidad de apoyo en marketing digital.",
        time: "Hace 2 días",
      },
      {
        from: "candidate",
        text: "Hola, sí claro. Me interesa mucho poder apoyar en esa área.",
        time: "Hace 2 días",
      },
      {
        from: "company",
        text: "¿Has trabajado antes con planificación de contenido o redes sociales?",
        time: "Hace 2 días",
      },
      {
        from: "candidate",
        text: "Sí, tengo experiencia creando contenido para redes y calendarizando publicaciones.",
        time: "Hace 2 días",
      },
    ],
  },
];

const selectedConversation = conversations[0];

export default function MensajesPage() {
  return (
    <DashboardLayout>
      <header className="mb-8 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <p className="text-sm font-medium text-emerald-400">
            Comunicación con talento
          </p>
          <h1 className="mt-2 text-3xl font-bold">Mensajes</h1>
          <p className="mt-2 max-w-2xl text-slate-400">
            Centraliza conversaciones con candidatos, valida disponibilidad y
            coordina siguientes pasos del proceso.
          </p>
        </div>

        <button className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-400">
          Nuevo mensaje
        </button>
      </header>

      <section className="grid min-h-[680px] gap-6 xl:grid-cols-[0.85fr_1.4fr_0.75fr]">
        <aside className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="mb-4">
            <input
              placeholder="Buscar conversación"
              className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm outline-none placeholder:text-slate-500"
            />
          </div>

          <div className="space-y-3">
            {conversations.map((conversation) => {
              const isSelected = conversation.id === selectedConversation.id;

              return (
                <button
                  key={conversation.id}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    isSelected
                      ? "border-emerald-500/50 bg-emerald-500/10"
                      : "border-white/10 bg-slate-900 hover:bg-white/10"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-sm font-bold text-white">
                        {conversation.candidate
                          .split(" ")
                          .map((part) => part[0])
                          .join("")
                          .slice(0, 2)}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-white">
                            {conversation.candidate}
                          </p>

                          {conversation.unread && (
                            <span className="h-2 w-2 rounded-full bg-emerald-400" />
                          )}
                        </div>

                        <p className="mt-1 text-xs text-slate-400">
                          {conversation.role}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500">
                      {conversation.time}
                    </p>
                  </div>

                  <p className="mt-3 line-clamp-2 text-sm text-slate-400">
                    {conversation.lastMessage}
                  </p>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="flex rounded-2xl border border-white/10 bg-white/[0.03]">
          <div className="flex w-full flex-col">
            <div className="border-b border-white/10 p-5">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500 text-sm font-bold text-white">
                    {selectedConversation.candidate
                      .split(" ")
                      .map((part) => part[0])
                      .join("")
                      .slice(0, 2)}
                  </div>

                  <div>
                    <h2 className="font-bold">
                      {selectedConversation.candidate}
                    </h2>
                    <p className="mt-1 text-sm text-slate-400">
                      {selectedConversation.job}
                    </p>
                  </div>
                </div>

                <Link
                  href={selectedConversation.href}
                  className="rounded-xl bg-white/10 px-4 py-2 text-center text-sm font-bold text-white transition hover:bg-white/15"
                >
                  Ver perfil
                </Link>
              </div>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {selectedConversation.messages.map((message, index) => {
                const isCompany = message.from === "company";

                return (
                  <div
                    key={`${message.time}-${index}`}
                    className={`flex ${
                      isCompany ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[78%] rounded-2xl px-4 py-3 ${
                        isCompany
                          ? "bg-emerald-500 text-white"
                          : "bg-slate-900 text-slate-200"
                      }`}
                    >
                      <p className="text-sm leading-6">{message.text}</p>
                      <p
                        className={`mt-2 text-xs ${
                          isCompany ? "text-emerald-50/80" : "text-slate-500"
                        }`}
                      >
                        {message.time}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-white/10 p-5">
              <div className="flex flex-col gap-3 md:flex-row">
                <input
                  placeholder="Escribir mensaje..."
                  className="flex-1 rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm outline-none placeholder:text-slate-500"
                />

                <button className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-400">
                  Enviar
                </button>
              </div>
            </div>
          </div>
        </section>

        <aside className="space-y-6">
          <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <h2 className="text-lg font-bold">Perfil rápido</h2>

            <div className="mt-5 flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500 text-lg font-bold text-white">
                {selectedConversation.candidate
                  .split(" ")
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)}
              </div>

              <div>
                <p className="font-bold">{selectedConversation.candidate}</p>
                <p className="mt-1 text-sm text-slate-400">
                  {selectedConversation.role}
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-xl bg-emerald-500/15 p-4">
              <p className="text-sm text-emerald-300">Coincidencia</p>
              <p className="mt-1 text-3xl font-bold text-emerald-400">
                {selectedConversation.match}
              </p>
            </div>

            <div className="mt-5 space-y-3">
              <Link
                href={selectedConversation.href}
                className="block w-full rounded-xl bg-white/10 px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-white/15"
              >
                Abrir perfil completo
              </Link>

              <button className="w-full rounded-xl bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/15">
                Mover a entrevista
              </button>
            </div>
          </article>

          <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <h2 className="text-lg font-bold">Acciones rápidas</h2>

            <div className="mt-5 space-y-3">
              <button className="w-full rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-400">
                Programar entrevista
              </button>

              <button className="w-full rounded-xl bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/15">
                Solicitar CV actualizado
              </button>

              <button className="w-full rounded-xl border border-white/10 px-4 py-3 text-sm font-bold text-slate-300 transition hover:bg-white/10">
                Marcar como respondido
              </button>
            </div>
          </article>
        </aside>
      </section>
    </DashboardLayout>
  );
}