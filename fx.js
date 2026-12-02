// Unseen layer: titles arrive ciphered and decode; blocks reveal on scroll.
const G='▓▒░█#$%&@*+=/<>[]{}0123456789abcdef';
const ORIG=[];const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function cipher(el){const nodes=[];const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);while(w.nextNode())nodes.push([w.currentNode,w.currentNode.nodeValue]);
  ORIG.push(...nodes);if(reduce)return;let i=0;const total=Math.max(...nodes.map(n=>n[1].length));
  const t=setInterval(()=>{i++;const done=Math.floor(i/1.6);for(const [n,txt] of nodes)n.nodeValue=txt.split('').map((c,k)=>c===' '||k<done?c:G[(Math.random()*G.length)|0]).join('');if(done>=total)clearInterval(t)},26);}
const io=new IntersectionObserver(es=>{for(const e of es){if(!e.isIntersecting)continue;e.target.classList.add('in');if(e.target.matches('[data-cipher]'))cipher(e.target);io.unobserve(e.target)}},{threshold:.2});
for(const el of document.querySelectorAll('.rv,[data-cipher]'))io.observe(el);
setTimeout(()=>{for(const el of document.querySelectorAll('.rv:not(.in)'))el.classList.add('in')},1800);
setTimeout(()=>{for(const [n,t] of ORIG)n.nodeValue=t},4000);
setTimeout(()=>{for(const el of document.querySelectorAll('.rd'))el.classList.add('done')},2600);
