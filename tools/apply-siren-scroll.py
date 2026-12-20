"""Apply the tested scroll-driven siren transition to the approved V3 preview.
Usage: python tools/apply-siren-scroll.py SKULLNRUM-V3-siren-fade.html SKULLNRUM-V3-siren-scroll.html
Does not modify the input or production index.
"""
from pathlib import Path
import sys

src, out = map(Path, sys.argv[1:])
s = src.read_text()
old = """/* Fixed composition; fade the original artwork and its water together. */
.watcher-apparition{animation:skullnrumSirenBreath 14s ease-in-out infinite;will-change:opacity}
@keyframes skullnrumSirenBreath{0%,100%{opacity:0}20%,55%{opacity:1}82%{opacity:0}}
@media(prefers-reduced-motion:reduce){.watcher-apparition{animation:none;opacity:1;will-change:auto}}"""
new = """/* Fixed composition. Scroll controls the whole apparition, including water. */
.watcher-passage.siren-scroll-ready .watcher-apparition{opacity:var(--siren-opacity,0);will-change:opacity}
@media(prefers-reduced-motion:reduce){.watcher-passage.siren-scroll-ready .watcher-apparition{opacity:1;will-change:auto}}"""
js = """<script id="siren-scroll-transition">
(()=>{'use strict';
const passage=document.querySelector('.watcher-passage');
if(!passage)return;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=v=>Math.max(0,Math.min(1,v));
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
let frame=0;
function render(){
 frame=0;
 if(reduce.matches){passage.style.setProperty('--siren-opacity','1');return}
 const rect=passage.getBoundingClientRect(),vh=window.innerHeight;
 // Passage enters at the bottom of the screen and exits at the top.
 const progress=clamp((vh-rect.top)/Math.max(1,vh+rect.height));
 const opacity=smooth(0,.20,progress)*(1-smooth(.60,.85,progress));
 passage.style.setProperty('--siren-opacity',String(opacity));
}
function wake(){if(!frame)frame=requestAnimationFrame(render)}
passage.classList.add('siren-scroll-ready');render();
addEventListener('scroll',wake,{passive:true});
addEventListener('resize',wake,{passive:true});
addEventListener('pageshow',wake);addEventListener('load',wake,{once:true});
window.visualViewport?.addEventListener('resize',wake,{passive:true});
reduce.addEventListener?.('change',wake);
if('ResizeObserver' in window)new ResizeObserver(wake).observe(document.body);
})();
</script>"""
if src.resolve() == out.resolve():
    raise SystemExit("Refusing to overwrite the source")
if s.count(old) != 1 or s.count("</body>") != 1 or 'id="siren-scroll-transition"' in s:
    raise SystemExit("Unexpected preview version; no file changed")
v = s.replace(old, new).replace("</body>", js + "\n</body>", 1)
assert v.replace(new, old).replace(js + "\n", "") == s
out.write_text(v)
