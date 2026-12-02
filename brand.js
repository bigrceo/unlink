/* Single brand config. Change name, links, pools and CA here only. */
window.BRAND={
  name:'UNLINK',
  ticker:'UNLINK',
  tagline:'Private HYPE on Elysium.',
  accent:'#2E5BFF',
  x:'https://x.com/unlinkhl',
  github:'https://github.com/bigrceo/unlink',
  ca:'0x8eb0b2b328b2a7c00390c4f2ec2340d8840ae498', /* set by scripts/set-ca.sh — empty shows "CA: coming soon" */
  montra:'',
  chain:{id:99901,name:'Elysium',rpc:'https://rpc.elysium.kinetiq.xyz',explorer:'https://elysium.kinetiq.xyz/explorer'},
  /* Native HYPE pools. Empty address = not deployed yet. Filled by scripts/set-pools.sh after the deploy. */
  pools:[
    {hype:1,address:'0xb0400e784b0aa5Ad9920F29329717a4B16C25539',fromBlock:14774097},
    {hype:10,address:'0x1525E2B2dbd12a48838580E44edD27d98462ABe3',fromBlock:14774097},
    {hype:100,address:'0x0E9196e1a308F2Dbed4d0E92c6AD607AcE742Fe9',fromBlock:14774097}
  ]
};
window.BRAND.logo='<img class="logo" src="./logo.png" alt="" width="64" height="64">';
window.BRAND.mark='<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" transform="rotate(-45 32 32)"><rect x="3" y="24" width="25" height="16" rx="8"/><rect x="36" y="24" width="25" height="16" rx="8" stroke="#7D9BFF"/><path d="M32 13v5M32 46v5" stroke="#7D9BFF"/></g></svg>';
