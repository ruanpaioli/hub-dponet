export class Sound {
  constructor(enabled=true) { this.enabled=enabled; this.context=null; this.wheel=0; this.lastTick=-1; }
  unlock() {
    if (!this.enabled) return;
    try { this.context ||= new (window.AudioContext || window.webkitAudioContext)(); this.context.resume().catch(() => {}); } catch {}
  }
  tone(frequency,duration=.15,type='sine',volume=.04,delay=0,end=frequency) {
    if (!this.enabled || !this.context || this.context.state !== 'running') return;
    const c=this.context, t=c.currentTime+delay, o=c.createOscillator(), g=c.createGain();
    o.type=type; o.frequency.setValueAtTime(frequency,t); o.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+duration);
    g.gain.setValueAtTime(.001,t); g.gain.linearRampToValueAtTime(volume,t+.008); g.gain.exponentialRampToValueAtTime(.001,t+duration);
    o.connect(g); g.connect(c.destination);o.onended=()=>{o.disconnect();g.disconnect();};o.start(t);o.stop(t+duration+.01);
  }
  noise(duration,volume=.06) {
    if (!this.enabled || !this.context || this.context.state !== 'running') return;
    const c=this.context, count=Math.floor(c.sampleRate*duration), buffer=c.createBuffer(1,count,c.sampleRate), a=buffer.getChannelData(0);
    // Audio texture is independent of every gameplay random stream
    for(let i=0;i<count;i++) a[i]=(Math.random()*2-1)*(1-i/count);
    const source=c.createBufferSource(),g=c.createGain(),filter=c.createBiquadFilter();
    source.buffer=buffer; filter.type='lowpass'; filter.frequency.value=1400; g.gain.value=volume;
    source.connect(filter);filter.connect(g);g.connect(c.destination);source.onended=()=>{source.disconnect();filter.disconnect();g.disconnect();};source.start();
  }
  play(kind) {
    if(kind==='start'){this.tone(260,.45,'triangle',.05);this.tone(390,.45,'triangle',.03);}
    if(kind==='right'||kind==='perk'){[523,659,784].forEach((f,i)=>this.tone(f,.2,'sine',.04,i*.08));}
    if(kind==='wrong'){this.noise(.3);this.tone(130,.22,'triangle',.06,0,55);}
    if(kind==='crash'){this.noise(.8,.14);this.tone(160,.6,'sawtooth',.04,0,30);}
    if(kind==='saved'){this.tone(440,.35,'sine',.04,0,880);this.tone(660,.3,'sine',.03,.12);}
    if(kind==='tick')this.tone(740,.035,'sine',.015);
  }
  update(dt,speed,seconds,active) {
    if (!active) {this.wheel=0;return;}
    this.wheel+=dt;
    if(this.wheel>Math.max(.1,.42-speed*.16)){this.wheel=0;this.tone(85,.026,'triangle',.013);}
    if(seconds<=5 && seconds>0 && seconds!==this.lastTick){this.lastTick=seconds;this.play('tick');}
    if(seconds>5)this.lastTick=-1;
  }
}
