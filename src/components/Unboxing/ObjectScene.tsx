"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";

/**
 * Modelos 3D das peças da GCT (versão 3D das cenas de docs/gct-site-pecas):
 *  - "agenda": negatoscópio com placa que entra, luz que acende e celular no NFC.
 *  - "roda":   placa com janela; o disco gira um quarto de volta por etapa; celular no G do centro.
 * `step` começa em 1. Unidades dos modelos = unidades do SVG original (grupo com escala S).
 */

export type ObjectModel = "agenda" | "roda";

const S = 0.02;
const { damp } = THREE.MathUtils;
const INK = "#1d1e20", BONE = "#f2f0ea", WARM = "#ffcf8a";

/* ---------- texturas (canvas) ---------- */
function tex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const c = cv.getContext("2d")!;
  draw(c);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  c.beginPath(); c.roundRect(x, y, w, h, r);
};

/** Agenda de novembro de 2026 (1º é domingo). `lit` enche os dias úteis; sobra uma vaga. */
function agendaTex(font: string, lit: boolean) {
  const K = 10, W = 995, H = 795;
  return tex(W, H, (c) => {
    c.fillStyle = "#f6f3ea"; c.fillRect(0, 0, W, H);
    c.fillStyle = INK;
    c.font = `800 ${5 * K}px ${font}`; c.textBaseline = "middle";
    c.fillText("AGENDA", 5 * K, 7 * K);
    c.font = `600 ${3.2 * K}px ${font}`; c.textAlign = "right";
    c.fillText("NOVEMBRO", W - 5 * K, 7 * K); c.textAlign = "left";
    const gx = 5 * K, gy = 14 * K, cw = (W - 10 * K) / 7, ch = (H - gy - 5 * K) / 5;
    c.font = `600 ${2.4 * K}px ${font}`; c.fillStyle = "#8d9196";
    "DSTQQSS".split("").forEach((d, i) => c.fillText(d, gx + i * cw + 1.5 * K, 12 * K));
    for (let d = 1; d <= 30; d++) {
      const i = d - 1, col = i % 7, row = Math.floor(i / 7);
      const x = gx + col * cw, y = gy + row * ch;
      c.strokeStyle = "#d8d4c8"; c.lineWidth = 0.6 * K; c.strokeRect(x, y, cw, ch);
      c.fillStyle = "#8d9196"; c.font = `600 ${2.2 * K}px ${font}`;
      c.fillText(String(d), x + 1.2 * K, y + 2.4 * K);
      const util = col >= 1 && col <= 5;
      if (lit && util && d !== 27) {
        for (let s = 0; s < 3; s++) {
          c.fillStyle = s === 2 ? "#c96a4b" : "#e08a5f";
          rr(c, x + 1.2 * K, y + (4.4 + s * 3.1) * K, cw - 2.4 * K, 2.4 * K, 0.8 * K); c.fill();
        }
      }
    }
  });
}

/** Tela do celular: a página de ideias (mesma da rota /gct). */
function phoneTex(font: string) {
  const K = 10, W = 500, H = 960;
  return tex(W, H, (c) => {
    c.fillStyle = "#1b1d20"; rr(c, 0, 0, W, H, 7 * K); c.fill();
    c.fillStyle = "#fff"; rr(c, 3 * K, 7 * K, 44 * K, 82 * K, 3 * K); c.fill();
    c.fillStyle = "#eceae4"; rr(c, 6 * K, 10 * K, 38 * K, 5 * K, 2.5 * K); c.fill();
    c.textBaseline = "middle"; c.textAlign = "center";
    c.fillStyle = "#5d6268"; c.font = `${2.6 * K}px ${font}`; c.fillText("camu3d.com.br/gct", 25 * K, 12.6 * K);
    c.textAlign = "left"; c.fillStyle = "#1f2226"; c.font = `800 ${4.2 * K}px ${font}`;
    ["Ideias de peças", "para os clientes", "da GCT"].forEach((t, i) => c.fillText(t, 6 * K, (21 + i * 4.8) * K));
    const tabs: [string, number, number, boolean][] = [["Médicos", 6, 12, true], ["Advogados", 19.5, 15, false], ["Outros", 36, 10, false]];
    c.font = `600 ${2.4 * K}px ${font}`;
    tabs.forEach(([t, x, w, on]) => {
      rr(c, x * K, 35 * K, w * K, 5 * K, 2.5 * K);
      if (on) { c.fillStyle = "#1a1b1d"; c.fill(); } else { c.strokeStyle = "#cfccc4"; c.lineWidth = 4; c.stroke(); }
      c.fillStyle = on ? "#fff" : "#5d6268"; c.textAlign = "center"; c.fillText(t, (x + w / 2) * K, 37.6 * K);
    });
    c.textAlign = "left";
    const g = c.createLinearGradient(0, 43 * K, 0, 73 * K); g.addColorStop(0, "#2a2c30"); g.addColorStop(1, "#141516");
    c.fillStyle = g; rr(c, 6 * K, 43 * K, 38 * K, 30.4 * K, 2 * K); c.fill();
    c.fillStyle = WARM; c.fillRect(14 * K, 52 * K, 22 * K, 1.2 * K);
    c.fillStyle = "#f2f0ea"; c.font = `800 ${3.2 * K}px ${font}`; c.fillText("Agenda cheia", 14 * K, 60 * K); c.fillText("é método", 14 * K, 64 * K);
    c.fillStyle = "#1f2226"; c.font = `800 ${3 * K}px ${font}`; c.fillText("Agenda cheia é método", 6 * K, 77.6 * K);
    c.fillStyle = "#1a1b1d"; rr(c, 6 * K, 80 * K, 38 * K, 6 * K, 3 * K); c.fill();
    c.fillStyle = "#fff"; c.font = `600 ${2.8 * K}px ${font}`; c.textAlign = "center"; c.fillText("Quero uma amostra", 25 * K, 83.2 * K);
  });
}

/** Barra preta da caixa de luz. */
function barTex(font: string) {
  const K = 10, W = 1080, H = 190;
  return tex(W, H, (c) => {
    c.fillStyle = "#1a1b1d"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#f4f2ec"; c.textBaseline = "middle";
    c.font = `800 ${9.5 * K}px ${font}`; c.fillText("GCT", 6 * K, 13.5 * K);
    c.font = `600 ${5 * K}px ${font}`;
    c.fillText("AGENDA CHEIA", 29 * K, 8 * K); c.fillText("É MÉTODO.", 29 * K, 14.5 * K);
    c.strokeStyle = "#8d9196"; c.lineWidth = 8; c.lineCap = "round";
    [[4, 2.5], [7, 4.5]].forEach(([r]) => { c.beginPath(); c.arc(79 * K, 9.5 * K, r * K, -0.9, 0.9); c.stroke(); });
    c.fillStyle = "#8d9196"; c.beginPath(); c.arc(79 * K, 9.5 * K, 0.9 * K, 0, 7); c.fill();
  });
}

/** Face da placa da roda: logo, chamada e anel (a janela do disco fica vazada). */
function faceTex(font: string) {
  const K = 8, W = 128 * K, H = 208 * K;
  return tex(W, H, (c) => {
    c.setTransform(K, 0, 0, K, 64 * K, 104 * K);
    c.fillStyle = BONE; c.textBaseline = "middle";
    c.font = `800 11px ${font}`; c.fillText("GCT", -54, -96);
    c.font = `700 5.4px ${font}`; c.textAlign = "right"; c.fillText("@grupogct_", 54, -94); c.textAlign = "left";
    c.strokeStyle = BONE; c.lineWidth = 1.6;
    c.beginPath(); c.arc(0, 0, 19, (-130 * Math.PI) / 180, (-60 * Math.PI) / 180, true); c.stroke();
    c.beginPath(); c.moveTo(6.7, -18); c.lineTo(10.8, -18.7); c.lineTo(8.2, -14.2); c.closePath(); c.fill();
    c.textAlign = "center"; c.font = `700 5.8px ${font}`; c.fillText("GIRE A RODA", 0, 41);
    c.textAlign = "left"; c.font = `700 6.9px ${font}`; c.fillText("Agenda cheia não é sorte.", -54, 66);
    c.font = `italic 16px "Instrument Serif", Georgia, serif`; c.fillText("É método.", -54, 83);
    c.fillRect(-54, 96.1, 108, 0.8); c.fillRect(-54, 95.3, 27, 2.4);
  });
}

const ETAPAS = ["Reconhecimento.", "Oportunidade.", "Decisão.", "Amplificação."];
/** Disco: a etapa de cada quarto fica a 90° da anterior (a janela mostra a do topo). */
function discTex(font: string) {
  const K = 10, W = 1200;
  return tex(W, W, (c) => {
    c.setTransform(K, 0, 0, K, 60 * K, 60 * K);
    c.fillStyle = BONE; c.beginPath(); c.arc(0, 0, 60, 0, 7); c.fill();
    c.textBaseline = "middle"; c.textAlign = "center";
    ETAPAS.forEach((t, k) => {
      c.save(); c.rotate((k * Math.PI) / 2);
      c.strokeStyle = INK; c.lineWidth = 0.4; c.beginPath(); c.arc(0, -51, 5.6, 0, 7); c.stroke();
      c.lineWidth = 1.3; c.beginPath(); c.arc(0, -51, 5.6, -Math.PI / 2, -Math.PI / 2 + ((k + 1) / 4) * Math.PI * 2); c.stroke();
      c.fillStyle = INK;
      c.font = `700 7.2px ${font}`; c.fillText(t, 0, -40);
      c.font = `700 5px ${font}`; c.fillText(`ETAPA ${k + 1} DE 4`, 0, -32);
      c.restore();
    });
  });
}

const glowTex = () => tex(256, 256, (c) => {
  const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, "rgba(255,207,138,1)"); g.addColorStop(1, "rgba(255,207,138,0)");
  c.fillStyle = g; c.fillRect(0, 0, 256, 256);
});

/* ---------- peças em comum ---------- */
const frameShape = (w: number, h: number, r: number) => {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
};

/** Celular: entra pela direita, encosta no NFC e depois se aproxima para mostrar a página. */
type V3 = [number, number, number];
function Phone({ on, tap, zoom, ring, phone }: { on: boolean; tap: V3; zoom: V3; ring: V3; phone: THREE.Texture }) {
  const g = useRef<THREE.Group>(null);
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  const t0 = useRef(0);
  const was = useRef(false);
  useFrame((st, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05), o = g.current; if (!o) return;
    if (on && !was.current) t0.current = st.clock.elapsedTime;
    was.current = on;
    const t = on ? st.clock.elapsedTime - t0.current : 0;
    const big = on && t > 2.2;
    const to: V3 = !on ? [150, 40, 30] : big ? zoom : tap;
    const sc = !on ? 0.62 : big ? 1.72 : 0.62;
    o.position.x = damp(o.position.x, to[0], 3.2, dt);
    o.position.y = damp(o.position.y, to[1], 3.2, dt);
    o.position.z = damp(o.position.z, to[2], 3.2, dt);
    o.scale.setScalar(damp(o.scale.x, sc, 3.2, dt));
    o.rotation.y = damp(o.rotation.y, big ? 0 : -0.35, 3, dt);
    o.visible = o.position.x < 140;
    rings.current.forEach((m, i) => {
      if (!m) return;
      const p = on && !big && t > 0.9 ? ((t - 0.9 + i * 0.5) % 1.2) / 1.2 : -1;
      m.visible = p >= 0;
      if (p >= 0) { m.scale.setScalar(0.3 + p * 1.9); (m.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - p); }
    });
  });
  return (
    <>
      <group ref={g} position={[150, 40, 30]}>
        <RoundedBox args={[50, 96, 4]} radius={6} smoothness={4} position={[0, 0, 0]}>
          <meshStandardMaterial color="#1b1d20" roughness={0.4} />
        </RoundedBox>
        <mesh position={[0, 0, 2.05]}>
          <planeGeometry args={[50, 96]} />
          <meshBasicMaterial map={phone} transparent toneMapped={false} />
        </mesh>
      </group>
      {[0, 1].map((i) => (
        <mesh key={i} ref={(m) => { rings.current[i] = m; }} position={ring} visible={false}>
          <ringGeometry args={[5.6, 6.6, 48]} />
          <meshBasicMaterial color="#ffcf8a" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
    </>
  );
}

/* ---------- A · negatoscópio ---------- */
function Agenda({ step, font, phone }: { step: number; font: string; phone: THREE.Texture }) {
  const plate = useRef<THREE.Group>(null);
  const lit = useRef<THREE.MeshBasicMaterial>(null);
  const halo = useRef<THREE.MeshBasicMaterial>(null);
  const body = useRef<THREE.MeshStandardMaterial>(null);
  const btn = useRef<THREE.Mesh>(null);
  const led = useRef<THREE.MeshBasicMaterial>(null);
  const lamp = useRef<THREE.PointLight>(null);
  const t3 = useRef(0);
  const T = useMemo(() => ({ off: agendaTex(font, false), on: agendaTex(font, true), bar: barTex(font), glow: glowTex() }), [font]);
  const frame = useMemo(() => {
    const s = frameShape(114, 109.5, 5);
    const h = new THREE.Path(); h.moveTo(-46.75, -36.75); h.lineTo(-46.75, 36.75); h.lineTo(46.75, 36.75); h.lineTo(46.75, -36.75); h.closePath();
    s.holes.push(h);
    const g = new THREE.ExtrudeGeometry(s, { depth: 12, bevelEnabled: true, bevelSize: 0.6, bevelThickness: 0.6, bevelSegments: 2 });
    return g;
  }, []);
  const isLit = step >= 3, up = step <= 1 ? 74 : 0;
  const prev = useRef(step);
  useFrame((st, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    if (prev.current < 3 && step >= 3) t3.current = st.clock.elapsedTime;
    prev.current = step;
    if (plate.current) plate.current.position.y = damp(plate.current.position.y, up, 2.6, dt);
    const l = isLit ? 1 : 0;
    if (lit.current) lit.current.opacity = damp(lit.current.opacity, l, 2.2, dt);
    if (halo.current) halo.current.opacity = damp(halo.current.opacity, l * 0.55, 2.2, dt);
    if (led.current) led.current.opacity = damp(led.current.opacity, l * 0.8, 2.2, dt);
    if (lamp.current) lamp.current.intensity = damp(lamp.current.intensity, l * 7, 2.2, dt);
    if (body.current) body.current.color.lerp(new THREE.Color(isLit ? "#141516" : "#232427"), Math.min(1, dt * 2.5));
    if (btn.current) { // botão afunda um instante ao acender
      const p = isLit ? st.clock.elapsedTime - t3.current : 9;
      btn.current.position.z = 14 - (p < 0.5 ? Math.sin((p / 0.5) * Math.PI) * 2.2 : 0);
    }
  });
  return (
    <group scale={S}>
      {/* base e sombra */}
      <mesh position={[0, -(112 - 17), 4]} receiveShadow><boxGeometry args={[122, 5, 10]} /><meshStandardMaterial color="#232427" roughness={0.6} /></mesh>
      {/* luz atrás da placa */}
      <mesh position={[0, -(43.75 - 17), 0.4]}><planeGeometry args={[93.5, 73.5]} /><meshBasicMaterial color="#f6f3ea" /></mesh>
      <mesh position={[0, -(43.75 - 17), -2]}><planeGeometry args={[230, 200]} /><meshBasicMaterial ref={halo} map={T.glow} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
      {/* placa da agenda */}
      <group ref={plate} position={[0, 74, 0]}>
        <mesh position={[0, -(43.75 - 17), 5]} castShadow>
          <boxGeometry args={[99.5, 79.5, 1.6]} />
          <meshStandardMaterial color="#f6f3ea" roughness={0.5} />
        </mesh>
        <mesh position={[0, -(43.75 - 17), 5.85]}><planeGeometry args={[99.5, 79.5]} /><meshStandardMaterial map={T.off} roughness={0.6} /></mesh>
        <mesh position={[0, -(43.75 - 17), 5.9]}><planeGeometry args={[99.5, 79.5]} /><meshBasicMaterial ref={lit} map={T.on} transparent opacity={0} toneMapped={false} /></mesh>
      </group>
      {/* corpo */}
      <mesh geometry={frame} position={[0, -(54.75 - 17), 0]} castShadow receiveShadow>
        <meshStandardMaterial ref={body} color="#232427" roughness={0.45} metalness={0.1} />
      </mesh>
      <mesh position={[0, -(97 - 17), 12.15]}><planeGeometry args={[108, 19]} /><meshBasicMaterial map={T.bar} toneMapped={false} /></mesh>
      <mesh position={[44, -(97 - 17), 12.2]}><circleGeometry args={[8, 32]} /><meshBasicMaterial ref={led} color={WARM} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
      <mesh ref={btn} position={[44, -(97 - 17), 14]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[5.5, 5.5, 3, 32]} /><meshStandardMaterial color="#f4f2ec" roughness={0.4} />
      </mesh>
      <mesh position={[44, -(97 - 17), 15.6]}><circleGeometry args={[2, 24]} /><meshBasicMaterial color="#2e3135" /></mesh>
      <pointLight ref={lamp} position={[0, -(43.75 - 17), 30]} color={WARM} intensity={0} distance={0} decay={2} />
      <Phone on={step >= 4} tap={[27, -55, 30]} zoom={[10, -22, 70]} ring={[27, -80, 13]} phone={phone} />
    </group>
  );
}

/* ---------- C · roda ---------- */
function Roda({ step, font, phone }: { step: number; font: string; phone: THREE.Texture }) {
  const disc = useRef<THREE.Mesh>(null);
  const T = useMemo(() => ({
    face: faceTex(font), disc: discTex(font),
    g: tex(128, 128, (c) => { c.fillStyle = BONE; c.font = `800 100px ${font}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("G", 64, 70); }),
  }), [font]);
  const plaque = useMemo(() => {
    const s = frameShape(128, 208, 10);
    const h = new THREE.Path();
    h.moveTo(41.01, 41.01); h.absarc(0, 0, 58, Math.PI / 4, (3 * Math.PI) / 4, false);
    h.lineTo(-18.38, 18.38); h.absarc(0, 0, 26, (3 * Math.PI) / 4, Math.PI / 4, true); h.closePath();
    s.holes.push(h);
    return new THREE.ExtrudeGeometry(s, { depth: 6, bevelEnabled: true, bevelSize: 0.5, bevelThickness: 0.5, bevelSegments: 2 });
  }, []);
  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    if (disc.current) disc.current.rotation.z = damp(disc.current.rotation.z, (Math.min(step, 4) - 1) * (Math.PI / 2), 4, dt);
  });
  return (
    <group scale={S}>
      <mesh ref={disc} position={[0, 0, 0.2]}><circleGeometry args={[60, 96]} /><meshStandardMaterial map={T.disc} roughness={0.7} /></mesh>
      <mesh geometry={plaque} position={[0, 0, 0.5]} castShadow receiveShadow>
        <meshStandardMaterial color="#232427" roughness={0.5} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0, 7.05]}><planeGeometry args={[128, 208]} /><meshBasicMaterial map={T.face} transparent toneMapped={false} /></mesh>
      <mesh position={[0, 0, 7.3]} rotation-x={Math.PI / 2}><cylinderGeometry args={[9.4, 9.4, 1.2, 40]} /><meshStandardMaterial color="#232427" roughness={0.4} /></mesh>
      <mesh position={[0, 0, 7.95]}><planeGeometry args={[13, 13]} /><meshBasicMaterial map={T.g} transparent toneMapped={false} /></mesh>
      <Phone on={step >= 5} tap={[8, -24, 28]} zoom={[0, -6, 62]} ring={[0, 0, 8.4]} phone={phone} />
    </group>
  );
}

/* ---------- cena ---------- */
function Float({ children }: { children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame((st, dtRaw) => { // leve inclinação seguindo o ponteiro
    const dt = Math.min(dtRaw, 0.05), o = g.current; if (!o) return;
    o.rotation.y = damp(o.rotation.y, st.pointer.x * 0.28, 3, dt);
    o.rotation.x = damp(o.rotation.x, -st.pointer.y * 0.14, 3, dt);
  });
  return <group ref={g}>{children}</group>;
}

export default function ObjectScene({ model, step }: { model: ObjectModel; step: number }) {
  const font = useMemo(() => (typeof document === "undefined" ? "sans-serif" : getComputedStyle(document.body).fontFamily || "sans-serif"), []);
  const phone = useMemo(() => phoneTex(font), [font]);
  return (
    <Canvas shadows dpr={[1, 2]} camera={{ fov: 30, position: [0, 0.1, model === "agenda" ? 10.5 : 10.2] }} gl={{ antialias: true }}>
      <ambientLight intensity={1.1} />
      <hemisphereLight args={["#ffffff", "#3a3631", 0.9]} />
      <directionalLight position={[-3, 6, 8]} intensity={2.2} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[4, -2, 6]} intensity={0.7} color="#ffd9b0" />
      <Float>
        {model === "agenda" ? <Agenda step={step} font={font} phone={phone} /> : <Roda step={step} font={font} phone={phone} />}
      </Float>
    </Canvas>
  );
}
