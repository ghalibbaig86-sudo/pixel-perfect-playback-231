(() => {
  const script = document.currentScript;
  if (!script?.dataset.agent) return;
  const base = new URL(script.src).origin;
  const position = script.dataset.position === 'left' ? 'left' : 'right';
  const size = Number(script.dataset.launcher) || 56;
  const color = /^#[0-9a-f]{6}$/i.test(script.dataset.color || '') ? script.dataset.color : '#8065AE';
  const frame = document.createElement('iframe');
  frame.src = `${base}/widget/${encodeURIComponent(script.dataset.agent)}?origin=${encodeURIComponent(location.origin)}`;
  frame.title = 'Customer support';
  frame.style.cssText = `display:none;position:fixed;bottom:${size+32}px;${position}:16px;width:min(${Number(script.dataset.width)||360}px,calc(100vw - 32px));height:min(${Number(script.dataset.height)||520}px,calc(100dvh - ${size+64}px));border:0;border-radius:${Number(script.dataset.radius)||8}px;z-index:2147483646;box-shadow:0 8px 32px #0003`;
  const button = document.createElement('button');
  button.setAttribute('aria-label','Open customer support');
  button.setAttribute('aria-expanded','false');
  button.style.cssText=`position:fixed;bottom:16px;${position}:16px;width:${size}px;height:${size}px;border:0;border-radius:50%;background:${color};color:#fff;cursor:pointer;z-index:2147483647;display:grid;place-items:center`;
  button.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9H13a8.5 8.5 0 0 1 8 8v.5z"/></svg>';
  button.onclick=()=>{const open=frame.style.display==='none';frame.style.display=open?'block':'none';button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',open?'Close customer support':'Open customer support');};
  document.body.append(frame,button);
})();