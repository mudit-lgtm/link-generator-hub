import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { GROUPS, RELATED, TOOLS, toolByPath, toolsInGroup, type Tool } from "@/lib/tools";

export { TOOLS };
export type { Tool };

function BrandMark() {
  return (
    <span className="inline-flex items-center gap-2">
      <span aria-hidden className="grid place-items-center w-8 h-8 rounded-lg bg-primary text-primary-foreground font-extrabold text-base">B</span>
      <span className="font-bold tracking-tight text-lg text-foreground">
        Businestools<span className="text-muted-foreground font-medium"> Links</span>
      </span>
    </span>
  );
}

const abbr = (name: string) => {
  const w = name.replace(/&/g, " ").split(/\s+/).filter(Boolean);
  return (w.length > 1 ? w[0][0] + w[1][0] : w[0].slice(0, 2)).toUpperCase();
};

function ToolIcon({ t, size = "w-7 h-7 text-[10px]" }: { t: Tool; size?: string }) {
  return (
    <span aria-hidden title={t.short} className={`flex-shrink-0 ${size} rounded-md grid place-items-center bg-accent text-accent-foreground font-bold tracking-tight`}>{abbr(t.short)}</span>
  );
}

function MegaMenu() {
  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const cancelClose = () => { if (closeTimer.current) { clearTimeout(closeTimer.current); closeTimer.current = null; } };
  const scheduleClose = () => { cancelClose(); closeTimer.current = setTimeout(() => setOpen(false), 220); };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); setMobileOpen(false); } };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); cancelClose(); };
  }, []);

  // Close both menus after any navigation.
  useEffect(() => { setOpen(false); setMobileOpen(false); }, [pathname]);

  return (
    <>
      <div className="relative hidden lg:block" onMouseEnter={() => { cancelClose(); setOpen(true); }} onMouseLeave={scheduleClose}>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-1 rounded-md px-3.5 py-1.5 text-sm font-semibold text-foreground hover:text-primary hover:bg-accent transition"
          aria-expanded={open}
          aria-haspopup="true"
        >
          All Tools <span className={`text-xs transition-transform ${open ? "rotate-180" : ""}`}>▾</span>
        </button>
        {open && (
          <div className="fixed left-0 right-0 top-[60px] z-40" onMouseEnter={cancelClose} onMouseLeave={scheduleClose}>
            <div className="h-2" aria-hidden />
            <div className="bg-card border-y border-border shadow-2xl">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-6 max-h-[70vh] overflow-y-auto">
                {GROUPS.map((g) => (
                  <div key={g.id}>
                    <p className="text-[11px] font-bold uppercase tracking-widest text-primary mb-3">{g.title}</p>
                    <ul className="space-y-1.5">
                      {toolsInGroup(g.id).map((t) => (
                        <li key={t.to}>
                          <Link to={t.to} className="flex items-start gap-2 p-1.5 rounded-md hover:bg-accent transition group">
                            <ToolIcon t={t} />
                            <span className="text-xs font-semibold text-foreground leading-tight group-hover:text-primary">{t.short}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-md border border-border text-foreground hover:bg-accent"
        aria-label="Open tools menu"
        aria-expanded={mobileOpen}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></svg>
      </button>
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/40" onClick={() => setMobileOpen(false)}>
          <div className="absolute right-0 top-0 bottom-0 w-[88vw] max-w-sm bg-card shadow-2xl overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-border">
              <span className="font-display font-bold">All Tools</span>
              <button onClick={() => setMobileOpen(false)} aria-label="Close menu" className="w-8 h-8 grid place-items-center rounded hover:bg-accent">✕</button>
            </div>
            <div className="p-4 space-y-5">
              {GROUPS.map((g) => (
                <details key={g.id} open>
                  <summary className="text-[11px] font-bold uppercase tracking-widest text-primary mb-2 cursor-pointer">{g.title}</summary>
                  <ul className="mt-2 space-y-1">
                    {toolsInGroup(g.id).map((t) => (
                      <li key={t.to}>
                        <Link to={t.to} className="flex items-start gap-2 p-2 rounded-md hover:bg-accent">
                          <ToolIcon t={t} />
                          <span className="text-sm font-semibold text-foreground">{t.short}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/** Contextual "related tools" block rendered automatically under every tool page. */
function RelatedTools() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const current = toolByPath(pathname);
  if (!current) return null;
  const paths = RELATED[pathname] ?? toolsInGroup(current.group).filter((t) => t.to !== pathname).map((t) => t.to);
  const items = paths.map(toolByPath).filter((t): t is Tool => !!t);
  const siblings = toolsInGroup(current.group).filter((t) => t.to !== pathname && !paths.includes(t.to));
  return (
    <section className="mt-12 rounded-xl border border-border bg-card p-5 md:p-6 shadow-card" aria-labelledby="related-heading">
      <h2 id="related-heading" className="text-lg md:text-xl font-bold mb-3">Related link generators</h2>
      <ul className="space-y-2 text-sm md:text-base">
        {items.map((t) => (
          <li key={t.to}>
            <Link to={t.to} className="text-primary font-semibold hover:underline">{t.label}</Link>
            <span className="text-muted-foreground"> — {t.blurb}</span>
          </li>
        ))}
      </ul>
      {siblings.length > 0 && (
        <>
          <h3 className="mt-5 text-sm font-bold uppercase tracking-widest text-primary">More {GROUPS.find((g) => g.id === current.group)?.title.toLowerCase()}</h3>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {siblings.map((t) => (
              <li key={t.to}><Link to={t.to} className="text-foreground/80 hover:text-primary hover:underline">{t.label}</Link></li>
            ))}
          </ul>
        </>
      )}
      <p className="mt-4 text-sm text-foreground/80">
        Browse every tool in the <Link to="/" className="text-primary font-semibold hover:underline">free link generator hub</Link>.
      </p>
    </section>
  );
}

export function ToolLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card/90 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 grid grid-cols-[auto_1fr_auto] items-center gap-4">
          <Link to="/" className="flex items-center" aria-label="Businestools Links home">
            <BrandMark />
          </Link>
          <nav aria-label="Main" className="flex items-center justify-center gap-1 rounded-lg border border-border bg-muted/60 px-1 py-1 mx-auto w-fit">
            <Link to="/" activeOptions={{ exact: true }} className="hidden sm:inline-flex items-center rounded-md px-3.5 py-1.5 text-sm font-semibold text-muted-foreground hover:text-primary hover:bg-accent transition" activeProps={{ className: "!text-primary bg-accent" }}>
              Home
            </Link>
            <Link to="/whatsapp-link-generator" className="hidden md:inline-flex items-center rounded-md px-3.5 py-1.5 text-sm font-semibold text-muted-foreground hover:text-primary hover:bg-accent transition" activeProps={{ className: "!text-primary bg-accent" }}>
              WhatsApp
            </Link>
            <Link to="/utm-link-generator" className="hidden md:inline-flex items-center rounded-md px-3.5 py-1.5 text-sm font-semibold text-muted-foreground hover:text-primary hover:bg-accent transition" activeProps={{ className: "!text-primary bg-accent" }}>
              UTM
            </Link>
            <Link to="/qr-code-link-generator" className="hidden md:inline-flex items-center rounded-md px-3.5 py-1.5 text-sm font-semibold text-muted-foreground hover:text-primary hover:bg-accent transition" activeProps={{ className: "!text-primary bg-accent" }}>
              QR Code
            </Link>
            <MegaMenu />
          </nav>
          <span aria-hidden />
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 md:py-14">
        {children}
        <RelatedTools />
      </main>

      <footer className="border-t border-border mt-20 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
          <div className="grid md:grid-cols-3 lg:grid-cols-6 gap-8 mb-8">
            <div className="lg:col-span-1">
              <BrandMark />
              <p className="mt-3 text-xs text-muted-foreground leading-relaxed">
                Free browser-based builders for correctly encoded links. No signup, no account.
              </p>
              <ul className="mt-4 space-y-2 text-sm">
                <li><Link to="/" className="text-foreground/70 hover:text-primary">All link generators</Link></li>
                <li><Link to="/about" className="text-foreground/70 hover:text-primary">About us</Link></li>
                <li><Link to="/sitemap" className="text-foreground/70 hover:text-primary">Sitemap</Link></li>
              </ul>
            </div>
            {GROUPS.map((g) => (
              <div key={g.id}>
                <p className="text-xs font-bold uppercase tracking-widest text-foreground mb-3">{g.title}</p>
                <ul className="space-y-2 text-sm">
                  {toolsInGroup(g.id).map((t) => (
                    <li key={t.to}><Link to={t.to} className="text-foreground/70 hover:text-primary">{t.short}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-border/60 pt-6 flex flex-col md:flex-row gap-3 items-start md:items-center justify-between">
            <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} Businestools Links — part of businestools.online.</p>
            <p className="text-xs text-muted-foreground">Links are built in your browser; nothing you type is sent to our servers.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function IconToolGrid({ tools = TOOLS, heading, flush = false }: { tools?: Tool[]; heading?: string; flush?: boolean }) {
  return (
    <section className={flush ? "" : "mt-12"}>
      {heading && <h2 className="text-2xl md:text-3xl font-bold mb-5">{heading}</h2>}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {tools.map((t) => (
          <Link key={t.to} to={t.to} className="group block rounded-xl border border-border bg-card p-4 hover:border-primary/60 hover:shadow-warm transition">
            <div className="flex items-start gap-3">
              <ToolIcon t={t} size="w-10 h-10 text-xs" />
              <div className="min-w-0">
                <h3 className="font-semibold text-foreground group-hover:text-primary transition text-sm md:text-base leading-tight">{t.label}</h3>
                <p className="text-xs md:text-sm text-muted-foreground leading-snug mt-1">{t.blurb}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function BackToHomeLink() {
  return (
    <p className="mt-10 text-sm text-foreground/80">
      Need another URL tool? Browse the full{" "}
      <Link to="/" className="text-primary font-semibold hover:underline">link generator hub</Link>, or read{" "}
      <Link to="/about" className="text-primary font-semibold hover:underline">who builds these tools</Link>.
    </p>
  );
}
