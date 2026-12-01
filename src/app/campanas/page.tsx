"use client";

import { CalendarDays, Megaphone, Target } from "lucide-react";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ButtonLink, Card, PageHeader } from "@/components/ui";

export default function CampanasPage() {
  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="Campañas"
        title="Campañas de reclutamiento"
        description="Muy pronto podrás agrupar varias vacantes en una campaña (por ejemplo, “Talento joven 2027”), destacarla en Connect Do y medir sus resultados."
      />
      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            icon: Megaphone,
            title: "Destacar en Connect Do",
            text: "Tu campaña aparece en Empleos y en Explorar para más estudiantes.",
          },
          {
            icon: Target,
            title: "Público objetivo",
            text: "Elige carreras, universidades y habilidades a las que quieres llegar.",
          },
          {
            icon: CalendarDays,
            title: "Fechas y resultados",
            text: "Inicio, cierre y cuántas postulaciones generó cada campaña.",
          },
        ].map(({ icon: Icon, title, text }) => (
          <Card key={title}>
            <div className="w-fit rounded-xl bg-emerald-500/15 p-2.5 text-emerald-300">
              <Icon className="h-5 w-5" />
            </div>
            <p className="mt-4 font-semibold">{title}</p>
            <p className="mt-1 text-sm text-slate-400">{text}</p>
          </Card>
        ))}
      </div>
      <Card className="mt-6 flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-semibold">Mientras tanto</p>
          <p className="text-sm text-slate-400">
            Publica tus vacantes: ya aparecen en Empleos y avisan a quienes
            tienen alertas parecidas.
          </p>
        </div>
        <ButtonLink href="/vacantes/nueva">Publicar vacante</ButtonLink>
      </Card>
    </DashboardLayout>
  );
}
