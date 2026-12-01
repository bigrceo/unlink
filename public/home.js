import { client, live, stats, fmt } from "/pools.js";
const $ = (id) => document.getElementById(id);
const B = window.BRAND;
const tick = () => client.getBlockNumber().then((n) => ($("blk").textContent = "#" + n.toLocaleString("en-US"))).catch(() => ($("blk").textContent = "offline"));
tick(); setInterval(tick, 4000);
fetch("https://api.hyperliquid.xyz/info", { method: "POST", headers: { "content-type": "application/json" }, body: '{"type":"allMids"}' })
  .then((r) => r.json()).then((m) => ($("px").textContent = "$" + Number(m.HYPE).toFixed(2))).catch(() => ($("px").textContent = "—"));
const rows = $("poolRows");
rows.innerHTML = B.pools.map((p, i) => `<tr><td class="big">${p.hype} HYPE</td><td class="num" id="d${i}">${p.address ? '<span class="skel"></span>' : "—"}</td><td class="num" id="w${i}">${p.address ? '<span class="skel"></span>' : "—"}</td><td class="num hide-sm" id="b${i}">${p.address ? '<span class="skel"></span>' : "—"}</td></tr>`).join("");
if (!live().length) { $("poolState").textContent = "opening at launch"; $("tvl").textContent = "opens at launch"; }
else {
  let total = 0n;
  Promise.all(B.pools.map(async (p, i) => {
    if (!p.address) return;
    const s = await stats(p);
    $("d" + i).textContent = s.deposits; $("w" + i).textContent = s.withdrawn; $("b" + i).textContent = fmt(s.balance);
    total += s.balance;
  })).then(() => { $("tvl").textContent = fmt(total) + " HYPE"; $("poolState").textContent = "live"; })
    .catch(() => { $("poolState").textContent = "rpc unavailable"; $("tvl").textContent = "—"; });
}
