import {createRun,selectFact,transition,BONUS_METERS,BONUS_EVERY,EXPERT_METERS} from './engine.js';
import {read,write,forget} from './storage.js';
import {World} from './world.js';
import {Sound} from './audio.js';
import {icon,COLORS} from './icons.js';
import {FACTS,BONUS,MONTHLY,MONTH_TEXT,EXPERT} from './facts.js';
import {Board,OFFICIAL_PER_MONTH} from './board.js';

const S={
  title:'Expresso LGPD',descriptor:'O verdadeiro ou falso da DPOnet',
  pitch:'Cada desvio é uma afirmação sobre proteção de dados. Mande o trem pelo trilho certo.',
  play:'Embarcar',playAgain:'Jogar de novo',leaderboard:'Ranking',how:'Como jogar',settings:'Ajustes',
  best:'Seu recorde',bestStreak:'Maior sequência',factsRightLabel:'Acertos',distance:'Distância',meters:'m',kilometers:'km',
  true:'Verdadeiro',false:'Falso',skip:'Pular',pause:'Pausar',paused:'Parada na estação',pauseCopy:'Sem pressa, o trem espera você.',
  resume:'Continuar viagem',quit:'Encerrar partida',home:'Voltar ao início',continue:'Continuar',
  correct:'Trilho certo!',wrong:'Trilho errado',timeout:'O tempo acabou',skipped:'Afirmação pulada',
  savedShield:'O Escudo te protegeu',savedClover:'O plano de resposta funcionou',lifeLost:'−1 vagão',
  answerWas:'A resposta é {answer}',choosePerk:'Escolha um bônus',chooseBoth:'Os dois bônus são seus',
  chooseRoute:'Para onde agora?',routeHint:'Escolha o tema das próximas 3 afirmações',routeActive:'{topic} · faltam {count}',
  runOver:'Fim da linha',quitOver:'Partida encerrada',streak:'{count} seguidas',perksTaken:'Seus bônus',
  share:'Copiar resultado',shareText:'Fiz {distance} no Expresso LGPD, com {right} acertos e {streak} seguidos. Consegue ir mais longe?',
  copied:'Copiado',shareFailed:'Não deu para copiar',
  month:'Este mês',allTime:'Geral',yourRank:'{rank}º lugar na Competição do mês',rankAllTime:'{rank}º lugar no geral',
  boardUnavailable:'O ranking não está disponível agora.',boardCopy:'Seu recorde fica salvo só neste navegador.',
  boardEmpty:'Ninguém jogou ainda neste período. Seja a primeira pessoa no ranking!',boardLoading:'Carregando o ranking',
  boardReadOnly:'Seu resultado não entrou no ranking porque seu acesso a este jogo é só de visualização.',
  rowRight:'{count} acertos',you:'você',someone:'Você',
  deleteData:'Apagar meus dados',confirmDelete:'Isso apaga seu recorde deste navegador e sua linha no ranking. Quer continuar?',
  confirm:'Sim, apagar',dataDeleted:'Seus dados foram apagados',removeFailed:'Algo deu errado. Tente de novo.',
  sound:'Som',soundOn:'Som ligado',soundOff:'Som desligado',reducedMotion:'Menos animação',close:'Fechar',
  loading:'Colocando os trilhos',loadFailed:'Não foi possível carregar o jogo',retry:'Tentar de novo',
  livesLabel:'Vagões: {count}',forksLabel:'Pulos: {count}',timerLabel:'Segundos restantes: {count}',
  station:'Estação {name} · {count} km',
  howIntro:'O trem anda sozinho. Você escolhe o trilho.',
  howFact:'Leia a afirmação e escolha Verdadeiro ou Falso. Você tem 15 segundos.',
  howRight:'Acertou? A sequência cresce. A cada 3 acertos, você escolhe um bônus.',
  howWrong:'Cada erro custa um vagão. Você começa com 3.',
  howCrash:'Sem vagões, a locomotiva segue sozinha, e o próximo erro encerra a partida.',
  howPerks:'São 11 bônus, e alguns são raros, como Backup, Escudo, Cafezinho e Mapeamento de dados.',
  howScore:'A pontuação é a distância. Afirmações difíceis e sequências longas levam mais longe.',
  howBoard:'Na Competição, cada pessoa tem 3 partidas por mês e vale a melhor. O Casual é ilimitado e tem um ranking à parte.',
  howMonthly:'Antes da Competição, leia o texto do mês. A cada 5 desvios (no 3º, 8º, 13º...) cai uma pergunta sobre ele, para todo mundo nas mesmas posições.',
  readTitle:'Texto do mês',readIntro:'Leitura obrigatória antes da Competição. Leia com atenção: a cada 5 desvios cai uma pergunta sobre este texto, e quem leu se dá melhor.',readScroll:'Role o texto até o fim para continuar',readWait:'Continue lendo… libera em {s} s',readDone:'Li o texto, ver as regras',readDoneHome:'Li o texto',readAgain:'Já li, ver as regras',reread:'Reler o texto do mês',homeRead:'Texto do mês',homeReadHint:'{title} · leitura obrigatória antes da Competição',homeReadDone:'{title} · lido',monthlyChip:'Do texto do mês',fromText:'Do texto do mês: {title}',
  howExpert:'A partir de 10 km começa a Zona de pegadinhas: as perguntas ficam bem mais difíceis e valem mais metros.',expertToast:'10 km: começou a Zona de pegadinhas! Leia com muita atenção.',expertChip:'Pegadinha',
  howBonus:'A cada 5 desvios vem uma pergunta bônus do Novembro Azul, num cartão azul. Acertou: +500 m. Errou: nada acontece. Ela aparece nas mesmas posições para todo mundo.',
  bonusChip:'Pergunta bônus',bonusRule:'Acertou: +{meters} · Errou: sem penalidade',bonusRight:'Bônus garantido!',bonusMiss:'Não foi dessa vez',bonusTimeout:'O tempo do bônus acabou',bonusStat:'Bônus',
  howOfficial:'Na Competição não dá para pausar, e sair da aba durante uma afirmação conta como tempo esgotado.',
  official:'Competição',officialLeft:'{count} de {total} partidas disponíveis neste mês',officialNone:'Você já usou suas 3 partidas de Competição deste mês',
  officialLoading:'Verificando suas partidas de Competição',officialUnavailable:'A Competição não está disponível neste navegador. O Casual está liberado.',
  train:'Casual',trainHint:'Partidas ilimitadas, com ranking à parte',trainAgain:'Jogar Casual',
  officialIntro:'Competição: partida {n} de {total}',
  officialRules:['Leia o texto do mês com atenção: a cada 5 desvios (no 3º, 8º, 13º...) cai uma pergunta sobre ele. Quem lê se dá melhor no jogo.','A tentativa é contada assim que a partida começa, mesmo que você feche o jogo no meio.','Não dá para pausar.','Se você sair da aba ou trocar de janela durante uma afirmação, ela conta como tempo esgotado.','Vale a sua melhor distância entre as 3 partidas do mês. No empate, ganha quem acertou mais.','Quer treinar antes? O modo Casual é ilimitado.'],
  officialStart:'Começar a partida',nextOfficial:'Competição · {count} {word}',notNow:'Agora não',
  officialBadge:'Competição',trainBadge:'Casual',
  officialOver:'Competição: partida {n} de {total}',trainOver:'Partida Casual: vale só para o ranking Casual.',
  casualRank:'{rank}º lugar no ranking Casual do mês',tabComp:'Competição',tabCasual:'Casual',tabAll:'Geral',
  homeBoard:'Ranking do mês',homeBoardEmpty:'Ninguém jogou a Competição ainda este mês. O primeiro lugar está livre!',homeCasualEmpty:'Ninguém jogou o Casual ainda este mês.',homeCompNote:'Vale a melhor das suas 3 partidas do mês',homeCasualNote:'Partidas ilimitadas',seeBoard:'Ver ranking completo',
  casualNote:'Ranking Casual: partidas ilimitadas.',allNote:'Melhor resultado de cada pessoa em todas as Competições.',
  leftTab:'Você saiu da aba: conta como tempo esgotado',
  officialFailed:'Não foi possível iniciar a Competição. Tente de novo.',
  keys:'← / A / 1 Verdadeiro · → / D / 2 Falso · Espaço / S Pular · Esc / P Pausar',
  keyLeft:'←',keyRight:'→',keySkip:'Espaço',fromEdition:'Da edição de {month}',
  editions:{out:'outubro',nov:'novembro'},
  topics:{conceitos:'Conceitos',direitos:'Direitos do titular',bases:'Bases legais',seguranca:'Segurança',golpes:'Golpes e phishing',incidentes:'Incidentes',anpd:'ANPD e sanções',diaadia:'No dia a dia',novembroazul:'Novembro Azul'},
  perks:{
    life:{name:'Backup',effect:'Mais um vagão, mais uma vida'},
    skip:{name:'Atalho',effect:'Um pulo guardado para quando precisar'},
    time:{name:'Prazo estendido',effect:'+7 segundos nas próximas 3 afirmações'},
    coal:{name:'Cafezinho',effect:'+300 metros na hora'},
    route:{name:'Mapeamento de dados',effect:'Você escolhe o tema das próximas 3'},
    express:{name:'Expresso',effect:'Metros em dobro nos próximos 3 acertos'},
    shield:{name:'Escudo',effect:'O próximo erro não custa vagão nem a sequência'},
    turbo:{name:'Treinamento',effect:'+15% de metros até o fim da partida'},
    both:{name:'Dupla checagem',effect:'Leve os dois bônus no próximo desvio'},
    double:{name:'Redundância',effect:'Mais dois vagões, mais duas vidas'},
    clover:{name:'Plano de resposta',effect:'Cada erro tem 20% de chance de não custar vagão'}
  }
};
// Os dez princípios do art. 6º da LGPD dão nome às estações, uma a cada quilômetro
const STATIONS=['Finalidade','Adequação','Necessidade','Livre Acesso','Qualidade dos Dados','Transparência','Segurança','Prevenção','Não Discriminação','Responsabilização'];

const app=document.querySelector('#game');
const $=selector=>app.querySelector(selector);
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const qaEnabled=/(^|[#&])qa\b/.test(location.hash)||new URLSearchParams(location.search).has('qa');
const bank=[...FACTS,...EXPERT,...BONUS,...MONTHLY];
const READ_SECONDS=30;
let state=null,fact=null,view='start',overlay=null;
let elapsed=0,lastFrame=performance.now(),verdictAge=0,perkAge=0,quit=false,priorBest=0;
let recent=read('xl_seen',[]),best=Number(read('xl_best',0))||0,bestStreak=Number(read('xl_streak',0))||0;
if(!Array.isArray(recent))recent=[];
let settings=read('xl_settings',{});
if(!settings||typeof settings!=='object')settings={};
settings={sound:true,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,...settings};
let period='month',boardGeneration=0,toastTimer,station=0,shareBusy=false;
let timerNodes=null,timerSecond=-1,controlsEnabled=false;
let overRank=null,overNote='',official=false,officialNumber=0,leftTab=false,officialStarting=false;
const odometer={node:null,shape:'',text:'',reels:[],places:null,drawn:[]};
const sound=new Sound(settings.sound),board=new Board();
let world;
const numberFormat=new Intl.NumberFormat('pt-BR');
const number={format:value=>numberFormat.format(value)};
const t=(key,values={})=>{
  let value=key.split('.').reduce((o,k)=>o?.[k],S);
  if(typeof value!=='string')return key;
  return value.replace(/\{(\w+)\}/g,(_,name)=>String(values[name]??`{${name}}`));
};
const meters=value=>`${number.format(Math.round(value))} ${t('meters')}`;
const perkName=id=>t(`perks.${id}.name`);
const button=(label,action,cls='secondary',glyph='')=>`<button type="button" class="${cls}" data-action="${action}">${glyph?icon(glyph):''}${esc(t(label))}</button>`;
const active=()=>state&&!state.over;
const paused=()=>(!official&&document.hidden)||!!overlay;

function mount() {
  app.dataset.screen='start';
  app.innerHTML=`<canvas id="world" aria-hidden="true"></canvas><div class="world-shade"></div><span id="station-marker" aria-hidden="true" hidden></span>
    <section class="home" id="home"></section>
    <div id="run-view" hidden><header class="hud" id="hud"></header><div class="charge-bar" id="charges"></div>
    <div id="stage"></div><aside class="side-panel perks-panel" id="perks-panel" hidden></aside><aside class="side-panel board-panel" id="board-panel" hidden></aside></div>
    <div id="over-view" hidden></div><div id="modal" hidden></div>
    <div id="toast" role="status" hidden></div><div id="announcement" class="sr-only" role="status" aria-live="polite"></div>`;
  world=new World($('#world'));world.reduced=settings.reduced;
  app.classList.toggle('reduced',settings.reduced);
  app.addEventListener('click',click);
  app.addEventListener('change',change);
  document.addEventListener('keydown',keys);
  $('#world').addEventListener('pointerup',event=>{
    if(overlay||!active())return;
    const branch=world.hit(event.clientX,event.clientY);if(branch!==null)choose(branch);
  });
  document.addEventListener('visibilitychange',()=>{
    lastFrame=performance.now();app.classList.toggle('is-paused',!official&&!!active()&&(document.hidden||!!overlay));
    // Competição: sair da aba durante uma afirmação conta como tempo esgotado
    if(official&&active()&&view==='fact') {
      if(document.hidden)leftTab=true;
      else if(leftTab){leftTab=false;elapsed=state.deadline;answer('timeout');toast(t('leftTab'));}
    }
  });
  window.addEventListener('blur',()=>{if(official&&active()&&view==='fact')leftTab=true;});
  window.addEventListener('focus',()=>{if(official&&active()&&view==='fact'&&leftTab&&!document.hidden){leftTab=false;elapsed=state.deadline;answer('timeout');toast(t('leftTab'));}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)sound.context?.suspend().catch(()=>{});else if(!overlay&&settings.sound)sound.context?.resume().catch(()=>{});});
  board.events.addEventListener('change',()=>{
    if(overlay==='board')fillBoard(period);
    if(active())loadSideBoard();
    if(view==='over'&&official&&overRank==null){const rank=board.rankOf('month');if(rank){overRank=rank;renderOver();}}
    if(view==='start'&&!overlay)renderHome();
    else if(view==='start')fillHomeBoard();
  });
  renderHome();requestAnimationFrame(frame);
}
function logo() {
  // Hexágono com escudo, como no símbolo da marca, ao lado do nome do jogo
  return `<div class="logo" aria-label="${esc(t('title'))}"><svg class="logo-mark" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3 42 13.5v21L24 45 6 34.5v-21Z" fill="var(--blue)"/><path d="M24 13 33 16.5v8q-1 8-9 11.5-8-3.5-9-11.5v-8Z" fill="#fff"/><path d="m19.5 24.5 3 3 6-6.5" fill="none" stroke="var(--green)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="logo-word">Expresso <b>LGPD</b></span></div>`;
}
// Cartão de benefícios genérico com adesivos, desenhado em SVG (sem logos de marcas)
function officialButton() {
  const left=board.officialLeft();
  if(left==null){
    const note=settledBoard&&!board.available?t('officialUnavailable'):t('officialLoading');
    return `<button type="button" class="primary official-button" disabled>${icon('trophy')}<span><b>${esc(t('official'))}</b><small>${esc(note)}</small></span></button>`;
  }
  if(left===0)return `<button type="button" class="primary official-button" disabled>${icon('trophy')}<span><b>${esc(t('official'))}</b><small>${esc(t('officialNone'))}</small></span></button>`;
  return `<button type="button" class="primary official-button" data-action="official">${icon('trophy')}<span><b>${esc(t('official'))}</b><small>${esc(t('officialLeft',{count:left,total:OFFICIAL_PER_MONTH}))}</small></span></button>`;
}
let settledBoard=false;
board.ready.then(()=>{settledBoard=true;if(view==='start'&&!overlay&&world)renderHome();});
let readTimer=null;
const hasRead=()=>board.hasRead()||read('xl_read','')===MONTH_TEXT.title;
function showReading(fromHome=false) {
  const already=hasRead(),opened=performance.now();
  const left=board.officialLeft();
  const label=already?(fromHome||!left?'close':'readAgain'):(fromHome||!left?'readDoneHome':'readDone');
  showOverlay('reading',`<p class="read-kicker">${icon('newsletter')}${esc(t('readTitle'))}</p><h2>${esc(MONTH_TEXT.title)}</h2><p class="read-intro">${esc(t('readIntro'))}</p><article class="read-text">${MONTH_TEXT.paragraphs.map(p=>`<p>${p}</p>`).join('')}</article>${MONTH_TEXT.author?`<p class="read-credit">Texto escrito por <b>${esc(MONTH_TEXT.author)}</b>, do ${esc(MONTH_TEXT.authorTeam)} da DPOnet</p>`:''}<p class="read-hint" id="read-hint" aria-live="polite"></p><div class="dialog-actions"><button type="button" class="primary" data-action="read-done" data-home="${fromHome?1:0}" ${already?'':'disabled'}>${icon('true')}${esc(t(label))}</button></div>`,t('readTitle'));
  if(already)return;
  const box=$('#modal .dialog'),hint=$('#read-hint'),go=$('[data-action="read-done"]');
  let scrolled=false;
  const check=()=>{
    if(!box||!box.isConnected){clearInterval(readTimer);return;}
    scrolled||=box.scrollTop+box.clientHeight>=box.scrollHeight-24;
    const wait=Math.max(0,Math.ceil(READ_SECONDS-(performance.now()-opened)/1000));
    if(!scrolled)hint.textContent=t('readScroll');
    else if(wait>0)hint.textContent=t('readWait',{s:wait});
    else {hint.textContent='';go.disabled=false;clearInterval(readTimer);}
  };
  box.addEventListener('scroll',check,{passive:true});
  clearInterval(readTimer);readTimer=setInterval(check,250);check();
}
async function readDone(fromHome) {
  if(!hasRead()){write('xl_read',MONTH_TEXT.title);board.markRead().catch(()=>{});}
  if(fromHome||!board.officialLeft()){closeOverlay();if(view==='start')renderHome();return;}
  showOfficialRules();
}
function showOfficialIntro() {
  if(!board.officialLeft()){renderHome();return;}
  showReading(false);
}
function showOfficialRules() {
  const left=board.officialLeft();
  if(!left){renderHome();return;}
  const n=OFFICIAL_PER_MONTH-left+1;
  showOverlay('official',`<h2>${esc(t('officialIntro',{n,total:OFFICIAL_PER_MONTH}))}</h2><ul class="rules-list">${S.officialRules.map(rule=>`<li>${esc(rule)}</li>`).join('')}</ul><p class="official-error" id="official-error" role="status"></p><div class="dialog-actions">${button('officialStart','official-start','primary','play')}${button('reread','reread','secondary','newsletter')}${button('notNow','close')}</div>`,t('official'));
}
async function beginOfficial() {
  if(officialStarting)return;officialStarting=true;
  const go=$('[data-action="official-start"]');if(go)go.disabled=true;
  sound.unlock();
  try {
    await board.startOfficial();
    const n=board.officialUsed();
    start('official',undefined,n);
  } catch(error) {
    const node=$('#official-error');
    if(node)node.textContent=error?.code==='no_attempts'?t('officialNone'):error?.code==='invalid_argument'?t('boardReadOnly'):t('officialFailed');
    if(go)go.disabled=error?.code==='no_attempts'||error?.code==='invalid_argument';
  } finally { officialStarting=false; }
}
const monthName=()=>{const v=new Intl.DateTimeFormat('pt-BR',{month:'long',year:'numeric',timeZone:'America/Sao_Paulo'}).format(new Date());return v.charAt(0).toUpperCase()+v.slice(1);};
let homeGeneration=0,homeTab='month';
async function fillHomeBoard() {
  const generation=++homeGeneration,ok=await board.ready;
  const box=$('#home-board'),list=$('#home-board-list');if(!box||!list||generation!==homeGeneration)return;
  if(!ok){box.hidden=true;return;}
  if(!board.loaded)return;
  const casual=homeTab==='casual',html=await boardList(board.rows(casual?'casual':'month'),5,false);
  if(generation!==homeGeneration||!$('#home-board-list'))return;
  $('#home-board-list').innerHTML=`<p class="board-note home-board-note">${esc(t(casual?'homeCasualNote':'homeCompNote'))}</p>`+(html||`<p class="board-note">${esc(t(casual?'homeCasualEmpty':'homeBoardEmpty'))}</p>`);
}
function renderHome() {
  view='start';app.dataset.screen=view;$('#home').hidden=false;$('#run-view').hidden=true;$('#over-view').hidden=true;
  $('#home').innerHTML=`<div class="home-top"><span class="brand-tag">DPOnta a Ponta · DPOnet</span><div class="home-tools"><button type="button" class="icon-button" data-action="sound" aria-label="${esc(t(settings.sound?'soundOn':'soundOff'))}" aria-pressed="${settings.sound}">${icon(settings.sound?'sound':'mute')}</button><button type="button" class="icon-button" data-action="settings" aria-label="${esc(t('settings'))}">${icon('settings')}</button></div></div>
    <div class="home-grid"><div class="home-main"><div class="home-title">${logo()}<h1>${esc(t('descriptor'))}</h1><p class="pitch">${esc(t('pitch'))}</p></div>
    ${officialButton()}<button type="button" class="secondary train-button" data-action="train">${icon('play')}<span><b>${esc(t('train'))}</b><small>${esc(t('trainHint'))}</small></span></button><button type="button" class="secondary read-button${hasRead()?' is-read':''}" data-action="read">${icon(hasRead()?'true':'newsletter')}<span><b>${esc(t('homeRead'))}</b><small>${esc(t(hasRead()?'homeReadDone':'homeReadHint',{title:MONTH_TEXT.title}))}</small></span></button><div class="home-links">${button('leaderboard','leaderboard','secondary','trophy')}${button('how','how','secondary','help')}</div>
    ${best>0?`<div class="home-best">${icon('trophy')}<span>${esc(t('best'))}</span><strong class="num">${esc(meters(best))}</strong></div>`:''}</div>
    <footer class="home-credit">Expresso LGPD é um projeto da <b>DPOnet</b> · Texto do mês pelo <b>Time de Privacidade DPOnet</b> · <a href="../index.html">Voltar ao Hub</a></footer>
    <section class="home-board" id="home-board" aria-labelledby="home-board-title" ${settledBoard&&!board.db?'hidden':''}><h2 id="home-board-title">${icon('trophy')}${esc(t('homeBoard'))} <small>${esc(monthName())}</small></h2><div class="tabs" role="tablist"><button type="button" role="tab" aria-selected="${homeTab==='month'}" data-home-tab="month">${esc(t('tabComp'))}</button><button type="button" role="tab" aria-selected="${homeTab==='casual'}" data-home-tab="casual">${esc(t('tabCasual'))}</button></div><div id="home-board-list"><p class="board-note">${esc(t('boardLoading'))}</p></div><button type="button" class="secondary" data-action="home-leaderboard">${esc(t('seeBoard'))}</button></section></div>`;
  fillHomeBoard();
  world.stage='start';state=null;
}
function start(mode='train',seedOverride,number=0) {
  official=mode==='official';officialNumber=number;leftTab=false;
  sound.unlock();sound.play('start');closeOverlay();hideToast();
  app.querySelectorAll('.perk-flight').forEach(node=>{node.getAnimations().forEach(animation=>animation.cancel());node.remove();});
  const seed=seedOverride??crypto.getRandomValues(new Uint32Array(1))[0];
  state=createRun(seed,bank);quit=false;priorBest=best;station=0;overRank=null;overNote='';Object.assign(odometer,{node:null,text:'',places:null});
  world.reset(seed);world.lives=3;
  $('#home').hidden=true;$('#run-view').hidden=false;$('#over-view').hidden=true;$('#over-view').innerHTML='';$('#board-panel').hidden=true;
  nextFact();loadSideBoard();
}
function nextFact() {
  const selected=selectFact(state,bank,recent);state=selected.state;fact=selected.fact;
  elapsed=0;verdictAge=0;view='fact';app.dataset.screen=view;
  world.setStage('fact',state);renderRun();lastFrame=performance.now();
}
function hud() {
  if(!state)return;
  const lost=state.result?.lost&&view==='verdict';
  const visible=state.lives>3?1:Math.min(state.lives,3);
  $('#hud').innerHTML=`<div class="hud-pill lives" role="img" aria-label="${esc(t('livesLabel',{count:state.lives}))}">${Array.from({length:visible},()=>icon('life')).join('')}${lost&&state.lives<3?icon('life','lost'):''}${state.lives>3?`<span class="num">×${number.format(state.lives)}</span>`:state.lives===0?`<span class="num">0</span>`:''}</div>
    ${state.forks?`<div class="hud-pill resource-pill" data-charge="skip" aria-label="${esc(t('forksLabel',{count:state.forks}))}">${icon('skip')}<span class="num">${number.format(state.forks)}</span></div>`:''}
    <span class="hud-pill mode-pill ${official?'is-official':''}" title="${esc(t(official?'officialBadge':'trainBadge'))}">${icon(official?'trophy':'play')}<span class="mode-text">${esc(t(official?'officialBadge':'trainBadge'))}</span></span><div class="hud-spacer"></div><div class="hud-pill distance num" role="img" aria-label="${esc(t('distance'))}: ${esc(meters(state.distance))}"><span id="distance">${esc(odometer.text||meters(state.distance))}</span></div>${official?'':`<button type="button" class="hud-pill pause-button" data-action="pause" aria-label="${esc(t('pause'))}">${icon('pause')}</button>`}`;
  odometer.node=null;
  const charges=[['time',state.charges.time],['express',state.charges.express],['shield',state.charges.shield],['both',state.charges.both],['turbo',state.turbo],['clover',state.clover?1:0]];
  app.dataset.charges=String(charges.some(([,count])=>count>0)||!!state.route||!!state.routeOffer.length);
  $('.distance').style.setProperty('--characters',String(meters(state.distance).length));
  $('#charges').innerHTML=charges.filter(([,count])=>count).map(([id,count])=>`<span class="charge" data-charge="${id}" title="${esc(perkName(id))}" style="color:${COLORS[id]}">${icon(id)}${number.format(count)}</span>`).join('')+`${state.route||state.routeOffer.length?`<span class="charge" data-charge="route" title="${esc(perkName('route'))}" style="color:${COLORS.route}">${icon('route')}${state.route?.remaining||3}</span>`:''}`;
  renderPerks();
}
function perkList(cls) {
  return [...new Set(state.perksTaken)].map(id=>{
    const count=state.perksTaken.filter(p=>p===id).length;
    return cls==='row'?`<div class="perk-row"><span style="color:${COLORS[id]}">${icon(id)}</span><div><strong>${esc(perkName(id))}${count>1?` ×${count}`:''}</strong><small>${esc(t(`perks.${id}.effect`))}</small></div></div>`
      :`<span title="${esc(t(`perks.${id}.effect`))}" style="color:${COLORS[id]}">${icon(id)}${esc(perkName(id))}${count>1?` ×${count}`:''}</span>`;
  }).join('');
}
function renderPerks() {
  const panel=$('#perks-panel');panel.hidden=!state.perksTaken.length;
  panel.innerHTML=state.perksTaken.length?`<h3>${esc(t('perksTaken'))}</h3>${perkList('row')}`:'';
}
function verdictCard(r) {
  const kind=r.correct?'right':r.skip?'skip':r.timeout?'timeout':'wrong';
  const title=r.bonus?t(r.correct?'bonusRight':r.timeout?'bonusTimeout':'bonusMiss'):t({right:'correct',skip:'skipped',timeout:'timeout',wrong:'wrong'}[kind]);
  const answer=t(fact.answer?'true':'false'),[before,after='']=t('answerWas').split('{answer}');
  const chip=`<span class="answer-chip ${fact.answer?'true':'false'}">${icon(fact.answer?'true':'false')}${esc(answer)}</span>`;
  $('#announcement').textContent=`${title}. ${t('answerWas',{answer})}. ${fact.why}`;
  return `<section class="verdict-card is-${kind}${r.bonus?' is-bonus':''}"><div class="verdict-head"><span class="verdict-mark">${icon(kind==='right'?'true':kind==='skip'?'skip':kind==='timeout'?'time':'false')}</span><h2>${esc(title)}</h2>${r.gain?`<span class="verdict-gain num">+${esc(meters(r.gain))}</span>`:''}</div>
    <p class="verdict-answer">${before.trim()?`<span>${esc(before.trim())}</span>`:''}${chip}${after.trim()?`<span>${esc(after.trim())}</span>`:''}</p><p class="verdict-why">${esc(fact.why)}</p>
    ${fact.monthly?`<p class="verdict-ed">${icon('newsletter')}${esc(t('fromText',{title:MONTH_TEXT.title}))}</p>`:''}${fact.ed?`<p class="verdict-ed">${icon('newsletter')}${esc(t('fromEdition',{month:t(`editions.${fact.ed}`)}))}</p>`:''}</section>`;
}
function renderRun() {
  hud();const stage=$('#stage');stage.className='';timerNodes=null;timerSecond=-1;controlsEnabled=false;
  if(view==='fact'||view==='route')hideToast();
  if(view!=='verdict')world.setRing(innerHeight*(innerHeight<=500?.48:.448));
  if(view==='fact') {
    const meta=fact.bonus
      ?`<div class="fact-meta"><span class="topic-chip bonus-chip">${icon('novembroazul')}${esc(t('bonusChip'))} · ${esc(t(`topics.${fact.topic}`))}</span><span class="bonus-rule">${esc(t('bonusRule',{meters:meters(BONUS_METERS)}))}</span></div>`
      :fact.monthly?`<div class="fact-meta"><span class="topic-chip monthly-chip">${icon('newsletter')}${esc(t('monthlyChip'))} · ${esc(MONTH_TEXT.title)}</span></div>`
      :`<div class="fact-meta"><span class="topic-chip" style="color:${COLORS[fact.topic]}">${icon(fact.topic)}${esc(t(`topics.${fact.topic}`))}</span>${fact.difficulty>3?`<span class="expert-chip">${icon('incidentes')}${esc(t('expertChip'))}</span>`:`<span class="level" aria-label="Nível ${fact.difficulty} de 3">${'<i></i>'.repeat(fact.difficulty)}${'<i class="off"></i>'.repeat(3-fact.difficulty)}</span>`}</div>`;
    stage.innerHTML=`<section class="fact-card${fact.bonus?' is-bonus':''}${fact.difficulty>3?' is-expert':''}" aria-labelledby="fact-text">${meta}<h2 id="fact-text">${esc(fact.text)}</h2>${state.route?`<small>${esc(t('routeActive',{topic:t(`topics.${state.route.topic}`),count:state.route.remaining}))}</small>`:''}</section>
      <div class="branch-labels"><button type="button" class="branch-label" data-choice="0">${icon('true')}${esc(t('true'))}</button><button type="button" class="branch-label false" data-choice="1">${icon('false')}${esc(t('false'))}</button></div>
      <div class="timer" id="timer" role="timer"><svg viewBox="0 0 78 78" aria-hidden="true"><circle class="timer-base" cx="39" cy="39" r="34"/><circle class="timer-progress" id="timer-ring" cx="39" cy="39" r="34"/></svg><strong class="num" id="seconds">${number.format(state.deadline/1000)}</strong></div>
      ${state.streak>1?`<div class="streak">${esc(t('streak',{count:state.streak}))}</div>`:''}
      <button type="button" class="skip-button" data-action="skip" ${state.forks&&!fact.bonus?'':'disabled'} aria-label="${esc(t('forksLabel',{count:state.forks}))}">${icon('skip')}${esc(t('skip'))}<span class="count num">${number.format(state.forks)}</span><kbd class="key">${esc(t('keySkip'))}</kbd></button>
      <div class="actions"><button type="button" class="answer-button" data-choice="0">${icon('true')}<span>${esc(t('true'))}</span><kbd class="key">${esc(t('keyLeft'))}</kbd></button><button type="button" class="answer-button false" data-choice="1">${icon('false')}<span>${esc(t('false'))}</span><kbd class="key">${esc(t('keyRight'))}</kbd></button></div>`;
    fitFact();updateTimer();
  } else if(view==='perk') {
    stage.innerHTML=`<section class="fact-card"><div class="badge">${icon('true')}${esc(t('correct'))}</div><h2>${esc(t(state.bothOffer?'chooseBoth':'choosePerk'))}</h2></section>
      <div class="branch-labels">${state.offer.map((id,i)=>`<button type="button" class="branch-label perk-sign" data-choice="${i}" style="color:${COLORS[id]}">${icon(id)}<span>${esc(perkName(id))}</span></button>`).join('')}</div>
      <div class="actions">${state.offer.map((id,i)=>`<button type="button" class="answer-button perk-button" data-choice="${i}"><span class="perk-icon" style="color:${COLORS[id]}">${icon(id)}</span><span><span class="perk-name">${esc(perkName(id))}</span><small>${esc(t(`perks.${id}.effect`))}</small></span><kbd class="key">${esc(t(i?'keyRight':'keyLeft'))}</kbd></button>`).join('')}</div>`;
  } else if(view==='route') {
    stage.innerHTML=`<section class="fact-card"><div class="badge">${icon('route')}${esc(perkName('route'))}</div><h2>${esc(t('chooseRoute'))}</h2><small>${esc(t('routeHint'))}</small></section><div class="route-options">${state.routeOffer.map((topic,i)=>`<button type="button" class="route-choice" data-topic="${topic}"><span style="color:${COLORS[topic]}">${icon(topic)}</span>${esc(t(`topics.${topic}`))}<kbd class="key">${i+1}</kbd></button>`).join('')}</div>`;
  } else if(view==='verdict') {
    const r=state.result;
    stage.innerHTML=`${r.lost||r.saved?`<div class="loss-toast ${r.saved?'saved':''}">${icon(r.saved?(r.saved==='shield'?'shield':'clover'):'life')}${esc(t(r.saved==='shield'?'savedShield':r.saved==='clover'?'savedClover':'lifeLost'))}</div>`:''}
      ${verdictCard(r)}<button type="button" class="verdict-next" data-action="continue">${esc(t('continue'))}</button>`;
  }
}
function emit(event) {state=transition(state,event,bank);}
function choose(pick) {
  if(overlay||!active())return;
  sound.unlock();
  if(view==='fact')answer(pick===0?'T':'F');
  else if(view==='perk')takePerk(pick);
}
function answer(choice) {
  if(view!=='fact'||overlay||!active()||(choice==='skip'&&(!state.forks||fact.bonus)))return;
  if(elapsed<800)return;
  const event={t:'fact',id:fact.id,c:choice,ms:Math.round(elapsed)};
  emit(event);recent=[...recent.filter(id=>id!==fact.id),fact.id].slice(-60);write('xl_seen',recent);
  view='verdict';app.dataset.screen=view;verdictAge=0;saveBest();
  if(official&&state.distance>0)board.record({distance:state.distance,right:state.rightCount,streak:state.bestStreak}).catch(()=>{});
  const r=state.result,branch=(choice==='T'||(choice==='timeout'&&!fact.answer)||(choice==='skip'&&fact.answer))?-1:1;
  world.targetDistance=state.distance;
  if(state.over) {world.crash(branch,r);sound.play('crash');}
  else {world.lives=state.lives;world.choose(branch,r);sound.play(r.correct?'right':r.bonus?'tick':r.saved?'saved':r.skip?'perk':'wrong');}
  renderRun();
}
function continueVerdict() {
  if(view!=='verdict'||overlay||verdictAge<.35)return;
  if(state.over){finish();return;}
  world.nextSwitch();
  if(state.phase==='perk'){view='perk';world.setStage('perk',state);app.dataset.screen=view;renderRun();}
  else nextFact();
}
function takePerk(pick) {
  if(view!=='perk'||overlay)return;
  const ids=state.bothOffer?[...state.offer]:[state.offer[pick]];
  const buttons=ids.map((id,i)=>app.querySelector(`.branch-labels [data-choice="${ids.length===2?i:pick}"]`));
  emit({t:'perk',pick});world.lives=state.lives;world.targetDistance=state.distance;sound.play('perk');
  toast(ids.map(perkName).join(' + '));saveBest();
  world.choose(pick===0?-1:1);perkAge=0;view='perk-travel';app.dataset.screen='perk';
  $('#stage').classList.add('perk-leaving');
  $('#stage').querySelectorAll('button').forEach(b=>{b.disabled=true;if(ids.length===2||Number(b.dataset.choice)===pick)b.classList.add('picked');});
  hud();
  ids.forEach((id,i)=>flyPerk(buttons[i],id));
}
function flyPerk(button,id) {
  if(settings.reduced||!button)return;
  const target=app.querySelector(`[data-charge="${id}"]`) || (id==='coal'?$('.distance'):$('.lives'));
  if(!target)return;
  world.perkFlight(button,target,COLORS[id]);
  const from=button.getBoundingClientRect(),to=target.getBoundingClientRect(),node=document.createElement('span');
  node.className='perk-flight';node.style.color=COLORS[id];node.innerHTML=icon(id);app.append(node);
  const x0=from.x+from.width/2-16,y0=from.y+from.height/2-16,x1=to.x+to.width/2-16,y1=to.y+to.height/2-16;
  const cx=(x0+x1)/2-90,cy=Math.min(y0,y1)-100;
  const frames=Array.from({length:13},(_,i)=>{const p=i/12,q=1-p;return {offset:p,transform:`translate(${q*q*x0+2*q*p*cx+p*p*x1}px,${q*q*y0+2*q*p*cy+p*p*y1}px) scale(${1-p*.5})`,opacity:p>.9?(1-p)*10:1};});
  node.animate(frames,{duration:700,easing:'ease-in-out',fill:'forwards'}).finished.catch(()=>{}).finally(()=>node.remove());
}
function afterPerk() {
  world.nextSwitch();
  if(state.phase==='route'){view='route';app.dataset.screen=view;world.setStage('route',state);renderRun();}
  else nextFact();
}
function takeRoute(topic) {
  if(view!=='route'||overlay)return;emit({t:'route',topic});sound.play('perk');nextFact();
}
function saveBest(announce=true) {
  if(!state)return;
  best=Math.max(best,state.distance);bestStreak=Math.max(bestStreak,state.bestStreak);
  write('xl_best',best);write('xl_streak',bestStreak);
  const km=Math.floor(state.distance/1000);
  if(km>station){const crossed=station*1000<EXPERT_METERS&&km*1000>=EXPERT_METERS;station=km;if(announce)toast(crossed?t('expertToast'):t('station',{name:STATIONS[(km-1)%STATIONS.length],count:number.format(km)}));}
}
function finish() {
  closeOverlay();hideToast();view='over';app.dataset.screen=view;world.stage='over';
  $('#run-view').hidden=true;$('#over-view').hidden=false;saveBest(false);
  overRank=null;overNote='';renderOver();
  if(!official&&state.distance>0&&!qaEnabled) {
    board.recordCasual({distance:state.distance,right:state.rightCount}).then(saved=>{
      if(!saved||view!=='over')return;
      const rank=board.rankOf('casual');if(rank){overRank=rank;renderOver();}
    }).catch(()=>{});
  }
  if(official&&state.distance>0&&!qaEnabled) {
    board.record({distance:state.distance,right:state.rightCount,streak:state.bestStreak}).then(saved=>{
      if(!saved||view!=='over')return;
      const rank=board.rankOf('month');if(rank){overRank=rank;renderOver();}
    }).catch(error=>{
      if(view!=='over')return;
      overNote=error?.code==='invalid_argument'?t('boardReadOnly'):'';renderOver();
    });
  }
}
function renderOver() {
  const perks=state.perksTaken.length;
  $('#over-view').innerHTML=`<section class="run-over"><div class="dialog"><div class="over-main"><h2>${esc(t(quit?'quitOver':'runOver'))}</h2><div class="run-distance num">${esc(meters(state.distance))}</div>
    ${overRank!=null?`<p class="over-rank">${icon('trophy')}<span>${esc(t(official?'yourRank':'casualRank',{rank:number.format(overRank)}))}</span></p>`:''}
    <p class="over-mode ${official?'is-official':''}">${esc(official?t('officialOver',{n:officialNumber,total:OFFICIAL_PER_MONTH}):t('trainOver'))}</p>
    ${overNote?`<p class="over-note">${esc(overNote)}</p>`:''}
    <div class="over-best">${esc(t('best'))} <strong class="num">${esc(meters(best))}</strong>${state.distance>priorBest&&state.distance>0?` ${icon('trophy')}`:''}</div>
    <div class="stat-grid${state.bonusCount?' has-bonus':''}"><div class="stat"><strong class="num">${number.format(state.rightCount)}/${number.format(state.forkCount-state.bonusCount)}</strong>${esc(t('factsRightLabel'))}</div><div class="stat"><strong class="num">${number.format(state.bestStreak)}</strong>${esc(t('bestStreak'))}</div>${state.bonusCount?`<div class="stat stat-bonus"><strong class="num">${number.format(state.bonusRight)}/${number.format(state.bonusCount)}</strong>${esc(t('bonusStat'))}</div>`:''}</div>
    ${perks?`<p class="summary">${esc(t('perksTaken'))}</p><div class="perk-collection">${perkList('chip')}</div>`:''}</div>
    <div class="over-actions ${board.officialLeft()?'has-official':''}">${board.officialLeft()?`<button type="button" class="primary" data-action="official">${icon('trophy')}${esc(t('nextOfficial',{count:board.officialLeft(),word:board.officialLeft()===1?'restante':'restantes'}))}</button>${button('trainAgain','train','secondary','play')}`:button('trainAgain','train','primary','play')}${button('share','share','secondary','share')}${button('leaderboard','leaderboard','secondary','trophy')}${button('home','home','small-link')}</div></div></section>`;
}
function updateTimer() {
  if(view!=='fact')return;
  timerNodes||={timer:$('#timer'),seconds:$('#seconds'),ring:$('#timer-ring'),buttons:[...app.querySelectorAll('[data-choice],.skip-button')]};
  const seconds=Math.max(0,Math.ceil((state.deadline-elapsed)/1000));
  if(seconds!==timerSecond){timerSecond=seconds;timerNodes.seconds.textContent=number.format(seconds);timerNodes.timer.setAttribute('aria-label',t('timerLabel',{count:seconds}));timerNodes.timer.classList.toggle('urgent',seconds<=5);}
  timerNodes.ring.style.strokeDashoffset=String(214*Math.min(1,elapsed/state.deadline));
  if(!controlsEnabled){timerNodes.buttons.forEach(button=>{button.disabled=elapsed<800||(button.classList.contains('skip-button')&&!state.forks);});if(elapsed>=800)controlsEnabled=true;}
}
function fitFact() {
  if(innerHeight<=500)return;
  const card=$('.fact-card'),heading=card?.querySelector('h2'),labels=$('.branch-labels');if(!heading||!labels)return;
  const maxBottom=innerHeight*.448-43-labels.offsetHeight-24;
  let size=parseFloat(getComputedStyle(heading).fontSize);
  while(card.getBoundingClientRect().bottom>maxBottom&&size>17){size--;heading.style.fontSize=`${size}px`;}
  labels.style.top=`${Math.max(innerHeight*.2725,card.offsetTop+card.offsetHeight+14)}px`;
  const labelBottom=labels.offsetTop+labels.offsetHeight,ringCenter=Math.max(innerHeight*.448,labelBottom+55);
  $('#timer').style.top=`${ringCenter}px`;world.setRing(ringCenter);
  const streak=$('.streak');if(streak)streak.style.top=`${ringCenter}px`;
}
// Hodômetro: cada dígito é um rolo que gira até o novo valor
const PITCH=2.1,WINDOW=1.3,ROLL=520;
function drawDistance(target,now) {
  const display=$('#distance');if(!display)return;
  const text=meters(target),shape=text.replace(/\d/g,'0');
  if(display!==odometer.node||shape!==odometer.shape) {
    odometer.node=display;odometer.shape=shape;odometer.drawn=[];
    const reel=`<span class="odo-wheel">${Array.from({length:20},(_,i)=>`<span>${i%10}</span>`).join('')}</span>`;
    display.innerHTML=[...text].map(char=>/\d/.test(char)?`<span class="odo-cell" aria-hidden="true">${reel}</span>`:`<span class="odo-char" aria-hidden="true">${esc(/\s/.test(char)?' ':char)}</span>`).join('');
    odometer.reels=[...display.querySelectorAll('.odo-wheel')].reverse();
  }
  if(text!==odometer.text) {
    odometer.text=text;display.closest('.distance')?.setAttribute('aria-label',`${t('distance')}: ${text}`);
    const digits=[...text.replace(/\D/g,'')].reverse().map(Number),before=odometer.places||[];
    odometer.places=digits.map((digit,i)=>{
      const from=(before[i]?.pos??0)%10,to=digit<from-1e-6?digit+10:digit;
      return settings.reduced?{pos:digit,from:digit,to:digit,start:now}:{pos:from,from,to,start:now};
    });
  }
  odometer.places.forEach((place,i)=>{
    const p=Math.min(1,(now-place.start)/ROLL);
    place.pos=p>=1?place.to%10:place.from+(place.to-place.from)*(1-(1-p)**3);
    if(odometer.drawn[i]===place.pos||!odometer.reels[i])return;
    odometer.drawn[i]=place.pos;
    odometer.reels[i].style.transform=`translateY(${(-(place.pos*PITCH+(PITCH-WINDOW)/2)).toFixed(3)}em)`;
  });
}
function frame(now) {
  const dt=Math.max(0,(now-lastFrame)/1000);lastFrame=now;
  const stopped=paused();
  if(!stopped) {
    if(view==='fact') {elapsed=Math.min(state.deadline,elapsed+dt*1000);updateTimer();if(elapsed>=state.deadline)answer('timeout');}
    else if(view==='verdict') {verdictAge+=dt;}
    else if(view==='perk-travel'){perkAge+=dt;if(perkAge>=(settings.reduced?.8:2.75))afterPerk();}
  }
  if(state&&view!=='over')drawDistance(state.distance,now);
  if(world)world.frame(dt,state?Math.max(0,(state.deadline-elapsed)/1000):30,state?.deadline/1000||30,stopped);
  const marker=$('#station-marker'),position=world?.stationMarker;
  if(position&&view!=='start'&&view!=='over') {
    marker.hidden=false;marker.style.left=`${position.x}px`;marker.style.top=`${position.y}px`;
    marker.textContent=`km ${number.format(Math.max(1,Math.floor(world.distance/1000)))}`;
  } else marker.hidden=true;
  sound.update(dt,world?.speed||0,view==='fact'?Math.ceil((state.deadline-elapsed)/1000):30,!stopped&&['fact','verdict','perk-travel','start'].includes(view));
  requestAnimationFrame(frame);
}
function toast(text) {
  if(overlay||view==='over')return;
  clearTimeout(toastTimer);$('#toast').textContent=text;$('#toast').hidden=false;toastTimer=setTimeout(hideToast,2600);
}
function hideToast() {clearTimeout(toastTimer);const node=$('#toast');if(node)node.hidden=true;}
function showOverlay(kind,html,label) {
  hideToast();
  overlay=kind;app.classList.toggle('is-paused',!!active());const modal=$('#modal');modal.hidden=false;
  modal.innerHTML=`<div class="dialog-backdrop" data-backdrop><section class="dialog dialog-${kind}" role="dialog" aria-modal="true" aria-label="${esc(label||kind)}"><button type="button" class="icon-button close" data-action="close" aria-label="${esc(t('close'))}">${icon('close')}</button>${html}</section></div>`;
  modal.querySelector('button:not(.close),input,select')?.focus({preventScroll:true});
}
function closeOverlay() {
  clearInterval(readTimer);overlay=null;app.classList.remove('is-paused');const modal=$('#modal');if(!modal)return;modal.hidden=true;modal.innerHTML='';lastFrame=performance.now();
}
function pause() {
  if(!active()||official)return;
  showOverlay('pause',`<h2>${esc(t('paused'))}</h2><p>${esc(t('pauseCopy'))}</p><div class="dialog-actions">${button('resume','close','primary','play')}${button('how','how','secondary','help')}${button('settings','settings','secondary','settings')}${button('quit','quit','secondary danger')}</div>`,t('paused'));
}
function showSettings() {
  showOverlay('settings',`<h2>${esc(t('settings'))}</h2><label class="setting-row" for="set-sound">${esc(t('sound'))}<input type="checkbox" id="set-sound" data-setting="sound" ${settings.sound?'checked':''}></label><label class="setting-row" for="set-reduced">${esc(t('reducedMotion'))}<input type="checkbox" id="set-reduced" data-setting="reduced" ${settings.reduced?'checked':''}></label><div class="dialog-actions">${button('deleteData','delete-data','secondary danger')}</div>`,t('settings'));
}
function showHow() {
  showOverlay('how',`<h2>${esc(t('how'))}</h2><p>${esc(t('howIntro'))}</p><ol class="how-list">${['howFact','howRight','howWrong','howCrash','howPerks','howScore','howExpert','howMonthly','howBonus','howBoard','howOfficial'].map(key=>`<li>${esc(t(key))}</li>`).join('')}</ol><p class="keyboard-guide">${esc(t('keys'))}</p>`,t('how'));
}
function boardRow(row,names,compact=false) {
  const name=names[row.id]||t('someone');
  const right=compact?'':`<small>${esc(t('rowRight',{count:number.format(row.right||0)}))}</small>`;
  return `<li class="board-row${row.you?' you':''}"><span class="rank num">${number.format(row.rank)}</span><span class="name"><span class="player">${esc(name)}${row.you?` <em>${esc(t('you'))}</em>`:''}</span>${right}</span><strong class="num">${esc(meters(row.distance))}</strong></li>`;
}
async function boardList(rows,limit,compact) {
  const top=rows.slice(0,limit),own=rows.find(r=>r.you&&r.rank>limit);
  const names=await board.names([...top,...(own?[own]:[])].map(r=>r.id));
  if(!top.length&&!own)return '';
  return `<ol class="board-list${compact?' compact':''}">${top.map(row=>boardRow(row,names,compact)).join('')}${own?`<li class="board-gap" aria-hidden="true">···</li>${boardRow(own,names,compact)}`:''}</ol>`;
}
function showBoard(nextPeriod='month') {
  period=nextPeriod;
  showOverlay('board',`<h2>${esc(t('leaderboard'))}</h2><div class="tabs tabs-3" role="tablist"><button type="button" role="tab" aria-selected="${period==='month'}" data-period="month">${esc(t('tabComp'))}</button><button type="button" role="tab" aria-selected="${period==='casual'}" data-period="casual">${esc(t('tabCasual'))}</button><button type="button" role="tab" aria-selected="${period==='all'}" data-period="all">${esc(t('tabAll'))}</button></div><div id="board-content" aria-live="polite"><p class="board-note">${esc(t('boardLoading'))}</p></div>`,t('leaderboard'));
  fillBoard(period);
}
async function fillBoard(which) {
  const generation=++boardGeneration;
  const ok=await board.ready;
  if(generation!==boardGeneration||overlay!=='board')return;
  const content=$('#board-content');if(!content)return;
  if(!ok) {
    content.innerHTML=`<p>${esc(t('boardUnavailable'))}</p><p class="board-note">${esc(t('boardCopy'))}</p><div class="home-best">${icon('trophy')}<span>${esc(t('best'))}</span><strong class="num">${esc(meters(best))}</strong></div>`;
    return;
  }
  if(!board.loaded){content.innerHTML=`<p class="board-note">${esc(t('boardLoading'))}</p>`;return;}
  const rows=board.rows(which),list=await boardList(rows,50,false);
  if(generation!==boardGeneration||overlay!=='board')return;
  const rank=rows.find(r=>r.you)?.rank;
  const note=which==='casual'?t('casualNote'):which==='all'?t('allNote'):'';
  content.innerHTML=(note?`<p class="board-note">${esc(note)}</p>`:'')+(list||`<p class="board-note">${esc(t('boardEmpty'))}</p>`)+(rank?`<p class="board-rank">${icon('trophy')}${esc(t(which==='all'?'rankAllTime':which==='casual'?'casualRank':'yourRank',{rank:number.format(rank)}))}</p>`:'');
}
let sideGeneration=0;
async function loadSideBoard() {
  const panel=$('#board-panel'),generation=++sideGeneration;
  if(!await board.ready||!board.loaded){panel.hidden=true;return;}
  const list=await boardList(board.rows(official?'month':'casual'),5,true);
  if(generation!==sideGeneration||!active())return;
  panel.innerHTML=list?`<h3>${esc(t(official?'tabComp':'tabCasual'))} · ${esc(t('month'))}</h3>${list}`:'';panel.hidden=!list;
}
async function share() {
  if(shareBusy)return;shareBusy=true;
  const text=t('shareText',{distance:meters(state.distance),right:number.format(state.rightCount),streak:number.format(state.bestStreak)});
  try {await navigator.clipboard.writeText(text);shareNote('copied');}
  catch {shareNote('shareFailed');}
  finally {shareBusy=false;}
}
function shareNote(key) {
  const node=$('#over-view [data-action="share"]');if(!node){toast(t(key));return;}
  const label=node.innerHTML;node.innerHTML=`${icon(key==='copied'?'true':'close')}${esc(t(key))}`;
  setTimeout(()=>{if(node.isConnected)node.innerHTML=label;},2200);
}
function deleteData() {
  showOverlay('settings',`<h2>${esc(t('deleteData'))}</h2><p>${esc(t('confirmDelete'))}</p><div class="dialog-actions">${button('confirm','confirm-delete','primary danger')}${button('close','close')}</div>`,t('deleteData'));
}
async function confirmDelete() {
  try {await board.remove();}
  catch {closeOverlay();toast(t('removeFailed'));return;}
  forget();best=0;bestStreak=0;recent=[];closeOverlay();
  if(!active()){state=null;renderHome();}
  toast(t('dataDeleted'));
}
function change(event) {
  const target=event.target;
  if(target.dataset.setting){settings[target.dataset.setting]=target.checked;saveSettings();}
}
function saveSettings() {
  write('xl_settings',settings);sound.enabled=settings.sound;world.reduced=settings.reduced;app.classList.toggle('reduced',settings.reduced);
  if(settings.sound)sound.unlock();
}
function click(event) {
  if(event.target.matches('[data-backdrop]')&&overlay!=='pause'){closeOverlay();return;}
  const target=event.target.closest('button');
  if(!target){if(view==='verdict'&&!overlay)continueVerdict();return;}
  if(target.dataset.choice!==undefined){choose(Number(target.dataset.choice));return;}
  if(target.dataset.topic){takeRoute(target.dataset.topic);return;}
  if(target.dataset.period){showBoard(target.dataset.period);return;}
  if(target.dataset.homeTab){homeTab=target.dataset.homeTab;app.querySelectorAll('[data-home-tab]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.homeTab===homeTab)));fillHomeBoard();return;}
  switch(target.dataset.action) {
    case 'train':start('train');break;
    case 'official':showOfficialIntro();break;
    case 'official-start':if(hasRead())beginOfficial();else showReading(false);break;
    case 'reread':showReading(false);break;
    case 'read':showReading(true);break;
    case 'read-done':readDone(target.dataset.home==='1');break;
    case 'pause':pause();break;
    case 'close':closeOverlay();break;
    case 'settings':showSettings();break;
    case 'how':showHow();break;
    case 'leaderboard':showBoard();break;
    case 'home-leaderboard':showBoard(homeTab);break;
    case 'skip':sound.unlock();answer('skip');break;
    case 'continue':continueVerdict();break;
    case 'quit':quit=true;emit({t:'quit'});finish();break;
    case 'home':closeOverlay();renderHome();break;
    case 'sound':settings.sound=!settings.sound;saveSettings();renderHome();break;
    case 'share':share();break;
    case 'delete-data':deleteData();break;
    case 'confirm-delete':confirmDelete();break;
  }
}
function keys(event) {
  if(event.ctrlKey||event.altKey||event.metaKey||event.repeat)return;
  if(overlay&&event.key==='Tab'){trapFocus(event);return;}
  if(event.target.matches('input,select,textarea')) {
    if(event.key==='Escape'){event.preventDefault();closeOverlay();}
    return;
  }
  const key=event.key.toLowerCase();
  if(overlay){
    if(key==='escape'||(key==='p'&&overlay==='pause')){event.preventDefault();closeOverlay();}
    return;
  }
  if(['arrowleft','arrowright',' ','escape'].includes(key))event.preventDefault();
  if(key==='enter'){if(view==='verdict')continueVerdict();return;}
  if(key==='escape'||key==='p'){if(!official)pause();return;}
  if(view==='route'&&['1','2','3'].includes(key)){takeRoute(state.routeOffer[Number(key)-1]);return;}
  if(['arrowleft','a','1'].includes(key))choose(0);
  else if(['arrowright','d','2'].includes(key))choose(1);
  else if(key===' '||key==='s'){if(view==='verdict')continueVerdict();else{sound.unlock();answer('skip');}}
}
function trapFocus(event) {
  const nodes=[...$('#modal').querySelectorAll('button,input,select,a[href]')].filter(n=>!n.disabled);
  if(!nodes.length)return;
  if(event.shiftKey&&document.activeElement===nodes[0]){event.preventDefault();nodes.at(-1).focus();}
  else if(!event.shiftKey&&document.activeElement===nodes.at(-1)){event.preventDefault();nodes[0].focus();}
}
function boot() {
  try {
    mount();
    window.addEventListener('resize',()=>{world.resize();if(view==='fact'){renderRun();}});
    if(qaEnabled) {
      window.__xl={get state(){return structuredClone(state);},get fact(){return fact&&{...fact};},get view(){return view;},
        get world(){return world;},start:(seed)=>start('train',seed),startOfficial:(seed)=>start('official',seed,1),choose,answer,continue:continueVerdict,route:takeRoute,pause,toast,
        advance(ms){elapsed=Math.min(state.deadline,elapsed+ms);if(elapsed>=state.deadline)answer('timeout');},
        settle(){if(view==='verdict'){verdictAge=4;continueVerdict();}else if(view==='perk-travel')afterPerk();},
        patch(values){Object.assign(state,values);hud();}};
    }
  } catch(error) {
    console.error(error);
    app.innerHTML=`<div class="loading"><p>${esc(t('loadFailed'))}</p><button type="button" class="primary" onclick="location.reload()">${esc(t('retry'))}</button></div>`;
  }
}
boot();
