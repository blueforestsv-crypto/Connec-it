type StatCardProps = {
  title: string;
  value: string;
  detail: string;
};

export function StatCard({ title, value, detail }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <p className="text-sm text-slate-400">{title}</p>
      <p className="mt-3 text-3xl font-bold">{value}</p>
      <p className="mt-2 text-sm text-emerald-400">{detail}</p>
    </div>
  );
}