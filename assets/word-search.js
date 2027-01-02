/* Word Search: a fresh grid every time, by theme and size, with a printable version. */
(function(){
  'use strict';
  const THEMES={
    Animals:'TIGER ELEPHANT GIRAFFE ZEBRA MONKEY PENGUIN DOLPHIN KANGAROO RABBIT LEOPARD CAMEL OTTER BADGER GORILLA HEDGEHOG SQUIRREL LION PANDA',
    Fruit:'APPLE BANANA CHERRY MANGO ORANGE PAPAYA PEACH GRAPE LEMON MELON APRICOT COCONUT GUAVA KIWI PLUM PEAR STRAWBERRY LYCHEE',
    Space:'PLANET COMET GALAXY SATURN JUPITER NEPTUNE MERCURY ASTEROID ROCKET ORBIT ECLIPSE NEBULA METEOR GRAVITY MOON STAR TELESCOPE VENUS',
    Countries:'FRANCE BRAZIL EGYPT JAPAN CANADA SPAIN INDIA KENYA NORWAY TURKEY MEXICO POLAND SYRIA CHILE GREECE THAILAND MOROCCO PORTUGAL',
    Capitals:'PARIS CAIRO TOKYO MADRID LONDON ROME BERLIN ATHENS OSLO LIMA DAMASCUS OTTAWA VIENNA WARSAW LISBON NAIROBI HAVANA DUBLIN',
    Food:'PIZZA PASTA BREAD CHEESE SALAD NOODLES BURGER SOUP RICE PANCAKE SANDWICH CURRY FALAFEL HUMMUS SUSHI OMELETTE TACO WAFFLE',
    Sports:'FOOTBALL TENNIS CRICKET RUGBY HOCKEY SWIMMING BOXING CYCLING GOLF BASKETBALL ROWING FENCING SKIING SURFING ARCHERY JUDO VOLLEYBALL SAILING',
    Ocean:'WHALE SHARK OCTOPUS CORAL TURTLE SEAHORSE JELLYFISH LOBSTER STARFISH SEAWEED DOLPHIN CRAB OYSTER SQUID WAVE TIDE SALMON REEF',
    Weather:'SUNSHINE RAIN THUNDER LIGHTNING SNOW CLOUD STORM RAINBOW WIND FOG HAIL FROST TORNADO BREEZE DRIZZLE BLIZZARD HUMID FORECAST',
    Music:'GUITAR PIANO VIOLIN DRUMS TRUMPET FLUTE CELLO HARP MELODY RHYTHM CHORUS SINGER CONCERT ORCHESTRA SAXOPHONE BANJO TEMPO LYRICS',
    Jobs:'DOCTOR TEACHER PILOT FARMER BAKER NURSE PLUMBER LAWYER ARTIST CHEF DENTIST BUILDER WRITER ENGINEER FLORIST JUDGE TAILOR FISHERMAN',
    School:'PENCIL TEACHER LESSON HOMEWORK LIBRARY SCIENCE HISTORY MATHS ERASER NOTEBOOK UNIFORM CANTEEN RULER BACKPACK STUDENT EXAM RECESS READING',
    Body:'SHOULDER ELBOW FINGER ANKLE STOMACH HEART KNEE WRIST FOREHEAD EYEBROW CHIN TONGUE MUSCLE SKELETON BRAIN LUNGS THUMB NECK',
    Garden:'ROSE TULIP DAISY SUNFLOWER LAVENDER SPADE HEDGE LAWN BUTTERFLY COMPOST SEEDS FOUNTAIN GREENHOUSE ORCHID IVY LADYBIRD POPPY WEEDS',
    Travel:'AIRPORT PASSPORT SUITCASE HOTEL TICKET BEACH CAMERA JOURNEY CRUISE MUSEUM SOUVENIR COMPASS LUGGAGE ADVENTURE TRAIN MAP TOURIST ISLAND',
    Dinosaurs:'TRICERATOPS STEGOSAURUS RAPTOR FOSSIL JURASSIC HERBIVORE EXTINCT CLAWS DIPLODOCUS TEETH TAIL HORNS EGG BONES REPTILE SPIKES',
    Home:'KITCHEN BEDROOM SOFA CURTAIN PILLOW LAMP CUPBOARD MIRROR CARPET BALCONY STAIRS WINDOW BLANKET TABLE FRIDGE TOASTER GARAGE CHAIR',
    Love:'HEART ROMANCE KISS FLOWERS CHOCOLATE LETTER DARLING CUPID DINNER CANDLE HUG PROMISE WEDDING ROSES SWEETHEART DATE ADORE FOREVER',
    Christmas:'SANTA REINDEER PRESENT SNOWMAN TINSEL CAROLS STOCKING CHIMNEY SLEIGH ELVES TURKEY CRACKER STAR HOLLY BAUBLE WREATH ANGEL CANDY',
    Halloween:'PUMPKIN WITCH GHOST SPIDER COSTUME BAT SKELETON VAMPIRE CANDY MONSTER BROOM CAULDRON MUMMY LANTERN POTION SPOOKY ZOMBIE COBWEB',
    Bollywood:'DANCE SONG HERO HEROINE VILLAIN MUMBAI DRAMA ACTOR DIRECTOR ROMANCE MASALA WEDDING SARI COMEDY STAR CAMERA MUSIC CINEMA'
  };
  const SIZES={small:['Small',9,8],medium:['Medium',12,12],large:['Large',15,16]};
  const DIRS=[[1,0],[0,1],[1,1],[-1,0],[0,-1],[-1,-1],[1,-1],[-1,1]];
  // leave out a word that hides inside another one, such as RAIN in RAINBOW
  function pick(theme,n,count,random=Math.random){
    const out=[];for(const w of THEMES[theme].split(' ').map(w=>[random(),w]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])){const r=[...w].reverse().join('');if(out.length<count&&w.length<=n&&!out.some(o=>o.includes(w)||o.includes(r)||w.includes(o)||r.includes(o)))out.push(w);}
    return out;
  }
  function build(words,size,dirs,random=Math.random){
    for(let attempt=0;attempt<80;attempt++){
      const grid=Array(size*size).fill(''),placed=[];
      for(const w of words.slice().sort((a,b)=>b.length-a.length)){
        const spots=[];
        for(let y=0;y<size;y++)for(let x=0;x<size;x++)for(const [dx,dy] of dirs){
          const ex=x+dx*(w.length-1),ey=y+dy*(w.length-1);if(ex<0||ey<0||ex>=size||ey>=size)continue;
          let cross=0,ok=true;for(let k=0;k<w.length&&ok;k++){const c=grid[(y+dy*k)*size+x+dx*k];if(c&&c!==w[k])ok=false;else if(c)cross++;}
          if(ok)spots.push([x,y,dx,dy,cross]);
        }
        if(!spots.length)break;
        const crossing=spots.filter(s=>s[4]&&s[4]<w.length),pool=crossing.length&&random()<.45?crossing:spots.filter(s=>s[4]<w.length);if(!pool.length)break;
        const [x,y,dx,dy]=pool[Math.floor(random()*pool.length)];for(let k=0;k<w.length;k++)grid[(y+dy*k)*size+x+dx*k]=w[k];
        placed.push({word:w,cells:Array.from({length:w.length},(_,k)=>(y+dy*k)*size+x+dx*k)});
      }
      if(placed.length<words.length)continue;
      const letters=words.join('');
      // fill the gaps, then make sure no word shows up twice
      for(let t=0;t<12;t++){
        const full=grid.map(c=>c||letters[Math.floor(random()*letters.length)]);
        const seen=w=>{let n=0;for(let y=0;y<size;y++)for(let x=0;x<size;x++)for(const [dx,dy] of DIRS){let k=0;while(k<w.length){const a=x+dx*k,b=y+dy*k;if(a<0||b<0||a>=size||b>=size||full[b*size+a]!==w[k])break;k++;}if(k===w.length)n++;}return n;};
        if(words.every(w=>seen(w)===1))return{grid:full,placed};
      }
    }
    return null;
  }
  if(typeof module!=='undefined'&&module.exports){module.exports={THEMES,SIZES,DIRS,build,pick};return;}
  const {root,$,$$,picks,keep,clock,share,begin,done,buzz,seeded,today,logDay}=window.NG;
  let theme=new URLSearchParams(location.search).get('theme'),size=window.NG.saved.size||'medium',back=window.NG.saved.back||false,g,began=0,timer=null;
  theme=Object.keys(THEMES).find(t=>t.toLowerCase()===String(theme).toLowerCase())||window.NG.saved.theme||'Animals';
  if(!THEMES[theme])theme='Animals';if(!SIZES[size])size='medium';
  let daily=new URLSearchParams(location.search).get('play')==='daily';
  function start(){
    if(daily){const r=seeded(today()*13+5),names=Object.keys(THEMES);theme=names[Math.floor(r()*names.length)];size='medium';const words=pick(theme,12,12,r),made=build(words,12,[DIRS[0],DIRS[1],DIRS[2],DIRS[6]],r);g={...made,n:12,found:[],shown:0};began=0;clearInterval(timer);begin();return draw();}
    const [,n,count]=SIZES[size];
    const words=pick(theme,n,count),made=build(words,n,back?DIRS:[DIRS[0],DIRS[1],DIRS[2],DIRS[6]])||build(words.slice(0,-3),n,DIRS);
    g={...made,n,found:[],shown:0};began=0;clearInterval(timer);begin();draw();
  }
  function draw(){
    root.innerHTML=`<section class="ng-card"><div class="ws-set"><label>Theme<select class="r-select" id="ws-theme">${Object.keys(THEMES).map(t=>`<option ${t===theme?'selected':''}>${t}</option>`).join('')}</select></label>${picks('size',Object.entries(SIZES).map(([k,v])=>[k,v[0]]),size)}<label class="ng-check"><input type="checkbox" id="ws-back" ${back?'checked':''}> Backwards words</label></div>
      <div class="ng-bar">${daily?'<span>Puzzle of the day</span>':''}<span id="ws-left"></span><strong id="ws-time">0:00</strong></div>
      <div class="ws-play"><div class="ws-grid" style="--n:${g.n}" role="img" aria-label="Word search grid, ${g.n} by ${g.n}. Theme: ${theme}"><svg viewBox="0 0 ${g.n} ${g.n}" aria-hidden="true"></svg>${g.grid.map((c,i)=>`<b data-c="${i}">${c}</b>`).join('')}</div>
      <ul class="ws-words">${g.placed.map(p=>p.word).sort().map(w=>`<li data-w="${w}">${w}</li>`).join('')}</ul></div>
      <p class="ng-say" id="ws-say" role="status">Press on the first letter and drag to the last one.</p>
      <div class="ng-tools"><button type="button" id="ws-new">New puzzle</button><button type="button" id="ws-hint">Show one</button><button type="button" id="ws-print">Print</button></div></section>`;
    $('#ws-theme').onchange=e=>{daily=false;theme=e.target.value;keep({theme});start();};$$('[data-size]').forEach(b=>b.onclick=()=>{daily=false;size=b.dataset.size;keep({size});start();});$('#ws-back').onchange=e=>{daily=false;back=e.target.checked;keep({back});start();};
    $('#ws-new').onclick=()=>{daily=false;start();};$('#ws-print').onclick=()=>window.print();
    $('#ws-hint').onclick=()=>{const p=g.placed.find(p=>!g.found.includes(p.word));if(!p)return;tick();g.shown++;mark(p,'hint');};
    const grid=$('.ws-grid');let from=-1,to=-1;
    const cell=e=>{const r=grid.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*g.n),y=Math.floor((e.clientY-r.top)/r.height*g.n);return x<0||y<0||x>=g.n||y>=g.n?-1:y*g.n+x;};
    const line=(a,b)=>{if(a<0||b<0)return[];const ax=a%g.n,ay=Math.floor(a/g.n);let dx=b%g.n-ax,dy=Math.floor(b/g.n)-ay;const len=Math.max(Math.abs(dx),Math.abs(dy));if(!len)return[a];
      // snap to the nearest of the eight directions
      const turn=Math.round(Math.atan2(dy,dx)/(Math.PI/4)),sx=Math.round(Math.cos(turn*Math.PI/4)),sy=Math.round(Math.sin(turn*Math.PI/4)),out=[];for(let k=0;k<=len;k++){const x=ax+sx*k,y=ay+sy*k;if(x<0||y<0||x>=g.n||y>=g.n)break;out.push(y*g.n+x);}return out;};
    const show=()=>{const on=new Set(line(from,to));$$('[data-c]').forEach((b,i)=>b.classList.toggle('on',on.has(i)));};
    grid.onpointerdown=e=>{e.preventDefault();from=to=cell(e);grid.setPointerCapture(e.pointerId);tick();show();};
    grid.onpointermove=e=>{if(from<0)return;const c=cell(e);if(c>=0&&c!==to){to=c;show();}};
    grid.onpointerup=grid.onpointercancel=()=>{if(from<0)return;const cells=line(from,to),text=cells.map(i=>g.grid[i]).join(''),flip=[...text].reverse().join('');from=to=-1;show();
      const p=g.placed.find(p=>!g.found.includes(p.word)&&(p.word===text||p.word===flip));if(p){mark(p);buzz(20);}else if(cells.length>2)say('Not one of the words.');};
    left();
  }
  const say=(t,tone='')=>{const el=$('#ws-say');el.textContent=t;el.className='ng-say '+tone;};
  const left=()=>{const n=g.placed.length-g.found.length;$('#ws-left').textContent=`${n} ${n===1?'word':'words'} left`;};
  function tick(){if(began)return;began=Date.now();timer=setInterval(()=>{const el=$('#ws-time');if(!el)return clearInterval(timer);el.textContent=clock((Date.now()-began)/1000);},500);}
  function mark(p,how=''){
    g.found.push(p.word);const a=p.cells[0],b=p.cells[p.cells.length-1],n=g.n,svg=$('.ws-grid svg');
    svg.insertAdjacentHTML('beforeend',`<line x1="${a%n+.5}" y1="${Math.floor(a/n)+.5}" x2="${b%n+.5}" y2="${Math.floor(b/n)+.5}" class="${how}" style="--c:${['#64e5b4','#ffcc58','#ff9d86','#8fb7ff','#d5a6ff'][g.found.length%5]}"/>`);
    $(`[data-w="${p.word}"]`).classList.add('got');say(how?`${p.word} was hiding there.`:`Found ${p.word}.`,how?'':'good');left();if(g.found.length===g.placed.length)finish();
  }
  function finish(){
    clearInterval(timer);const secs=Math.round((Date.now()-began)/1000);done(g.placed.length-g.shown,g.placed.length);if(daily)logDay(clock(secs));
    const end=document.createElement('div');end.className='ng-end';end.innerHTML=`<h2 tabindex="-1">All ${g.placed.length} words in ${clock(secs)}</h2><p>${g.shown?`You asked for ${g.shown}.`:'And you found every one yourself.'}</p><button class="r-button" id="ws-again">Next puzzle</button><button class="r-button secondary" id="ws-share">Share</button><p id="ng-shared" role="status"></p>`;
    $('.ng-tools').before(end);$('#ws-again').onclick=()=>{daily=false;start();};$('#ws-share').onclick=()=>share(`I found all ${g.placed.length} words in the ${theme} word search in ${clock(secs)}. Your turn:`);$('h2',end).focus({preventScroll:true});$('.ng-say').textContent='';
  }
  start();
})();
