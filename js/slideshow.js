(() => {
  const el = selector => document.querySelector(selector);
  const theatre = el('#theatre');
  const art = el('.art');
  const speech = el('#speech');
  const intro = el('#intro').textContent;
  const dots = el('.sequence');
  const play = el('#playback');
  const compact = window.matchMedia('(max-width:960px), (max-aspect-ratio:6/5)');
  const frames = [...art.querySelectorAll('.frame')];

  // The original artwork uses 1672 × 941 coordinates. Each balloon follows its speaker.
  const homeowner = { name:'Homeowner', x:1170, y:472 };
  const hu = { name:'Xinhui Hu', x:878, y:426 };
  const tardis = { name:'TARDIS', x:1258, y:176 };
  const scenes = [
    { style:'host',    who:homeowner, text:'Who are you?', ms:3500 },
    { style:'answer',  who:hu, text:intro, ms:11700 },
    { style:'apology', who:homeowner, text:'Oh dear. I’m afraid there isn’t room in here for all of you.', ms:5600 },
    { style:'beacon',  who:tardis, text:'Who are you?', ms:3400 },
    { style:'answer',  who:hu, text:intro, ms:9500 },
    { style:'welcome', who:tardis, text:'Welcome aboard, Doctor! Plenty of room in here for every version of you!', ms:5900 },
    { style:'question',who:hu, text:'Doctor Who?', ms:3100 },
    { style:'reply',   who:tardis, text:'Exactly! Dr.Hu', ms:3800 }
  ];
  const tones=['#054256','#0c4456','#074458','#05435a','#094356','#02435a','#014259','#01415b'];
  let index=0, timer=0, playing=true;
  let classic = new URLSearchParams(location.search).get('view') === 'classic';
  const buttons=scenes.map(({who,text},i) => {
    const button=document.createElement('button');
    const t=i/(scenes.length-1);
    button.style.setProperty('--at', (9+96*t*(1-t))/42*100+'%');
    button.setAttribute('aria-label','Scene '+(i+1)+' of '+scenes.length+', '+who.name+' says '+text);
    button.addEventListener('click', () => show(i));
    dots.append(button);
    return button;
  });

  function pointToSpeaker() {
    if (classic || el('.home').hidden) return;
    const compactView=compact.matches;
    if (compactView) {
      // Reserve enough space for the longest line so the miniature stays still when voices change.
      const w=theatre.clientWidth;
      const root=parseFloat(getComputedStyle(document.documentElement).fontSize);
      const sample=speech.cloneNode(false);
      sample.className='speech answer';
      sample.textContent=intro;
      sample.style.cssText='visibility:hidden;position:absolute;top:0;left:0;';
      sample.removeAttribute('id');
      theatre.appendChild(sample);
      const reserved=sample.getBoundingClientRect().height;
      sample.remove();
      theatre.style.height=(w*1.414*752/1672+reserved+root*.15)+'px';
      const lift=({host:.12,apology:0,question:.1,answer:0,reply:0,welcome:0,beacon:0})[scenes[index].style];
      speech.style.top=Math.max(0,reserved-speech.offsetHeight+lift*w)+'px';
    } else {
      theatre.style.height='';
      speech.style.top='';
    }
    const who=scenes[index].who;
    const bounds=art.getBoundingClientRect();
    const b=speech.getBoundingClientRect();
    const scale=bounds.width/1672;
    const x=bounds.left-b.left + who.x*scale;
    const y=bounds.top-b.top + (who.y-84)*scale;
    const w=b.width,h=b.height;
    const half=Math.min(18*scale,w*.095, h*.132);
    let d;
    if(!compactView && who===tardis){
      const from=Math.max(half*2,Math.min(h-half*2,y));
      d='M '+(w-4)+' '+(from-half)+' Q '+(w+scale*24)+' '+from+' '+x+' '+y+' Q '+(w+scale*25)+' '+(from+half*.62)+' '+(w-4)+' '+(from+half)+'Z';
    }else{
      const from=Math.min(w*.78,Math.max(w*.22,x+(who===homeowner? -150*scale:who===hu? 28*scale:0)));
      const offset=(x-from)*.29+(who===hu?half*.7:0);
      d='M '+(from-half)+' '+(h-3)+' Q '+(from-half+offset)+' '+(h+(y-h)*.55)+' '+x+' '+y+' Q '+(from+half+offset)+' '+(h+(y-h)*.42)+' '+(from+half)+' '+(h-3)+'Z';
    }
    speech.querySelector('path').setAttribute('d',d);
  }
  function schedule(){
    clearTimeout(timer);
    if (!el('.home').hidden && playing && !classic && !document.hidden) {
      timer=setTimeout(()=>show(index+1),scenes[index].ms);
    }
  }
  function show(next){
    index=(next+scenes.length)%scenes.length;
    const scene=scenes[index];
    if(index===1||index===4) theatre.dataset.set=index===1?'cottage':'police-box';
    else delete theatre.dataset.set;
    document.documentElement.style.setProperty('--deep',classic?'#054257':tones[index]);
    frames.forEach((frame,i) => {
      frame.classList.toggle('current',i===index);
      if (i===index) buttons[i].setAttribute('aria-current','step');
      else buttons[i].removeAttribute('aria-current');
    });
    speech.className='speech '+scene.style;
    el('#speaker').textContent=scene.who.name+' says ';
    el('#line').textContent=scene.text;
    pointToSpeaker();
    schedule();
  }
  function togglePlayback(){
    playing=!playing;
    const label=playing?'Pause slideshow':'Play slideshow';
    play.setAttribute('aria-label',label);
    play.title=label;
    play.classList.toggle('paused',!playing);
    speech.setAttribute('aria-live',playing?'off':'polite');
    schedule();
  }
  function setMode(isClassic){
    classic=isClassic;
    theatre.hidden=classic;
    el('.classic-copy').hidden=!classic;
    el('.home').classList.toggle('is-classic',classic);
    el('#story-controls').hidden=classic;
    el('#classic').setAttribute('aria-pressed',String(classic));
    el('#explore').setAttribute('aria-pressed',String(!classic));
    show(index);
  }

  el('#previous').addEventListener('click',()=>show(index-1));
  el('#next').addEventListener('click',()=>show(index+1));
  play.addEventListener('click',togglePlayback);
  el('#classic').addEventListener('click',()=>setMode(true));
  el('#explore').addEventListener('click',()=>setMode(false));
  document.addEventListener('visibilitychange',schedule);
  window.addEventListener('pageshow',schedule);
  window.addEventListener('pagehide',()=>clearTimeout(timer));
  document.addEventListener('keydown',e=>{
    if(el('.home').hidden || classic || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented || el('#links').classList.contains('visible'))return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      show(index+(e.key==='ArrowRight'?1:-1));
    }else if(e.code==='Space' && !e.target.closest('button,a')){
      e.preventDefault();
      togglePlayback();
    }
  });
  let touchStart;
  theatre.addEventListener('touchstart',e=>{touchStart=e.touches.length===1?e.touches[0]:null},{passive:true});
  theatre.addEventListener('touchend',e=>{
    if(!touchStart) return;
    const dx=e.changedTouches[0].clientX-touchStart.clientX;
    const dy=e.changedTouches[0].clientY-touchStart.clientY;
    touchStart=null;
    if(Math.abs(dx)>42 && Math.abs(dx)>Math.abs(dy)*1.6) show(index+(dx<0?1:-1));
  },{passive:true});
  window.addEventListener('resize',pointToSpeaker);
  document.fonts.ready.then(pointToSpeaker);
  setMode(classic);
})();

/* ── Fab Academy Weekly Slideshow ─────────────── */

function initFabGallery() {
  const gallery = document.getElementById('fab-gallery');
  const cover = document.getElementById('fab-cover');
  const prev = document.getElementById('fab-prev');
  const next = document.getElementById('fab-next');

  if (!gallery || !cover || !prev || !next) return;

  const base =
    'https://fabacademy.org/2020/labs/oulu/students/xinhui-hu/img/test/';

  const images = [
    'Screenshot_1.jpg',
    'Screenshot_2.jpg',
    'Screenshot_3.jpg',
    'Screenshot_4.jpg',
    'Screenshot_5.jpg',
    'Screenshot_6.jpg',
    'Screenshot_7.jpg',
    'week7.jpg',
    'week8.jpg',
    'week9.jpg',
    'week10.jpg',
    'Screenshot_8.jpg',
    'pikamotor.jpg',
    'Screenshot_10.jpg',
    'Screenshot_11.jpg',
    'Screenshot_12.jpg',
    'Screenshot_13.jpg',
    'week17.jpg',
    'week18.jpg'
  ];

  let index = 0;
  let timer;

  function changeImage(step) {
    index = (index + step + images.length) % images.length;
    cover.src = base + images[index];
    cover.alt = `Fab Academy Week ${index}`;
  }

  function startTimer() {
    clearInterval(timer);
    timer = setInterval(() => changeImage(1), 3000);
  }

  prev.onclick = () => {
    changeImage(-1);
    startTimer();
  };

  next.onclick = () => {
    changeImage(1);
    startTimer();
  };

  gallery.addEventListener('mouseenter', () => clearInterval(timer));
  gallery.addEventListener('mouseleave', startTimer);

  startTimer();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initFabGallery);
} else {
  initFabGallery();
}
