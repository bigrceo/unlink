// UNLINK opener. Motion grammar from reference-motion-2: giant cropped type, pixel-block wipes, typed phrase with accent
// word, card swarm with camera pull-back, dot matrix, flash cuts, logo lockup. Brand colors only, no sound.
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, Easing } from "remotion";
import { loadFont as headF } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as bodyF } from "@remotion/google-fonts/Inter";
const { fontFamily: HEAD } = headF("normal", { weights: ["500", "700"] });
const { fontFamily: BODY } = bodyF("normal", { weights: ["500", "600"] });
const INK = "#05070D", BLUE = "#2E5BFF", CREAM = "#EEF1F8", DIM = "#8A93A8", LINE = "#243049", PANEL = "#0A0E18";
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const W = 1920, H = 1080;

/** The mark: two chain links pulled apart. `t` 0 = joined, 1 = broken. */
export const Mark = ({ size = 64, color = "#fff", t = 1, sw = 6 }: any) => {
  const d = interpolate(t, [0, 1], [-9, 0]);
  return <svg width={size} height={size} viewBox="0 0 64 64"><g fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" transform="rotate(-45 32 32)">
    <rect x={3 - d} y="24" width="25" height="16" rx="8" /><rect x={36 + d} y="24" width="25" height="16" rx="8" />
    <path d="M32 13v5M32 46v5" opacity={t} /></g></svg>;
};
const Pixels = ({ f, a, b, color = INK, n = 16, invert = false, w = W, h = H }: any) => {
  const t = interpolate(f, [a, b], [0, 1], cl), rows = Math.ceil(n * h / w), cw = w / n, ch = h / rows, cells = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < n; x++) {
    const k = ((x * 73 + y * 151) % 97) / 97, on = invert ? k < t : k >= t;
    if (on) cells.push(<rect key={x + "-" + y} x={x * cw} y={y * ch} width={cw + 1} height={ch + 1} fill={color} />);
  }
  return <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>{cells}</svg>;
};
const Dots = ({ f, color = "#ffffff14", w = W, h = H, id = "d" }: any) => (
  <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
    <defs><pattern id={id} width="22" height="22" patternUnits="userSpaceOnUse" patternTransform={`translate(${f * 0.6} 0)`}><circle cx="2" cy="2" r="2" fill={color} /></pattern></defs>
    <rect width={w} height={h} fill={`url(#${id})`} /></svg>
);
const Giant = ({ f, text, color = CREAM, from = 200, to = -500, size = 520, top = 230 }: any) => (
  <div style={{ position: "absolute", top, left: interpolate(f, [0, 70], [from, to], { ...cl, easing: Easing.out(Easing.quad) }), fontFamily: HEAD, fontWeight: 700, fontSize: size, letterSpacing: -size * 0.045, color, whiteSpace: "nowrap", lineHeight: 1 }}>{text}</div>
);
const Typed = ({ f, pre, word, post = "", dark = false, size = 70 }: any) => {
  const full = pre + word + post, k = Math.floor(interpolate(f, [4, 34], [0, full.length], cl));
  const a = full.slice(0, k), p1 = a.slice(0, pre.length), w = a.slice(pre.length, pre.length + word.length), p2 = a.slice(pre.length + word.length);
  return <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 500, fontSize: size, letterSpacing: -1.5, color: dark ? INK : CREAM }}>
    <span>{p1}<span style={{ color: BLUE }}>{w}</span>{p2}<span style={{ opacity: f % 30 < 15 ? 1 : 0, color: BLUE }}>|</span></span></div>;
};
// a block-explorer style trace row: everyone can follow your money
const addrs = ["0x7a3f…c41e", "0x91be…02d7", "0x4c0a…f9e3", "0xd2e8…7b10", "0x13f6…aa42", "0xb7c9…5e81"];
const Trace = ({ x, y, i }: any) => (
  <div style={{ position: "absolute", left: x, top: y, width: 420, background: PANEL, border: `1px solid ${LINE}`, padding: 22, fontFamily: HEAD, color: CREAM }}>
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, fontWeight: 500 }}><span>{addrs[i % 6]}</span><span style={{ color: BLUE }}>→</span><span>{addrs[(i + 1) % 6]}</span></div>
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 17, color: DIM, marginTop: 12, fontFamily: BODY }}><span>{[12, 3.5, 40, 7, 150, 22][i % 6]} HYPE</span><span>linked</span></div>
  </div>
);
const Swarm = ({ f }: any) => {
  const z = interpolate(f, [0, 80], [1.9, 0.72], { ...cl, easing: ease });
  return <div style={{ position: "absolute", inset: 0, transform: `scale(${z}) rotate(${interpolate(f, [0, 80], [-4, 0], cl)}deg)` }}>
    {[...Array(24)].map((_, i) => <Trace key={i} i={i} x={(i % 5) * 460 - 220 + (i % 2) * 40} y={Math.floor(i / 5) * 200 - 40 + (i % 3) * 16} />)}
  </div>;
};
// two wallets, the line between them snaps
const Snap = ({ f }: any) => {
  const t = interpolate(f, [20, 46], [0, 1], { ...cl, easing: ease });
  const box = (label: string, a: string, amt: string, x: number, hl: boolean) => <div style={{ position: "absolute", left: x, top: 420, width: 560, background: PANEL, border: `2px solid ${hl ? BLUE : LINE}`, padding: 34, fontFamily: HEAD, color: CREAM }}>
    <div style={{ fontSize: 20, letterSpacing: 3, color: DIM, fontWeight: 500 }}>{label}</div><div style={{ fontSize: 48, fontWeight: 700, marginTop: 10 }}>{a}</div><div style={{ fontSize: 24, color: DIM, marginTop: 6, fontFamily: BODY }}>{amt}</div></div>;
  return <>
    {box("YOUR WALLET · PUBLIC", "0x7a3f…c41e", "Deposits 10 HYPE", 160 - t * 60, false)}
    {box("FRESH ADDRESS · NEW", "0x1d09…88b2", "Receives 10 HYPE", 1200 + t * 60, true)}
    <div style={{ position: "absolute", left: 720 - t * 60, top: 530, height: 6, width: interpolate(t, [0, 1], [480, 150]), background: LINE }} />
    <div style={{ position: "absolute", right: 720 - t * 60, top: 530, height: 6, width: interpolate(t, [0, 1], [480, 150]), background: BLUE }} />
    <div style={{ position: "absolute", left: W / 2 - 60, top: 474, transform: `scale(${interpolate(f, [30, 50], [0.4, 1], { ...cl, easing: ease })})`, opacity: interpolate(f, [26, 40], [0, 1], cl) }}><Mark size={120} color={BLUE} t={t} sw={6} /></div>
    <div style={{ position: "absolute", top: 760, width: W, textAlign: "center", fontFamily: HEAD, fontSize: 40, letterSpacing: 8, color: BLUE, opacity: interpolate(f, [46, 60], [0, 1], cl) }}>NO LINK ON-CHAIN</div>
  </>;
};
// one word per beat, bottom-left, with a corner counter
const Steps = ({ f }: any) => {
  const words = ["Deposit.", "Wait.", "Prove.", "Withdraw."], i = Math.min(3, Math.floor(f / 26));
  return <>
    <div style={{ position: "absolute", left: 120, bottom: 110, fontFamily: HEAD, fontWeight: 700, fontSize: 230, letterSpacing: -10, color: CREAM, lineHeight: 1 }}>{words[i]}</div>
    <div style={{ position: "absolute", right: 120, top: 100, fontFamily: HEAD, fontSize: 34, color: CREAM, textAlign: "right" }}><div style={{ fontSize: 20, letterSpacing: 4, opacity: 0.7 }}>PROOF IN YOUR BROWSER</div>{interpolate(f, [52, 104], [0, 1.6], cl).toFixed(1)} s</div>
  </>;
};
const Ticket = ({ f }: any) => {
  const v = interpolate(f, [10, 60], [0, 10], { ...cl, easing: ease });
  return <div style={{ position: "absolute", left: W / 2 - 360, top: 200, width: 720, background: "#fff", padding: 48, fontFamily: HEAD, border: `2px solid ${INK}`, transform: `scale(${interpolate(f, [0, 20], [0.9, 1], { ...cl, easing: ease })})` }}>
    <div style={{ fontSize: 26, color: "#5C6680", fontFamily: BODY }}>Fresh address · 0x1d09…88b2</div>
    <div style={{ fontSize: 130, fontWeight: 700, color: INK, letterSpacing: -5, marginTop: 10 }}>+{v.toFixed(2)} <span style={{ fontSize: 60, letterSpacing: -1 }}>HYPE</span></div>
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, color: "#333", marginTop: 26, fontFamily: BODY }}><span>Link to your old wallet</span><span style={{ fontWeight: 600 }}>{f > 50 ? "none" : "…"}</span></div>
    <div style={{ marginTop: 32, background: f > 70 ? BLUE : INK, padding: "24px 0", textAlign: "center", fontSize: 30, fontWeight: 700, letterSpacing: 2, color: "#fff" }}>{f > 70 ? "UNLINKED ✓" : "WITHDRAW"}</div>
  </div>;
};
const Lockup = ({ f, sub }: any) => (
  <AbsoluteFill style={{ background: BLUE, alignItems: "center", justifyContent: "center" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 40, transform: `scale(${interpolate(f, [0, 24], [1.3, 1], { ...cl, easing: ease })})` }}>
      <Mark size={220} t={interpolate(f, [6, 40], [0, 1], { ...cl, easing: ease })} sw={6} />
      <span style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 200, color: "#fff", letterSpacing: -8 }}>unlink</span>
    </div>
    <div style={{ position: "absolute", top: H / 2 + 160, fontFamily: BODY, fontWeight: 500, fontSize: 40, color: "#fff", opacity: interpolate(f, [20, 40], [0, 1], cl) }}>{sub}</div>
    <Pixels f={f} a={0} b={14} color={INK} />
  </AbsoluteFill>
);
const Sh = ({ from, dur, children, bg = INK }: any) => <Sequence from={from} durationInFrames={dur}><Box bg={bg}>{children}</Box></Sequence>;
const Box = ({ bg, children }: any) => { const f = useCurrentFrame(); return <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>{children(f)}</AbsoluteFill>; };

// First post, 15 s, silent
export const Opener = () => (
  <AbsoluteFill style={{ background: INK }}>
    <Sh from={0} dur={70} bg={BLUE}>{(f: number) => <><Giant f={f} text="YOUR WALLET" color="#fff" from={120} to={-900} size={520} /><Pixels f={f} a={52} b={70} invert /></>}</Sh>
    <Sh from={70} dur={80} bg={CREAM}>{(f: number) => <Typed f={f} pre="Everyone can " word="follow" post=" your money." dark />}</Sh>
    <Sh from={150} dur={80}>{(f: number) => <><Dots f={f} /><Swarm f={f} /><Pixels f={f} a={0} b={14} color={BLUE} /></>}</Sh>
    <Sh from={230} dur={70} bg={CREAM}>{(f: number) => <Giant f={f} text="UNLINK IT." color={INK} from={260} to={-640} size={560} top={220} />}</Sh>
    <Sh from={300} dur={110}>{(f: number) => <><Dots f={f} id="d2" /><Snap f={f} /><Pixels f={f} a={0} b={12} color={CREAM} /></>}</Sh>
    <Sh from={410} dur={110} bg={BLUE}>{(f: number) => <Steps f={f} />}</Sh>
    <Sh from={520} dur={110} bg={CREAM}>{(f: number) => <Ticket f={f} />}</Sh>
    <Sh from={630} dur={70}>{(f: number) => <><Typed f={f} pre="Native " word="HYPE" post=" on Elysium." /><Pixels f={f} a={0} b={12} color={BLUE} /></>}</Sh>
    <Sh from={700} dur={200}>{(f: number) => <Lockup f={f} sub="Unlink your wallet." />}</Sh>
  </AbsoluteFill>
);

// X banner 1500x500: brand phrase + product visual + domain. No logo, no name.
export const Banner = () => (
  <AbsoluteFill style={{ background: BLUE, overflow: "hidden" }}>
    <Dots f={0} w={1500} h={500} color="#ffffff22" id="bd" />
    {/* keep the bottom-left 420x200 free for the X avatar */}
    <div style={{ position: "absolute", left: 460, top: 52, fontFamily: HEAD, fontWeight: 700, fontSize: 92, letterSpacing: -4, color: "#fff", lineHeight: 0.95 }}>Unlink your wallet.</div>
    <div style={{ position: "absolute", left: 460, top: 160, fontFamily: BODY, fontWeight: 500, fontSize: 26, color: "#DCE4FF" }}>Deposit HYPE. Withdraw to a fresh address. No link on-chain.</div>
    <div style={{ position: "absolute", left: 460, top: 262, display: "flex", alignItems: "center" }}>
      {[["YOUR WALLET · PUBLIC", "0x7a3f…c41e", "Deposits 10 HYPE", false], null, ["FRESH ADDRESS · NEW", "0x1d09…88b2", "Receives 10 HYPE", true]].map((b: any, i) => b ? (
        <div key={i} style={{ width: 380, background: INK, border: `2px solid ${b[3] ? "#fff" : INK}`, padding: "20px 24px", fontFamily: HEAD, color: CREAM }}>
          <div style={{ fontSize: 14, letterSpacing: 2.4, color: DIM }}>{b[0]}</div><div style={{ fontSize: 32, fontWeight: 700, marginTop: 6 }}>{b[1]}</div><div style={{ fontSize: 17, color: DIM, fontFamily: BODY, marginTop: 2 }}>{b[2]}</div></div>
      ) : <div key={i} style={{ width: 160, display: "flex", alignItems: "center", justifyContent: "space-between" }}><div style={{ width: 54, height: 4, background: INK }} /><div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 15, letterSpacing: 2, color: "#fff" }}>✕</div><div style={{ width: 54, height: 4, background: "#fff" }} /></div>)}
    </div>
    <div style={{ position: "absolute", right: 48, bottom: 30, fontFamily: HEAD, fontWeight: 700, fontSize: 30, color: "#fff", letterSpacing: -0.5 }}>unlinkhl.xyz</div>
  </AbsoluteFill>
);
export const Pfp = () => <AbsoluteFill style={{ background: BLUE, alignItems: "center", justifyContent: "center" }}><Mark size={300} color="#fff" sw={6} /></AbsoluteFill>;
// OG 1200x630, no logo, no name
export const Og = () => (
  <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
    <Dots f={0} w={1200} h={630} color="#ffffff12" id="od" />
    <div style={{ position: "absolute", left: 70, top: 90, fontFamily: HEAD, fontWeight: 700, fontSize: 120, letterSpacing: -6, color: CREAM, lineHeight: 0.92 }}>UNLINK<br />YOUR <span style={{ color: BLUE }}>WALLET.</span></div>
    <div style={{ position: "absolute", left: 70, top: 380, fontFamily: BODY, fontSize: 30, color: DIM, width: 900 }}>Deposit HYPE. Withdraw it to a fresh address.<br />Nothing on-chain links the two.</div>
    <div style={{ position: "absolute", left: 70, bottom: 56, fontFamily: HEAD, fontWeight: 700, fontSize: 26, color: BLUE, letterSpacing: 3 }}>ZERO-KNOWLEDGE · NATIVE HYPE · ELYSIUM</div>
  </AbsoluteFill>
);
