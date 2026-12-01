import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const INDEX='index.html';
const OUT='data/rosters.json';
const UA='J90-RosterSync/1.0 (+local build)';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();

const STATIC_EURO={
  ENG1:'https://raw.githubusercontent.com/pabloroman/virtua-fc/main/data/2026/ENG1/teams.json',
  ESP1:'https://raw.githubusercontent.com/pabloroman/virtua-fc/main/data/2026/ESP1/teams.json',
  POR1:'https://raw.githubusercontent.com/pabloroman/virtua-fc/main/data/2026/POR1/teams.json',
  DEU1:'https://raw.githubusercontent.com/pabloroman/virtua-fc/main/data/2026/DEU1/teams.json',
  FRA1:'https://raw.githubusercontent.com/pabloroman/virtua-fc/main/data/2026/FRA1/teams.json',
  ITA1:'https://raw.githubusercontent.com/pabloroman/virtua-fc/main/data/2026/ITA1/teams.json'
};
const SAUDI='https://raw.githubusercontent.com/TopMarx/spl/main/latest/spl-bootstrap.json';
const CARTOLA='https://api.cartola.globo.com/atletas/mercado';
const BR1='https://raw.githubusercontent.com/marcosmedeirros/gestordefranquia/main/games/data/elencos_fonte/br1.txt';
const BR_OVR='https://raw.githubusercontent.com/marcosmedeirros/gestordefranquia/main/games/data/elencos_fonte/br-ovr.txt';
const ESPN_BASE='https://site.api.espn.com/apis/site/v2';

const SKIP=new Set(['Rival FC','United FC']);
const ALIASES={
  'Bayern':['Bayern Munich','FC Bayern München'],
  'Leverkusen':['Bayer Leverkusen','Bayer 04 Leverkusen'],
  'Dortmund':['Borussia Dortmund'],
  'Leipzig':['RB Leipzig'],
  'Frankfurt':['Eintracht Frankfurt'],
  'Freiburg':['SC Freiburg'],
  'Wolfsburg':['VfL Wolfsburg'],
  'Gladbach':['Borussia Mönchengladbach'],
  'Werder':['Werder Bremen'],
  'Inter':['Inter Milan'],
  'Milan':['AC Milan'],
  'PSG':['Paris Saint-Germain'],
  'Lyon':['Olympique Lyonnais','Olympique Lyon'],
  'Roma':['AS Roma'],
  'Sporting':['Sporting CP'],
  'Benfica':['SL Benfica','Benfica'],
  'Porto':['FC Porto','Porto'],
  'Braga':['SC Braga','Sporting Braga'],
  'Vitória SC':['Vitória Guimarães','Vitória SC'],
  'Famalicão':['FC Famalicão','Famalicao'],
  'Gil Vicente':['Gil Vicente FC'],
  'Estoril':['Estoril Praia'],
  'Moreirense':['Moreirense FC'],
  'Casa Pia':['Casa Pia AC'],
  'Betis':['Real Betis'],
  'Racing':['Racing Club'],
  'Nacional':['Club Nacional de Football'],
  'Atlético de Madrid':['Atletico Madrid','Atlético de Madrid'],
  'Athletic Bilbao':['Athletic Club'],
  'Al-Hilal':['Al Hilal'],
  'Al-Nassr':['Al Nassr'],
  'Al-Ittihad':['Al Ittihad'],
  'Al-Ahli':['Al Ahli'],
  'Al-Qadsiah':['Al Qadsiah','Al-Qadsiah'],
  'Al-Shabab':['Al Shabab'],
  'Al-Ettifaq':['Al Ettifaq'],
  'Al-Fateh':['Al Fateh'],
  'Al-Taawoun':['Al Taawoun'],
  'Damac':['Damac FC'],
  'Goiás':['Goiás EC','Goias','Goias EC'],
  'Operário-PR':['Operário Ferroviário EC','Operario','Operario Ferroviario'],
  'América-MG':['América FC','America Mineiro','America-MG'],
  'Athletico-PR':['Athletico Paranaense','Athletico-PR'],
  'São Paulo':['São Paulo FC','Sao Paulo'],
  'Atlético-MG':['Atlético Mineiro','Atletico Mineiro'],
  'Internacional':['SC Internacional','Internacional'],
  'Flamengo':['CR Flamengo','Flamengo'],
  'Grêmio':['Grêmio FBPA','Gremio'],
  'Botafogo':['Botafogo FR','Botafogo'],
  'Corinthians':['Sport Club Corinthians Paulista','Corinthians'],
  'Palmeiras':['SE Palmeiras','Palmeiras'],
  'Cruzeiro':['Cruzeiro EC','Cruzeiro'],
  'Bahia':['Esporte Clube Bahia','Bahia'],
  'Sport':['Sport Club do Recife','Sport'],
  'Chapecoense':['Chapecoense'],
  'Coritiba':['Coritiba FC','Coritiba'],
  'Ceará':['Ceará SC','Ceara'],
  'Vila Nova':['Vila Nova FC'],
  'Avaí':['Avai FC','Avaí'],
  'Novorizontino':['Grêmio Novorizontino','Novorizontino'],
  'Figueirense':['Figueirense FC'],
  'Paysandu':['Paysandu SC'],
  'Volta Redonda':['Volta Redonda FC'],
  'Ypiranga':['Ypiranga FC'],
  'Botafogo-SP':['Botafogo Futebol Clube (SP)','Botafogo-SP'],
  'Ferroviária':['Ferroviária Futebol Clube','Ferroviaria'],
  'São Bernardo':['São Bernardo FC','Sao Bernardo'],
  'Confiança':['AD Confiança'],
  'Londrina':['Londrina EC'],
  'Aparecidense':['AA Aparecidense']
};

function gameTeams(source){
  const names=new Set();
  const lg=source.match(/const LG=\[([\s\S]*?)\];\s*LG\.push/);
  if(lg){
    for(const m of lg[1].matchAll(/c:\[([^\]]*)\]/g)){
      for(const q of m[1].matchAll(/'([^']+?):[-+]?\d+'/g))names.add(q[1]);
    }
  }
  const comp=source.match(/function compOpp\(c\)\{const p=\{([\s\S]*?)\}\[c\.id\]/);
  if(comp){
    for(const q of comp[1].matchAll(/'([^']+)'/g))names.add(q[1]);
  }
  ['Brasil','México','Japão','Suíça','Marrocos','Coreia do Sul','Estados Unidos','Senegal','Austrália','Equador','Canadá','Argentina','França','Inglaterra','Espanha','Alemanha','Portugal','Uruguai','Holanda','Itália','Croácia','Bélgica'].forEach(x=>names.add(x));
  for(const x of SKIP)names.delete(x);
  return [...names].sort((a,b)=>a.localeCompare(b,'pt-BR'));
}

async function fetchJson(url,ms=15000){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),ms);
  try{
    const res=await fetch(url,{headers:{'User-Agent':UA,'Accept':'application/json,text/plain,*/*'},redirect:'follow',signal:controller.signal});
    if(!res.ok)throw new Error('HTTP '+res.status);
    return await res.json();
  }finally{clearTimeout(timer);}
}
async function fetchText(url,ms=15000){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),ms);
  try{
    const res=await fetch(url,{headers:{'User-Agent':UA,'Accept':'text/plain,*/*'},redirect:'follow',signal:controller.signal});
    if(!res.ok)throw new Error('HTTP '+res.status);
    return await res.text();
  }finally{clearTimeout(timer);}
}
function addBrazilBr1(map,text,label='Brazil 2026 / Série A-B'){
  let current=null;
  for(const raw of String(text||'').split(/\r?\n/)){
    const line=raw.trim();
    const m=line.match(/^# CLUBE:\s*(.+)$/);
    if(m){current=m[1].trim();continue;}
    if(!current||!line||line.startsWith('#')||!line.includes(' | '))continue;
    const parts=line.split(' | ');
    const name=String(parts[0]||'').trim(),position=String(parts[1]||'').trim();
    if(!name)continue;
    if(!map.has(norm(current)))map.set(norm(current),{source:label,sourceName:current,players:[]});
    const rec=map.get(norm(current));
    if(!rec.players.some(p=>norm(p.name)===norm(name)))rec.players.push({name,position,number:null,nationality:'Brasil'});
  }
}
function addBrazilOvr(map,text,label='Brazil 2026 / Série C'){
  const positions=['GOL','ZAG','LE','LD','VOL','MC','MEI','PE','PD','ATA'];
  for(const raw of String(text||'').split(/\r?\n/)){
    const line=raw.trim();
    if(!line||line.startsWith('#'))continue;
    const head=line.match(/^(.+?)PosNomeIdadeOVR/);
    if(!head)continue;
    const club=head[1].trim();
    const body=line.slice(head[0].length);
    const players=[];
    const re=/(GOL|ZAG|LE|LD|VOL|MC|MEI|PE|PD|ATA)([^0-9]+?)(\d{2})(\d{2})/g;
    let m;
    while((m=re.exec(body))){
      const name=String(m[2]||'').trim();
      if(name&&positions.includes(m[1])&&!players.some(p=>norm(p.name)===norm(name))){
        players.push({name,position:m[1],number:null,age:Number(m[3]),ovr:Number(m[4]),nationality:'Brasil'});
      }
    }
    if(players.length)map.set(norm(club),{source:label,sourceName:club,players});
  }
}
function entriesFromEuroClub(club){
  const players=Array.isArray(club?.players)?club.players:[];
  const seen=new Set(),out=[];
  for(const p of players){
    const name=String(p?.name||'').trim();
    if(!name)continue;
    const key=norm(name);if(seen.has(key))continue;seen.add(key);
    out.push({name,position:String(p?.position||''),number:p?.number??null,age:Number(p?.age?.years||p?.age)||null,ovr:Number(p?.ovr||p?.overall||p?.rating)||null,nationality:String(p?.citizenship||p?.nationality||p?.birthPlace?.country||'')});
  }
  return out;
}
function addSourceClubs(map,payload,label){
  for(const club of Array.isArray(payload?.clubs)?payload.clubs:[]){
    const players=entriesFromEuroClub(club);
    const key=norm(club?.name);
    if(key&&players.length)map.set(key,{source:label,sourceName:String(club.name),players});
  }
}
function cartolaPosition(id){return ({1:'Goleiro',2:'Lateral',3:'Zagueiro',4:'Meia',5:'Atacante',6:'Técnico'})[Number(id)]||'Jogador';}
function addCartola(map,payload){
  const clubs=payload?.clubes||{};
  const byId=new Map(Object.entries(clubs).map(([id,c])=>[String(id),c]));
  const bucket=new Map();
  for(const a of Array.isArray(payload?.atletas)?payload.atletas:[]){
    const c=byId.get(String(a?.clube_id));if(!c)continue;
    const key=String(c?.slug||c?.abreviacao||c?.nome||c?.nome_fantasia||a?.clube_id);
    if(!bucket.has(key))bucket.set(key,{source:'Cartola 2026',sourceName:String(c?.nome_fantasia||c?.nome||key),players:[]});
    const name=String(a?.apelido||a?.nome||'').trim();if(!name)continue;
    bucket.get(key).players.push({name,position:cartolaPosition(a?.posicao_id),number:null,age:null,nationality:'Brasil'});
  }
  for(const [,v] of bucket){
    const uniq=[...new Map(v.players.map(p=>[norm(p.name),p])).values()];
    if(!uniq.length)continue;
    const aliases=[v.sourceName];
    for(const c of Object.values(clubs)){
      if(norm(c?.nome)===norm(v.sourceName)||norm(c?.nome_fantasia)===norm(v.sourceName)||norm(c?.slug)===norm(v.sourceName)||norm(c?.abreviacao)===norm(v.sourceName)){
        aliases.push(c.nome,c.nome_fantasia,c.apelido,c.slug,c.abreviacao);
      }
    }
    for(const alias of aliases.filter(Boolean))map.set(norm(alias),{...v,players:uniq});
  }
}
function addSaudi(map,payload){
  const teams=Array.isArray(payload?.teams)?payload.teams:[];
  const teamById=new Map(teams.map(t=>[String(t.id),t]));
  const buckets=new Map();
  for(const p of Array.isArray(payload?.elements)?payload.elements:[]){
    const t=teamById.get(String(p?.team));if(!t)continue;
    if(!buckets.has(String(t.id)))buckets.set(String(t.id),{source:'Saudi Fantasy 2026',sourceName:String(t.name),players:[]});
    const display=String(p?.web_name||p?.known_name||[p?.first_name,p?.second_name].filter(Boolean).join(' ')||'').trim();
    if(!display)continue;
    buckets.get(String(t.id)).players.push({name:display,position:String(p?.position||'Jogador'),number:null,age:Number(p?.age)||null,nationality:String(p?.nationality||'')});
  }
  for(const [,v] of buckets){
    const uniq=[...new Map(v.players.map(p=>[norm(p.name),p])).values()];
    if(uniq.length)map.set(norm(v.sourceName),{...v,players:uniq});
  }
}
function candidateNames(name){return [...new Set([name,...(ALIASES[name]||[])])];}
function espnTeamObjects(payload){
  const out=[];
  const walk=v=>{
    if(!v||typeof v!=='object')return;
    if(v.team&&typeof v.team==='object'&&v.team.id)out.push(v.team);
    if(Array.isArray(v.teams))for(const x of v.teams)walk(x);
    if(Array.isArray(v.leagues))for(const x of v.leagues)walk(x);
    if(Array.isArray(v.sports))for(const x of v.sports)walk(x);
  };
  walk(payload);
  const seen=new Set();
  return out.filter(t=>{const k=String(t.id);if(seen.has(k))return false;seen.add(k);return true;});
}
function espnRosterEntries(payload){
  const out=[],seen=new Set();
  const groups=Array.isArray(payload?.athletes)?payload.athletes:[];
  for(const g of groups){
    const candidates=Array.isArray(g?.items)?g.items:[g];
    for(const p of candidates){
      const a=p?.athlete||p;
      const name=String(a?.displayName||a?.fullName||a?.shortName||'').trim();
      if(!name)continue;
      const key=norm(name);if(seen.has(key))continue;seen.add(key);
      out.push({name,position:String(a?.position?.displayName||a?.position?.abbreviation||''),number:a?.jersey||null,age:Number(a?.age?.years||a?.age)||null,ovr:Number(a?.overall||a?.rating||a?.ratings?.[0]?.value)||null,nationality:String(a?.citizenship||a?.nationality||a?.birthPlace?.country||'')});
    }
  }
  return out;
}
const ESPN_DIRECT_TEAMS={
  'Goiás':{id:'3395',league:'fifa.world'},
  'Operário-PR':{id:'18187',league:'bra.2'},
  'Brasil':{id:'205',league:'fifa.world'},
  'Alemanha':{id:'481',league:'fifa.world'},
  'França':{id:'478',league:'fifa.world'},
  'Holanda':{id:'449',league:'fifa.world'},
  'Inglaterra':{id:'448',league:'fifa.world'},
  'Bélgica':{id:'459',league:'fifa.world'},
  'Japão':{id:'627',league:'fifa.world'},
  'Marrocos':{id:'2869',league:'fifa.world'},
  'Suíça':{id:'475',league:'fifa.world'},
  'Uruguai':{id:'212',league:'fifa.world'},
  'Aparecidense':{id:'18188',league:'bra.copa_do_brazil'},
  'Confiança':{id:'4875',league:'bra.copa_do_brazil'},
  'Volta Redonda':{id:'4806',league:'bra.copa_do_brazil'},
  'Ypiranga':{id:'4935',league:'bra.1'},
  'Urawa Red Diamonds':{id:'3385',league:'fifa.cwc'},
  'Nantes':{id:'165',league:'fra.1'},
  'Reims':{id:'3243',league:'fra.1'},
  'Rennes':{id:'169',league:'fra.1'},
  'West Ham':{id:'371',league:'eng.1'},
  'Wolfsburg':{id:'138',league:'ger.1'},
  'Girona':{id:'9812',league:'esp.1'}
};

async function addEspnDirectTeams(map,names){
  for(const target of names){
    const cfg=ESPN_DIRECT_TEAMS[target];
    if(!cfg)continue;
    try{
      const roster=await fetchJson(ESPN_BASE+'/sports/soccer/'+cfg.league+'/teams/'+encodeURIComponent(cfg.id)+'/roster?limit=500',20000);
      const players=espnRosterEntries(roster);
      if(players.length>=11){
        map.set(norm(target),{source:'ESPN direct '+cfg.league,sourceName:target,players});
        console.log('ESPN DIRECT '+target+' | '+players.length+' jogadores | '+cfg.league);
      }else{
        console.warn('ESPN direct '+target+' retornou elenco curto: '+players.length);
      }
    }catch(e){
      console.warn('ESPN direct '+target+' indisponível: '+String(e?.message||e));
    }
  }
}

async function addEspnLeague(map,league,gameNames){
  const strictMatch=new Set(['Racing','Nacional','São Bernardo']);
  try{
    const payload=await fetchJson(ESPN_BASE+'/sports/soccer/'+league+'/teams?limit=100',20000);
    const sourceTeams=espnTeamObjects(payload);
    for(const target of gameNames){
      // A team already resolved from an earlier, higher-priority league must
      // never be overwritten by a similarly named club from another country.
      if(String(map.get(norm(target))?.source||'').startsWith('ESPN '))continue;
      const aliases=candidateNames(target).map(norm);
      const getNames=t=>[t.displayName,t.name,t.shortDisplayName,t.abbreviation,t.slug].map(norm).filter(Boolean);
      const exact=sourceTeams.find(t=>getNames(t).some(n=>aliases.includes(n)));
      const team=exact||(strictMatch.has(target)?null:sourceTeams.find(t=>{
        const names=getNames(t);
        return aliases.some(a=>names.some(n=>n===a||n.startsWith(a+' ')||a.startsWith(n+' ')));
      }));
      if(!team?.id)continue;
      try{
        const roster=await fetchJson(ESPN_BASE+'/sports/soccer/'+league+'/teams/'+encodeURIComponent(String(team.id))+'/roster?limit=500',20000);
        const players=espnRosterEntries(roster);
        if(players.length>=11){
          map.set(norm(target),{source:'ESPN '+league,sourceName:String(team.displayName||team.name||target),players});
          console.log('ESPN '+target+' | '+players.length+' jogadores | '+league);
        }
      }catch(e){console.warn('ESPN roster '+target+' | '+String(e?.message||e));}
    }
  }catch(e){console.warn('ESPN league '+league+' indisponível: '+String(e?.message||e));}
}
function findStatic(map,name){
  const strict=new Set(['Racing','Nacional']);
  const candidates=candidateNames(name).map(norm).filter(Boolean);
  for(const target of candidates){
    const exact=map.get(target);
    if(exact)return exact;
  }
  const containsWords=(key,target)=>{
    const kw=String(key).split(' '),tw=String(target).split(' ');
    if(!tw.length||tw.length>kw.length)return false;
    for(let i=0;i<=kw.length-tw.length;i++){
      let ok=true;
      for(let j=0;j<tw.length;j++)if(kw[i+j]!==tw[j]){ok=false;break;}
      if(ok)return true;
    }
    return false;
  };
  if(strict.has(name)){
    return null;
  }
  const hits=[];
  for(const target of candidates){
    for(const [key,val] of map){
      if(containsWords(key,target))hits.push({target,key,val,diff:Math.abs(key.length-target.length)});
    }
  }
  hits.sort((a,b)=>a.diff-b.diff||a.key.length-b.key.length);
  return hits[0]?.val||null;
}
let sportsDbLastRequestAt=0;
async function sportsDbFetchJson(url,ms=12000){
  const minInterval=4000;
  for(let attempt=0;attempt<4;attempt++){
    const wait=minInterval-(Date.now()-sportsDbLastRequestAt);
    if(wait>0)await sleep(wait);
    sportsDbLastRequestAt=Date.now();

    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),ms);
    try{
      const res=await fetch(url,{
        headers:{'User-Agent':UA,'Accept':'application/json,text/plain,*/*'},
        redirect:'follow',
        signal:controller.signal
      });
      if(res.status===429){
        if(attempt===3)throw new Error('HTTP 429 após 4 tentativas');
        const retryAfter=Number(res.headers.get('retry-after'));
        const delay=Number.isFinite(retryAfter)&&retryAfter>0
          ?Math.min(60000,Math.max(3000,retryAfter*1000))
          :Math.min(30000,5000*Math.pow(2,attempt));
        console.warn('TheSportsDB limitou requisições; nova tentativa em '+Math.ceil(delay/1000)+'s');
        await sleep(delay);
        continue;
      }
      if(!res.ok)throw new Error('HTTP '+res.status);
      return await res.json();
    }finally{
      clearTimeout(timer);
    }
  }
  throw new Error('TheSportsDB indisponível após tentativas.');
}

async function sportsDbRoster(name){
  const queries=candidateNames(name);
  for(const q of queries){
    try{
      const search=await sportsDbFetchJson('https://www.thesportsdb.com/api/v1/json/123/searchteams.php?t='+encodeURIComponent(q),12000);
      const teams=Array.isArray(search?.teams)?search.teams:[];
      const team=teams.find(t=>String(t?.strSport||'Soccer').toLowerCase()==='soccer')||teams[0];
      if(!team?.idTeam)continue;
      await sleep(1250);
      const players=await sportsDbFetchJson('https://www.thesportsdb.com/api/v1/json/123/lookup_all_players.php?id='+encodeURIComponent(team.idTeam),12000);
      const list=Array.isArray(players?.player)?players.player:[];
      const out=[],seen=new Set();
      for(const p of list){
        if(String(p?.strStatus||'').toLowerCase()==='retired')continue;
        const display=String(p?.strPlayer||'').trim();if(!display)continue;
        const key=norm(display);if(seen.has(key))continue;seen.add(key);
        out.push({name:display,position:String(p?.strPosition||'Jogador'),number:p?.strNumber?String(p.strNumber):null,age:null,nationality:String(p?.strNationality||p?.strCountry||'')});
      }
      if(out.length>=8)return {source:'TheSportsDB',sourceName:String(team.strTeam||name),players:out};
    }catch(error){
      console.warn('fallback '+name+' | '+String(error?.message||error));
      if(/HTTP 429/.test(String(error?.message||error)))return null;
    }
    await sleep(1250);
  }
  return null;
}

const source=readFileSync(INDEX,'utf8');
const teams=gameTeams(source);
const staticMap=new Map();

// Reuse only recent, valid rosters restored from the CI cache. Fresh sources below
// overwrite these entries; the cache is a resilience layer, not the source of truth.
const CACHE_MAX_AGE_MS=14*24*60*60*1000;
if(existsSync(OUT)){
  try{
    const cached=JSON.parse(readFileSync(OUT,'utf8'));
    let restored=0;
    for(const [name,record] of Object.entries(cached||{})){
      if(!teams.includes(name))continue;
      const players=Array.isArray(record?.players)?record.players:[];
      const fetchedAt=Date.parse(record?.fetchedAt||'');
      if(players.length<8||!Number.isFinite(fetchedAt)||Date.now()-fetchedAt>CACHE_MAX_AGE_MS)continue;
      staticMap.set(norm(name),{
        ...record,
        source:'cache: '+String(record.source||'previous build').replace(/^(cache:\s*)+/i,''),
        sourceName:String(record.sourceName||name),
        players
      });
      restored++;
    }
    if(restored)console.log('Cache de elencos restaurado: '+restored+' times');
  }catch(e){
    console.warn('Cache de elencos inválido, reconstruindo do zero: '+e.message);
  }
}
console.log('Elencos a sincronizar: '+teams.length);

const euroResults=await Promise.all(Object.entries(STATIC_EURO).map(async ([label,url])=>{
  try{return [label,await fetchJson(url,20000)];}
  catch(e){console.warn('fonte '+label+' indisponível: '+e.message);return [label,null];}
}));
for(const [label,payload] of euroResults)if(payload)addSourceClubs(staticMap,payload,'Euro 2026 / '+label);

try{addSaudi(staticMap,await fetchJson(SAUDI,30000));}
catch(e){console.warn('fonte Saudi indisponível: '+e.message);}

try{addCartola(staticMap,await fetchJson(CARTOLA,30000));}
catch(e){console.warn('Cartola 2026 indisponível: '+e.message);}

try{addBrazilBr1(staticMap,await fetchText(BR1,30000));}
catch(e){console.warn('BR1 2026 indisponível: '+e.message);}
try{addBrazilOvr(staticMap,await fetchText(BR_OVR,30000));}
catch(e){console.warn('BR-OVR 2026 indisponível: '+e.message);}

const brazilAndLatam=new Set(['Figueirense','Paysandu','Volta Redonda','Ypiranga','Botafogo-SP','Ferroviária','São Bernardo','Confiança','Londrina','Aparecidense','Coritiba','Goiás','Ceará','Vila Nova','Avaí','Chapecoense','Sport','Novorizontino','Operário-PR','América-MG','Flamengo','Palmeiras','Botafogo','Cruzeiro','Corinthians','São Paulo','Grêmio','Internacional','Atlético-MG','Bahia','River Plate','Boca Juniors','Peñarol','Nacional','Lanús','Racing','Athletico-PR','Fortaleza','Defensa y Justicia','LDU','Toluca']);
const unresolvedBrazilAndLatam=teams.filter(t=>{
  const hit=findStatic(staticMap,t);
  return brazilAndLatam.has(t)&&(!hit||String(hit.source||'').startsWith('cache:'));
});
for(const league of ['bra.1','bra.2','bra.3','arg.1','ecu.1','uru.1','mex.1'])await addEspnLeague(staticMap,league,unresolvedBrazilAndLatam);
const nationalTeams=new Set(['Brasil','México','Japão','Suíça','Marrocos','Coreia do Sul','Estados Unidos','Senegal','Austrália','Equador','Canadá','Argentina','França','Inglaterra','Espanha','Alemanha','Portugal','Uruguai','Holanda','Itália','Croácia','Bélgica']);
await addEspnDirectTeams(staticMap,teams.filter(t=>ESPN_DIRECT_TEAMS[t]));
await addEspnLeague(staticMap,'fifa.world',teams.filter(t=>{
  const hit=findStatic(staticMap,t);
  return nationalTeams.has(t)&&(!hit||String(hit.source||'').startsWith('cache:'));
}));

const next={};
const pending=[];
for(const name of teams){
  const hit=findStatic(staticMap,name);
  if(hit&&hit.players.length){
    next[name]={...hit,fetchedAt:hit.fetchedAt||new Date().toISOString()};
    console.log((String(hit.source||'').startsWith('cache:')?'CACHE ':'STATIC ')+name+' | '+hit.players.length+' jogadores | '+hit.source);
  }else pending.push(name);
}
console.log('Fallback TheSportsDB: '+pending.length+' times');
for(const name of pending){
  const hit=await sportsDbRoster(name);
  if(hit&&hit.players.length){
    next[name]={...hit,fetchedAt:new Date().toISOString()};
    console.log('FALLBACK '+name+' | '+hit.players.length+' jogadores');
  }else console.warn('SEM ELENCO '+name);
}

mkdirSync('data',{recursive:true});
writeFileSync(OUT,JSON.stringify(next,null,2)+'\n');

const resolved=teams.filter(t=>Array.isArray(next[t]?.players)&&next[t].players.length).length;
const players=teams.reduce((n,t)=>n+(next[t]?.players?.length||0),0);
console.log('Elencos resolvidos: '+resolved+'/'+teams.length+' | jogadores registrados: '+players);

const missingCritical=teams.filter(t=>!next[t]?.players?.length);
if(missingCritical.length)throw new Error('Elencos ausentes após todas as fontes e fallback: '+missingCritical.join(', '));
const realClubTeams=teams.filter(t=>!new Set(['Rival FC','United FC','União da Vila','Juventude do Bairro','Estrela da Zona','Real Parque','Operário da Várzea','São Jorge FC','Bairro Novo','Vila Esperança','Nacional da Praça','Juventude Central']).has(t));
const unresolvedReal=realClubTeams.filter(t=>!next[t]?.players?.length);
if(unresolvedReal.length)console.warn('Times reais sem elenco: '+unresolvedReal.join(', '));
console.log('Cobertura de clubes reais: '+(realClubTeams.length-unresolvedReal.length)+'/'+realClubTeams.length);
