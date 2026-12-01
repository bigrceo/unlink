/* Single brand config. Change name, links, pools and CA here only. */
window.BRAND={
  name:'UNLINK',
  ticker:'UNLINK',
  tagline:'Unlink your wallet.',
  accent:'#2E5BFF',
  x:'https://x.com/unlinkhl',
  github:'https://github.com/bigrceo/unlink',
  ca:'', /* set by scripts/set-ca.sh — empty shows "CA: coming soon" */
  montra:'',
  chain:{id:99901,name:'Elysium',rpc:'https://rpc.elysium.kinetiq.xyz'},
  /* Native HYPE pools. Empty address = not deployed yet. Filled by scripts/set-pools.sh after the deploy. */
  pools:[
    {hype:1,address:'',fromBlock:0},
    {hype:10,address:'',fromBlock:0},
    {hype:100,address:'',fromBlock:0}
  ]
};
window.BRAND.logo='<svg class="logo" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" transform="rotate(-45 32 32)"><rect x="3" y="24" width="25" height="16" rx="8"/><rect x="36" y="24" width="25" height="16" rx="8"/><path d="M32 13v5M32 46v5"/></g></svg>';
(()=>{const b=window.BRAND,d=document;
const XI='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M18.9 1.2h3.7l-8 9.2L24 22.8h-7.4l-5.8-7.6-6.6 7.6H.5l8.6-9.8L0 1.2h7.6l5.2 6.9zm-1.3 19.5h2L6.5 3.2H4.3z"/></svg>';
const GI='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.7 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3"/></svg>';
const social=()=>`<a href="${b.x}" target="_blank" rel="noopener" aria-label="UNLINK on X">${XI}</a><a href="${b.github}" target="_blank" rel="noopener" aria-label="UNLINK source code on GitHub">${GI}</a>`;
d.documentElement.style.setProperty('--signal',b.accent);
const apply=()=>{
for(const el of d.querySelectorAll('.brand'))if(!el.querySelector('.logo'))el.insertAdjacentHTML('afterbegin',b.logo);
for(const el of d.querySelectorAll('[data-social]'))el.innerHTML=social();
const ca=b.ca?`CA: <span class="sf-ca">${b.ca}</span>`:'CA: coming soon';
for(const el of d.querySelectorAll('footer[data-site]'))el.innerHTML=`<div class="sf-cols"><div class="sf-brand"><a href="/" class="brand" aria-label="Home">${b.logo}</a><p>${b.tagline} Deposit HYPE, withdraw it to a fresh address. Nothing on-chain links the two.</p></div><nav class="sf-links" aria-label="Footer"><a href="/app">Unlink</a><a href="/#how">How it works</a><a href="/#pools">Pools</a><a href="${b.github}" target="_blank" rel="noopener">Source code</a></nav><div class="sf-social" data-social>${social()}</div></div><p class="sf-small"><span>${ca}</span><span>Data: Elysium RPC (chain 99901) · Hyperliquid API. Non-custodial, no admin key. Not financial advice.</span></p>`;
};
d.readyState==='loading'?d.addEventListener('DOMContentLoaded',apply):apply();})();
