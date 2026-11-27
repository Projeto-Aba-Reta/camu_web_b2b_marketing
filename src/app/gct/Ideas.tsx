"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { track } from "@/lib/track";
import { whatsappUrl } from "@/lib/contact";
import type { SceneConfig } from "@/lib/types";

const ObjectScene = dynamic(() => import("@/components/Unboxing/ObjectScene"), { ssr: false });

type Idea = { id: string; title: string; text: string; scene: SceneConfig };
type Tab = { id: string; label: string; ideas: Idea[] | null };

const SLUG = "gct";

/** Modelo 3D com autoplay: percorre os passos e mostra o texto do passo atual. */
function AutoScene({ scene }: { scene: SceneConfig }) {
  const [k, setK] = useState(1);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setK((v) => (v >= scene.steps.length ? 1 : v + 1)), scene.dur[k - 1] ?? 3000);
    return () => clearTimeout(t);
  }, [k, scene]);
  return (
    <>
      <div className="gct-stage" role="img" aria-label={scene.steps[k - 1]}>
        <ObjectScene model={scene.model} step={k} />
        <span className="gct-count">{k} / {scene.steps.length}</span>
      </div>
      <ol className="gct-steps">
        {scene.steps.map((t, i) => (
          <li key={i}>
            <button className={i + 1 === k ? "on" : ""} onClick={() => setK(i + 1)}><b>{i + 1}</b><span>{t}</span></button>
          </li>
        ))}
      </ol>
    </>
  );
}

export default function Ideas({ ideas }: { ideas: Idea[] }) {
  // Advogados e Outros ainda não têm ideias no doc: ficam "em breve" (nada inventado).
  const tabs: Tab[] = [
    { id: "medicos", label: "Médicos", ideas },
    { id: "advogados", label: "Advogados", ideas: null },
    { id: "outros", label: "Outros", ideas: null },
  ];
  const [tab, setTab] = useState(tabs[0].id);
  const [origin, setOrigin] = useState("");
  useEffect(() => {
    setOrigin(new URLSearchParams(location.search).get("utm_content") ?? "");
    track(SLUG, "open_link");
  }, []);

  const current = tabs.find((t) => t.id === tab)!;
  const wa = whatsappUrl(`Oi, Camu! Vi as ideias de peças para os clientes da GCT${origin ? ` (peça: ${origin})` : ""} e quero uma amostra.`);

  return (
    <div className="gct-root">
      <style>{CSS}</style>
      <div className="gct-bg" aria-hidden />
      <div className="gct-grain" aria-hidden />
      <main className="gct-main">
        <header className="gct-head">
          <span className="gct-brand">GCT<i> × Camu</i></span>
          <span className="gct-chip">Peças físicas</span>
        </header>
        <div className="gct-hero">
          <h1 className="gct-h1">Ideias de peças para os clientes da <em>GCT</em></h1>
          <p className="gct-lede">Objetos que ficam na mesa do cliente e explicam o trabalho por você. Veja como cada um funciona.</p>
        </div>

        <div role="tablist" aria-label="Segmento" className="gct-tabs">
          {tabs.map((t) => (
            <button key={t.id} role="tab" aria-selected={t.id === tab} onClick={() => setTab(t.id)} className="gct-tab">{t.label}</button>
          ))}
        </div>

        {!current.ideas?.length ? (
          <p className="gct-empty">Ideias para {current.label.toLowerCase()} em breve.</p>
        ) : (
          <div className="gct-grid">
            {current.ideas.map((i, n) => (
              <article key={i.id} className="gct-card">
                <span className="gct-num">0{n + 1}</span>
                <h2 className="gct-h2">{i.title}</h2>
                <p className="gct-p">{i.text}</p>
                <AutoScene scene={i.scene} />
              </article>
            ))}
          </div>
        )}
      </main>

      <div className="gct-dock">
        <a href={wa} target="_blank" rel="noopener noreferrer" onClick={() => track(SLUG, "request_piece", origin || undefined)} className="gct-cta">
          Quero uma amostra
        </a>
      </div>
    </div>
  );
}

// Identidade da GCT: fundo quase preto, brilho violeta, texto claro (docs/2026-11-26-gct-identidade-visual.md).
const CSS = `
.gct-root{--ink:#F4F0F8;--muted:#A99FB8;--line:rgba(255,255,255,.14);--accent:#9B5CE0;--glow:#7B3FC4;--font-display:var(--font-gct-display);--font-body:var(--font-gct-body);
  position:fixed;inset:0;overflow-y:auto;background:#0A070E;color:var(--ink);font-family:var(--font-body),system-ui,sans-serif}
.gct-bg{position:fixed;inset:0;pointer-events:none;background:
  radial-gradient(60% 45% at 50% 0%,color-mix(in srgb,var(--glow) 26%,transparent),transparent 70%),
  radial-gradient(90% 60% at 50% 110%,color-mix(in srgb,var(--accent) 10%,transparent),transparent 70%);animation:gctb 7s ease-in-out infinite}
@keyframes gctb{50%{opacity:.72}}
.gct-grain{position:fixed;inset:0;pointer-events:none;opacity:.09;mix-blend-mode:overlay;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")}
.gct-main{position:relative;max-width:520px;margin:0 auto;padding:max(20px,env(safe-area-inset-top)) 16px 130px}
.gct-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:28px}
.gct-brand{font:800 16px/1 var(--font-display),sans-serif;letter-spacing:.02em}
.gct-brand i{font:500 12px var(--font-body);color:var(--muted);font-style:normal;margin-left:6px}
.gct-chip{font:600 11px var(--font-body);letter-spacing:.08em;text-transform:uppercase;color:var(--accent);border:1px solid color-mix(in srgb,var(--accent) 45%,transparent);padding:5px 10px;border-radius:999px}
.gct-h1{font:800 clamp(34px,10vw,46px)/1.02 var(--font-display),sans-serif;text-wrap:balance;margin-bottom:14px}
.gct-h1 em{font-style:normal;color:var(--accent)}
.gct-lede{color:var(--muted);font-size:16px;line-height:1.5;margin-bottom:26px;max-width:42ch}
.gct-tabs{display:inline-flex;gap:4px;padding:4px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid var(--line);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);margin-bottom:22px}
.gct-tab{min-height:40px;padding:0 16px;border-radius:999px;border:0;background:transparent;color:var(--muted);cursor:pointer;font:600 14px var(--font-body);transition:background .2s,color .2s}
.gct-tab[aria-selected=true]{background:var(--accent);color:#fff}
.gct-tab:focus-visible,.gct-cta:focus-visible,.gct-steps button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.gct-grid{display:grid;gap:22px}
.gct-card{position:relative;padding:22px 18px 14px;border-radius:28px;background:rgba(255,255,255,.06);border:1px solid var(--line);
  backdrop-filter:blur(22px) saturate(140%);-webkit-backdrop-filter:blur(22px) saturate(140%);box-shadow:0 24px 60px rgba(0,0,0,.35)}
.gct-num{font:800 13px var(--font-display),sans-serif;color:var(--accent);letter-spacing:.12em}
.gct-h2{font:800 clamp(26px,7vw,32px)/1.05 var(--font-display),sans-serif;margin:6px 0 8px;text-wrap:balance}
.gct-p{color:var(--muted);font-size:15px;line-height:1.5;margin-bottom:14px}
.gct-stage{position:relative;aspect-ratio:4/5;border-radius:20px;overflow:hidden;background:rgba(0,0,0,.25)}
.gct-stage canvas{touch-action:pan-y}
.gct-count{position:absolute;top:12px;right:14px;font:700 12px var(--font-body);letter-spacing:.08em;color:var(--muted)}
.gct-steps{list-style:none;padding:0;margin-top:10px;display:grid;gap:4px}
.gct-steps button{all:unset;box-sizing:border-box;display:flex;gap:12px;align-items:flex-start;width:100%;min-height:44px;padding:10px 12px;border-radius:14px;cursor:pointer;color:var(--muted);font-size:14px;line-height:1.4}
.gct-steps b{flex:none;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;border:1px solid var(--line);font-size:12px}
.gct-steps .on{background:rgba(255,255,255,.07);color:var(--ink)}
.gct-steps .on b{background:var(--accent);color:#fff;border-color:var(--accent)}
.gct-empty{color:var(--muted);padding:28px 0}
.gct-dock{position:fixed;left:0;right:0;bottom:0;padding:40px 16px max(16px,env(safe-area-inset-bottom));pointer-events:none;background:linear-gradient(to top,#0E0C0A 40%,transparent)}
.gct-cta{pointer-events:auto;position:relative;overflow:hidden;display:grid;place-items:center;max-width:488px;margin:0 auto;min-height:54px;border-radius:999px;
  background:var(--accent);color:#fff;font:800 16px var(--font-body);text-decoration:none;box-shadow:0 10px 30px color-mix(in srgb,var(--accent) 35%,transparent);transition:transform .15s}
.gct-cta:active{transform:scale(.98)}
.gct-cta::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 35%,rgba(255,255,255,.45) 50%,transparent 65%);transform:translateX(-120%);animation:gctsh 4s 1.5s infinite}
@keyframes gctsh{to{transform:translateX(120%)}}
@media (prefers-reduced-motion:reduce){.gct-bg,.gct-cta::after{animation:none}}
@media (min-width:900px){
  .gct-main{max-width:1180px;padding:32px 48px 140px}
  .gct-head{margin-bottom:64px}
  .gct-hero{max-width:760px;margin-bottom:12px}
  .gct-h1{font-size:clamp(56px,6vw,76px);line-height:.98}
  .gct-lede{font-size:19px;max-width:52ch;margin-bottom:36px}
  .gct-tabs{margin-bottom:36px}
  .gct-grid{grid-template-columns:repeat(2,1fr);gap:32px;align-items:start}
  .gct-card{padding:32px 30px 20px;border-radius:32px}
  .gct-h2{font-size:38px}
  .gct-p{font-size:16px;min-height:48px}
  .gct-dock{padding:60px 48px 28px}
  .gct-cta{max-width:340px;margin:0 0 0 auto;min-height:58px}
}
`;
