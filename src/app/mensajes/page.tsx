"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatusBadge, Button, PageHeader } from "@/components/ui";
import { updateStatus } from "@/components/applicants";
import type { Application } from "@/lib/types";
import { useResource } from "@/lib/useResource";
import { apiGet, apiPatch, apiPost } from "@/lib/api";

type ChatUser = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  career: string | null;
  profile_image_base64: string | null;
};

type Message = {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
  sender: ChatUser;
  receiver: ChatUser;
};

type Conversation = {
  contact: ChatUser;
  last_message: Message | null;
  unread_count: number;
};

// El panel no muestra fotos de perfil: se piden sin imágenes base64
// para que las respuestas sean mucho más livianas.
const LITE = "include_images=false";

function getFullName(user: ChatUser | null | undefined) {
  if (!user) return "Sin nombre";

  const fullName = `${user.first_name ?? ""} ${user.last_name ?? ""}`.trim();

  return fullName || user.email || "Sin nombre";
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function formatMessageTime(value: string | null | undefined) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleTimeString("es-SV", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatConversationTime(value: string | null | undefined) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return date.toLocaleTimeString("es-SV", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  if (diffDays === 1) return "Ayer";

  return `Hace ${diffDays} días`;
}

export default function MensajesPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedContactId, setSelectedContactId] = useState<string | null>(
    null
  );

  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");

  const [isLoadingConversations, setIsLoadingConversations] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");

  // Pantallas angostas (bajo 1280 px): lista o chat, como en WhatsApp.
  const [mobileChat, setMobileChat] = useState(false);

  // Postulaciones recibidas: etapa real de cada contacto en el proceso.
  const { data: received, setData: setReceived } = useResource(() =>
    apiGet<Application[]>("/applications/received")
  );
  const [successMessage, setSuccessMessage] = useState("");

  const selectedConversation = useMemo(() => {
    return (
      conversations.find(
        (conversation) => conversation.contact.id === selectedContactId
      ) ?? conversations[0]
    );
  }, [conversations, selectedContactId]);

  // Contacto cuya conversación está abierta; evita que una respuesta lenta
  // de otra conversación sobrescriba la actual.
  const activeContactIdRef = useRef<string | null>(null);

  async function loadConversations() {
    try {
      setIsLoadingConversations(true);
      setErrorMessage("");

      const data = await apiGet<Conversation[]>(`/chats/conversations?${LITE}`);

      // "Enviar mensaje" desde el perfil de un candidato: /mensajes?contacto=<id>.
      // Si aún no hay conversación con esa persona, se abre una vacía.
      const wanted = new URLSearchParams(window.location.search).get("contacto");
      if (wanted && !data.some((c) => c.contact.id === wanted)) {
        try {
          const person = await apiGet<{
            first_name: string;
            last_name: string;
            email: string | null;
            career: string | null;
          }>(`/profiles/${wanted}`);
          data.unshift({
            contact: {
              id: wanted,
              email: person.email ?? "",
              first_name: person.first_name,
              last_name: person.last_name,
              career: person.career,
              profile_image_base64: null,
            },
            last_message: null,
            unread_count: 0,
          });
        } catch {
          // Si no se puede ver su perfil, se ignora.
        }
      }

      setConversations(data);

      if (wanted && !activeContactIdRef.current) {
        activeContactIdRef.current = wanted;
        setSelectedContactId(wanted);
        setMobileChat(true);
      } else if (!activeContactIdRef.current && data.length > 0) {
        setSelectedContactId(data[0].contact.id);
      }
    } catch (error) {
      console.error(error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "No se pudieron cargar las conversaciones."
      );
    } finally {
      setIsLoadingConversations(false);
    }
  }

  function markConversationAsReadLocally(contactId: string) {
    setConversations((previous) =>
      previous.map((conversation) =>
        conversation.contact.id === contactId
          ? { ...conversation, unread_count: 0 }
          : conversation
      )
    );
  }

  async function markAsRead(contactId: string) {
    try {
      await apiPatch(`/chats/${contactId}/read`, {});
      markConversationAsReadLocally(contactId);
    } catch (error) {
      // No bloquea la vista de mensajes si falla.
      console.error(error);
    }
  }

  async function loadMessages(contactId: string) {
    try {
      setIsLoadingMessages(true);
      setErrorMessage("");

      const data = await apiGet<Message[]>(
        `/chats/${contactId}/messages?${LITE}`
      );

      if (activeContactIdRef.current !== contactId) return;

      setMessages(data);

      const hasUnread = conversations.some(
        (conversation) =>
          conversation.contact.id === contactId && conversation.unread_count > 0
      );

      if (hasUnread) {
        await markAsRead(contactId);
      }
    } catch (error) {
      if (activeContactIdRef.current !== contactId) return;

      console.error(error);
      setErrorMessage(
        error instanceof Error && error.message.includes("servidor")
          ? error.message
          : "No se pudieron cargar los mensajes de esta conversación."
      );
    } finally {
      if (activeContactIdRef.current === contactId) {
        setIsLoadingMessages(false);
      }
    }
  }

  function handleSelectConversation(contactId: string) {
    setMobileChat(true);
    if (contactId === selectedContactId) return;

    // La carga de mensajes la dispara el useEffect de selectedContactId.
    setMessages([]);
    setSelectedContactId(contactId);
  }

  async function handleSendMessage() {
    if (!selectedConversation || !newMessage.trim() || isSending) return;

    const contactId = selectedConversation.contact.id;

    try {
      setIsSending(true);
      setErrorMessage("");
      setSuccessMessage("");

      const cleanMessage = newMessage.trim();

      const createdMessage = await apiPost<Message>(
        `/chats/${contactId}/messages?${LITE}`,
        {
          content: cleanMessage,
        }
      );

      setNewMessage("");
      setSuccessMessage("Mensaje enviado correctamente.");

      // Se agrega localmente en lugar de recargar mensajes y conversaciones.
      if (activeContactIdRef.current === contactId) {
        setMessages((previous) => [...previous, createdMessage]);
      }

      setConversations((previous) => {
        const updated = previous.map((conversation) =>
          conversation.contact.id === contactId
            ? { ...conversation, last_message: createdMessage }
            : conversation
        );
        const current = updated.find((c) => c.contact.id === contactId);
        return current
          ? [current, ...updated.filter((c) => c.contact.id !== contactId)]
          : updated;
      });
    } catch (error) {
      console.error(error);
      setErrorMessage(
        error instanceof Error && error.message.includes("servidor")
          ? error.message
          : "No se pudo enviar el mensaje. Revisa que la conversación ya haya sido iniciada desde una postulación."
      );
    } finally {
      setIsSending(false);
    }
  }

  // Estas cargas marcan "cargando…" antes de pedir los datos a propósito
  // (muestran el indicador al cambiar de conversación), por eso se
  // permite el setState dentro del efecto.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadConversations();
  }, []);

  useEffect(() => {
    activeContactIdRef.current = selectedContactId;

    if (selectedContactId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadMessages(selectedContactId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al cambiar de conversación
  }, [selectedContactId]);

  const filteredConversations = conversations;

  const selectedContact = selectedConversation?.contact ?? null;
  const selectedName = getFullName(selectedContact);
  const selectedInitials = getInitials(selectedName);

  return (
    <DashboardLayout>
      <PageHeader
        title="Mensajes"
        description="Conversaciones con candidatos: coordina entrevistas y siguientes pasos. Les llegan a su chat de Connect Do."
        actions={
          <Button variant="secondary" onClick={loadConversations}>
            Actualizar
          </Button>
        }
      />

      {successMessage && (
        <div className="mb-6 rounded-lg border border-go/25 bg-go-soft p-5">
          <p className="font-semibold text-go">{successMessage}</p>
        </div>
      )}

      {errorMessage && (
        <div className="mb-6 rounded-lg border border-danger/25 bg-danger-soft p-5">
          <p className="font-semibold text-danger">{errorMessage}</p>
        </div>
      )}

      <section className="grid gap-6 xl:min-h-[42.5rem] xl:grid-cols-[0.85fr_1.4fr_0.75fr] [&>*]:min-w-0">
        <aside
          className={`rounded-lg border border-line bg-surface p-4 xl:block ${
            mobileChat ? "hidden" : ""
          }`}
        >
          <div className="mb-4">
            <input
              placeholder="Buscar conversación"
              className="w-full rounded-md border border-line bg-surface px-4 py-3 text-sm outline-none focus:border-brand focus:ring-[0.1875rem] focus:ring-brand/15 placeholder:text-subtle"
            />
          </div>

          {isLoadingConversations && (
            <div className="rounded-lg border border-line bg-surface p-5 text-center">
              <p className="font-semibold text-ink">Cargando conversaciones...</p>
              <p className="mt-2 text-sm text-muted">
                Consultando mensajes reales del backend.
              </p>
            </div>
          )}

          {!isLoadingConversations && filteredConversations.length === 0 && (
            <div className="rounded-lg border border-line bg-surface p-5 text-center">
              <p className="font-semibold text-ink">Sin conversaciones</p>
              <p className="mt-2 text-sm text-muted">
                Cuando contactes a un candidato desde Postulaciones, aparecerá
                aquí.
              </p>
            </div>
          )}

          {!isLoadingConversations && filteredConversations.length > 0 && (
            <div className="space-y-3">
              {filteredConversations.map((conversation) => {
                const contactName = getFullName(conversation.contact);
                const isSelected =
                  conversation.contact.id === selectedConversation?.contact.id;

                return (
                  <button
                    key={conversation.contact.id}
                    type="button"
                    onClick={() =>
                      handleSelectConversation(conversation.contact.id)
                    }
                    className={`w-full rounded-lg border p-4 text-left transition ${
                      isSelected
                        ? "border-brand/40 bg-brand-soft"
                        : "border-line bg-surface hover:bg-sunken"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-brand">
                          {getInitials(contactName)}
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-ink">
                              {contactName}
                            </p>

                            {conversation.unread_count > 0 && (
                              <span className="h-2 w-2 rounded-full bg-go" />
                            )}
                          </div>

                          <p className="mt-1 text-xs text-muted">
                            {conversation.contact.career ??
                              "Carrera no registrada"}
                          </p>
                        </div>
                      </div>

                      <p className="text-xs text-subtle">
                        {formatConversationTime(
                          conversation.last_message?.created_at
                        )}
                      </p>
                    </div>

                    <p className="mt-3 line-clamp-2 text-sm text-muted">
                      {conversation.last_message?.content ??
                        "Sin mensajes todavía."}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        <section
          className={`min-h-[70vh] rounded-lg border border-line bg-surface xl:flex xl:min-h-0 ${
            mobileChat ? "flex" : "hidden"
          }`}
        >
          <div className="flex w-full flex-col">
            {!selectedConversation && (
              <div className="flex flex-1 items-center justify-center p-8 text-center">
                <div>
                  <p className="text-xl font-semibold text-ink">
                    Selecciona una conversación
                  </p>
                  <p className="mt-2 text-sm text-muted">
                    Primero contacta a un estudiante desde Postulaciones.
                  </p>
                </div>
              </div>
            )}

            {selectedConversation && (
              <>
                <div className="border-b border-line p-5">
                  <button
                    type="button"
                    onClick={() => setMobileChat(false)}
                    className="mb-3 font-mono text-[0.75rem] text-subtle hover:text-brand xl:hidden"
                  >
                    <span className="text-go">←</span> Conversaciones
                  </button>
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-brand">
                        {selectedInitials}
                      </div>

                      <div>
                        <h2 className="font-semibold">{selectedName}</h2>
                        <p className="mt-1 text-sm text-muted">
                          {selectedContact?.career ??
                            "Carrera no registrada"}
                        </p>
                      </div>
                    </div>

                    <Link
                      href={`/candidatos/${selectedContact?.id}`}
                      className="rounded-md bg-surface border border-line-strong px-4 py-2 text-center text-sm font-semibold text-ink transition hover:bg-sunken"
                    >
                      Ver perfil
                    </Link>
                  </div>
                </div>

                <div className="flex-1 space-y-4 overflow-y-auto p-5">
                  {isLoadingMessages && (
                    <div className="rounded-lg border border-line bg-surface p-5 text-center">
                      <p className="font-semibold text-ink">
                        Cargando mensajes...
                      </p>
                    </div>
                  )}

                  {!isLoadingMessages && messages.length === 0 && (
                    <div className="rounded-lg border border-line bg-surface p-5 text-center">
                      <p className="font-semibold text-ink">
                        No hay mensajes todavía
                      </p>
                    </div>
                  )}

                  {!isLoadingMessages &&
                    messages.map((message) => {
                      const isCandidate =
                        message.sender_id === selectedContact?.id;
                      const isCompany = !isCandidate;

                      return (
                        <div
                          key={message.id}
                          className={`flex ${
                            isCompany ? "justify-end" : "justify-start"
                          }`}
                        >
                          <div
                            className={`max-w-[78%] rounded-lg px-4 py-3 ${
                              isCompany
                                ? "bg-brand text-white"
                                : "bg-sunken text-ink"
                            }`}
                          >
                            <p className="text-sm leading-6">
                              {message.content}
                            </p>

                            <p
                              className={`mt-2 text-xs ${
                                isCompany
                                  ? "text-white/75"
                                  : "text-subtle"
                              }`}
                            >
                              {formatMessageTime(message.created_at)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                </div>

                <div className="border-t border-line p-5">
                  <div className="flex flex-col gap-3 md:flex-row">
                    <input
                      value={newMessage}
                      onChange={(event) => setNewMessage(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          handleSendMessage();
                        }
                      }}
                      placeholder="Escribir mensaje..."
                      className="flex-1 rounded-md border border-line bg-surface px-4 py-3 text-sm outline-none focus:border-brand focus:ring-[0.1875rem] focus:ring-brand/15 placeholder:text-subtle"
                    />

                    <button
                      type="button"
                      onClick={handleSendMessage}
                      disabled={isSending || !newMessage.trim()}
                      className="rounded-md bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isSending ? "Enviando..." : "Enviar"}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </section>

        <aside className={`space-y-6 xl:block ${mobileChat ? "" : "hidden"}`}>
          <article className="rounded-lg border border-line bg-surface p-5">
            <h2 className="text-lg font-semibold">Perfil rápido</h2>

            {selectedConversation ? (
              <>
                <div className="mt-5 flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-soft text-lg font-semibold text-brand">
                    {selectedInitials}
                  </div>

                  <div>
                    <p className="font-semibold">{selectedName}</p>
                    <p className="mt-1 text-sm text-muted">
                      {selectedContact?.career ?? "Carrera no registrada"}
                    </p>
                  </div>
                </div>

                {(() => {
                  const application = (received ?? []).find(
                    (a) => a.student_id === selectedContact?.id
                  );
                  return (
                    <div className="mt-5 rounded-md border border-line bg-canvas p-4">
                      <p className="text-[0.75rem] text-subtle">Etapa en tu proceso</p>
                      {application ? (
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          <StatusBadge status={application.status} />
                          <span className="truncate text-[0.8125rem] text-muted">
                            {application.publication?.title}
                          </span>
                        </div>
                      ) : (
                        <p className="mt-1 text-[0.875rem] text-muted">
                          No se ha postulado a tus vacantes.
                        </p>
                      )}
                    </div>
                  );
                })()}

                <div className="mt-5 space-y-3">
                  <Link
                    href={`/candidatos/${selectedContact?.id}`}
                    className="block w-full rounded-md bg-surface border border-line-strong px-4 py-3 text-center text-sm font-semibold text-ink transition hover:bg-sunken"
                  >
                    Abrir perfil completo
                  </Link>

                  {(() => {
                    const application = (received ?? []).find(
                      (a) => a.student_id === selectedContact?.id
                    );
                    if (!application || application.status === "interview") return null;
                    return (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const updated = await updateStatus(application, "interview");
                            setReceived(
                              (list) =>
                                list?.map((a) => (a.id === updated.id ? updated : a)) ?? null
                            );
                          } catch (error) {
                            setErrorMessage(
                              error instanceof Error
                                ? error.message
                                : "No se pudo mover a entrevista."
                            );
                          }
                        }}
                        className="w-full rounded-md bg-surface border border-line-strong px-4 py-3 text-sm font-semibold text-ink transition hover:bg-sunken"
                      >
                        Mover a entrevista
                      </button>
                    );
                  })()}
                </div>
              </>
            ) : (
              <p className="mt-4 text-sm text-muted">
                Selecciona una conversación para ver el perfil.
              </p>
            )}
          </article>

          <article className="rounded-lg border border-line bg-surface p-5">
            <h2 className="text-lg font-semibold">Acciones rápidas</h2>

            <div className="mt-5 space-y-3">
              <button
                type="button"
                onClick={() =>
                  setNewMessage(
                    "¿Te parece una entrevista el (día) a las (hora)? Puede ser en nuestras oficinas o por videollamada; dinos qué prefieres."
                  )
                }
                className="w-full rounded-md bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover"
              >
                Programar entrevista
              </button>

              <button
                type="button"
                onClick={() =>
                  setNewMessage(
                    "¿Podrías compartirnos tu CV actualizado, por favor?"
                  )
                }
                className="w-full rounded-md bg-surface border border-line-strong px-4 py-3 text-sm font-semibold text-ink transition hover:bg-sunken"
              >
                Solicitar CV actualizado
              </button>

              <button
                type="button"
                onClick={() => {
                  if (selectedContactId) {
                    markAsRead(selectedContactId);
                  }
                }}
                className="w-full rounded-md border border-line px-4 py-3 text-sm font-semibold text-muted transition hover:bg-sunken"
              >
                Marcar como respondido
              </button>
            </div>
          </article>
        </aside>
      </section>
    </DashboardLayout>
  );
}