/* Ghost Ship only: preserve the original game, assets, and authenticated voyage. */
(() => {
  'use strict';
  const proto = HTMLCanvasElement.prototype;
  const nativeGetContext = proto.getContext;
  const dimensions = ['width','height'].map(key => [key,Object.getOwnPropertyDescriptor(proto,key)]);
  if (dimensions.some(([,d]) => !d?.get || !d?.set)) return;
  const modes = new WeakMap();
  let previousGpu = false, diagnosticPending = false;
  function diagnostics() {
    if(diagnosticPending)return;
    diagnosticPending=true;
    queueMicrotask(() => {
      diagnosticPending=false;
      const canvas=document.getElementById('game');
      const mode=canvas && modes.get(canvas);
      const panel=document.querySelector('#overlay .panel');
      if(!mode || !panel)return;
      let line=document.getElementById('shipGraphicsInfo');
      if(!line){
        line=document.createElement('div');
        line.id='shipGraphicsInfo';
        line.style.cssText='font:10px/1.4 Arial,sans-serif;color:#9c958c;letter-spacing:.05em;margin-top:5px';
        panel.append(line);
      }
      line.textContent=(mode==='gpu'?'WebGL':previousGpu?'Software · GPU startup failed':'Software · GPU unavailable')+' · '+canvas.width+' × '+canvas.height;
    });
  }
  // The original game replaces its canvas after a failed WebGL boot.
  // Scope the hooks to #game on its prototype so the replacement is covered too.
  proto.getContext = function(type,...args) {
    if(this.id!=='game')return nativeGetContext.call(this,type,...args);
    let ctx;
    if(type==='webgl'){
      const opts=args[0]||{};
      const candidates=[{...opts,antialias:true},{...opts,antialias:false},{alpha:false,antialias:false}];
      for(const candidate of candidates){
        try{ctx=nativeGetContext.call(this,'webgl',candidate);}catch(e){}
        if(ctx)break;
      }
      if(ctx){previousGpu=true;modes.set(this,'gpu');diagnostics();}
      return ctx||null;
    }
    ctx=nativeGetContext.call(this,type,...args);
    if(ctx && type==='2d'){modes.set(this,'cpu');diagnostics();}
    return ctx;
  };
  for(const [key,d] of dimensions){
    Object.defineProperty(proto,key,{
      configurable:d.configurable,enumerable:d.enumerable,
      get:d.get,
      set(value){
        const mode=this.id==='game'&&modes.get(this),n=Number(value);
        if(!mode||!Number.isFinite(n)||n<=0){d.set.call(this,value);return;}
        const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);
        const axis=key==='width'?w:h, longest=Math.max(w,h);
        const requested=n*longest/axis;
        const dpr=Math.max(1,devicePixelRatio||1);
        // GPU: high-DPI backing buffer. CPU: keep the existing adaptive cap,
        // but lift its 260–420px range to a more usable ~455–735px.
        const target=mode==='gpu'
          ? Math.min(1920,longest*dpr,Math.max(Math.min(1050,longest*dpr),requested*Math.min(dpr,2.2)))
          : Math.min(longest*dpr,Math.max(455,requested*1.75));
        d.set.call(this,Math.max(1,Math.round(target*axis/longest)));
        diagnostics();
      }
    });
  }
  const style=document.createElement('style');
  style.textContent=`
    #game{image-rendering:auto}
    @media (orientation:landscape) and (max-height:500px) {
      #controls { bottom:max(8px,env(safe-area-inset-bottom));padding:0 max(14px,env(safe-area-inset-left)); }
      #pad { width:clamp(64px,29vh,102px);height:clamp(64px,29vh,102px); }
      #stick { width:36px;height:36px; }
      #interact { width:clamp(48px,19vh,64px);height:clamp(48px,19vh,64px); }
      #hud { padding-top:5px; }
      #topbuttons { top:45px; }
      #lookhint { bottom:2px; }
      #shipGraphicsInfo { font-size:9px!important; }
    }
  `;
  document.head.append(style);
})();
