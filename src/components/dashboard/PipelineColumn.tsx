type PipelineColumnProps = {
  title: string;
  count: string;
  items: string[];
};

export function PipelineColumn({ title, count, items }: PipelineColumnProps) {
  return (
    <div className="rounded-xl bg-slate-900 p-4">
      <div className="mb-4 flex items-center justify-between">
        <h4 className="font-bold">{title}</h4>
        <span className="rounded-full bg-white/10 px-2 py-1 text-xs text-slate-300">
          {count}
        </span>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item}
            className="rounded-lg border border-white/10 bg-white/[0.04] p-3 text-sm text-slate-200"
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}