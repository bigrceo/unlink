import { client, live, stats, fmt } from "/pools.js?v=2";
import { formatEther, isAddress, getAddress } from "/zk/viem.js";
const $ = (id) => document.getElementById(id);
const B = window.BRAND;
const short = (a) => a.slice(0, 6) + "…" + a.slice(-4);
const hype = (v) => Number(formatEther(v)).toLocaleString("en-US", { maximumFractionDigits: 2 });
let moves = [], px = 0;
fetch("https://api.hyperliquid.xyz/info", { method: "POST", headers: { "content-type": "application/json" }, body: '{"type":"allMids"}' })
  .then((r) => r.json()).then((m) => { px = Number(m.HYPE); render(); }).catch(() => {});
const usd = (v) => (px ? ` · $${Math.round(Number(formatEther(v)) * px).toLocaleString("en-US")}` : "");

/** Native HYPE transfers in the latest ~60 s of Elysium blocks (blocks are ~0.1 s, so we sample every 5th). */
async function scan() {
  const head = await client.getBlock({ blockTag: "latest" });
  const want = [];
  for (let i = 0n; i < 120n; i++) want.push(head.number - i * 5n);
  const blocks = await Promise.all(want.map((n) => client.getBlock({ blockNumber: n, includeTransactions: true }).catch(() => null)));
  const out = [];
  for (const b of blocks) if (b && Number(head.timestamp - b.timestamp) <= 60) for (const t of b.transactions) if (t.value > 0n && t.to) out.push({ from: t.from, to: t.to, value: t.value, block: b.number });
  moves = out.sort((a, b) => Number(b.block - a.block));
  render();
}
async function render() {
  if (!moves.length) return;
  $("chipN").textContent = moves.length;
  $("moves").innerHTML = moves.slice(0, 12).map((m) => `<tr><td class="a">${short(m.from)}</td><td class="a">${short(m.to)}</td><td class="r">${hype(m.value)}</td><td class="r hide-s">${m.block.toLocaleString("en-US")}</td></tr>`).join("");
  $("marq").innerHTML = [...moves.slice(0, 24), ...moves.slice(0, 24)].map((m) => `<span>${short(m.from)} → ${short(m.to)} <b>${hype(m.value)} HYPE</b></span>`).join("");
  const big = moves.reduce((a, b) => (b.value > a.value ? b : a));
  $("tw-from").textContent = short(big.from); $("tw-to").textContent = short(big.to);
  $("tw-amt").textContent = `${hype(big.value)} HYPE${usd(big.value)}`; $("tw-amt2").textContent = `${hype(big.value)} HYPE`;
  const n = await client.getTransactionCount({ address: big.from }).catch(() => null);
  $("tw-hist").textContent = n == null ? "every transfer, forever" : `${n.toLocaleString("en-US")} transactions, all readable`;
}
scan().catch(() => ($("marq").innerHTML = "<span>Elysium RPC unavailable right now</span>"));
setInterval(() => scan().catch(() => {}), 15000);

const tick = () => client.getBlockNumber().then((n) => ($("blk").textContent = "#" + n.toLocaleString("en-US"))).catch(() => {});
tick(); setInterval(tick, 5000);
const POOL_TXT = { 1: ["Starter", "Try it with the smallest note."], 10: ["Standard", "The default size for most wallets."], 100: ["Large", "For size. Wait longer for a bigger crowd."] };
$("poolCards").innerHTML = B.pools.map((p, i) => `<div><div class="amt">${p.hype}<small>HYPE</small></div><h3>${POOL_TXT[p.hype][0]} pool</h3><p>${POOL_TXT[p.hype][1]}</p><a class="btn ${i === 1 ? "pri" : ""}" href="/app">Deposit ${p.hype} HYPE</a><ul><li><span>Contract</span><b>${p.address ? `<a href="${B.chain.explorer}/address/${p.address}?tab=contract" target="_blank" rel="noopener">${short(p.address)} ↗</a>` : "—"}</b></li><li><span>Source</span><b>verified</b></li><li><span>Deposits</span><b id="pd${i}"><span class="skel"></span></b></li><li><span>HYPE held</span><b id="pb${i}"><span class="skel"></span></b></li><li><span>Admin key</span><b>none</b></li></ul></div>`).join("");
let tDep = 0, tBal = 0n, done = 0;
B.pools.forEach(async (p, i) => { if (!p.address) return; try { const s = await stats(p); $("pd" + i).textContent = s.deposits; $("pb" + i).textContent = fmt(s.balance); tDep += s.deposits; tBal += s.balance; } catch { $("pd" + i).textContent = "—"; $("pb" + i).textContent = "—"; } if (++done === live().length) { $("st-dep").textContent = tDep; $("st-hype").textContent = fmt(tBal); } });
