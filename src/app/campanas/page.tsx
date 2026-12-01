"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ButtonLink, Card, PageHeader } from "@/components/ui";

const IDEAS = [
  ["Destacar en Connect Do", "Tu campaña aparece en Empleos y en Explorar para más estudiantes."],
  ["Público objetivo", "Elige carreras, universidades y habilidades a las que quieres llegar."],
  ["Fechas y resultados", "Inicio, cierre y cuántas postulaciones generó cada campaña."],
];

export default function CampanasPage() {
  return (
    <DashboardLayout>
      <PageHeader
        title="Campañas"
        description="Muy pronto podrás agrupar varias vacantes en una campaña —por ejemplo, “Talento joven 2027”—, destacarla en Connect Do y medir sus resultados."
      />
      <Card className="divide-y divide-line">
        {IDEAS.map(([title, text], index) => (
          <div key={title} className="flex gap-5 px-6 py-5">
            <span className="tabular font-display text-[1.75rem] leading-none text-subtle">
              {index + 1}
            </span>
            <div>
              <p className="text-[0.875rem] font-semibold">{title}</p>
              <p className="mt-0.5 text-[0.875rem] text-muted">{text}</p>
            </div>
          </div>
        ))}
      </Card>
      <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[0.875rem] text-muted">
          Mientras tanto, tus vacantes ya avisan a quienes tienen alertas de empleo parecidas.
        </p>
        <ButtonLink href="/vacantes/nueva" variant="secondary">
          Publicar una vacante
        </ButtonLink>
      </div>
    </DashboardLayout>
  );
}
