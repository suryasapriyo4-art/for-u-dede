function goTo(n){
  document.querySelectorAll('.stage').forEach(s=>s.classList.remove('active'));
  document.getElementById('stage-'+n).classList.add('active');
  document.querySelectorAll('.progress .bar').forEach((d,i)=>d.classList.toggle('filled', i < n));
  if(n===1) startCatch();
  if(n===2) startMemory();
  if(n===3) startReaction();
  window.scrollTo({top:0,behavior:'smooth'});
}

/* GAME 1: catch */
let catchTimer, tick, caught, tLeft, done1;
function startCatch(){
  caught=0; tLeft=12; done1=false;
  document.getElementById('scoreText').textContent='0 / 6';
  document.getElementById('timeText').textContent='12s';
  document.getElementById('catchNext').style.display='none';
  const zone=document.getElementById('zone'); zone.innerHTML='';
  clearInterval(catchTimer); clearInterval(tick);

  catchTimer=setInterval(()=>{
    if(done1) return;
    const d=document.createElement('div');
    d.className='drop'; d.textContent='♦';
    const zw=zone.clientWidth-26, zh=zone.clientHeight-26;
    d.style.left=Math.random()*zw+'px'; d.style.top=Math.random()*zh+'px';
    d.onclick=()=>{
      d.remove(); caught++;
      document.getElementById('scoreText').textContent=Math.min(caught,6)+' / 6';
      if(caught>=6) finishCatch();
    };
    zone.appendChild(d);
    setTimeout(()=>{ if(d.parentNode) d.remove(); },1500);
  },700);

  tick=setInterval(()=>{
    tLeft--; document.getElementById('timeText').textContent=Math.max(tLeft,0)+'s';
    if(tLeft<=0) finishCatch();
  },1000);
}
function finishCatch(){
  if(done1) return; done1=true;
  clearInterval(catchTimer); clearInterval(tick);
  document.getElementById('catchNext').style.display='inline-block';
}

/* GAME 2: memory match */
let flipped=[], matched=0, lock=false;
function startMemory(){
  flipped=[]; matched=0; lock=false;
  document.getElementById('memNext').style.display='none';
  const symbols=['✦','♦','◆'];
  let deck=[...symbols,...symbols].sort(()=>Math.random()-0.5);
  const grid=document.getElementById('grid'); grid.innerHTML='';
  deck.forEach((sym)=>{
    const c=document.createElement('div');
    c.className='card'; c.dataset.sym=sym;
    c.textContent=sym;
    c.onclick=()=>flipCard(c);
    grid.appendChild(c);
  });
}
function flipCard(c){
  if(lock || c.classList.contains('flipped') || c.classList.contains('matched')) return;
  c.classList.add('flipped');
  flipped.push(c);
  if(flipped.length===2){
    lock=true;
    const [a,b]=flipped;
    if(a.dataset.sym===b.dataset.sym){
      a.classList.add('matched'); b.classList.add('matched');
      matched++;
      flipped=[]; lock=false;
      if(matched===3){
        document.getElementById('memNext').style.display='inline-block';
      }
    } else {
      setTimeout(()=>{
        a.classList.remove('flipped'); b.classList.remove('flipped');
        flipped=[]; lock=false;
      },600);
    }
  }
}

/* GAME 3: reaction */
let reactState='idle', reactStart;
function startReaction(){
  reactState='idle';
  const zone=document.getElementById('reactZone');
  zone.textContent='Tunggu'; zone.classList.remove('ready');
  document.getElementById('reactResult').textContent='\u00A0';
  document.getElementById('reactNext').style.display='none';
  const delay=1000+Math.random()*2500;
  setTimeout(()=>{
    if(reactState!=='idle') return;
    reactState='ready'; reactStart=Date.now();
    zone.textContent='Sekarang'; zone.classList.add('ready');
  },delay);
}
function reactionClick(){
  if(reactState==='idle'){
    reactState='fail';
    document.getElementById('reactResult').textContent='Terlalu cepat, coba lagi';
    setTimeout(startReaction,900);
    return;
  }
  if(reactState==='ready'){
    const ms=Date.now()-reactStart;
    reactState='done';
    document.getElementById('reactZone').textContent='Selesai';
    document.getElementById('reactZone').classList.remove('ready');
    document.getElementById('reactResult').textContent=(ms/1000).toFixed(2)+' detik';
    document.getElementById('reactNext').style.display='inline-block';
  }
}

/* FINAL */
function dodge(){
  const box=document.getElementById('finalButtons');
  const btn=document.getElementById('noBtn');
  const maxX=box.clientWidth-btn.offsetWidth-8;
  const maxY=box.clientHeight-btn.offsetHeight-8;
  btn.style.left=(Math.random()*maxX)+'px';
  btn.style.top=(Math.random()*maxY)+'px';
  btn.style.transform='none';
}
function sayYes(){
  document.getElementById('finalCard').style.display='none';
  document.getElementById('celebrate').classList.add('show');
  if(window.confetti){
    confetti({
      particleCount:120,
      spread:80,
      startVelocity:35,
      colors:['#7A2E3D','#C97D8B','#C9A24B','#F3D7DC'],
      origin:{ y:.6 }
    });
    setTimeout(()=>confetti({
      particleCount:60, spread:100, startVelocity:25,
      colors:['#7A2E3D','#C97D8B','#C9A24B'], origin:{ y:.5 }
    }),400);
  }
}
