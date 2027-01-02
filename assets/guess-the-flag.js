/* Guess the Flag. Every flag is drawn here in code, 600 units high. Small details are simplified. */
(function(){
  'use strict';
  const H=600,f=n=>Math.round(n*10)/10;
  const box=(x,y,w,h,c)=>`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${c}"/>`;
  const dot=(x,y,r,c,more='')=>`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}" ${more}/>`;
  const poly=(p,c,more='')=>`<path d="M${p.map(q=>q.map(f).join(' ')).join('L')}Z" fill="${c}" ${more}/>`;
  const star=(x,y,r,c,{n=5,turn=0,inner=.382,more=''}={})=>poly(Array.from({length:n*2},(_,i)=>{const a=(i*180/n-90+turn)*Math.PI/180,q=i%2?r*inner:r;return[x+Math.cos(a)*q,y+Math.sin(a)*q];}),c,more);
  // a crescent is one circle with another taken out of it
  const moon=(x,y,r,x2,y2,r2,c)=>{const d=Math.hypot(x2-x,y2-y),a=(r*r-r2*r2+d*d)/(2*d),h=Math.sqrt(r*r-a*a),ux=(x2-x)/d,uy=(y2-y)/d,px=x+a*ux,py=y+a*uy;return `<path fill="${c}" d="M${f(px-h*uy)} ${f(py+h*ux)}A${r} ${r} 0 1 1 ${f(px+h*uy)} ${f(py-h*ux)}A${r2} ${r2} 0 ${a>d?1:0} 0 ${f(px-h*uy)} ${f(py+h*ux)}Z"/>`;};
  const rows=(W,colours,sizes)=>{const s=sizes||colours.map(()=>1),t=s.reduce((a,b)=>a+b),out=[];let y=0;colours.forEach((c,i)=>{const h=H*s[i]/t;out.push(box(0,y,W,h+.5,c));y+=h;});return out.join('');};
  const cols=(W,colours,sizes)=>{const s=sizes||colours.map(()=>1),t=s.reduce((a,b)=>a+b),out=[];let x=0;colours.forEach((c,i)=>{const w=W*s[i]/t;out.push(box(x,0,w+.5,H,c));x+=w;});return out.join('');};
  const nordic=(W,bg,c,x,y,w,c2,w2)=>box(0,0,W,H,bg)+box(x,0,w,H,c)+box(0,y,W,w,c)+(c2?box(x+(w-w2)/2,0,w2,H,c2)+box(0,y+(w-w2)/2,W,w2,c2):'');
  const hoist=(w,c)=>poly([[0,0],[w,H/2],[0,H]],c);
  const sun=(x,y,r,c,n,long,wide=.5)=>dot(x,y,r,c)+star(x,y,long,c,{n,inner:r*wide*2/long});
  let ids=0;
  const union=(w,h)=>{const a='u'+ ++ids,b='v'+ids;return `<g transform="scale(${w/60} ${h/30})"><clipPath id="${a}"><path d="M0 0v30h60V0z"/></clipPath><clipPath id="${b}"><path d="M30 15h30v15zv15H0zH0V0zV0h30z"/></clipPath><g clip-path="url(#${a})"><path d="M0 0v30h60V0z" fill="#012169"/><path d="M0 0l60 30M60 0L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0l60 30M60 0L0 30" clip-path="url(#${b})" stroke="#C8102E" stroke-width="4"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#C8102E" stroke-width="6"/></g></g>`;};
  const bars=(x,y,turn,solid)=>`<g transform="translate(${x} ${y}) rotate(${turn})">${solid.map((s,i)=>{const q=-50+i*37.5;return s?box(-75,q,150,25,'#000'):box(-75,q,69,25,'#000')+box(6,q,69,25,'#000');}).join('')}</g>`;
  const teeth=(W,n,x,c,w)=>box(0,0,x,H,c)+Array.from({length:n},(_,i)=>poly([[x-1,i*H/n],[x+w,(i+.5)*H/n],[x-1,(i+1)*H/n]],c)).join('');
  const LEAF='m-90 2030 45-863a95 95 0 0 0-111-98l-859 151 116-320a65 65 0 0 0-20-73l-941-762 212-99a65 65 0 0 0 34-79l-186-572 542 115a65 65 0 0 0 73-38l105-247 423 454a65 65 0 0 0 111-57l-204-1052 327 189a65 65 0 0 0 91-27l332-652 332 652a65 65 0 0 0 91 27l327-189-204 1052a65 65 0 0 0 111 57l423-454 105 247a65 65 0 0 0 73 38l542-115-186 572a65 65 0 0 0 34 79l212 99-941 762a65 65 0 0 0-20 73l116 320-859-151a95 95 0 0 0-111 98l45 863z';
  const W=(r)=>H*r,r32=900,r21=1200,r53=1000;
  /* name: [continent, width, drawing, other names] */
  const FLAGS={
    Austria:['Europe',r32,()=>rows(r32,['#c8102e','#fff','#c8102e'])],
    Belgium:['Europe',W(15/13),()=>cols(W(15/13),['#000','#fdda24','#ef3340'])],
    Bulgaria:['Europe',r53,()=>rows(r53,['#fff','#00966e','#d62612'])],
    Denmark:['Europe',W(37/28),()=>nordic(W(37/28),'#c8102e','#fff',H*12/28,H*12/28,H*4/28)],
    Estonia:['Europe',W(11/7),()=>rows(W(11/7),['#0072ce','#000','#fff'])],
    Finland:['Europe',W(18/11),()=>nordic(W(18/11),'#fff','#003580',H*5/11,H*4/11,H*3/11)],
    France:['Europe',r32,()=>cols(r32,['#0055a4','#fff','#ef4135'])],
    Germany:['Europe',r53,()=>rows(r53,['#000','#dd0000','#ffce00'])],
    Greece:['Europe',r32,()=>rows(r32,['#0d5eaf','#fff','#0d5eaf','#fff','#0d5eaf','#fff','#0d5eaf','#fff','#0d5eaf'])+box(0,0,H*5/9,H*5/9,'#0d5eaf')+box(H*2/9,0,H/9,H*5/9,'#fff')+box(0,H*2/9,H*5/9,H/9,'#fff')],
    Hungary:['Europe',r21,()=>rows(r21,['#ce2939','#fff','#477050'])],
    Iceland:['Europe',W(25/18),()=>nordic(W(25/18),'#02529c','#fff',H*7/18,H*7/18,H*4/18,'#dc1e35',H*2/18)],
    Ireland:['Europe',r21,()=>cols(r21,['#169b62','#fff','#ff883e']),['republic of ireland']],
    Italy:['Europe',r32,()=>cols(r32,['#009246','#fff','#ce2b37'])],
    Latvia:['Europe',r21,()=>rows(r21,['#9e3039','#fff','#9e3039'],[2,1,2])],
    Lithuania:['Europe',r53,()=>rows(r53,['#fdb913','#006a44','#c1272d'])],
    Netherlands:['Europe',r32,()=>rows(r32,['#ae1c28','#fff','#21468b']),['holland','the netherlands']],
    Norway:['Europe',W(22/16),()=>nordic(W(22/16),'#ba0c2f','#fff',H*6/16,H*6/16,H*4/16,'#00205b',H*2/16)],
    Poland:['Europe',960,()=>rows(960,['#fff','#dc143c'])],
    Romania:['Europe',r32,()=>cols(r32,['#002b7f','#fcd116','#ce1126'])],
    Russia:['Europe',r32,()=>rows(r32,['#fff','#0039a6','#d52b1e'])],
    Spain:['Europe',r32,()=>rows(r32,['#aa151b','#f1bf00','#aa151b'],[1,2,1])],
    Sweden:['Europe',960,()=>nordic(960,'#006aa7','#fecc02',300,240,120)],
    Switzerland:['Europe',600,()=>box(0,0,600,600,'#da291c')+box(112.5,243.75,375,112.5,'#fff')+box(243.75,112.5,112.5,375,'#fff')],
    Ukraine:['Europe',r32,()=>rows(r32,['#0057b7','#ffd700'])],
    'United Kingdom':['Europe',r21,()=>union(r21,H),['uk','great britain','britain']],
    Czechia:['Europe',r32,()=>rows(r32,['#fff','#d7141a'])+hoist(450,'#11457e'),['czech republic']],
    'North Macedonia':['Europe',r21,()=>box(0,0,r21,H,'#d20000')+[[[0,240],[0,360]],[[1200,240],[1200,360]],[[540,0],[660,0]],[[540,600],[660,600]],[[0,0],[180,0]],[[1020,0],[1200,0]],[[0,600],[180,600]],[[1020,600],[1200,600]]].map(([a,b])=>poly([a,b,[600,300]],'#ffe600')).join('')+dot(600,300,104,'#d20000')+dot(600,300,86,'#ffe600'),['macedonia']],
    Georgia:['Asia',r32,()=>box(0,0,r32,H,'#fff')+box(390,0,120,H,'#f00')+box(0,240,r32,120,'#f00')+[[195,120],[705,120],[195,480],[705,480]].map(([x,y])=>box(x-50,y-14,100,28,'#f00')+box(x-14,y-50,28,100,'#f00')).join('')],
    Armenia:['Asia',r21,()=>rows(r21,['#d90012','#0033a0','#f2a800'])],
    Azerbaijan:['Asia',r21,()=>rows(r21,['#00b5e2','#ef3340','#509e2f'])+moon(580,300,90,602,300,75,'#fff')+star(672,300,50,'#fff',{n:8,inner:.6,turn:22.5})],
    Turkey:['Asia',r32,()=>box(0,0,r32,H,'#e30a17')+moon(300,300,150,337.5,300,120,'#fff')+star(492,300,75,'#fff',{turn:-90}),['turkiye']],
    Syria:['Asia',r32,()=>rows(r32,['#007a3d','#fff','#000'])+[225,450,675].map(x=>star(x,304,80,'#ce1126')).join('')],
    Israel:['Asia',825,()=>box(0,0,825,H,'#fff')+box(0,56,825,94,'#0038b8')+box(0,450,825,94,'#0038b8')+[0,180].map(t=>star(412,300,110,'none',{n:3,inner:.5,turn:t,more:'stroke="#0038b8" stroke-width="20"'})).join('')],
    Jordan:['Asia',r21,()=>rows(r21,['#000','#fff','#007a3d'])+hoist(600,'#ce1126')+star(200,300,46,'#fff',{n:7,inner:.5})],
    Palestine:['Asia',r21,()=>rows(r21,['#000','#fff','#009736'])+hoist(400,'#ee2a35')],
    Kuwait:['Asia',r21,()=>rows(r21,['#007a3d','#fff','#ce1126'])+poly([[0,0],[300,200],[300,400],[0,600]],'#000')],
    'United Arab Emirates':['Asia',r21,()=>rows(r21,['#00732f','#fff','#000'])+box(0,0,300,H,'#f00'),['uae']],
    Bahrain:['Asia',r53,()=>box(0,0,r53,H,'#ce1126')+teeth(r53,5,250,'#fff',150)],
    Qatar:['Asia',W(28/11),()=>box(0,0,W(28/11),H,'#8a1538')+teeth(W(28/11),9,455,'#fff',130)],
    Yemen:['Asia',r32,()=>rows(r32,['#ce1126','#fff','#000'])],
    Pakistan:['Asia',r32,()=>box(0,0,r32,H,'#01411c')+box(0,0,225,H,'#fff')+moon(562,300,180,606,256,165,'#fff')+star(654,208,62,'#fff',{turn:48})],
    Bangladesh:['Asia',r53,()=>box(0,0,r53,H,'#006a4e')+dot(450,300,200,'#f42a41')],
    India:['Asia',r32,()=>rows(r32,['#ff9933','#fff','#138808'])+dot(450,300,80,'none','stroke="#000080" stroke-width="11"')+dot(450,300,15,'#000080')+Array.from({length:24},(_,i)=>{const a=i*Math.PI/12;return `<path d="M450 300L${f(450+Math.cos(a)*78)} ${f(300+Math.sin(a)*78)}" stroke="#000080" stroke-width="4"/>`;}).join('')],
    Japan:['Asia',r32,()=>box(0,0,r32,H,'#fff')+dot(450,300,180,'#bc002d')],
    'South Korea':['Asia',r32,()=>box(0,0,r32,H,'#fff')+`<g transform="rotate(33.69 450 300)">${dot(450,300,150,'#0047a0')}<path d="M300 300a150 150 0 0 1 300 0a75 75 0 0 0-150 0a75 75 0 0 1-150 0Z" fill="#cd2e3a"/></g>`+bars(221,147,-56.31,[1,1,1])+bars(679,147,56.31,[0,1,0])+bars(221,453,56.31,[1,0,1])+bars(679,453,-56.31,[0,0,0]),['korea']],
    China:['Asia',r32,()=>box(0,0,r32,H,'#de2910')+star(150,150,90,'#ffde00')+[[300,60],[360,120],[360,210],[300,270]].map(([x,y])=>star(x,y,30,'#ffde00',{turn:Math.atan2(150-y,150-x)*180/Math.PI+90})).join('')],
    Vietnam:['Asia',r32,()=>box(0,0,r32,H,'#da251d')+star(450,305,180,'#ff0')],
    'North Korea':['Asia',r21,()=>rows(r21,['#024fa2','#fff','#ed1c27','#fff','#024fa2'],[6,2,20,2,6])+dot(400,300,133,'#fff')+star(400,300,133,'#ed1c27')],
    Thailand:['Asia',r32,()=>rows(r32,['#a51931','#f4f5f8','#2d2a4a','#f4f5f8','#a51931'],[1,1,2,1,1])],
    Laos:['Asia',r32,()=>rows(r32,['#ce1126','#002868','#ce1126'],[1,2,1])+dot(450,300,120,'#fff')],
    Indonesia:['Asia',r32,()=>rows(r32,['#ce1126','#fff'])],
    Malaysia:['Asia',r21,()=>rows(r21,Array.from({length:14},(_,i)=>i%2?'#fff':'#c00'))+box(0,0,600,H*8/14,'#010066')+moon(245,172,120,275,172,105,'#fc0')+star(375,172,105,'#fc0',{n:14,inner:.55})],
    Singapore:['Asia',r32,()=>rows(r32,['#ee2536','#fff'])+moon(190,150,110,226,150,110,'#fff')+Array.from({length:5},(_,i)=>{const a=(i*72-90)*Math.PI/180;return star(275+Math.cos(a)*62,150+Math.sin(a)*62,24,'#fff');}).join('')],
    Myanmar:['Asia',r32,()=>rows(r32,['#fecb00','#34b233','#ea2839'])+star(450,322,232,'#fff'),['burma']],
    Maldives:['Asia',r32,()=>box(0,0,r32,H,'#d21034')+box(150,150,600,300,'#007e3a')+moon(465,300,100,500,300,92,'#fff'),['the maldives']],
    Algeria:['Africa',r32,()=>cols(r32,['#006233','#fff'])+moon(450,300,150,487,300,120,'#d21034')+star(524,300,75,'#d21034',{turn:-90})],
    Benin:['Africa',r32,()=>rows(r32,['#fcd116','#e8112d'])+box(0,0,360,H,'#008751')],
    Botswana:['Africa',r32,()=>rows(r32,['#6da9d2','#fff','#000','#fff','#6da9d2'],[9,1,4,1,9])],
    'Burkina Faso':['Africa',r32,()=>rows(r32,['#ef2b2d','#009e49'])+star(450,305,105,'#fcd116')],
    Cameroon:['Africa',r32,()=>cols(r32,['#007a5e','#ce1126','#fcd116'])+star(450,304,90,'#fcd116')],
    'Central African Republic':['Africa',r32,()=>rows(r32,['#003082','#fff','#289728','#ffce00'])+box(375,0,150,H,'#d21034')+star(150,76,62,'#ffce00'),['car']],
    Congo:['Africa',r32,()=>box(0,0,r32,H,'#fbde4a')+poly([[0,0],[600,0],[0,600]],'#009543')+poly([[300,600],[900,0],[900,600]],'#dc241f'),['republic of the congo']],
    'DR Congo':['Africa',800,()=>box(0,0,800,H,'#007fff')+poly([[0,600],[0,470],[650,0],[800,0],[800,130],[150,600]],'#f7d618')+poly([[0,600],[0,505],[690,0],[800,0],[800,95],[110,600]],'#ce1021')+star(130,130,105,'#f7d618'),['drc','democratic republic of the congo']],
    Djibouti:['Africa',r32,()=>rows(r32,['#6ab2e7','#12ad2b'])+hoist(520,'#fff')+star(173,300,78,'#d7141a')],
    Gabon:['Africa',800,()=>rows(800,['#009e60','#fcd116','#3a75c4'])],
    Gambia:['Africa',r32,()=>rows(r32,['#ce1126','#fff','#0c1c8c','#fff','#3a7728'],[6,1,4,1,6]),['the gambia']],
    Ghana:['Africa',r32,()=>rows(r32,['#ce1126','#fcd116','#006b3f'])+star(450,309,108,'#000')],
    Guinea:['Africa',r32,()=>cols(r32,['#ce1126','#fcd116','#009460'])],
    'Guinea-Bissau':['Africa',r21,()=>rows(r21,['#fcd116','#009e49'])+box(0,0,400,H,'#ce1126')+star(200,306,112,'#000')],
    'Ivory Coast':['Africa',r32,()=>cols(r32,['#f77f00','#fff','#009e60']),['cote divoire']],
    Libya:['Africa',r21,()=>rows(r21,['#e70013','#000','#239e46'],[1,2,1])+moon(590,300,82,614,300,68,'#fff')+star(678,300,44,'#fff',{turn:-90})],
    Madagascar:['Africa',r32,()=>rows(r32,['#fc3d32','#007e3a'])+box(0,0,300,H,'#fff')],
    Mali:['Africa',r32,()=>cols(r32,['#14b53a','#fcd116','#ce1126'])],
    Mauritania:['Africa',r32,()=>box(0,0,r32,H,'#00a95c')+box(0,0,r32,90,'#d01c1f')+box(0,510,r32,90,'#d01c1f')+moon(450,270,190,450,206,182,'#ffd700')+star(450,222,70,'#ffd700')],
    Mauritius:['Africa',r32,()=>rows(r32,['#ea2839','#1a206d','#ffd500','#00a551'])],
    Morocco:['Africa',r32,()=>box(0,0,r32,H,'#c1272d')+`<path d="M${[0,2,4,1,3].map(i=>{const a=(i*72-90)*Math.PI/180;return f(450+Math.cos(a)*150)+' '+f(308+Math.sin(a)*150);}).join('L')}Z" fill="none" stroke="#006233" stroke-width="20" stroke-linejoin="miter"/>`],
    Niger:['Africa',700,()=>rows(700,['#e05206','#fff','#0db02b'])+dot(350,300,85,'#e05206')],
    Nigeria:['Africa',r21,()=>cols(r21,['#008751','#fff','#008751'])],
    Rwanda:['Africa',r32,()=>rows(r32,['#00a1de','#fad201','#20603d'],[2,1,1])+sun(735,150,52,'#e5be01',24,108,.55)],
    Senegal:['Africa',r32,()=>cols(r32,['#00853f','#fdef42','#e31b23'])+star(450,305,98,'#00853f')],
    Seychelles:['Africa',r21,()=>box(0,0,r21,H,'#fff')+poly([[0,600],[0,0],[400,0]],'#003f87')+poly([[0,600],[400,0],[800,0]],'#fcd856')+poly([[0,600],[800,0],[1200,0],[1200,200]],'#d62828')+poly([[0,600],[1200,400],[1200,600]],'#007a3d')],
    'Sierra Leone':['Africa',r32,()=>rows(r32,['#1eb53a','#fff','#0072c6'])],
    Somalia:['Africa',r32,()=>box(0,0,r32,H,'#4189dd')+star(450,308,162,'#fff')],
    'South Africa':['Africa',r32,()=>{const a='s'+ ++ids;return box(0,0,r32,300,'#e03c31')+box(0,300,r32,300,'#001489')+`<g transform="scale(10)" fill="none"><clipPath id="${a}"><path d="M0 0l45 30L0 60z"/></clipPath><path stroke="#fff" stroke-width="20" d="M90 30H45L0 0l45 30L0 60"/><path fill="#000" stroke="#ffb81c" clip-path="url(#${a})" stroke-width="20" d="M0 0l45 30L0 60"/><path stroke="#007749" stroke-width="12" d="M0 0l45 30h45M0 60l45-30"/></g>`;}],
    Sudan:['Africa',r21,()=>rows(r21,['#d21034','#fff','#000'])+hoist(400,'#007229')],
    Tanzania:['Africa',r32,()=>poly([[0,0],[900,0],[0,600]],'#1eb53a')+poly([[900,0],[900,600],[0,600]],'#00a3dd')+'<path d="M-90 660L990-60" stroke="#fcd116" stroke-width="210"/><path d="M-90 660L990-60" stroke="#000" stroke-width="145"/>'],
    Togo:['Africa',W(1.618),()=>rows(W(1.618),['#006a4e','#ffce00','#006a4e','#ffce00','#006a4e'])+box(0,0,360,360,'#d21034')+star(180,188,118,'#fff')],
    Tunisia:['Africa',r32,()=>box(0,0,r32,H,'#e70013')+dot(450,300,150,'#fff')+moon(445,300,112,475,300,90,'#e70013')+star(482,300,66,'#e70013',{turn:-90})],
    Argentina:['South America',960,()=>rows(960,['#74acdf','#fff','#74acdf'])+sun(480,300,42,'#f6b40e',16,88,.5)],
    Bolivia:['South America',W(22/15),()=>rows(W(22/15),['#d52b1e','#f9e300','#007934'])],
    Brazil:['South America',W(10/7),()=>{const w=W(10/7),c='b'+ ++ids;return box(0,0,w,H,'#009739')+poly([[73,300],[w/2,73],[w-73,300],[w/2,527]],'#fedd00')+dot(w/2,300,150,'#012169')+`<clipPath id="${c}"><circle cx="${w/2}" cy="300" r="150"/></clipPath><circle cx="${w/2-86}" cy="643" r="376" fill="none" stroke="#fff" stroke-width="24" clip-path="url(#${c})"/>`+[[-92,42],[-60,70],[-30,52],[-20,92],[10,78],[38,100],[52,62],[70,84],[84,40],[20,20],[45,28],[-50,110],[0,118],[40,-62]].map(([x,y])=>star(w/2+x,300+y,8,'#fff')).join('');}],
    Chile:['South America',r32,()=>rows(r32,['#fff','#d52b1e'])+box(0,0,300,300,'#0039a6')+star(150,155,75,'#fff')],
    Colombia:['South America',r32,()=>rows(r32,['#fcd116','#003893','#ce1126'],[2,1,1]),['columbia']],
    Guyana:['South America',r53,()=>box(0,0,r53,H,'#009e49')+hoist(1000,'#fff')+poly([[0,24],[940,300],[0,576]],'#fcd116')+hoist(500,'#000')+poly([[0,42],[440,300],[0,558]],'#ce1126')],
    Peru:['South America',r32,()=>cols(r32,['#d91023','#fff','#d91023'])],
    Suriname:['South America',r32,()=>rows(r32,['#377e3f','#fff','#b40a2d','#fff','#377e3f'],[2,1,4,1,2])+star(450,306,110,'#ecc81d')],
    Uruguay:['South America',r32,()=>rows(r32,Array.from({length:9},(_,i)=>i%2?'#0038a8':'#fff'))+box(0,0,333,333,'#fff')+sun(166,166,62,'#fcd116',16,140,.55)],
    Venezuela:['South America',r32,()=>rows(r32,['#fcd116','#003893','#ce1126'])+Array.from({length:8},(_,i)=>{const a=(-160+i*20)*Math.PI/180;return star(450+Math.cos(a)*150,415+Math.sin(a)*150,24,'#fff',{turn:-70+i*20});}).join('')],
    Bahamas:['North America',r21,()=>rows(r21,['#00778b','#ffc72c','#00778b'])+hoist(520,'#000'),['the bahamas']],
    Canada:['North America',r21,()=>cols(r21,['#d80621','#fff','#d80621'],[1,2,1])+`<path transform="translate(600 301) scale(.1275)" d="${LEAF}" fill="#d80621"/>`],
    'Costa Rica':['North America',r53,()=>rows(r53,['#002b7f','#fff','#ce1126','#fff','#002b7f'],[1,1,2,1,1])],
    Cuba:['North America',r21,()=>rows(r21,['#002a8f','#fff','#002a8f','#fff','#002a8f'])+hoist(520,'#cb1515')+star(173,305,100,'#fff')],
    Guatemala:['North America',960,()=>cols(960,['#4997d0','#fff','#4997d0'])],
    Honduras:['North America',r21,()=>rows(r21,['#00bce4','#fff','#00bce4'])+[[600,300],[450,255],[750,255],[450,345],[750,345]].map(([x,y])=>star(x,y,34,'#00bce4')).join('')],
    Jamaica:['North America',r21,()=>box(0,0,r21,H,'#009b3a')+poly([[0,0],[600,300],[0,600]],'#000')+poly([[1200,0],[600,300],[1200,600]],'#000')+'<path d="M-100-50L1300 650M1300-50L-100 650" stroke="#fed100" stroke-width="110"/>'],
    Panama:['North America',r32,()=>box(0,0,450,300,'#fff')+box(450,0,450,300,'#d21034')+box(0,300,450,300,'#072357')+box(450,300,450,300,'#fff')+star(225,155,90,'#072357')+star(675,455,90,'#d21034')],
    'Trinidad and Tobago':['North America',r53,()=>box(0,0,r53,H,'#da1a35')+poly([[0,0],[330,0],[1000,600],[670,600]],'#fff')+poly([[55,0],[275,0],[945,600],[725,600]],'#000'),['trinidad']],
    'United States':['North America',1140,()=>rows(1140,Array.from({length:13},(_,i)=>i%2?'#fff':'#b22234'))+box(0,0,456,H*7/13,'#3c3b6e')+Array.from({length:9},(_,y)=>Array.from({length:y%2?5:6},(_,x)=>star(38+(y%2?38:0)+x*76,32.3*(y+1),18.5,'#fff')).join('')).join(''),['usa','us','america','united states of america']],
    Australia:['Oceania',r21,()=>box(0,0,r21,H,'#00008b')+union(600,300)+star(300,450,90,'#fff',{n:7,inner:.444})+[[900,500],[750,262],[900,100],[1033,222]].map(([x,y])=>star(x,y,43,'#fff',{n:7,inner:.444})).join('')+star(960,325,25,'#fff')],
    'New Zealand':['Oceania',r21,()=>box(0,0,r21,H,'#012169')+union(600,300)+[[900,120,45],[781,256,50],[1010,231,41],[900,480,54]].map(([x,y,r])=>star(x,y,r,'#c8102e',{more:'stroke="#fff" stroke-width="9"'})).join('')],
    Samoa:['Oceania',r21,()=>box(0,0,r21,H,'#ce1126')+box(0,0,600,300,'#002b7f')+[[300,45,24],[222,120,27],[374,105,24],[300,245,30],[335,160,16]].map(([x,y,r])=>star(x,y,r,'#fff')).join('')],
    Tonga:['Oceania',r21,()=>box(0,0,r21,H,'#c10000')+box(0,0,500,300,'#fff')+box(220,50,60,200,'#c10000')+box(150,120,200,60,'#c10000')],
    Nauru:['Oceania',r21,()=>box(0,0,r21,H,'#002b7f')+box(0,275,r21,50,'#ffc61e')+star(300,440,92,'#fff',{n:12,inner:.55})],
    Palau:['Oceania',960,()=>box(0,0,960,H,'#4aadd6')+dot(420,300,180,'#ffde00')],
    Micronesia:['Oceania',1140,()=>box(0,0,1140,H,'#75b2dd')+[[570,120,0],[750,300,90],[570,480,180],[390,300,-90]].map(([x,y,t])=>star(x,y,62,'#fff',{turn:t})).join('')]
  };
  const names=Object.keys(FLAGS);
  const draw=n=>{const [,w,d]=FLAGS[n];return `<svg viewBox="0 0 ${f(w)} ${H}" style="aspect-ratio:${f(w)}/${H}" role="img" aria-label="Flag"><g>${d()}</g></svg>`;};
  if(typeof module!=='undefined'&&module.exports){module.exports={FLAGS,draw};return;}
  const {root,$,$$,picks,keep,shuffle,share,begin,done,buzz,esc}=window.NG,ROUNDS=10;
  const plain=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z]+/g,' ').trim();
  // flags people mix up, used as the wrong choices
  const ALIKE=[['Ireland','Ivory Coast','Italy'],['Netherlands','Russia','France'],['Mali','Guinea','Senegal','Cameroon'],['Romania','Belgium'],['Indonesia','Poland','Austria','Latvia'],['Norway','Iceland','Denmark','Finland','Sweden'],['Jordan','Palestine','Sudan','Kuwait','United Arab Emirates','Yemen','Syria'],['Australia','New Zealand'],['Ghana','Burkina Faso','Bolivia','Guinea-Bissau'],['Colombia','Venezuela'],['Bahrain','Qatar'],['Turkey','Tunisia','Pakistan','Algeria','Libya','Azerbaijan'],['China','Vietnam','North Korea'],['Japan','Bangladesh','Palau'],['Thailand','Costa Rica'],['Cuba','Chile','United States'],['Hungary','Bulgaria'],['Estonia','Botswana'],['Argentina','Honduras','Guatemala','Uruguay','Greece'],['Lithuania','Myanmar','Gabon']];
  let way=window.NG.saved.way||'pick',list,at,score,log,open;
  function start(){list=shuffle(names).slice(0,ROUNDS);at=0;score=0;log=[];begin();ask();}
  function choices(n){const near=shuffle(ALIKE.filter(g=>g.includes(n)).flat().filter(x=>x!==n)),same=shuffle(names.filter(x=>FLAGS[x][0]===FLAGS[n][0]&&x!==n)),out=[...new Set([...near.slice(0,2),...same])].slice(0,3);return shuffle([n,...out]);}
  function ask(){
    const n=list[at];open=true;
    root.innerHTML=`<section class="ng-card ng-narrow">${picks('way',[['pick','Four choices'],['type','Type the name']],way)}<div class="ng-bar"><span>Flag ${at+1} of ${ROUNDS}</span><strong>${score} right</strong></div><div class="gf-flag">${draw(n)}</div>
      ${way==='pick'?`<div class="gf-options">${choices(n).map(c=>`<button type="button" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>`:'<form class="gc-form" autocomplete="off"><div><input class="r-search" id="gf-in" aria-label="Which country?" placeholder="Which country?" autocorrect="off" spellcheck="false"></div><button class="r-button">Check</button></form><div class="ng-tools"><button type="button" id="gf-skip">I don’t know</button></div>'}
      <p class="ng-say" id="gf-say" role="status"></p></section>`;
    $$('[data-way]').forEach(b=>b.onclick=()=>{way=b.dataset.way;keep({way});start();});$$('[data-c]').forEach(b=>b.onclick=()=>answer(b.dataset.c));
    const form=$('form');if(form){form.onsubmit=e=>{e.preventDefault();const t=plain($('#gf-in').value);if(!t)return;const got=names.find(x=>[x,...(FLAGS[x][3]||[])].some(y=>plain(y)===t));if(!got)return void($('#gf-say').textContent='That is not a country in this quiz. Check the spelling.');answer(got);};$('#gf-skip').onclick=()=>answer('');if(at)$('#gf-in').focus({preventScroll:true});}
  }
  function answer(c){
    if(!open)return;open=false;const n=list[at],right=c===n;log.push(right);if(right){score++;buzz(20);}else buzz([40,40,40]);
    $$('[data-c]').forEach(b=>{b.disabled=true;if(b.dataset.c===n)b.classList.add('right');else if(b.dataset.c===c)b.classList.add('wrong');});$('form')?.remove();$('.ng-tools')?.remove();$('.ng-bar strong').textContent=`${score} right`;
    const s=$('#gf-say');s.className='ng-say '+(right?'good':'bad');s.textContent=right?`Yes, ${n}.`:`It is ${n}.${c?` You said ${c}.`:''}`;
    const b=document.createElement('button');b.className='r-button ng-wide';b.textContent=at+1<ROUNDS?'Next flag':'See your score';b.onclick=()=>{at++;at<ROUNDS?ask():finish();};s.after(b);b.focus({preventScroll:true});
  }
  function finish(){
    done(score,ROUNDS);const key='best-'+way,old=window.NG.saved[key]||0;if(score>old)keep({[key]:score});
    root.innerHTML=`<section class="ng-card ng-narrow"><div class="ng-end"><h2 tabindex="-1">${score} out of ${ROUNDS}</h2><p>${score===10?'A perfect round!':score>6?'You know your flags.':'Some of these are very alike.'} Your best is ${Math.max(old,score)}.</p><button class="r-button" id="gf-again">Ten more flags</button><button class="r-button secondary" id="gf-share">Share</button><p id="ng-shared" role="status"></p></div><ul class="gf-seen">${list.map((n,i)=>`<li class="${log[i]?'ok':'no'}">${draw(n)}<span>${esc(n)}</span></li>`).join('')}</ul></section>`;
    $('#gf-again').onclick=start;$('#gf-share').onclick=()=>share(`Guess the Flag: ${score}/${ROUNDS}${way==='type'?' (typed)':''}\n${log.map(x=>x?'🟩':'⬛').join('')}\nHow many do you know?`);$('h2').focus({preventScroll:true});
  }
  start();
})();
