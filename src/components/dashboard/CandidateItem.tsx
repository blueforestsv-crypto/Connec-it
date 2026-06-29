type CandidateItemProps = {
  name: string;
  role: string;
  match: string;
};

export function CandidateItem({ name, role, match }: CandidateItemProps) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-900 p-4">
      <div>
        <p className="font-bold">{name}</p>
        <p className="mt-1 text-sm text-slate-400">{role}</p>
      </div>

      <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-sm font-bold text-emerald-400">
        {match}
      </span>
    </div>
  );
}