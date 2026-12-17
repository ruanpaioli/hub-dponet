// Expresso LGPD rules: integer scores and independent uint32 random streams (seeded, replayable)
export const TOPICS = ['conceitos','direitos','bases','seguranca','golpes','incidentes','anpd','diaadia'];
// Perguntas bônus do mês (campanha temática). Aparecem em posições fixas, iguais para todos:
// a cada BONUS_EVERY desvios (5º, 10º, 15º...). Acerto vale BONUS_METERS fixos, sem multiplicadores;
// erro ou tempo esgotado não custa vagão nem quebra a sequência. Usam um sorteio próprio ('bonus'),
// então não mudam a ordem das perguntas normais.
export const BONUS_TOPICS = ['novembroazul'];
export const BONUS_EVERY = 5;
export const BONUS_METERS = 500;
const isBonus = f => !!f.bonus;
// Perguntas do texto do mês: também em posições fixas, iguais para todos (3º, 8º, 13º desvio...),
// mas valem como perguntas normais (erro custa vagão). Têm sorteio próprio ('monthly').
export const MONTHLY_OFFSET = 3;
const isMonthly = f => !!f.monthly;
const regular = bank => bank.filter(f => !isBonus(f) && !isMonthly(f));
export const bonusSlot = (s,bank) => bank.some(isBonus) && (s.forkCount + 1) % BONUS_EVERY === 0;
export const monthlySlot = (s,bank) => bank.some(isMonthly) && (s.forkCount + 1) % BONUS_EVERY === MONTHLY_OFFSET;
function monthlyPool(s,bank) {
  const all = bank.filter(isMonthly), fresh = all.filter(f => !s.used.includes(f.id));
  return fresh.length ? fresh : all;
}
export const PERKS = [
  ['life',6],['skip',12],['time',12],['coal',14],['route',8],['express',10],
  ['shield',5],['turbo',8],['both',4],['double',1],['clover',2]
].map(([id,weight]) => ({id,weight}));
export const PERK_EVERY = 3;
export const STREAMS = ['perks','clover','route','facts','scenery','bonus','monthly'];
export function fnv1a(value) {
  let h = 2166136261;
  for (const byte of new TextEncoder().encode(String(value))) h = Math.imul(h ^ byte,16777619) >>> 0;
  return h;
}
export function mulberry32(value) {
  const state = (value + 0x6d2b79f5) >>> 0;
  let t = Math.imul(state ^ (state >>> 15),state | 1);
  t ^= t + Math.imul(t ^ (t >>> 7),t | 61);
  return {state,value:((t ^ (t >>> 14)) >>> 0) / 4294967296};
}
function random(s,name) {
  const result = mulberry32(s.rng[name]); s.rng[name] = result.state; return result.value;
}
export function createRun(seed,bank) {
  validateBank(bank);
  return {seed,lives:3,forks:0,charges:{time:0,express:0,shield:0,both:0},turbo:0,clover:false,
    streak:0,bestStreak:0,distance:0,forkCount:0,rightCount:0,bonusCount:0,bonusRight:0,perksTaken:[],over:false,phase:'fact',
    deadline:15000,used:[],history:[],lastTopic:null,route:null,routeOffer:[],offer:[],bothOffer:false,
    rng:Object.fromEntries(STREAMS.map(name => [name,fnv1a(`${seed}:${name}`)])),result:null};
}
export function validateBank(bank) {
  if (!Array.isArray(bank) || !bank.length) throw new Error('empty_bank');
  const ids = new Set();
  for (const f of bank) {
    if (!f || typeof f.id !== 'string' || ids.has(f.id) || typeof f.answer !== 'boolean' ||
      ![1,2,3,4].includes(f.difficulty) || !(f.bonus ? BONUS_TOPICS : TOPICS).includes(f.topic)) throw new Error('invalid_bank');
    ids.add(f.id);
  }
}
// A partir de 10 km entram as pegadinhas (nível 4), para todo mundo no mesmo ponto
export const EXPERT_METERS = 10000;
export function difficultyWeights(n,distance=0) {
  if (distance >= EXPERT_METERS) return [[3,30],[4,70]];
  return n <= 3 ? [[1,100]] : n <= 8 ? [[1,50],[2,50]] : n <= 15 ? [[1,20],[2,50],[3,30]] : [[2,40],[3,60]];
}
function unused(s,bank) { return regular(bank).filter(f => !s.used.includes(f.id)); }
function bonusPool(s,bank) {
  const all = bank.filter(isBonus), fresh = all.filter(f => !s.used.includes(f.id));
  return fresh.length ? fresh : all;
}
export function eligibleFacts(s,bank) {
  if (bonusSlot(s,bank)) return bonusPool(s,bank);
  if (monthlySlot(s,bank)) return monthlyPool(s,bank);
  let pool = unused(s,bank); if (!pool.length) pool = regular(bank);
  if (s.route?.remaining) {
    const routed = pool.filter(f => f.topic === s.route.topic); if (routed.length) pool = routed;
  } else {
    const different = pool.filter(f => f.topic !== s.lastTopic); if (different.length) pool = different;
  }
  const allowed = new Set(difficultyWeights(s.forkCount + 1,s.distance).map(([d]) => d));
  const ramp = pool.filter(f => allowed.has(f.difficulty));
  if (ramp.length) return ramp;
  // Antes de 10 km, pegadinhas nunca entram, nem como reserva
  const safe = s.distance >= EXPERT_METERS ? pool : pool.filter(f => f.difficulty < 4);
  return safe.length ? safe : pool;
}
// The picker consumes only the facts stream. Replay accepts any legal client pick
export function selectFact(state,bank,recent=[]) {
  if (state.phase !== 'fact' || state.over) throw new Error('not_fact');
  const s = structuredClone(state);
  if (bonusSlot(s,bank)) {
    const pool = bonusPool(s,bank);
    return {state:s,fact:pool[Math.floor(random(s,'bonus') * pool.length)]};
  }
  if (monthlySlot(s,bank)) {
    const pool = monthlyPool(s,bank);
    return {state:s,fact:pool[Math.floor(random(s,'monthly') * pool.length)]};
  }
  let pool = eligibleFacts(s,bank);
  const roll = Math.floor(random(s,'facts') * 100); let cumulative = 0;
  const target = difficultyWeights(s.forkCount + 1,s.distance).find(([,weight]) => (cumulative += weight) > roll)?.[0];
  const ramp = pool.filter(f => f.difficulty === target); if (ramp.length) pool = ramp;
  if (s.history.length >= regular(bank).length) {
    const age = id => s.history.lastIndexOf(id);
    const oldest = Math.min(...pool.map(f => age(f.id))); pool = pool.filter(f => age(f.id) === oldest);
  } else {
    const fresh = pool.filter(f => !recent.includes(f.id)); if (fresh.length) pool = fresh;
  }
  return {state:s,fact:pool[Math.floor(random(s,'facts') * pool.length)]};
}
export function routeTopics(s,bank) {
  const pool = unused(s,bank);
  return TOPICS.filter(topic => pool.filter(f => f.topic === topic).length >= 3);
}
export function perkWeight(id,s) {
  const base = PERKS.find(p => p.id === id).weight;
  if (id === 'life' || id === 'double') return Math.floor(base * 3000 / Math.max(3,s.lives));
  if (id === 'skip') return Math.floor(base * 2000 / Math.max(2,s.forks));
  if (id === 'shield') return Math.floor(base * 1000 / (1 + s.charges.shield));
  return base * 1000;
}
function drawOffer(s,bank) {
  const pool = PERKS.filter(p => !(p.id === 'clover' && s.clover) && !(p.id === 'route' && routeTopics(s,bank).length < 3));
  const offer = [];
  for (let i=0;i<2;i++) {
    let r = Math.floor(random(s,'perks') * pool.reduce((n,p) => n + perkWeight(p.id,s),0));
    let index = pool.findIndex(p => (r -= perkWeight(p.id,s)) < 0);
    offer.push(pool.splice(index,1)[0].id);
  }
  s.offer = offer; s.phase = 'perk'; s.bothOffer = s.charges.both > 0;
  if (s.bothOffer) s.charges.both--;
}
function beginFact(s,bank) {
  s.phase = 'fact'; s.offer = []; s.bothOffer = false;
  // Pergunta bônus tem sempre 15 s e não gasta o Prazo estendido
  if (bank && bonusSlot(s,bank)) { s.deadline = 15000; return; }
  s.deadline = s.charges.time > 0 ? 22000 : 15000;
  if (s.charges.time > 0) s.charges.time--;
}
function grant(s,id,bank) {
  s.perksTaken.push(id);
  switch (id) {
    case 'life': s.lives++; break;
    case 'double': s.lives += 2; break;
    case 'skip': s.forks++; break;
    case 'time': s.charges.time += 3; break;
    case 'coal': s.distance += 300; break;
    case 'express': s.charges.express += 3; break;
    case 'shield': s.charges.shield++; break;
    case 'turbo': s.turbo++; break;
    case 'both': s.charges.both++; break;
    case 'clover': s.clover = true; break;
    case 'route': {
      const topics = routeTopics(s,bank);
      for (let i=topics.length-1;i>0;i--) {
        const j = Math.floor(random(s,'route') * (i+1)); [topics[i],topics[j]] = [topics[j],topics[i]];
      }
      s.routeOffer = topics.slice(0,3); break;
    }
  }
}
export function meters(difficulty,streak,turbo=0,express=false) {
  const d2 = difficulty + 1, s10 = streak === 0 ? 10 : Math.min(30,9 + streak);
  return Math.floor((d2 * s10 * (100 + 15 * turbo) * (express ? 2 : 1) + 10) / 20);
}
export function transition(state,event,bank) {
  const s = structuredClone(state);
  if (s.over) throw new Error('run_over');
  if (event.t === 'quit') { s.over = true; s.phase = 'over'; return s; }
  if (event.t === 'perk') {
    if (s.phase !== 'perk' || ![0,1].includes(event.pick)) throw new Error('invalid_perk');
    const picks = s.bothOffer ? [...s.offer] : [s.offer[event.pick]];
    for (const id of picks) grant(s,id,bank);
    if (s.routeOffer.length) { s.phase = 'route'; s.offer = []; }
    else beginFact(s,bank);
    return s;
  }
  if (event.t === 'route') {
    if (s.phase !== 'route' || !s.routeOffer.includes(event.topic)) throw new Error('invalid_route');
    s.route = {topic:event.topic,remaining:3}; s.routeOffer = []; beginFact(s,bank); return s;
  }
  if (event.t !== 'fact' || s.phase !== 'fact' || !['T','F','skip','timeout'].includes(event.c)) throw new Error('invalid_event');
  const fact = bank.find(f => f.id === event.id);
  if (!fact || !eligibleFacts(s,bank).some(f => f.id === fact.id)) throw new Error('invalid_fact');
  if (!Number.isInteger(event.ms) || event.ms < 800 || event.ms > s.deadline + 3000 ||
    (event.c === 'timeout' && event.ms < s.deadline - 500)) throw new Error('invalid_time');
  if (event.c === 'skip' && !s.forks) throw new Error('no_forks');
  if (fact.bonus) {
    if (event.c === 'skip') throw new Error('no_skip_bonus');
    s.used.push(fact.id); s.history.push(fact.id); s.forkCount++; s.bonusCount++;
    const correct = event.c === (fact.answer ? 'T' : 'F');
    const gain = correct ? BONUS_METERS : 0;
    if (correct) s.bonusRight++;
    s.distance += gain;
    s.result = {id:fact.id,bonus:true,correct,skip:false,timeout:event.c === 'timeout',saved:null,lost:false,gain,answer:fact.answer};
    beginFact(s,bank);
    return s;
  }
  const isRegularId = id => { const f = bank.find(x => x.id === id); return f && !f.bonus && !f.monthly; };
  if (!fact.monthly && s.used.filter(isRegularId).length >= regular(bank).length) s.used = s.used.filter(id => !isRegularId(id));
  s.used.push(fact.id); s.history.push(fact.id); s.lastTopic = fact.topic; s.forkCount++;
  if (s.route?.remaining && --s.route.remaining === 0) s.route = null;
  const correct = event.c === (fact.answer ? 'T' : 'F');
  const skip = event.c === 'skip'; let saved = null, lost = false, gain = 0;
  if (correct) {
    s.streak++; s.rightCount++; s.bestStreak = Math.max(s.bestStreak,s.streak);
    const express = s.charges.express > 0;
    if (express) s.charges.express--;
    gain = meters(fact.difficulty,s.streak,s.turbo,express);
  } else if (skip) {
    s.forks--; gain = meters(fact.difficulty,s.streak,s.turbo);
  } else {
    if (s.charges.shield > 0) { s.charges.shield--; saved = 'shield'; }
    else {
      s.streak = 0;
      if (s.clover && Math.floor(random(s,'clover') * 5) === 0) saved = 'clover';
      else if (s.lives > 0) { s.lives--; lost = true; }
      else { s.over = true; s.phase = 'over'; }
    }
    if (!s.over) gain = 50 * (fact.difficulty + 1);
  }
  s.distance += gain;
  s.result = {id:fact.id,correct,skip,timeout:event.c === 'timeout',saved,lost,gain,answer:fact.answer};
  // Bônus só a cada 3 acertos na partida
  if (correct && s.rightCount % PERK_EVERY === 0) drawOffer(s,bank);
  else if (correct) beginFact(s,bank);
  else if (!s.over) beginFact(s,bank);
  return s;
}
export function replay(seed,bank,events) { return events.reduce((s,e) => transition(s,e,bank),createRun(seed,bank)); }
