/* Jornada 90 Comfort UI 1.1
 * Readability, touch sizing, overflow protection and adjustable UI scale.
 * No extra animation loop.
 */
(function(){
  'use strict';
  if(window.__J90_COMFORT_UI__)return;
  window.__J90_COMFORT_UI__=true;

  var KEY='j90_ui_scale_v1';
  function loadScale(){try{var n=Number(localStorage.getItem(KEY));if(Number.isFinite(n))return Math.max(.92,Math.min(1.45,n));}catch(e){}return 1.10;}
  function applyScale(n){
    n=Math.max(.92,Math.min(1.45,Number(n)||1.10));
    document.documentElement.style.setProperty('--j90-ui-scale',n);
    try{localStorage.setItem(KEY,String(n));}catch(e){}
    var out=document.getElementById('j90ComfortValue');if(out)out.textContent=Math.round(n*100)+'%';
  }
  function addStyle(){
    if(document.getElementById('j90-comfort-style'))return;
    var s=document.createElement('style');s.id='j90-comfort-style';
    s.textContent=[
      ':root{--j90-ui-scale:1.10;--j90-body-size:calc(14px * var(--j90-ui-scale));--j90-small-size:calc(11px * var(--j90-ui-scale));}',
      '#app,.app,.page,.screen{font-size:var(--j90-body-size);}',
      '#app *,.app *,.page *,.screen *{box-sizing:border-box;}',
      'h1,h2,h3,h4,p,small,button,label,span,b,strong,div{overflow-wrap:anywhere;}',
      'p{line-height:1.45;}',
      'small,.mu,.hint,.sub,.muted,.j90Hint,.j90V3Hint,.j90SquadHint,.j90xCard small,.j90MgrCard small,.j90RosterRow small,.j90RosterOVR,.j90OnlineStatus{font-size:var(--j90-small-size)!important;line-height:1.38!important;}',
      '.j90MgrCard,.j90xCard,.j90SquadCards,.j90RosterHub,.j90Negotiation,.j90RosterList,.j90MgrMarketList{min-width:0;}',
      '.j90MgrTitle,.j90SquadHead,.j90SquadHead>div,.j90NegotiationHero>div,.j90RosterRow>span,.j90MgrMarketRow>div{min-width:0;}',
      '.j90MgrTitle small,.j90SquadHead small,.j90RosterRow small,.j90MgrMarketRow small,.j90Negotiation p{white-space:normal!important;}',
      'button,.btn,input,select,textarea{min-height:44px;}',
      'button{white-space:normal!important;line-height:1.22!important;padding:9px 12px!important;}',
      '.j90RosterTabs button,.j90RosterActions button,.j90ContractActions button,.j90MgrFilters button{min-height:44px;}',
      '.j90RosterRow{min-height:58px!important;gap:10px!important;}',
      '.j90RosterOVR{font-size:calc(20px * var(--j90-ui-scale))!important;line-height:1!important;}',
      '.j90XIGrid,.j90EditorGrid,.j90OfferGrid,.j90ContractActions,.j90RosterActions{align-items:stretch;}',
      '.j90xGrid3 button,.j90XIPlayer,.j90RosterRow,.j90MgrMarketRow{overflow:hidden;}',
      '.j90xGrid3 button b,.j90XIPlayer b,.j90RosterRow b,.j90MgrMarketRow b{font-size:calc(13px * var(--j90-ui-scale))!important;line-height:1.24!important;}',
      '.j90V3Live{min-height:48px!important;}',
      '.j90V3Live b{font-size:calc(12px * var(--j90-ui-scale))!important;}',
      '.j90V3Live span,.j90V4Renderer{font-size:calc(10px * var(--j90-ui-scale))!important;}',
      '.j90V3Hint{font-size:calc(10px * var(--j90-ui-scale))!important;}',
      '.j90SquadCards{padding:14px!important;}',
      '.j90SquadHead{font-size:calc(14px * var(--j90-ui-scale))!important;}',
      '.j90SquadCanvasWrap{min-height:540px!important;}',
      '@media(max-width:390px){.j90RosterTabs{gap:6px!important}.j90RosterTabs button{padding:8px!important}.j90SquadCanvasWrap{min-height:500px!important;height:500px!important;}}',
      '@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important;transition-duration:0.001ms!important;animation-duration:0.001ms!important;}}'
    ].join('');
    document.head.appendChild(s);
  }
  function mount(){addStyle();applyScale(1.10);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
  window.J90Comfort={version:'1.1',getScale:loadScale,setScale:applyScale};
})();

/* Jornada 90 Pro UI 1.0
 * Tema visual "jogo grande" + efeitos sonoros sintetizados por codigo.
 * Nao usa arquivos de audio nem de imagem externos (tudo e gerado por CSS e WebAudio),
 * entao nao exige creditos de terceiros.
 *
 * Desligar o tema:   J90UI.theme('off')    Ligar: J90UI.theme('on')
 * Volume dos sons:   J90UI.setVolume(0..1)  Mudo: J90UI.mute(true)
 * Tocar um som:      J90UI.sfx('goal')  (tap, back, confirm, coin, error, notify, swoosh, whistle, kickoff, goal)
 * Sem animacao extra de fundo, sem filtros pesados: foi pensado para o limite de tile memory do WebView.
 */
(function(){
  'use strict';
  if(window.__J90_PRO_UI__)return;
  window.__J90_PRO_UI__=true;

  var THEME_KEY='j90_ui_theme_v1';
  var VOL_KEY='j90_ui_sfx_v1';
  var MUTE_KEY='j90_ui_sfx_mute_v1';
  function lsGet(k){try{return localStorage.getItem(k);}catch(e){return null;}}
  function lsSet(k,v){try{localStorage.setItem(k,String(v));}catch(e){}}
  function clamp01(n){n=Number(n);if(!Number.isFinite(n))return 0;return Math.max(0,Math.min(1,n));}

  /* ------------------------------------------------------------------ */
  /* TEMA                                                                */
  /* ------------------------------------------------------------------ */
  function P(list){return list.map(function(s){return 'html.j90-pro '+s;}).join(',');}

  var CARDS=['.card','.panel','.box','.j90MgrCard','.j90xCard','.j90SquadCards','.j90RosterHub','.j90Negotiation','.j90V3Live'];
  var ROWS=['.j90RosterRow','.j90MgrMarketRow'];
  var PRIMARY=['button.primary','.btn.primary','.btn-primary','button[data-primary]','.cta','.j90Primary','button.main','button.j90Go'];
  var ACTIVE=['.j90RosterTabs button.active','.j90RosterTabs button.on','.j90RosterTabs button[aria-selected=true]','.j90MgrFilters button.active','.j90MgrFilters button.on','button.tab.active','button.tab.on'];

  var CSS=[
    'html.j90-pro{--p-gold:#f4c24d;--p-gold2:#ffe29a;--p-line:rgba(244,194,77,.30);--p-text:#eef3ff;--p-mute:#9fb0d0;--p-card1:#1a2c52;--p-card2:#0b1428;--p-green:#19c37d;--p-red:#ff4d5e;color-scheme:dark;background:#04060c;}',
    'html.j90-pro body{background:radial-gradient(120% 60% at 50% -8%,#1a2f5c 0%,#0b1428 46%,#04060c 100%)!important;color:var(--p-text)!important;font-family:Inter,Segoe UI,Roboto,system-ui,sans-serif;-webkit-font-smoothing:antialiased;-webkit-tap-highlight-color:transparent;}',
    'html.j90-pro h1,html.j90-pro h2,html.j90-pro h3{font-weight:800;letter-spacing:.015em;text-shadow:0 2px 10px rgba(0,0,0,.55);}',
    'html.j90-pro h1{background:linear-gradient(180deg,#fff3c9 0%,#f4c24d 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;text-shadow:none;}',
    'html.j90-pro small,html.j90-pro .muted,html.j90-pro .mu,html.j90-pro .hint,html.j90-pro .sub{color:var(--p-mute);}',

    P(CARDS)+'{background:linear-gradient(160deg,var(--p-card1) 0%,var(--p-card2) 100%);border:1px solid var(--p-line);border-radius:18px;box-shadow:0 6px 16px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.06);color:var(--p-text);}',
    P(ROWS)+'{background:linear-gradient(90deg,rgba(26,44,82,.95) 0%,rgba(11,20,40,.95) 100%);border:1px solid rgba(244,194,77,.18);border-radius:13px;color:var(--p-text);}',
    P(ROWS.map(function(s){return s+':active';}))+'{border-color:var(--p-gold);}',

    'html.j90-pro button,html.j90-pro .btn{background:linear-gradient(180deg,#22386a 0%,#13224a 100%);border:1px solid var(--p-line);border-radius:13px;color:var(--p-text);font-weight:700;letter-spacing:.02em;box-shadow:0 3px 0 rgba(0,0,0,.5);transition:transform .08s ease,box-shadow .08s ease;}',
    'html.j90-pro button:active,html.j90-pro .btn:active{transform:translateY(2px) scale(.98);box-shadow:0 1px 0 rgba(0,0,0,.5);}',
    'html.j90-pro button:disabled,html.j90-pro .btn:disabled{opacity:.45;box-shadow:none;}',
    P(PRIMARY)+'{background:linear-gradient(180deg,#ffe29a 0%,#f4c24d 55%,#d9a02a 100%)!important;color:#1b1203!important;border-color:#ffe29a!important;text-shadow:0 1px 0 rgba(255,255,255,.35);box-shadow:0 3px 0 #8a6414,0 0 14px rgba(244,194,77,.35)!important;}',
    P(ACTIVE)+'{background:linear-gradient(180deg,#ffe29a 0%,#f4c24d 100%)!important;color:#1b1203!important;border-color:#ffe29a!important;}',

    'html.j90-pro input,html.j90-pro select,html.j90-pro textarea{background:#0a1226;color:var(--p-text);border:1px solid var(--p-line);border-radius:12px;}',
    'html.j90-pro input:focus,html.j90-pro select:focus,html.j90-pro textarea:focus{outline:none;border-color:var(--p-gold);box-shadow:0 0 0 2px rgba(244,194,77,.28);}',

    'html.j90-pro ::-webkit-scrollbar{width:4px;height:4px;}',
    'html.j90-pro ::-webkit-scrollbar-thumb{background:rgba(244,194,77,.45);border-radius:4px;}',

    '@keyframes j90Rise{from{opacity:0;transform:translateY(10px);}to{opacity:1;transform:none;}}',
    'html.j90-pro .screen,html.j90-pro .page{animation:j90Rise .22s ease-out both;}',
    '@media(prefers-reduced-motion:reduce){html.j90-pro .screen,html.j90-pro .page{animation:none;}}'
  ].join('\n');

  function themeOn(){return lsGet(THEME_KEY)!=='off';}
  function applyThemeClass(){
    var el=document.documentElement;
    if(themeOn())el.classList.add('j90-pro');else el.classList.remove('j90-pro');
  }
  function addStyle(){
    var s=document.getElementById('j90-pro-style');
    if(!s){s=document.createElement('style');s.id='j90-pro-style';s.textContent=CSS;}
    // Re-anexar move o bloco para o fim do <head>, para ficar por ultimo na cascata.
    (document.head||document.documentElement).appendChild(s);
  }

  /* ------------------------------------------------------------------ */
  /* SONS (WebAudio, sem arquivos)                                       */
  /* ------------------------------------------------------------------ */
  var AC=window.AudioContext||window.webkitAudioContext;
  var ac=null,bus=null,noiseBuf=null;
  var rawVol=lsGet(VOL_KEY);
  var vol=rawVol===null?0.55:clamp01(rawVol);
  var muted=lsGet(MUTE_KEY)==='1';

  function ensure(){
    if(!AC||window.__J90_UI_SFX_OFF__)return null;
    if(!ac){
      try{
        ac=new AC();
        var comp=ac.createDynamicsCompressor();
        bus=ac.createGain();
        bus.gain.value=vol*0.8;
        bus.connect(comp);
        comp.connect(ac.destination);
      }catch(e){ac=null;bus=null;return null;}
    }
    if(ac.state==='suspended'){try{ac.resume();}catch(e){}}
    return ac;
  }
  function ready(){return(!muted&&vol>0)?ensure():null;}
  function noise(){
    if(noiseBuf)return noiseBuf;
    var len=ac.sampleRate;
    var b=ac.createBuffer(1,len,ac.sampleRate);
    var d=b.getChannelData(0);
    for(var i=0;i<len;i++)d[i]=Math.random()*2-1;
    noiseBuf=b;
    return b;
  }

  function tone(freq,dur,type,v,delay,slideTo){
    var c=ready();if(!c)return;
    var t=c.currentTime+(delay||0);
    var o=c.createOscillator();
    var g=c.createGain();
    o.type=type||'sine';
    o.frequency.setValueAtTime(freq,t);
    if(slideTo)o.frequency.exponentialRampToValueAtTime(Math.max(20,slideTo),t+dur);
    g.gain.setValueAtTime(0.0001,t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002,v),t+0.008);
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g);g.connect(bus);
    o.start(t);o.stop(t+dur+0.03);
  }
  function swish(f0,f1,dur,v,delay){
    var c=ready();if(!c)return;
    var t=c.currentTime+(delay||0);
    var s=c.createBufferSource();
    s.buffer=noise();s.loop=true;
    var f=c.createBiquadFilter();
    f.type='bandpass';f.Q.value=1.2;
    f.frequency.setValueAtTime(f0,t);
    f.frequency.exponentialRampToValueAtTime(f1,t+dur);
    var g=c.createGain();
    g.gain.setValueAtTime(0.0001,t);
    g.gain.exponentialRampToValueAtTime(v,t+dur*0.3);
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    s.connect(f);f.connect(g);g.connect(bus);
    s.start(t);s.stop(t+dur+0.05);
  }
  function crowd(dur,v,delay){
    var c=ready();if(!c)return;
    var t=c.currentTime+(delay||0);
    var s=c.createBufferSource();
    s.buffer=noise();s.loop=true;
    var f=c.createBiquadFilter();
    f.type='lowpass';f.frequency.value=900;
    var g=c.createGain();
    g.gain.setValueAtTime(0.0001,t);
    g.gain.exponentialRampToValueAtTime(v,t+dur*0.35);
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    s.connect(f);f.connect(g);g.connect(bus);
    s.start(t);s.stop(t+dur+0.05);
  }
  function whistle(delay){
    var c=ready();if(!c)return;
    var t=c.currentTime+(delay||0);
    var o=c.createOscillator();
    var lfo=c.createOscillator();
    var lg=c.createGain();
    var g=c.createGain();
    o.type='sine';o.frequency.value=2900;
    lfo.type='sine';lfo.frequency.value=38;lg.gain.value=140;
    lfo.connect(lg);lg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001,t);
    g.gain.exponentialRampToValueAtTime(0.18,t+0.03);
    g.gain.setValueAtTime(0.18,t+0.38);
    g.gain.exponentialRampToValueAtTime(0.0001,t+0.5);
    o.connect(g);g.connect(bus);
    o.start(t);lfo.start(t);
    o.stop(t+0.55);lfo.stop(t+0.55);
  }

  var SFX={
    tap:function(){tone(1150,0.05,'triangle',0.20,0,780);},
    back:function(){tone(560,0.07,'triangle',0.20,0,340);},
    confirm:function(){tone(660,0.09,'sine',0.24,0);tone(990,0.12,'sine',0.22,0.07);tone(1320,0.20,'sine',0.16,0.14);},
    coin:function(){tone(1568,0.07,'square',0.10,0);tone(2093,0.22,'square',0.10,0.06);},
    error:function(){tone(190,0.20,'sawtooth',0.16,0,110);},
    notify:function(){tone(880,0.10,'sine',0.20,0);tone(1175,0.16,'sine',0.18,0.10);},
    swoosh:function(){swish(500,3200,0.24,0.22);},
    whistle:function(){whistle(0);},
    kickoff:function(){whistle(0);whistle(0.45);crowd(1.2,0.20,0.1);},
    goal:function(){
      crowd(1.8,0.30,0);
      tone(523,0.16,'triangle',0.22,0);
      tone(659,0.16,'triangle',0.22,0.12);
      tone(784,0.16,'triangle',0.22,0.24);
      tone(1047,0.50,'triangle',0.26,0.36);
    }
  };
  function sfx(name){var f=SFX[name];if(f){try{f();}catch(e){}}}

  function haptic(kind){
    try{
      var H=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.Haptics;
      if(H&&H.impact){H.impact({style:kind==='heavy'?'HEAVY':'LIGHT'});return;}
      if(navigator.vibrate)navigator.vibrate(kind==='heavy'?20:8);
    }catch(e){}
  }

  /* Som automatico em todo toque de botao, escolhido pelo texto/classe */
  var TARGET='button,.btn,[role=button],.j90RosterRow,.j90MgrMarketRow,.j90XIPlayer,[data-tab]';
  var RE_BACK=/voltar|cancel|fechar|sair|dispensar|recusar|rejeitar|^[x\u00d7\u2715]$/;
  var RE_MONEY=/comprar|vender|contrat|pagar|oferta|proposta|renov|r\$|assinar/;
  var RE_OK=/confirm|salvar|iniciar|jogar|continuar|come[c\u00e7]ar|avan[c\u00e7]ar|aceitar|simular|apitar|entrar|novo jogo|carreira/;
  function classify(el){
    var t=String(el.textContent||'').trim().toLowerCase().slice(0,48);
    var c=(typeof el.className==='string'?el.className:'').toLowerCase();
    if(el.getAttribute&&el.getAttribute('aria-disabled')==='true')return 'error';
    if(RE_BACK.test(t)||/back|close|cancel/.test(c))return 'back';
    if(RE_MONEY.test(t))return 'coin';
    if(RE_OK.test(t)||/primary|confirm|cta/.test(c))return 'confirm';
    return 'tap';
  }
  var lastTap=0;
  function onClick(e){
    var el=(e.target&&e.target.closest)?e.target.closest(TARGET):null;
    if(!el)return;
    var now=Date.now();
    if(now-lastTap<45)return;
    lastTap=now;
    var kind=classify(el);
    sfx(kind);
    haptic(kind==='confirm'||kind==='coin'?'heavy':'light');
  }
  // O navegador so libera o audio depois do primeiro toque do usuario.
  document.addEventListener('pointerdown',function(){ensure();},{once:true,capture:true,passive:true});
  document.addEventListener('click',onClick,true);

  /* ------------------------------------------------------------------ */
  /* Montagem e API publica                                              */
  /* ------------------------------------------------------------------ */
  applyThemeClass();
  function mount(){applyThemeClass();addStyle();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
  window.addEventListener('load',function(){addStyle();setTimeout(addStyle,800);},{once:true});

  window.J90UI={
    version:'1.0',
    sfx:sfx,
    haptic:haptic,
    setVolume:function(v){vol=clamp01(v);lsSet(VOL_KEY,vol);if(bus)bus.gain.value=vol*0.8;},
    getVolume:function(){return vol;},
    mute:function(m){muted=!!m;lsSet(MUTE_KEY,muted?'1':'0');},
    isMuted:function(){return muted;},
    theme:function(mode){lsSet(THEME_KEY,mode==='off'?'off':'on');applyThemeClass();}
  };
})();
