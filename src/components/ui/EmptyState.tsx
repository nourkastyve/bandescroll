export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="card p-10 text-center">
      <p className="font-display text-[24px] tracking-[-0.02em] text-[var(--text)]">{title}</p>
      {hint && <p className="mt-3 text-[15px] leading-[1.6] text-[var(--muted)] max-w-sm mx-auto">{hint}</p>}
    </div>
  );
}
