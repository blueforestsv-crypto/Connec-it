"use client";

import Link from "next/link";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  Card,
  EmptyState,
  ErrorBox,
  Notice,
  PageHeader,
  Skeleton,
  StatStrip,
  Table,
  Td,
  Th,
} from "@/components/ui";
import { apiGet } from "@/lib/api";
import { money, type Billing } from "@/lib/ads";
import { useResource } from "@/lib/useResource";

export default function FacturacionPage() {
  return (
    <DashboardLayout>
      <Facturacion />
    </DashboardLayout>
  );
}

function Facturacion() {
  const { data, error, reload } = useResource(() => apiGet<Billing>("/ads/billing"));
  const month = new Date().toLocaleDateString("es-SV", { month: "long", year: "numeric" });

  return (
    <>
      <PageHeader
        title="Facturación"
        description="Lo que cuestan tus campañas: se paga por cada mil vistas, y nunca más que el presupuesto que elegiste."
      />

      {error && (
        <div className="mb-4">
          <ErrorBox message={error} onRetry={reload} />
        </div>
      )}

      {!data ? (
        !error && <Skeleton className="h-64" />
      ) : (
        <>
          {data.test_phase && (
            <div className="mb-6">
              <Notice tone="go">{data.note}</Notice>
            </div>
          )}

          <div className="mb-6">
            <StatStrip
              items={[
                {
                  label: `Gasto de ${month}`,
                  value: money(data.month_cents),
                  accent: true,
                  hint: data.test_phase ? "A pagar: $0" : undefined,
                },
                { label: "Gasto total", value: money(data.total_cents) },
                { label: "Precio", value: money(data.cpm_cents), hint: "por cada mil vistas" },
                { label: "Método de pago", value: "—", hint: "No hace falta en la prueba" },
              ]}
            />
          </div>

          {data.campaigns.length === 0 ? (
            <EmptyState
              title="Todavía no hay gastos"
              description="Cuando tus campañas empiecen a mostrarse, verás aquí lo que cuesta cada una."
            />
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>Campaña</Th>
                  <Th className="text-right">Este mes</Th>
                  <Th className="text-right">Total</Th>
                </tr>
              </thead>
              <tbody>
                {data.campaigns.map((c) => (
                  <tr key={c.id} className="hover:bg-canvas/70">
                    <Td>
                      <Link href={`/campanas/${c.id}`} className="font-medium hover:underline">
                        {c.name}
                      </Link>
                    </Td>
                    <Td className="tabular text-right">{money(c.month_cents)}</Td>
                    <Td className="tabular text-right">{money(c.total_cents)}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}

          <Card className="mt-6 p-5 text-[0.875rem] leading-6 text-muted">
            <p className="font-medium text-ink">¿Cómo se calcula?</p>
            <p>
              Cada vez que un estudiante ve tu anuncio cuenta como una vista. Mil vistas cuestan{" "}
              {money(data.cpm_cents)}. Con presupuesto diario, el anuncio deja de mostrarse al
              llegar al monto del día y sigue al día siguiente; con presupuesto total, se detiene
              al gastarlo.
            </p>
          </Card>
        </>
      )}
    </>
  );
}
