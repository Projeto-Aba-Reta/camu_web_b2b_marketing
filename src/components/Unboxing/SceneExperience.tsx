"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import type { LeadData, Piece } from "@/lib/types";
import { track } from "@/lib/track";
import { themeVars } from "./Experience";
import Reveal, { type Other } from "./Reveal";

const ObjectScene = dynamic(() => import("./ObjectScene"), { ssr: false });

/** Peça com cena 3D guiada: o objeto em uso, passo a passo (autoplay, com passos clicáveis); depois vem a tela final. */
export default function SceneExperience({ lead: base, piece, other }: { lead: LeadData; piece: Piece; other?: Other }) {
  const scene = piece.scene!;
  const n = scene.steps.length;
  const lead = useMemo<LeadData>(() => ({ ...base, copy: { ...base.copy, ...piece.copy } }), [base, piece]);
  const { copy } = lead;
  const [done, setDone] = useState(false);
  const [toast, setToast] = useState("");
  const [k, setK] = useState(1);
  const [play, setPlay] = useState(true);
  const toastT = useRef(0);

  useEffect(() => { track(lead.slug, "box_open", piece.id); }, [lead.slug, piece.id]);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPlay(false);
  }, []);

  // avanço automático; ao fim do último passo, volta ao primeiro
  useEffect(() => {
    if (!play || done) return;
    const t = setTimeout(() => setK((v) => (v >= n ? 1 : v + 1)), scene.dur[k - 1] ?? 3000);
    return () => clearTimeout(t);
  }, [play, k, n, scene.dur, done]);

  const say = useCallback((s: string) => {
    setToast(s);
    window.clearTimeout(toastT.current);
    toastT.current = window.setTimeout(() => setToast(""), 2000);
  }, []);

  const next = () => { track(lead.slug, "reveal", piece.id); setDone(true); };
  const goto = (i: number) => { setPlay(false); setK(i); };

  return (
    <main className="root" style={themeVars(lead.theme)}>
      <div className="bg" aria-hidden />
      <div className="grain" aria-hidden />
      <header className="top"><div className="brand">{lead.name}</div></header>

      {!done && (
        <div className="scn">
          <motion.div className="scn-in" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="scn-head">
              <p className="eyebrow">{copy.eyebrow}</p>
              <h1>{copy.title}</h1>
              {copy.why && <p className="why">{copy.why}</p>}
            </div>
            <div className="scn-stage glass" role="img" aria-label={scene.steps[k - 1]}>
              <ObjectScene model={scene.model} step={k} />
              <span className="scn-count">{k} / {n}</span>
            </div>
            <ol className="scn-steps">
              {scene.steps.map((t, i) => (
                <li key={i}>
                  <button className={i + 1 === k ? "on" : ""} onClick={() => goto(i + 1)} aria-current={i + 1 === k}>
                    <b>{i + 1}</b><span>{t}</span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="scn-ctl">
              <button className="btn" onClick={() => setPlay((p) => !p)}>{play ? "Pausar" : "Reproduzir"}</button>
              <button className="btn" onClick={() => { setK(1); setPlay(true); }}>Recomeçar</button>
            </div>
            <button className="btn primary scn-next" onClick={next}>{copy.ctaContinue ?? "Continuar"}</button>
            {other && <button className="btn scn-other" onClick={other.go}>{other.label}</button>}
          </motion.div>
        </div>
      )}

      {toast && <div className="toast" role="status">{toast}</div>}
      {done && (
        // tela final: o objeto fica à vista no último passo antes do celular (aceso / roda fechada)
        <div className="scn-final" aria-hidden>
          <ObjectScene model={scene.model} step={Math.max(1, n - 1)} />
        </div>
      )}
      {done && <Reveal lead={lead} piece={piece} copy={copy} say={say} other={other} />}
    </main>
  );
}
