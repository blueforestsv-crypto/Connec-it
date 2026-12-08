"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Trophy } from "lucide-react";

import { ImageGrid, ImagePicker, useImageUploads } from "@/components/ImagePicker";
import { DashboardLayout, useCompany } from "@/components/layout/DashboardLayout";
import {
  Avatar,
  BackLink,
  Button,
  Card,
  ErrorBox,
  Input,
  Label,
  PageHeader,
  Pill,
  Tabs,
  Textarea,
} from "@/components/ui";
import { apiPost } from "@/lib/api";
import { parseSkills } from "@/lib/challenges";

// Límites del servidor.
const MAX_IMAGES = 6;
const MAX_SKILLS = 6;

/** Para no empezar de una página en blanco. */
const IDEAS = [
  {
    label: "🎨 Diseño",
    title: "Diseña la imagen de nuestro nuevo producto",
    description:
      "Qué hacer:\nCrea una propuesta de logo y empaque para…\n\nQué entregar:\nUna imagen del diseño y un párrafo que explique tu idea.\n\nQué valoraremos:\nOriginalidad, claridad y que se adapte a nuestro público.",
    skills: "Illustrator, Photoshop",
  },
  {
    label: "📣 Marketing",
    title: "Propón una campaña para llegar a jóvenes",
    description:
      "Qué hacer:\nPropón una campaña en redes para dar a conocer…\n\nQué entregar:\nLa idea central, 3 publicaciones de ejemplo y cómo medirías el resultado.\n\nQué valoraremos:\nCreatividad y que se pueda hacer con poco presupuesto.",
    skills: "Marketing digital, Redes sociales",
  },
  {
    label: "📊 Datos",
    title: "Encuentra oportunidades en estos datos",
    description:
      "Qué hacer:\nAnaliza los datos de este enlace: …\n\nQué entregar:\nTus 3 hallazgos principales, con una gráfica, y qué harías con ellos.\n\nQué valoraremos:\nQue las conclusiones sean claras y útiles.",
    skills: "Excel, SQL",
  },
  {
    label: "💻 Programación",
    title: "Resuelve este problema con código",
    description:
      "Qué hacer:\nCrea un pequeño programa que…\n\nQué entregar:\nEl enlace al repositorio y cómo ejecutarlo.\n\nQué valoraremos:\nQue funcione, que sea fácil de leer y cómo lo explicas.",
    skills: "Git",
  },
];

export default function NuevoRetoPage() {
  return (
    <DashboardLayout>
      <NuevoReto />
    </DashboardLayout>
  );
}

function NuevoReto() {
  const router = useRouter();
  const { me } = useCompany();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [days, setDays] = useState("14");
  const [prize, setPrize] = useState("");
  const [skills, setSkills] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const uploads = useImageUploads(MAX_IMAGES);

  const skillList = parseSkills(skills);
  const valid =
    title.trim().length >= 3 &&
    description.trim().length >= 10 &&
    skillList.length <= MAX_SKILLS &&
    !uploads.uploading &&
    !uploads.failed;

  function fill(idea: (typeof IDEAS)[number]) {
    const typed = title.trim() || description.trim();
    const isIdea = IDEAS.some((i) => i.title === title && i.description === description);
    if (typed && !isIdea && !window.confirm("¿Reemplazar lo que escribiste?")) return;
    setTitle(idea.title);
    setDescription(idea.description);
    setSkills(idea.skills);
  }

  async function publish() {
    try {
      setSaving(true);
      setError("");
      const created = await apiPost<{ id: string }>("/publications", {
        type: "challenge",
        title: title.trim(),
        description: description.trim(),
        visibility: "public",
        challenge_days: Number(days),
        prize: prize.trim() || null,
        skills: skillList,
        media_items: uploads.mediaItems(),
      });
      router.push(`/retos/${created.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo publicar el reto.");
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        back={<BackLink href="/retos">Retos</BackLink>}
        title="Nuevo reto"
        description="Aparece en el inicio de Connect Do y avisa a tus seguidores."
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_21.25rem] [&>*]:min-w-0">
        <Card className="space-y-5 p-6">
          <div>
            <Label>¿Necesitas una idea?</Label>
            <div className="flex flex-wrap gap-2">
              {IDEAS.map((idea) => (
                <Button key={idea.label} size="sm" variant="secondary" onClick={() => fill(idea)}>
                  {idea.label}
                </Button>
              ))}
            </div>
          </div>
          <Input
            label="Título"
            hint={`${title.length}/120`}
            maxLength={120}
            placeholder="Ej.: Diseña el logo de nuestra nueva bebida"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Textarea
            label="¿En qué consiste?"
            rows={10}
            placeholder="Qué deben hacer, qué entregar y qué valorarás…"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div>
            <Label>¿Cuánto tiempo tienen?</Label>
            <Tabs
              value={days}
              onChange={setDays}
              options={["7", "14", "21", "30"].map((d) => ({ value: d, label: `${d} días` }))}
            />
          </div>
          <Input
            label="Premio (opcional)"
            hint={`${prize.length}/120`}
            maxLength={120}
            placeholder="$50, una entrevista, un curso…"
            value={prize}
            onChange={(e) => setPrize(e.target.value)}
          />
          <div>
            <Input
              label="Habilidades que buscas (opcional)"
              hint={`${skillList.length}/${MAX_SKILLS}`}
              placeholder="Separadas por comas: Illustrator, Canva"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
            />
            {skillList.length > MAX_SKILLS && (
              <p className="mt-1.5 text-[0.8125rem] text-danger">
                Elige las {MAX_SKILLS} más importantes.
              </p>
            )}
          </div>
          <div>
            <Label>Imágenes (opcional)</Label>
            <ImagePicker uploads={uploads} max={MAX_IMAGES} />
          </div>
          <p className="text-[0.8125rem] leading-5 text-muted">
            El trabajo es de quien lo hace: si quieres usarlo, acuérdalo antes con esa persona.
          </p>
          {error && <ErrorBox message={error} />}
          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <Button variant="ghost" onClick={() => router.push("/retos")}>
              Cancelar
            </Button>
            <Button loading={saving} disabled={!valid} onClick={publish}>
              {uploads.uploading ? "Subiendo imágenes…" : "Lanzar reto"}
            </Button>
          </div>
        </Card>

        <div className="xl:sticky xl:top-8 xl:h-fit">
          <p className="mb-2 text-[0.8125rem] text-muted">Así se verá en Connect Do</p>
          <Card className="overflow-hidden">
            <div className="h-1 bg-[#d97706]" />
            <div className="p-4">
              <div className="flex items-center gap-2.5">
                <Avatar name={me.first_name} size={36} />
                <div>
                  <p className="text-[0.875rem] font-semibold leading-tight">{me.first_name}</p>
                  <p className="text-[0.75rem] text-subtle">Ahora</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <Pill tone="warn">
                  <Trophy className="h-3 w-3" /> Reto
                </Pill>
                <Pill tone="brand">Quedan {days} días</Pill>
                {prize.trim() && <Pill tone="go">Premio: {prize.trim()}</Pill>}
              </div>
              <p className="mt-3 break-words text-[1rem] font-semibold leading-snug">
                {title.trim() || <span className="text-subtle">Título del reto</span>}
              </p>
              <p className="mt-1.5 line-clamp-[8] whitespace-pre-line break-words text-[0.875rem] leading-6 text-muted">
                {description.trim() || "La explicación aparecerá aquí."}
              </p>
              {uploads.images.length > 0 && (
                <div className="mt-3">
                  <ImageGrid urls={uploads.images.map((p) => p.preview)} />
                </div>
              )}
              <div className="mt-4 rounded-md bg-gradient-to-r from-brand to-go-bright py-2 text-center text-[0.875rem] font-medium text-white">
                Participar
              </div>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
