export default function PlanPage() {
  const places = [
    { name: "BIBLIOTHÈQUE UNIVERSITAIRE", code: "BÂT. A", pct: 42, status: "CALME" },
    { name: "RESTO U CENTRAL", code: "BÂT. R", pct: 68, status: "AFFLUENCE MODÉRÉE" },
    { name: "HALL SCIENCES", code: "BÂT. C", pct: 84, status: "SATURÉ" },
    { name: "ESPACE CO-WORKING", code: "BÂT. D", pct: 31, status: "DISPONIBLE" },
  ];
  return (
    <div className="container-shell py-10">
      <p className="section-label mb-3">04 // PLAN & SALLES</p>
      <h1 className="font-display text-[34px] sm:text-[48px] leading-[0.95] mb-3">PLAN &amp; SALLES</h1>
      <p className="font-mono text-[11px] tracking-[0.04em] uppercase text-[var(--ink-muted)] mb-8">Occupation indicative — module à connecter aux capteurs.</p>

      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="card-flat p-4 bg-[var(--bg-cardboard)]">
          <p className="font-mono text-[11px] font-bold tracking-[0.06em] uppercase mb-4">CARTE SCHÉMATIQUE // CAMPUS</p>
          <svg viewBox="0 0 400 260" className="w-full border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-paper)]" role="img" aria-label="Carte schématique du campus">
            <rect x="20" y="30" width="140" height="80" fill="#EAE5D9" stroke="#121212" strokeWidth="1.5"/>
            <text x="30" y="55" fontFamily="monospace" fontSize="10" fill="#121212">BÂT. A</text>
            <text x="30" y="72" fontFamily="monospace" fontSize="8" fill="#4A4843">BIBLIOTHÈQUE</text>
            <rect x="190" y="30" width="90" height="80" fill="#121212" stroke="#121212" strokeWidth="1.5"/>
            <text x="200" y="55" fontFamily="monospace" fontSize="10" fill="#F4F1EA">BÂT. B</text>
            <text x="200" y="72" fontFamily="monospace" fontSize="8" fill="#D6D2C9">ADMIN</text>
            <rect x="300" y="30" width="80" height="120" fill="#EAE5D9" stroke="#121212" strokeWidth="1.5"/>
            <text x="310" y="55" fontFamily="monospace" fontSize="10" fill="#121212">BÂT. C</text>
            <text x="310" y="72" fontFamily="monospace" fontSize="8" fill="#4A4843">SCIENCES</text>
            <rect x="20" y="140" width="120" height="90" fill="#FFFFFF" stroke="#121212" strokeWidth="1.5"/>
            <text x="30" y="165" fontFamily="monospace" fontSize="10" fill="#121212">BÂT. R</text>
            <text x="30" y="182" fontFamily="monospace" fontSize="8" fill="#4A4843">RESTO U</text>
            <rect x="160" y="150" width="120" height="80" fill="#EAE5D9" stroke="#121212" strokeWidth="1.5"/>
            <text x="170" y="175" fontFamily="monospace" fontSize="10" fill="#121212">BÂT. D</text>
            <text x="170" y="192" fontFamily="monospace" fontSize="8" fill="#4A4843">CO-WORKING</text>
            <line x1="0" y1="125" x2="400" y2="125" stroke="#121212" strokeWidth="1" strokeDasharray="4 4"/>
            <text x="330" y="245" fontFamily="monospace" fontSize="8" fill="#4A4843">N ↑</text>
          </svg>
        </div>

        <div className="card-flat bg-[var(--bg-paper)]">
          <div className="p-4 border-b-[1.5px] border-[var(--ink-primary)]">
            <p className="font-mono text-[11px] font-bold tracking-[0.06em] uppercase">JAUGES D&apos;OCCUPATION</p>
          </div>
          <div className="divide-y divide-[var(--ink-primary)]">
            {places.map((p) => (
              <div key={p.name} className="p-4">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <p className="font-display text-[16px] leading-[1.1]">{p.name}</p>
                    <p className="font-mono text-[10px] tracking-[0.06em] uppercase text-[var(--ink-muted)] mt-1">{p.code}</p>
                  </div>
                  <p className="font-mono text-[12px] font-bold tabular-nums shrink-0">{p.pct}% — {p.status}</p>
                </div>
                <div className="gauge" aria-label={`${p.name} occupation ${p.pct}%`}>
                  <div className={`gauge-fill ${p.pct > 80 ? "is-danger" : p.pct >= 50 ? "is-warn" : ""}`} style={{ width: `${p.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
