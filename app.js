import { client, elysium, ABI, live, deposits, stats, fmt, ago } from "./pools.js?v=2";
import { createWalletClient, custom, isAddress, getAddress, formatEther } from "./zk/viem.js";
const $ = (id) => document.getElementById(id);
const B = window.BRAND;
const FIELD = 21888242871839275222246405745257275088548364400416034343698204186575808495617n;
let account = null, wallet = null, pick = B.pools[1], relayer = null;
const zk = () => import("./zk/zk.js");
const say = (el, t, cls = "") => { $(el).textContent = t; $(el).className = "status " + cls; };
const short = (a) => a.slice(0, 6) + "…" + a.slice(-4);
const hex = (n) => n.toString(16).padStart(62, "0");

// ---------- tabs
const tab = (w) => { $("tD").setAttribute("aria-selected", !w); $("tW").setAttribute("aria-selected", w); $("pD").hidden = w; $("pW").hidden = !w; };
$("tD").onclick = () => tab(false); $("tW").onclick = () => tab(true);
if (location.hash === "#withdraw") tab(true);

// ---------- pools
$("amounts").innerHTML = B.pools.map((p, i) => `<button type="button" data-i="${i}" aria-pressed="${p === pick}">${p.hype}<small>HYPE</small></button>`).join("");
$("amounts").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; pick = B.pools[b.dataset.i]; for (const x of $("amounts").children) x.setAttribute("aria-pressed", x === b); refresh(); };
const side = $("sideRows");
side.innerHTML = B.pools.map((p, i) => `<tr><td>${p.hype} HYPE</td><td class="r" id="sd${i}"><span class="skel"></span></td><td class="r" id="sl${i}">${p.address ? `<a class="sig" href="${B.chain.explorer}/address/${p.address}?tab=contract" target="_blank" rel="noopener">${p.address.slice(0,6)}…${p.address.slice(-4)} ↗</a>` : "—"}</td></tr>`).join("");
const counts = {};
B.pools.forEach(async (p, i) => { if (!p.address) return; try { const s = await stats(p); counts[p.hype] = s.deposits; $("sd" + i).textContent = s.deposits; refresh(); } catch { $("sd" + i).textContent = "—"; } });

// ---------- wallet
async function connect() {
  if (!window.ethereum) return say("depStatus", "No browser wallet found. Install Rabby or MetaMask.", "err");
  wallet = createWalletClient({ chain: elysium, transport: custom(window.ethereum) });
  [account] = await wallet.requestAddresses();
  try { await wallet.switchChain({ id: elysium.id }); } catch { await wallet.addChain({ chain: elysium }); }
  refresh();
}
async function refresh() {
  $("set").textContent = pick.address ? (counts[pick.hype] ?? "…") : "opens at launch";
  if (!account) { $("depBtn").textContent = "Connect wallet"; $("depBtn").disabled = false; return; }
  $("who").textContent = short(account);
  const bal = await client.getBalance({ address: account }).catch(() => null);
  $("bal").textContent = bal == null ? "—" : fmt(bal, 4) + " HYPE";
  const need = BigInt(pick.hype) * 10n ** 18n;
  const btn = $("depBtn");
  if (!pick.address) { btn.textContent = "Pools open at launch"; btn.disabled = true; }
  else if (bal != null && bal < need) { btn.textContent = `Not enough HYPE`; btn.disabled = true; }
  else { btn.textContent = `Deposit ${pick.hype} HYPE`; btn.disabled = false; }
}

// ---------- deposit
let note = null;
$("depBtn").onclick = async () => {
  if (!account) return connect().catch((e) => say("depStatus", e.shortMessage || e.message, "err"));
  try {
    $("depBtn").disabled = true;
    say("depStatus", "Making your secret note in the browser…");
    const z = await zk();
    const n = await z.newNote();
    note = `unlink-${pick.hype}-0x${hex(n.nullifier)}${hex(n.secret)}`;
    $("noteTxt").textContent = note; $("noteBox").hidden = false;
    say("depStatus", "Save the note above, then confirm the deposit in your wallet.");
    const hash = await wallet.writeContract({ account, address: pick.address, abi: ABI, functionName: "deposit", args: [n.commitment], value: BigInt(pick.hype) * 10n ** 18n });
    say("depStatus", "Deposit sent. Waiting for Elysium…");
    const r = await client.waitForTransactionReceipt({ hash });
    if (r.status !== "success") throw new Error("Deposit reverted. Your HYPE did not move.");
    say("depStatus", `Deposited ${pick.hype} HYPE. Tx ${short(hash)}. Keep the note, wait a while, then withdraw.`, "ok");
  } catch (e) { say("depStatus", e.shortMessage || e.message, "err"); }
  finally { refresh(); }
};
$("copyNote").onclick = () => navigator.clipboard.writeText(note).then(() => ($("copyNote").textContent = "Copied"));
$("dlNote").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([note + "\n"], { type: "text/plain" })); a.download = `unlink-note-${Date.now()}.txt`; a.click(); };

// ---------- withdraw
const parse = (s) => { const m = s.trim().match(/^unlink-(\d+)-0x([0-9a-f]{124})$/i); if (!m) return null; const pool = B.pools.find((p) => String(p.hype) === m[1]); return pool && { pool, nullifier: BigInt("0x" + m[2].slice(0, 62)) % FIELD, secret: BigInt("0x" + m[2].slice(62)) % FIELD }; };
fetch("/api/relay").then((r) => r.json()).then((r) => { if (r.enabled) relayer = r; checkW(); }).catch(() => {});
let wn = null;
async function checkW() {
  const p = parse($("noteIn").value); const to = $("toIn").value.trim();
  wn = null; $("wBtn").disabled = true;
  $("wBy").textContent = relayer ? `Relayer, fee ${formatEther(BigInt(relayer.fee))} HYPE` : account ? `Your wallet ${short(account)}` : "Connect a wallet to send";
  if (!$("noteIn").value.trim()) { $("wPool").textContent = $("wState").textContent = $("wGet").textContent = "—"; return; }
  if (!p) { $("wState").textContent = "Not a valid UNLINK note"; return; }
  $("wPool").textContent = `${p.pool.hype} HYPE`;
  if (!p.pool.address) { $("wState").textContent = "Pool not open yet"; return; }
  const fee = relayer ? BigInt(relayer.fee) : 0n;
  $("wGet").textContent = `${formatEther(BigInt(p.pool.hype) * 10n ** 18n - fee)} HYPE`;
  $("wState").textContent = "Checking…";
  const z = await zk(); const n = await z.fromSecrets(p.nullifier, p.secret);
  const spent = await client.readContract({ address: p.pool.address, abi: ABI, functionName: "isSpent", args: [n.nullifierHash] });
  if (spent) { $("wState").textContent = "Already withdrawn"; return; }
  $("wState").textContent = "Unspent";
  if (!isAddress(to)) { $("wBtn").textContent = "Enter a fresh address"; return; }
  if (account && getAddress(to) === getAddress(account)) { $("wBtn").textContent = "Use a different address"; return; }
  wn = { ...p, ...n, to: getAddress(to), fee };
  $("wBtn").textContent = relayer || account ? "Withdraw" : "Connect wallet to send"; $("wBtn").disabled = false;
}
let t; for (const id of ["noteIn", "toIn"]) $(id).oninput = () => { clearTimeout(t); t = setTimeout(() => checkW().catch((e) => ($("wState").textContent = e.shortMessage || e.message)), 250); };
$("wBtn").onclick = async () => {
  if (!wn) return;
  if (!relayer && !account) return connect().then(checkW).catch((e) => say("wStatus", e.message, "err"));
  try {
    $("wBtn").disabled = true;
    const z = await zk();
    say("wStatus", "Rebuilding the pool tree from Elysium…");
    const logs = await deposits(wn.pool);
    const leaves = logs.map((l) => l.args.commitment);
    const idx = leaves.indexOf(wn.commitment);
    if (idx < 0) throw new Error("This note's deposit is not in the pool. Was the deposit confirmed?");
    const zero = await client.readContract({ address: wn.pool.address, abi: ABI, functionName: "ZERO_LEAF" });
    const tree = await z.buildTree(leaves, zero);
    const known = await client.readContract({ address: wn.pool.address, abi: ABI, functionName: "isKnownRoot", args: [tree.root] });
    if (!known) throw new Error("Tree out of sync with the pool. Try again in a few seconds.");
    say("wStatus", `Proving in your browser (you blend into ${leaves.length} deposits)…`);
    const rel = relayer ? relayer.address : "0x0000000000000000000000000000000000000000";
    const pr = await z.prove(wn, tree, idx, wn.to, rel, wn.fee, "./zk/withdraw.wasm", "./zk/withdraw_final.zkey");
    const args = [pr.a, pr.b, pr.c, tree.root, wn.nullifierHash, wn.to, rel, wn.fee];
    let hash;
    if (relayer) {
      say("wStatus", "Proof done. Sending through the relayer…");
      const r = await fetch("/api/relay", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ pool: wn.pool.address, args: JSON.parse(JSON.stringify(args, (k, v) => (typeof v === "bigint" ? v.toString() : v))) }) }).then((r) => r.json());
      if (!r.hash) throw new Error(r.error || "Relayer refused the withdrawal.");
      hash = r.hash;
    } else {
      say("wStatus", "Proof done. Confirm in your wallet…");
      hash = await wallet.writeContract({ account, address: wn.pool.address, abi: ABI, functionName: "withdraw", args });
    }
    const rc = await client.waitForTransactionReceipt({ hash });
    if (rc.status !== "success") throw new Error("Withdrawal reverted. The note is still valid.");
    say("wStatus", `Unlinked. ${formatEther(BigInt(wn.pool.hype) * 10n ** 18n - wn.fee)} HYPE sent to ${short(wn.to)}. Tx ${short(hash)}.`, "ok");
    $("wState").textContent = "Already withdrawn";
  } catch (e) { say("wStatus", e.shortMessage || e.message, "err"); $("wBtn").disabled = false; }
};
if (window.ethereum) window.ethereum.request({ method: "eth_accounts" }).then((a) => { if (a[0]) connect().then(checkW).catch(() => {}); });
refresh(); checkW();
