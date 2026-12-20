
(function(){
var stage=document.getElementById('stage'),art=document.getElementById('art'),canvas=document.getElementById('patch'),status=document.getElementById('status');var W=270,H=225,X=300,Y=205,CX=426,CY=315,ctx,src,out,weights,ready=false,events=0;
status.textContent='JavaScript active. Loading original eye…';
function paint(dx,dy,label){
if(!ready)return;
var dest=out.data;
for(var j=0;j<H;j++)for(var i=0;i<W;i++){
var k=j*W+i,w=weights[k],sx=Math.max(0,Math.min(W-1.001,i-dx*w)),sy=Math.max(0,Math.min(H-1.001,j-dy*w)),ix=Math.floor(sx),iy=Math.floor(sy),fx=sx-ix,fy=sy-iy,p=(iy*W+ix)*4,o=k*4;
for(var c=0;c<4;c++){var a=src[p+c]*(1-fx)+src[p+4+c]*fx,b=src[p+W*4+c]*(1-fx)+src[p+W*4+4+c]*fx;dest[o+c]=a*(1-fy)+b*fy;}
}
ctx.putImageData(out,0,0);canvas.classList.add('ready');status.textContent=(label||'Ready')+' · X '+Math.round(dx)+' / Y '+Math.round(dy)+' · events '+events;
}
function setup(){if(ready)return;try{ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)throw Error('Canvas unavailable');ctx.drawImage(art,X,Y,W,H,0,0,W,H);src=ctx.getImageData(0,0,W,H).data;out=ctx.createImageData(W,H);weights=new Float32Array(W*H);for(var j=0;j<H;j++)for(var i=0;i<W;i++){var r=Math.hypot((i+X-CX)/122,(j+Y-CY)/100),q=Math.max(0,Math.min(1,(1-r)/.62));weights[j*W+i]=q*q*(3-2*q);}ready=true;paint(0,0,'Ready — drag or tap a direction');}catch(e){status.textContent='Eye setup error: '+e.message;}}
function track(x,y,label){var r=stage.getBoundingClientRect(),dx=x-r.left-r.width*CX/736,dy=y-r.top-r.height*CY/736,range=Math.max(25,r.width*.22),d=Math.max(range,Math.hypot(dx,dy));events++;paint(dx/d*10,dy/d*7,label);}
function touch(e){if(e.cancelable)e.preventDefault();if(e.touches.length)track(e.touches[0].clientX,e.touches[0].clientY,e.type);}
stage.addEventListener('touchstart',touch,{passive:false});stage.addEventListener('touchmove',touch,{passive:false});stage.addEventListener('touchend',function(){status.textContent='Touch received · gaze held · events '+events;},{passive:true});
stage.addEventListener('mousemove',function(e){track(e.clientX,e.clientY,'Mouse');});stage.addEventListener('click',function(e){track(e.clientX,e.clientY,'Tap');});
document.querySelectorAll('button[data-x]').forEach(function(b){b.addEventListener('click',function(){events++;paint(Number(b.dataset.x),Number(b.dataset.y),'Direction button');});});
art.addEventListener('load',setup);art.addEventListener('error',function(){status.textContent='Original image failed to load.'});if(art.complete&&art.naturalWidth)setup();
})();