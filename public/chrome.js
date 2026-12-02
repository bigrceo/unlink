// Shared chrome for every page: socials, mobile menu, footer, CA, scroll reveal. Brand values come from brand.js.
(() => {
  const b = window.BRAND, d = document;
  const XI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M18.9 1.2h3.7l-8 9.2L24 22.8h-7.4l-5.8-7.6-6.6 7.6H.5l8.6-9.8L0 1.2h7.6l5.2 6.9zm-1.3 19.5h2L6.5 3.2H4.3z"/></svg>';
  const GI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.7 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3"/></svg>';
  const social = `<a href="${b.x}" target="_blank" rel="noopener" aria-label="UNLINK on X">${XI}</a><a href="${b.github}" target="_blank" rel="noopener" aria-label="UNLINK source code on GitHub">${GI}</a>`;
  const ex = (a) => `${b.chain.explorer}/address/${a}?tab=contract`;
  const short = (a) => a.slice(0, 6) + "…" + a.slice(-4);
  const apply = () => {
    for (const el of d.querySelectorAll("[data-social]")) el.innerHTML = social;
    // mobile menu
    const bt = d.getElementById("burger"), mn = d.getElementById("mnav");
    if (bt && mn) bt.onclick = () => { const o = mn.classList.toggle("open"); bt.setAttribute("aria-expanded", o); };
    // CA wherever a slot exists (hidden until set)
    for (const el of d.querySelectorAll("[data-ca]")) if (b.ca) { el.innerHTML = `CA <b>${b.ca}</b>`; el.hidden = false; }
    const f = d.getElementById("foot");
    if (f) f.innerHTML = `<div class="fg"><div><a href="/" class="mark" aria-label="UNLINK home">${b.mark}</a><p>Private HYPE on Elysium. Deposit into a sealed note, withdraw to a fresh address. No link on-chain.</p><div class="soc" data-social>${social}</div></div>
<div><h4>Product</h4><a href="/app">Deposit</a><a href="/app#withdraw">Withdraw</a><a href="/#feed">Live feed</a><a href="/#faq">FAQ</a></div>
<div><h4>Contracts</h4>${b.pools.filter((p) => p.address).map((p) => `<a href="${ex(p.address)}" target="_blank" rel="noopener">${p.hype} HYPE pool · ${short(p.address)}</a>`).join("")}<a href="${ex("0x0bEf8e24668DF3fFdD1fECd60848FD015B872cc7")}" target="_blank" rel="noopener">ZK verifier · 0x0bEf…2cc7</a></div>
<div><h4>Open source</h4><a href="${b.github}" target="_blank" rel="noopener">GitHub</a><a href="${b.github}/blob/main/contracts/src/UnlinkPool.sol" target="_blank" rel="noopener">UnlinkPool.sol</a><a href="${b.github}/blob/main/circuits/withdraw.circom" target="_blank" rel="noopener">withdraw.circom</a><a href="${b.github}/tree/main/contracts/test" target="_blank" rel="noopener">Tests</a></div></div>
<div class="fb"><div><b>Zero-knowledge</b><span>Groth16 proof made in your browser</span></div><div><b>No admin key</b><span>No owner, no pause, no upgrade</span></div><div><b>Verified contracts</b><span>Source on the Elysium explorer</span></div></div>
<div class="fl"><span>© 2026 UNLINK · Elysium (chain 99901). Not audited. Not financial advice.</span><span class="ca">${b.ca ? `CA <b>${b.ca}</b>` : "CA: coming soon"}</span></div>`;
    // scroll reveal
    const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }, { threshold: 0.12 });
    for (const el of d.querySelectorAll(".rv")) io.observe(el);
    setTimeout(() => { for (const el of d.querySelectorAll(".rv")) el.classList.add("in"); }, 2500);
  };
  d.readyState === "loading" ? d.addEventListener("DOMContentLoaded", apply) : apply();
})();
