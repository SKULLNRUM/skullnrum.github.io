/* Ghost Ship display enhancement; leaves the embedded game and its script unchanged. */
(() => {
  'use strict';
  const canvas = document.getElementById('game');
  if (!(canvas instanceof HTMLCanvasElement)) return;
  const style = document.createElement('style');
  style.textContent = `
    @media (orientation:landscape) and (max-height:500px) {
      #controls { bottom: max(8px, env(safe-area-inset-bottom)); padding: 0 max(14px, env(safe-area-inset-left)); }
      #pad { width: clamp(64px, 29vh, 102px); height: clamp(64px, 29vh, 102px); }
      #stick { width: 36px; height: 36px; }
      #interact { width: clamp(48px, 19vh, 64px); height: clamp(48px, 19vh, 64px); }
      #hud { padding-top: 5px; }
      #topbuttons { top: 45px; }
      #lookhint { bottom: 2px; }
    }
  `;
  document.head.append(style);
  // Enhance the backing buffer without changing the original adaptive-quality loop.
  const nativeContext = canvas.getContext;
  const dimensions = ['width','height'].map(key => [key,Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype,key)]);
  if (dimensions.some(([,d]) => !d?.get || !d?.set)) return;
  let mode = '';
  canvas.getContext = function(type, ...args) {
    const context = nativeContext.call(this,type,...args);
    if (context && /^(webgl2?|experimental-webgl|2d)$/.test(type)) mode = type === '2d' ? 'cpu' : 'gpu';
    return context;
  };
  function multiplier() {
    const dpr = window.devicePixelRatio || 1;
    return mode === 'gpu' ? Math.min(dpr,1.7) : mode === 'cpu' ? Math.min(dpr,1.2) : 1;
  }
  for (const [key, d] of dimensions) {
    Object.defineProperty(canvas,key,{
      configurable:true, enumerable:d.enumerable,
      get(){return d.get.call(this);},
      set(value){
        const n = Number(value);
        d.set.call(this,Number.isFinite(n)&&n>0 ? Math.max(1,Math.round(n*multiplier())) : value);
      }
    });
  }
})();
