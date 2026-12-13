/** Browser-side client for the free is.gd API. Tries fetch first and falls back to JSONP if CORS blocks the request. */
type IsGdResult = { shorturl?: string; errorcode?: number; errormessage?: string };

function query(url: string, alias?: string) {
  const q = new URLSearchParams({ format: "json", url });
  if (alias) q.set("shorturl", alias);
  return q;
}

function jsonp(q: URLSearchParams): Promise<IsGdResult> {
  return new Promise((resolve, reject) => {
    const cb = `isgd_cb_${Math.random().toString(36).slice(2)}`;
    const w = window as unknown as Record<string, unknown>;
    const script = document.createElement("script");
    const cleanup = () => { delete w[cb]; script.remove(); clearTimeout(timer); };
    const timer = setTimeout(() => { cleanup(); reject(new Error("timeout")); }, 10000);
    w[cb] = (data: IsGdResult) => { cleanup(); resolve(data); };
    script.onerror = () => { cleanup(); reject(new Error("network")); };
    q.set("callback", cb);
    script.src = `https://is.gd/create.php?${q.toString()}`;
    document.head.appendChild(script);
  });
}

export async function shortenWithIsGd(url: string, alias?: string): Promise<{ short?: string; error?: string }> {
  const q = query(url, alias?.trim() || undefined);
  let data: IsGdResult;
  try {
    const r = await fetch(`https://is.gd/create.php?${q.toString()}`);
    data = (await r.json()) as IsGdResult;
  } catch {
    try { data = await jsonp(new URLSearchParams(q)); } catch { return { error: "Could not reach is.gd. Check your connection or try again in a moment." }; }
  }
  if (data.shorturl) return { short: data.shorturl };
  return { error: data.errormessage || "The service could not shorten this URL." };
}

export function validateAlias(alias: string): string | null {
  const a = alias.trim();
  if (!a) return null;
  return /^[A-Za-z0-9_]{5,30}$/.test(a) ? null : "The alias must be 5 to 30 letters, numbers or underscores.";
}
