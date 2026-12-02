import { client, live, stats, fmt } from "/pools.js";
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
  $("moves").innerHTML = moves.slice(0, 12).map((m) => `<tr><td class="addr">${short(m.from)}</td><td class="addr">${short(m.to)}</td><td class="r">${hype(m.value)}</td><td class="r hide-s">${m.block.toLocaleString("en-US")}</td></tr>`).join("");
  $("marq").innerHTML = [...moves.slice(0, 24), ...moves.slice(0, 24)].map((m) => `<span>${short(m.from)} → ${short(m.to)} <b>${hype(m.value)} HYPE</b></span>`).join("");
  const big = moves.reduce((a, b) => (b.value > a.value ? b : a));
  $("tw-from").textContent = short(big.from); $("tw-to").textContent = short(big.to);
  $("tw-amt").textContent = `${hype(big.value)} HYPE${usd(big.value)}`; $("tw-amt2").textContent = `${hype(big.value)} HYPE`;
  const n = await client.getTransactionCount({ address: big.from }).catch(() => null);
  $("tw-hist").textContent = n == null ? "every transfer, forever" : `${n.toLocaleString("en-US")} transactions, all readable`;
}
scan().catch(() => ($("marq").innerHTML = "<span>Elysium RPC unavailable right now</span>"));
setInterval(() => scan().catch(() => {}), 15000);

client.getBlockNumber().then((n) => ($("proof").innerHTML = `Elysium block <b>#${n.toLocaleString("en-US")}</b> · ${live().length ? "pools live on chain 99901" : "pools open at launch"} · proofs made in your browser`)).catch(() => ($("proof").textContent = ""));
$("poolCards").innerHTML = B.pools.map((p, i) => `<div class="pool"><div class="big">${p.hype}<small>HYPE</small></div>${p.address ? `<a class="pa" href="${B.chain.explorer}/address/${p.address}?tab=contract" target="_blank" rel="noopener"><code>${p.address}</code><span>Verified source ↗</span></a>` : "<code>Deploys at launch</code>"}<div class="st"><span>Deposits</span><b id="pd${i}">${p.address ? '<span class="skel"></span>' : "—"}</b></div><div class="st"><span>HYPE held</span><b id="pb${i}">${p.address ? '<span class="skel"></span>' : "—"}</b></div></div>`).join("");
B.pools.forEach(async (p, i) => { if (!p.address) return; try { const s = await stats(p); $("pd" + i).textContent = s.deposits; $("pb" + i).textContent = fmt(s.balance); } catch { $("pd" + i).textContent = "—"; } });

$("chkF").onsubmit = async (e) => {
  e.preventDefault();
  const a = $("chkI").value.trim();
  if (!isAddress(a)) { $("ck-l").textContent = "not an address"; return; }
  const ad = getAddress(a);
  for (const k of ["ck-n", "ck-b", "ck-s", "ck-l"]) $(k).innerHTML = '<span class="skel"></span>';
  const [n, b] = await Promise.all([client.getTransactionCount({ address: ad }), client.getBalance({ address: ad })]);
  const seen = moves.filter((m) => getAddress(m.from) === ad || getAddress(m.to) === ad).length;
  $("ck-n").textContent = n.toLocaleString("en-US"); $("ck-b").textContent = hype(b) + " HYPE";
  $("ck-s").textContent = seen ? `${seen} transfer${seen > 1 ? "s" : ""}` : "no";
  $("ck-l").textContent = n > 0 ? "yes, by every one of them" : "not yet";
};
