// Ranking local: guarda só o progresso desta pessoa, neste navegador (localStorage).
// Mantém a mesma interface do ranking compartilhado antigo, mas sem rede nem conta.
import {read,write} from './storage.js';
export const OFFICIAL_PER_MONTH = 3;
const KEY='xl_scores';
const monthKey=()=>{
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit'}).formatToParts(new Date());
  return `${parts.find(p=>p.type==='year').value}-${parts.find(p=>p.type==='month').value}`;
};
export class Board {
  constructor() {
    this.db=true;this.uid='local';this.loaded=true;this.writable=true;
    this.events=new EventTarget();
    this.ready=Promise.resolve(true);
  }
  get docs() { const d=read(KEY,null);return d?[{id:this.uid,...d}]:[]; }
  get available() { return true; }
  mine() { return this.docs[0]||null; }
  officialLeft() {
    const doc=this.mine(),used=doc?.oMonth===monthKey()?(doc.oUsed||0):0;
    return Math.max(0,OFFICIAL_PER_MONTH-used);
  }
  officialUsed() { return OFFICIAL_PER_MONTH-this.officialLeft(); }
  rows(period='month') {
    const month=monthKey();
    const list=this.docs.map(d=>period==='month'
      ?(d.oMonth===month?{id:d.id,distance:d.oMonthBest||0,right:d.oMonthRight||0}:null)
      :period==='casual'
      ?(d.cMonth===month?{id:d.id,distance:d.cMonthBest||0,right:d.cMonthRight||0}:null)
      :{id:d.id,distance:d.oBest||0,right:d.oBestRight||0}).filter(r=>r&&r.distance>0);
    return list.map((r,i)=>({...r,rank:i+1,you:true}));
  }
  rankOf(period='month') { return this.rows(period).find(r=>r.you)?.rank??null; }
  async names(ids) { return {}; }
  async write(build) {
    const prev=read(KEY,{})||{};
    const next=build(prev,monthKey());
    if(!next)return null;
    write(KEY,{...prev,...next,updated:new Date().toISOString()});
    this.events.dispatchEvent(new Event('change'));
    return next;
  }
  startOfficial() {
    return this.write((prev,month)=>{
      const used=prev.oMonth===month?(prev.oUsed||0):0;
      if(used>=OFFICIAL_PER_MONTH)throw Object.assign(Error('no_attempts'),{code:'no_attempts'});
      const fresh=prev.oMonth!==month;
      return {oMonth:month,oUsed:used+1,oMonthBest:fresh?0:(prev.oMonthBest||0),oMonthRight:fresh?0:(prev.oMonthRight||0)};
    });
  }
  record(run) {
    return this.write((prev,month)=>{
      if(prev.oMonth!==month||run.distance<=0)return null;
      const out={};
      if(run.distance>(prev.oMonthBest||0)){out.oMonthBest=run.distance;out.oMonthRight=run.right;}
      if(run.distance>(prev.oBest||0)){out.oBest=run.distance;out.oBestRight=run.right;}
      if(run.streak>(prev.oBestStreak||0))out.oBestStreak=run.streak;
      return Object.keys(out).length?out:null;
    });
  }
  hasRead() { return this.mine()?.rMonth===monthKey(); }
  markRead() { return this.write((prev,month)=>prev.rMonth===month?null:{rMonth:month}); }
  recordCasual(run) {
    return this.write((prev,month)=>{
      if(run.distance<=0)return null;
      const fresh=prev.cMonth!==month;
      if(!fresh&&run.distance<=(prev.cMonthBest||0))return null;
      return {cMonth:month,cMonthBest:run.distance,cMonthRight:run.right};
    });
  }
  async remove() {
    const doc=this.mine(),month=monthKey();
    if(doc?.oMonth===month&&doc.oUsed)write(KEY,{oMonth:month,oUsed:doc.oUsed});
    else write(KEY,null);
    this.events.dispatchEvent(new Event('change'));
  }
}
