// Wagnarok — movie mode. The game plays itself, start to finish, on the real levels. Nothing here touches anybody's save.
{
const P = { h: 0, log: [] };
// one step of the game each time somebody asks for the next "yield"
function* st(n, q = {}) { for (let i = 0; i < n; i++) { In.l = q.l || 0; In.r = q.r || 0; In.j = q.j || 0; In.a = q.a || 0; In.b = q.b || 0; if (!i) { if (q.j) In.jp = 1; if (q.a) In.ap = 1; if (q.b) In.bp = 1; if (q.c) In.cp = 1; } yield; } In.l = In.r = In.j = In.a = In.b = 0; }
function* tr0() { while (G.cool.tr > 0) yield* st(1); }
function* walk(col, jumps = [], o = {}) {
  const d = col > X() ? 1 : -1; let js = jumps.slice(), t = 0, falls = G.falls, tries = 0; P.h = 0; while (d > 0 ? X() < col : X() > col) {
    if (G.falls > falls) { falls = G.falls; if (++tries > 3) fail('kept falling'); P.h = 0; while (G.sink || !act().ground) yield* st(1); js = jumps.filter(j => d > 0 ? j >= X() - .3 : j <= X() + .3); if (o.back) return; }
    let j = 0; if (js.length && (d > 0 ? X() >= js[0] : X() <= js[0]) && act().ground) { js.shift(); In.jp = 1; P.h = o.h ?? 50; } if (P.h > 0) { P.h--; j = 1; } In.l = d < 0 ? 1 : 0; In.r = d > 0 ? 1 : 0; In.j = j; In.a = o.a || 0; yield; if (G.over) break; if (++t > (o.max || 1500)) fail('stuck walking to ' + col);
  } In.l = In.r = In.j = In.a = 0; P.h = 0; yield* st(o.rest ?? 12);
}

function sg(k){let x=0,n=0;for(const q of STAGES[G.stage].segs){if(!q.x){if(n===k)return x;n++}x+=q.w}return x}
function sgx(name,nth=0){let x=0,n=0;for(const q of STAGES[G.stage].segs){if(q.x===name&&n++===nth)return x;x+=q.w}throw Error('no room '+name)}
const X=()=>(act().x+15)/48, Yr=()=>(act().y+46)/48;
function fail(m){throw Error(m+' @col '+X().toFixed(1)+' row '+Yr().toFixed(1)+' act '+G.act+' tog '+G.together+' stage '+G.stage)}
function* sw(id){if(id===G.act)return;In.pick=id;yield* st(4)}
function* press(k,n=6){yield* st(1,{[k]:1});yield* st(n)}
const need=(c,m)=>{if(!c)fail(m)};

function* hwWall(){let t=0;while(t++<1500&&[1,2,3,4].some(k=>tileAt(Math.floor(X())+k,8)==='W'))yield* st(1,{r:1});yield* st(20)}
// ---- the challenge rooms
const foesIn=(a,b)=>G.ents.filter(e=>e.type==='foe'&&!e.fly&&e.x/48>a&&e.x/48<b);
function* cool(){if(G.hot>0||G.heat>1.5){yield* sw('mak');Store.d.cans=Math.max(Store.d.cans,2);yield* tr0();yield* press('c',6);need(!(G.hot>0),'coke cools');}}
function* chomp(test){let n=0;while(test()&&n++<9){if(G.hot>0)yield* cool();if(G.act!=='kat')yield* sw('kat');yield* tr0();act().face=1;yield* press('c',28);}need(!test(),'ice gone after '+n);return n}
function* bonkAll(a,b){yield* sw('kat');let n=0;for(;;){const e=foesIn(a,b).filter(e=>e.kind==='draugr'&&!e.ghost).sort((p,q)=>Math.abs(p.x-act().x)-Math.abs(q.x-act().x))[0];if(!e||n++>12)break;let t=0;while(!e.fly&&!e.dead&&t++<900){const d=e.x-act().x;if(Math.abs(d)<66&&Math.abs(e.y-act().y)<60){act().face=Math.sign(d)||1;yield* press('a',3);}else if(Math.abs(d)<66)break;else yield* st(1,d>0?{r:1}:{l:1});}}}
function* upHoist(){for(let i=0;i<2;i++){need(hoistable(act()),'hoistable '+i);yield* press('b',60);}yield* st(60);need(G.together,'together after hoist')}
function got(){}
function* doLoft(n,x=sgx('loft')){if(!G.together){In.wp=1;yield* st(2)}G.inv=0;G.hearts=9;yield* sw('kat');yield* bonkAll(x-1,x+16);if(X()>x+8)yield* walk(x+7);yield* walk(x+11.4,[x+8.6],{rest:6});need(Yr()<7.2,'loft up '+Yr());need(!G.together,'others below');yield* walk(x+10.7);yield* upHoist();const bites=yield* chomp(()=>tileAt(x+13,5)==='Z');need(bites>=3,'bites '+bites);
 const gh=foesIn(x+12,x+25).find(e=>e.kind==='troll'&&e.y<340);if(gh){yield* sw('kar');yield* press('a',10);yield* sw('mak');let t=0;while(gh.x-act().x>240&&t++<200)yield* st(1,{r:1});yield* st(24,{a:1});yield* sw('kat');yield* cool();yield* sw('kat');t=0;while(gh.x-act().x>66&&t++<300)yield* st(1,{r:1});act().face=1;yield* press('a',6);need(gh.fly||gh.dead,'loft troll');}
 yield* cool();yield* sw('kat');for(const e of foesIn(x+12,x+25).filter(e=>e.y<340)){let t=0;while(!e.fly&&!e.dead&&t++<500){if(Math.abs(e.x-act().x)<66){act().face=Math.sign(e.x-act().x)||1;yield* press('a',3)}else yield* st(1,e.x>act().x?{r:1}:{l:1})}}
 yield* walk(x+21.6);got(n);yield* walk(x+9.2,[],{rest:40});yield* walk(x+7.5);yield* st(40);need(G.together,'loft regroup');G.hearts=9;G.inv=0;yield* walk(x+29)}
function* doGlide(n,x=sgx('glide')){G.hearts=9;yield* walk(x+4);yield* sw('kar');act().face=1;yield* press('b',8);need(G.ents.find(e=>e.type==='cloud'&&Math.abs(e.x/48-x-6)<2).lined,'cloud');
 for(let k=0;k<6&&!Store.d.runes.includes(STAGES[G.stage].id+'u'+n);k++){if(X()>x+9.4||X()<x+3){return fail('glide lost')}yield* walk(x+4.6,[],{rest:4});let t=0;P.h=0;In.jp=1;while(act().vy>-1000&&t++<90){yield* st(1,{r:X()<x+6.6?1:0,j:1});}need(t<90,'bounce');t=0;while(!act().ground&&t++<400){const b=foesIn(x+6,x+26).find(e=>e.kind==='raven'&&Math.hypot(e.x-act().x,e.y-act().y)<90);yield* st(1,{r:X()<x+15.4&&!(b&&b.x>act().x)?1:0,j:1});if(G.over)fail('died');if(G.inv>1.4)break;}yield* st(90);}
 got(n);let t=0;while(!act().ground&&t++<300)yield* st(1,{});G.hearts=9;G.inv=0;if(X()>x+12){return}
 yield* sw('kar');yield* walk(x+8.6);yield* press('a',8);yield* walk(x+26,[x+9.8,x+14.8,x+20.8])}
function* doFlip(n,x=sgx('flip')){G.hearts=9;yield* walk(x+5);yield* sw('kar');if(!G.light)yield* press('c',8);need(G.light,'light');yield* walk(x+10,[x+6.7],{rest:10});
 yield* tr0();let t=0;while(X()<x+11.6&&t++<200)yield* st(1,{r:1});yield* st(12,{r:1,j:1});yield* press('c',0);t=0;while(!act().ground&&t++<90)yield* st(1,{r:1,j:t<14?1:0});need(Yr()<10.2&&X()>x+13,'flip 1 '+X()+' '+Yr());yield* st(10);if(!Store.d.runes.includes(STAGES[G.stage].id+'u'+n)){yield* walk(x+13.6+.3,[],{rest:6});yield* sw('kat');yield* walk(x+15.4,[x+13.95],{h:40});for(let i=0;i<4;i++){In.jp=1;yield* st(50,{j:1})}yield* sw('kar')}got(n);
 yield* tr0();t=0;while(X()<x+16.6&&t++<200)yield* st(1,{r:1});yield* st(12,{r:1,j:1});yield* press('c',0);t=0;while(!act().ground&&t++<90)yield* st(1,{r:1,j:t<14?1:0});need(Yr()<10.2&&X()>x+18,'flip 2 '+X()+' '+Yr());yield* walk(x+26,[x+21.6])}
function* doWeigh(n,x=sgx('weigh')){G.hearts=9;yield* sw('kat');yield* walk(x+7.7);act().face=1;yield* press('a',10);need(tileAt(x+9,8)!=='X','weigh wall');yield* sw('kar');yield* press('a',8);const g=foesIn(x+9,x+30).find(e=>e.kind==='troll');need(g&&g.seen>0,'weigh ghost');yield* sw('mak');let t=0;while(g.x-act().x>230&&t++<400)yield* st(1,{r:1});yield* st(20,{a:1});need(g.dance>0,'weigh dance');
 t=0;while(!(G.plates.p&&X()>x+24.7)&&t++<2500){yield* st(1,X()<x+24.9&&g.x/48>X()-4.5?{a:1,r:1}:{a:1});if(g.x/48>x+25)break}need(G.plates.p,'weigh plate '+(g.x/48-x));G.hearts=9;yield* sw('kat');yield* walk(x+34);got(n);yield* walk(x+40)}
function* doSnow(n,x=sgx('snow')){G.hearts=9;yield* sw('kat');yield* bonkAll(x-1,x+15);yield* walk(x+13.6);G.inv=2;act().face=1;for(let k=0;k<3&&!Store.d.runes.includes(STAGES[G.stage].id+'u'+n);k++){yield* sw('kat');if(X()>x+14)yield* walk(x+13.6);act().face=1;yield* press('b',1);need(G.act==='kar','thrown');let t=0;while(!act().ground&&t++<400){const d=(x+17.3)*48-act().x;yield* st(1,Math.abs(d)<8?{j:1}:d>0?{r:1,j:1}:{l:1,j:1});}yield* st(4);for(let j=0;j<3;j++){In.jp=1;yield* st(45,{j:1})}yield* walk(x+20.4);yield* st(60);}
 got(n);yield* st(60);need(G.together,'snow regroup');G.hearts=9;yield* sw('kat');yield* bonkAll(x+18,x+33);yield* walk(x+33)}

function* doSum(n=0,x=sgx('sum',n)){const s=G.L.sums.find(q=>q.x0===x);need(s,'sum');yield* sw('kat');yield* bonkAll(x-1,x+21);const e=G.ents.find(e=>e.type==='num'&&e.sum===s&&e.v===s.a);let t=0;while(Math.abs(e.x-act().x)>58&&t++<900)yield* st(1,e.x>act().x?{r:1}:{l:1});act().face=Math.sign(e.x-act().x)||1;yield* press('a',8);need(s.done&&tileAt(s.col,8)!=='K','sum door '+s.q);yield* walk(x+28)}

function* run_t1(){let t=0,hold=0,cd=0;
while(t++<60*170&&!G.over){
 const id=UI.ng||'',B=G.boss,a=act();cd--;let inp={};
 const s=G.L.sums.find(s=>!s.done&&X()>s.x0+3&&X()<s.col);const e=s&&G.ents.find(e=>e.type==='num'&&e.sum===s&&e.v===s.a);
 if(id.startsWith('w_')){In.pick=id.slice(2)}
 else if(e&&G.act==='kat'){const d=e.x-a.x;if(Math.abs(d)>58)inp=d>0?{r:1}:{l:1};else{a.face=Math.sign(d);if(cd<0){inp={a:1};cd=20}}}
 else{ if(B){const d=B.x-a.x-15;const far=B.kind==='solo'?70:60;if(id!=='tA'||G.act!=='mak'){const tg=G.bot&&B.step3==='boot'?G.bot.x-a.x:d;if(Math.abs(tg)>(G.bot?46:far))inp=tg>0?{r:1}:{l:1};else a.face=Math.sign(tg)||1}}
  else if(!(G.act==='kat'&&!G.together))inp={r:1};else inp=X()<sg(3)+7.2||X()>sg(4)?{r:1}:{};
  if(id==='tJ'){const c=Math.floor(X()+.75),r=Math.round(Yr());if(a.ground&&cd<0&&(solid(c,r-1)||!solid(c,r))){In.jp=1;hold=G.act==='kar'?130:26;cd=30}}
  {const tr=lawnTroll();if(tr&&G.act==='kat'&&id==='tA'&&Math.abs(tr.x-a.x)<130)a.face=tr.x+29>a.x+15?1:-1}
  if(id==='tA'){if(G.act==='mak')inp={...inp,a:1};else if(cd<0){inp={...inp,a:1};cd=26}}
  if(id==='tB'&&cd<0){inp={...inp,b:1};cd=50}
  if(id==='tC'&&cd<0){In.cp=1;G.cool.tr=0;cd=30}}
 if(!B&&!e&&['tA','tB','tC'].includes(id))inp.r=0;if(hold-->0)inp.j=1;In.l=inp.l||0;In.r=inp.r||0;In.j=inp.j||0;In.a=inp.a||0;if(inp.a&&G.act!=='mak')In.ap=1;if(inp.b)In.bp=1;yield;In.a=0;
}

}
function* run_l1(){yield* walk(sg(1)-1);yield* walk(sg(1)+24,[sg(1)+5,sg(1)+7.9,sg(1)+13.8]);
yield* sw('kat');for(let i=0;i<2;i++){const e=G.ents.filter(e=>e.kind==='draugr'&&!e.fly&&e.x/48>X()-1&&e.x/48<sg(3)).sort((a,b)=>a.x-b.x)[0];need(e,'draugr');let t=0;while(e.x-act().x>66&&t++<600)yield* st(1,{r:1});yield* press('a');need(e.fly,'smash draugr');}
yield* walk(sg(3)+9.6);yield* press('a',20);yield* walk(sg(4)+4);yield* walk(sg(4)+8,[sg(4)+4.6]);need(!G.together,'left below');yield* walk(sg(4)+6.7);for(let i=0;i<2;i++){need(hoistable(act()),'hoistable '+i);yield* press('b',60);}need(G.together,'all up');
yield* sw('kar');need(G.ents.find(e=>e.type==='sock'&&e.n===0).vis,'sock vis');yield* sw('kat');yield* walk(sg(4)+9.1);yield* st(50,{j:1});need(G.newSocks.size===1,'sock1');
yield* walk(sg(5)+4);yield* sw('kar');yield* press('a',10);yield* walk(sg(5)+22,[sg(5)+5.8,sg(5)+11.8,sg(5)+16.6],{h:22});
yield* walk(sg(6)+6);need(G.cp,'gong');yield* sw('mak');yield* walk(sg(7)+10);const tr=G.ents.find(e=>e.kind==='troll');let t=0;while(tr.x-act().x>230&&t++<300)yield* st(1,{r:1});yield* st(30,{a:1});need(tr.dance>0,'dance');yield* sw('kat');t=0;while(tr.x-act().x>60&&t++<200)yield* st(1,{r:1});act().face=1;yield* press('a');need(tr.fly,'troll smash');
yield* walk(sg(8)+14.6,[],{max:2500});need(G.plates.p,'plate');
yield* walk(sg(8)+17,[sg(8)+13.7,sg(8)+14.6]);yield* walk(sg(8)+28);yield* doGlide(0);yield* doSum(0);yield* doSnow(1);
yield* hwWall();yield* walk(sgx('loft')-3);yield* doLoft(2);yield* doSum(1);yield* walk(sg(10)+4);yield* sw('kat');let d=G.ents.find(e=>e.kind==='draugr'&&!e.fly);t=0;while(d.x-act().x>62&&t++<600)yield* st(1,{r:1});yield* press('a');yield* walk(sg(10)+4.5);

yield* sw('kar');yield* walk(sg(10)+5);yield* press('a',6);yield* sw('kat');yield* walk(sg(10)+8,[sg(10)+5.4],{rest:20});need(Yr()<7.1,'step1 '+Yr());yield* sw('kat');yield* walk(sg(10)+12.4,[sg(10)+8.6],{rest:20});need(Yr()<5.1,'step2 '+Yr());yield* walk(sg(10)+14,[]);need(1);
if(Yr()<6){yield* st(40,{j:1})}need(G.newSocks.size>=2,'sock3 have '+[...G.newSocks]);
yield* walk(sg(10)+32.4,[sg(10)+20.2]);need(G.over,'exit');
}
function* run_l3(){function* bonk(lim){yield* sw('kat');for(;;){const e=G.ents.filter(e=>e.kind==='draugr'&&!e.fly&&!e.ghost&&e.x/48>X()-1&&e.x/48<lim).sort((a,b)=>a.x-b.x)[0];if(!e)break;let t=0;while(e.x-act().x>62&&t++<900)yield* st(1,{r:1});act().face=1;yield* press('a');need(e.fly,'smash');}};
yield* bonk(sg(1));yield* walk(sg(1)+7);yield* sw('mak');act().face=1;yield* press('b');yield* st(420);need(G.levers.l,'bot lever');
yield* walk(sg(1)+20,[sg(1)+9]);yield* walk(sg(2)+5);
yield* sw('kar');act().face=1;yield* press('b',10);need(G.ents.find(e=>e.type==='cloud').lined,'lined');
yield* walk(sg(2)+9,[sg(2)+7.0]);{let t=0;while((act().vy>-1000)&&t++<200)yield* st(1,{});need(t<200,'bounce');t=0;while(!(act().ground&&Yr()<6)&&t++<300){yield* st(1,{r:1})}need(Yr()<6,'cloud wall '+Yr());}
yield* walk(sg(3)+6);need(G.cp,'cp');yield* walk(sg(5)+6);yield* sw('kat');act().face=1;yield* press('b',4);need(!G.together,'split');need(G.act==='kar','kar');let t=0;while(!act().ground&&t++<300)yield* st(1,{r:1});need(Yr()<7,'on wall');yield* walk(sg(5)+14.6);need(G.levers.o,'steps');yield* st(20);yield* st(60);need(G.together,'climb steps');yield* st(80);yield* walk(sg(5)+18);
yield* walk(sg(6)+3);yield* sw('kar');yield* press('a');yield* walk(sg(6)+5);yield* sw('mak');for(let i=0;i<2;i++){const e=G.ents.filter(e=>e.ghost&&!e.fly).sort((a,b)=>a.x-b.x)[0];need(e.seen>0||(yield* sw('kar'),yield* press('a'),e.seen>0),'seen');yield* sw('mak');t=0;while(e.x-act().x>200&&t++<400)yield* st(1,{r:1});yield* st(20,{a:1});need(e.dance>0,'ghost dance');yield* sw('kat');t=0;while(e.x-act().x>60&&t++<200)yield* st(1,{r:1});act().face=1;yield* press('a');need(e.fly,'ghost smash');}yield* doSum(0);yield* walk(sgx('weigh')-2);yield* doWeigh(0);
yield* walk(sg(7)+2.2);yield* sw('mak');act().face=1;yield* press('b',10);yield* sw('kat');yield* st(4);{const b=G.bot;t=0;while(b.x-act().x>60&&t++<200)yield* st(1,{r:1});act().face=1;yield* press('a');yield* st(300);}need(G.levers.m,'kick lever; bot at '+(G.bot&&(G.bot.x/48-sg(7)).toFixed(1)+','+(G.bot.y/48).toFixed(1)));
yield* walk(sg(8)+5.5);yield* sw('kat');yield* walk(sg(8)+7.3);act().face=1;yield* press('b',2);t=0;while(!act().ground&&t++<400&&!G.over)yield* st(1,{r:1});need(X()>sg(8)+18.5,'glide');yield* walk(sg(8)+24.3);need(G.levers.n,'lever n');
yield* st(60);need(G.together,'call over bridge');yield* bonk(sg(9));yield* hwWall();yield* sw('kat');yield* walk(sg(9)+24,[sg(9)+21]);need(!G.together,'left');yield* walk(sg(9)+23.6);for(let i=0;i<2;i++){need(hoistable(act()),'hoistable '+i);yield* press('b',60);}need(G.together,'up');yield* walk(sgx('flip'));yield* doFlip(1);yield* doSnow(2);yield* doSum(1);yield* bonk(sg(10)+30);yield* walk(sg(10)+18.4,[],{max:2000});need(G.over,'exit');
}
function* run_f1(){Store.d.cans=6;Store.d.ch={rubble:1,solo:1,jupiter:1};let t;
yield* walk(sg(1)+4);yield* sw('kat');yield* walk(sg(1)+7.3);yield* st(4);for(let i=0;i<60&&tileAt(sg(1)+17,8)==='O';i++)yield* st(5);need(tileAt(sg(1)+17,8)!=='O','dig used '+G.ents.find(e=>e.dog==='rubble').used);
yield* walk(sg(2)+4);yield* sw('mak');yield* walk(sg(2)+5.4);yield* st(150);need(G.levers.solo,'solo');yield* walk(sg(2)+30);
yield* walk(sg(3)+6);need(G.cp,'cp');yield* sw('kar');yield* walk(sg(4)+5.4);yield* st(150);const g=G.ents.find(e=>e.ghost&&e.kind==='draugr');need(g.seen>100,'ghost seen');
yield* walk(sg(4)+24.5,[sg(4)+9.7,sg(4)+14.7,sg(4)+19.7],{h:34});yield* sw('mak');yield* st(6,{a:1});yield* sw('kat');for(;;){const e=G.ents.filter(e=>e.kind==='draugr'&&!e.fly&&e.x/48>X()-3&&e.x/48<sg(5)).sort((a,b)=>a.x-b.x)[0];if(!e)break;t=0;while(Math.abs(e.x-act().x)>62&&t++<600)yield* st(1,e.x>act().x?{r:1}:{l:1});act().face=e.x>act().x?1:-1;yield* press('a');need(e.fly,'smash');}
yield* walk(sg(5)+7.6);yield* chomp(()=>tileAt(sg(5)+10,8)==='Z');yield* cool();yield* sw('kat');for(;;){const e=G.ents.filter(e=>e.kind==='draugr'&&!e.fly&&e.x/48>X()-1&&e.x/48<sg(5)+24).sort((a,b)=>a.x-b.x)[0];if(!e)break;t=0;while(e.x-act().x>62&&t++<600)yield* st(1,{r:1});act().face=1;yield* press('a');}
yield* walk(sg(5)+21);yield* sw('kar');if(!G.light)yield* press('c',6);yield* walk(sg(5)+40,[sg(5)+23,sg(5)+24.6],{});yield* doSum(0);yield* doFlip(0);yield* doLoft(1);
yield* walk(sg(6)+2.2);yield* sw('mak');act().face=1;yield* press('b',10);yield* sw('kat');yield* st(4);{const b=G.bot;t=0;while(b.x-act().x>60&&t++<200)yield* st(1,{r:1});act().face=1;yield* press('a');yield* st(300);}need(G.levers.n,'kick lever');
yield* hwWall();yield* sw('kat');yield* walk(sg(7)+24,[sg(7)+21]);need(!G.together,'left');yield* walk(sg(7)+23.6);for(let i=0;i<2;i++){need(hoistable(act()),'hoistable '+i);yield* press('b',60);}yield* walk(sgx('weigh')-2);yield* doWeigh(2);yield* doSum(1);
yield* sw('mak');const tr=G.ents.find(e=>e.kind==='troll'&&!e.fly);t=0;while(tr.x-act().x>220&&t++<900)yield* st(1,{r:1});yield* st(30,{a:1});yield* sw('kat');t=0;while(tr.x-act().x>60&&t++<200)yield* st(1,{r:1});act().face=1;yield* press('a');yield* walk(sg(8)+19.4);need(G.over,'exit');
}
function* run_b1(){const B=G.boss;let t=0,falls=0,log=[];const near=(d)=>{const dx=B.x-(act().x+15);return Math.abs(dx)<d};
while(B.hits<3&&t<14000){t++;const s=B.step3,a=act();
 if(s==='fiddle'){if(G.act!=='mak'){yield* sw('mak')}const dx=B.x-a.x;const dang=B.state==='dash'&&Math.abs(dx)<220&&Math.sign(dx)!==B.face||B.shots.some(q=>q.k!=='clod'&&Math.abs(q.x-a.x)<120);if(dang&&a.ground)In.jp=1;yield* st(1,{a:1,j:dang||!a.ground?1:0,l:dx<-300?1:0,r:dx>300?1:0});}
 else if(s==='sight'){yield* sw('kar');yield* press('a',20);}
 else if(s==='fury'){yield* sw('kat');const w=G.ents.find(e=>e.type==='wrong');while(Math.abs(w.x+24-act().x-15)>60&&t++<14000)yield* st(1,w.x>act().x?{r:1}:{l:1});yield* press('b',10);}
 else {yield* sw('kat');const g=B.tag;let k=0;while(Math.abs(g.x-act().x-15)>60&&k++<400&&B.state==='calm'){t++;yield* st(1,g.x>act().x?{r:1}:{l:1})}act().face=g.x>act().x?1:-1;yield* press('a',6);log.push(B.hits+'@'+t)}
}
need(B.hits===3,'boss not freed '+log);
}
function* run_b2(){const B=G.boss;let t=0;while(!G.over&&t++<9000){if(G.hot>0&&B.step3==='fire'){yield* cool();continue}const s=B.step3,a=act(),dx=B.x-a.x-15;
 if(s==='fiddle'){if(G.act!=='mak')yield* sw('mak');yield* st(1,{a:1});}
 else if(s==='bot'){if(G.act!=='mak')yield* sw('mak');act().face=-Math.sign(dx)||1;yield* press('b',2);yield* sw('kat');}
 else if(s==='boot'){if(G.act!=='kat')yield* sw('kat');const b=G.bot;if(!b||b.kick){yield* st(1);continue}const d=b.x-act().x;if(Math.abs(d)>50)yield* st(1,d>0?{r:1}:{l:1});else{act().face=Math.sign(d)||1;yield* press('a',2)}}
 else if(s==='sight'){yield* sw('kar');yield* press('a',14)}
 else if(s==='fire'){if(G.act!=='kat')yield* sw('kat');if(Math.abs(dx)>130)yield* st(1,dx>0?{r:1}:{l:1});else{act().face=Math.sign(dx);yield* tr0();yield* press('c',28);}}
 else if(s==='hug'){for(const h of IDS){if(B.hugs.has(h))continue;yield* sw(h);let k=0;while(!B.canHug(act())&&k++<600)yield* st(1,B.x>act().x?{r:1}:{l:1});yield* press('b',50);}}
 else yield* st(1);}
}
function* run_d1(){let t=0;while(!G.over&&t++<9000){const n=D.it.filter(e=>(e.k==='gap'||(e.k==='rock'&&!e.fly)||(e.k==='ghost'&&!e.on))&&e.x+e.w>D.x-40),g=n.find(e=>e.k==='gap'),r=n.find(e=>e.k==='rock'),h=n.find(e=>e.k==='ghost'),q={};if(g&&g.x-D.x<95&&!D.air)q.j=1;if(r&&r.x-D.x<260&&D.punch<.1)q.a=1;if(h&&h.x-D.x<500&&D.sight<.1)q.b=1;yield* st(1,q);}
}
function* run_b5(){const B=G.boss;let t=0;while(B.hits<B.of&&t++<12000){if(B.state!=='ask'){yield* st(1);continue}const s=B.slates.find(z=>z.ok);if(!s){yield* st(1);continue}
 if(B.q!==Movie.q){Movie.q=B.q;yield* st(150)}
 if(B.mods.includes('fog')&&!(B.seen>0)){yield* sw('kar');yield* press('a',14);continue}
 if(B.mods.includes('legs')&&!(s.calm>1.5)){yield* sw('mak');let k=0;while(Math.abs(s.x-act().x)>200&&k++<500)yield* st(1,s.x>act().x?{r:1,a:1}:{l:1,a:1});yield* st(12,{a:1});continue}
 yield* sw('kat');let k=0;while(Math.abs(s.x-act().x-15)>62&&k++<400&&B.state==='ask')yield* st(1,s.x>act().x?{r:1}:{l:1});act().face=s.x>act().x?1:-1;if(s.ice){if(G.hot>0)yield* cool();else{yield* tr0();yield* press('c',24);}continue}yield* press('a',12);}
}

// ---- getting around town
const at = (x, y, r) => Math.hypot(x * T - TN.p.x, y * T - TN.p.y) < r, here = () => G.mode === 'town' && !!TN.p;
function* until(f, n = 4000) { let i = 0; while (!f()) { In.l = In.r = In.u = In.d = In.a = In.ax = In.ay = 0; yield; if (++i > n) fail('waited too long: ' + String(f).slice(0, 60)); } }
function* wait(s) { yield* st(Math.round(s * 60)); }
function* cut(x, y, then) { let ok = 0; UI.wipe(() => { G.mode = 'town'; loadTown({ x: x * T, y: y * T }); then?.(); ok = 1; }); yield* until(() => ok); yield* wait(.5); }
function route2(x, y, big) { // the way there, around the houses
  const s = big ? 12 : T, h = big ? 0 : .5, free = big ? (a, b) => ![[-36, -21], [36, -21], [-36, 1], [36, 1], [0, 0], [0, -20]].some(([u, v]) => tSolid(a * s + u, b * s + v)) : (a, b) => !(TN.solid[b]?.[a] ?? 1), A = [Math.floor(TN.p.x / s), Math.floor(TN.p.y / s)], B = [Math.floor(x * T / s), Math.floor(y * T / s)], near2 = big ? 7 : 0, seen = new Map([[A + '', null]]), q = [A]; let end = null, best = 1e9, bk = A;
  while (q.length) { const c = q.shift(), d = Math.hypot(c[0] - B[0], c[1] - B[1]); if (d < best) { best = d; bk = c; } if (d <= near2) { end = c; break; } for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [c[0] + a, c[1] + b]; if (!seen.has(n + '') && free(...n)) { seen.set(n + '', c); q.push(n); } } } const o = []; for (let c = end || bk; c; c = seen.get(c + '')) o.push([(c[0] + h) * s, (c[1] + (big ? 0 : .62)) * s]); return o.reverse();
}
function* go(x, y, o = {}) {
  const L = route2(x, y, TN.drive); if (!TN.drive) L.push([x * T, y * T]); let i = 0, n = 0, px = 0, stuck = 0; while (i < L.length) { const dx = L[i][0] - TN.p.x, dy = L[i][1] - TN.p.y, d = Math.hypot(dx, dy); if (d < (TN.drive ? 22 : 9)) { i++; continue; } In.ax = dx / d; In.ay = dy / d; In.l = In.ax < -.3 ? 1 : 0; In.r = In.ax > .3 ? 1 : 0; In.u = In.ay < -.3 ? 1 : 0; In.d = In.ay > .3 ? 1 : 0; In.a = o.a || 0; yield; if (o.stop?.()) break; const m = Math.abs(TN.p.x - px) + TN.p.y; if (Math.abs(m - stuck) < .05) { if (++n > 50) { i++; n = 0; } } else n = 0; px = 0; stuck = m; }
  In.l = In.r = In.u = In.d = In.ax = In.ay = In.a = 0; yield* st(6);
}
function* push(k, id) { if (id && G.act !== id) { In.pick = id; yield* st(18); } In[k + 'p'] = 1; if ('jabc'.includes(k)) In[k] = 1; yield; In[k] = 0; yield* st(8); }
function* visit(k, from) { const f = FOLK[k], [x, y] = [f.x, f.y]; if (from) yield* cut(...from); yield* go(x - .2, y + .75); yield* until(() => TN.target?.v === 'Talk' || UI.busy(), 60); yield* push('j'); yield* wait(.4); }
function* gate(id, x, y) { const g = GATES.find(q => q.id === id); yield* cut(x, y); yield* go(g.x, g.y + .35); yield* wait(.4); yield* push('j'); }
// ---- one mission: play it, and if anything goes sideways, cut to the end of it like a movie would
function* stage(id, f) {
  yield* until(() => ['plat', 'drive'].includes(G.mode) && STAGES[G.stage].id === id, 4000); const n = G.stage; try { yield* f(); } catch (e) { Movie.cuts.push(id + ': ' + e.message); In.l = In.r = In.j = In.a = In.b = 0; }
  let i = 0; while (G.stage === n && ['plat', 'drive'].includes(G.mode)) { if (++i === 540) { G.over = true; UI.win(); } if (i > 3000) break; yield; }
}
const run_mini = function* () { while (G.mode === 'mini' && !Mini.over) { if (Mini.k === 'rodeo') { const q = Mini.notes.find(q => !q.s && Math.abs(q.t - Mini.t) < .02); if (q) { In[{ A: 'ap', B: 'bp', J: 'jp' }[q.c]] = 1; In[{ A: 'a', B: 'b', J: 'j' }[q.c]] = 1; Movie.rel = 6; } } else { const q = Mini.q.find(q => !q.ok); if (q && q.x < 330 && G.act !== q.k) { In.pick = q.k; } else if (q && q.x < 175 && G.act === q.k) { In.ap = 1; In.a = 1; Movie.rel = 6; } } if (Movie.rel-- <= 0) In.a = In.b = In.j = 0; yield; } In.a = In.b = In.j = 0; };
// ---- the script
const HOME = [52.5, 47.4], homeAgain = function* () { yield* until(() => here() && !UI.busy(), 4000); yield* wait(2); };
function* build() { yield* visit('pop', [40, 47.2]); yield* until(() => !unbuilt(), 4000); yield* wait(1.2); }
const REEL = [
  ['The legend', 'How it all started, with soup', function* () { let ok = 0; Legend.play(() => { ok = 1; }); yield* until(() => ok, 1e6); }],
  ['Bath day', 'Three dogs, one tub, and every trick you need', function* () { UI.stage('t1'); for (const k of ['t1', 't2', 't3']) yield* stage(k, run_t1); }],
  ['The feast', 'Music, a bell, dinner, and a problem', function* () { if (!here()) UI.town({ x: HOME[0] * T, y: HOME[1] * T }, () => Story.begin()); yield* until(here); yield* wait(1); yield* go(STAGE[0], STAGE[1] + .9); In.pick = 'mak'; yield* st(10); let n = 0; while (!Store.d.town.feast[0] && n++ < 400) yield* st(1, { a: 1 }); yield* wait(.4); yield* go(BELL[0] - 1, BELL[1] + .2); TN.face = 1; yield* push('a', 'kat'); yield* wait(.6); yield* go(LAMP[0] + 1, LAMP[1] + .6); yield* push('c', 'kar'); if (!Store.d.light) yield* push('c', 'kar'); yield* until(() => Store.d.phase === 1 && here(), 9000); yield* wait(1.5); }],
  ['Rubble', 'Over the treetops, to a very big nap', function* () { yield* gate('l1', 50.5, 14.4); yield* stage('l1', run_l1); yield* stage('b1', run_b1); yield* homeAgain(); yield* build(); }],
  ['The great goat roundup', 'Pop Pop’s goats, and the first Searsgard Goat Rodeo', function* () {
    if (!Store.d.town.goatTale) yield* visit('pop', [40, 47.2]); yield* until(() => Store.d.town.goatTale); yield* wait(.8); for (let i = 0; i < 3; i++) { const [gx, gy] = GOATS[i]; yield* cut(gx + 2.6, gy + 1.4); if (G.act !== 'mak') { In.pick = 'mak'; yield* st(10); } yield* go(gx + 1.2, gy + .5); const g = TN.goats.find(g => g.i === i); let n = 0; while (!(g.lead > 0) && n++ < 200) yield* st(1, { a: 1 }); yield* wait(.3); yield* go(gx + 4, gy + 1.4, { a: 1 }); yield* cut(34.5, 46.4, () => { const g = TN.goats.find(g => g.i === i); g.x = TN.p.x - 60; g.y = TN.p.y; g.lead = 9; g.met = 1; G.act = 'mak'; }); yield* go(34.5, 50.7, { a: 1 }); n = 0; while (!Store.d.town.goats.includes(i) && n++ < 400) yield* st(1, { a: 1 }); if (n > 400) { Store.d.town.goats.push(i); } yield* wait(1.4); if (i < 2) yield* go(34.5, 47.2); }
    yield* until(() => G.mode === 'mini' || UI.busy(), 4000); yield* until(() => G.mode === 'mini', 4000); yield* run_mini(); yield* until(() => here() && sk('fid'), 3000); yield* wait(1); }],
  ['Solo', 'By minivan, up the Bifröst, into a blizzard', function* () { yield* gate('d1', 72.4, 16.5); yield* stage('d1', run_d1); yield* stage('b2', run_b2); yield* homeAgain(); yield* build(); }],
  ['Hammer and cookies', 'What’s crooked, who’s frozen, and what’s in the cookies', function* () {
    for (let i = 0; i < 3; i++) { const q = CROOKED[i]; yield* cut(q[0] + 3, q[1] + 1.3); yield* go(q[0] + .9, q[1] + .5); yield* push('b', 'kat'); yield* wait(1.4); } yield* until(() => sk('ham'), 4000); yield* wait(.6); Movie.say = 'COOKIES'; yield* visit('bino', [43, 47.2]); yield* until(() => Store.d.town.cookies); Movie.say = '';
    for (const [k, x, y] of [['heim', 27.4, 23.4], ['norn', 43, 28.2], ['surtr', 66, 22], ['fish', 43, 10]]) { yield* cut(x, y); if (isIced(k)) { const f = FOLK[k]; yield* go(f.x + 1.1, f.y + .3); TN.face = -1; if (G.act !== 'kat') { In.pick = 'kat'; yield* st(12); } while (isIced(k)) { TN.face = -1; yield* push('c', 'kat'); yield* wait(.55); } yield* wait(1); if (G.hot > 0 || G.heat > 1) { yield* push('c', 'mak'); yield* wait(.5); } } yield* visit(k); yield* until(() => Store.d.town.ate.includes(k) || Store.d.town.cookies === 9, 300); yield* wait(.5); }
    yield* cut(43, 47.2); Movie.say = 'kitchen'; yield* visit('bino'); yield* until(() => sk('sight'), 4000); Movie.say = ''; yield* wait(.8); }],
  ['Jupiter', 'Through the freezer, to a small king', function* () { yield* gate('l3', 30.4, 40.6); yield* stage('l3', run_l3); yield* stage('b3', run_b1); yield* homeAgain(); yield* build(); }],
  ['The rainbow', 'Bino’s secret, seven colors, and one minivan', function* () { Movie.say = 'LAST time'; yield* visit('bino', [43, 47.2]); yield* until(() => Store.d.truth, 4000); Movie.say = ''; yield* visit('heim', [26.4, 26.4]); yield* until(() => G.mode === 'mini', 4000); yield* run_mini(); yield* until(() => here() && Store.d.road, 3000); yield* wait(1); yield* cut(30.4, 39.6, () => { TN.van = { x: 32.6 * T, y: 39 * T, face: -1, view: 's' }; G.act = 'mak'; }); yield* go(31.4, 39.8); yield* push('j'); yield* until(() => TN.drive, 60); yield* go(20.8, 32.7, { stop: () => TN.target?.v === 'Drive up!' && at(20.6, 32.4, 90) }); yield* push('j'); yield* until(() => G.mode === 'menu' || G.mode === 'plat', 9000); }],
  ['The Long Hallway', 'Everything you’ve learned, plus homework', function* () { if (G.mode !== 'menu' && G.mode !== 'plat') UI.openChapter(SI('f1')); yield* stage('f1', run_f1); yield* stage('b5', run_b5); yield* until(() => G.mode === 'scene', 4000); }],
  ['The end', 'One of them, anyway', function* () { if (G.mode !== 'scene') Story.stone(); yield* until(() => Movie.fin, 1e6); }],
];
const PICK = ['Go this way', 'We’re ready', 'Get on the goat', 'Measure it', 'watchtower', 'cocoa hall', 'dog park', 'golden apple', 'Kára gives him a hug', 'build a rainbow', 'got everything', 'just tired', 'Ask Bino what it cost', 'Ask the whole town', 'Second Breakfast', 'Comet', 'Extra Fizz', 'Deep Dreaming'];
window.Movie = {
  on: false, gen: null, i: 0, speed: 1, say: '', cuts: [], rel: 0, fin: 0, REEL,
  start(i = 0) { if (!this.on) { this.keep = JSON.stringify(Store.all); this.was = [Store.live, G.easy]; } this.on = true; this.cuts = []; this.speed = 1; document.documentElement.classList.add('film'); this.jump(i); },
  jump(i) { if (i >= REEL.length) return this.stop(); this.gen = null; UI.wipe(() => { UI.clean(); UI.only(null); this.setup(i); this.i = i; this.fin = 0; this.one = 0; this.say = ''; const id = this.want; this.want = ''; this.one = id ? 1 : 0; this.gen = id ? this.finale(id) : this.script(i); UI.film(id && ENDINGS.find(e => e.id === id).name); }); },
  *script(i) { for (; i < REEL.length; i++) { this.i = i; UI.film(); try { yield* REEL[i][2](); } catch (e) { this.cuts.push(REEL[i][0] + ': ' + e.message); this.jump(i + 1); return; } } },
  setup(i) { // the save you'd have by then
    Store.live = false; const d = Store.d = freshSlot('mak'), s = d.town; Object.assign(d, { lvl: 2, cans: 24, treats: 9, apples: 40, notes: 1, bath: 1 }); s.boots = true; G.easy = true; TN.sig = null; TN.p = null; TN.van = null; TN.back = null; TN.heard = null; TN.want = ''; TN.drive = false; TN.got = new Set(); TN.lk = null; G.act = 'mak'; G.t ||= 0; G.mode = 'menu'; G.over = false;
    if (i > 2) { d.phase = 1; d.hammer = 1; d.light = 1; s.feast = [1, 1, 1]; } if (i > 3) { d.ch.rubble = 1; d.route.rubble = 'l1'; d.build.rubble = 'tower'; d.track = 'solo'; s.met = [1]; } if (i > 4) { d.sk.fid = 1; s.goats = [0, 1, 2]; s.goatTale = 1; } if (i > 5) { d.ch.solo = 1; d.route.solo = 'd1'; d.build.solo = 'cocoa'; d.track = 'jupiter'; s.met = [1, 2]; } if (i > 6) { d.sk.ham = d.sk.sight = 1; s.wrong = [0, 1, 2]; s.cookies = 10; d.snack = 2; s.free = ['heim', 'norn']; } if (i > 7) { d.ch.jupiter = 1; d.route.jupiter = 'l3'; d.build.jupiter = 'park'; s.met = [1, 2, 3]; } if (i > 8) { d.truth = 1; d.road = 1; } if (i > 9) d.mercy = 1;
  },
  ending(id) { this.want = id; this.start(REEL.length - 1); },
  *finale(id) { if (id === 'count') Store.d.truth = 1; Scene.start('stone'); yield* wait(1); Story.end(id); yield* until(() => Movie.fin, 1e6); },
  stop() { if (!this.on) return; this.on = false; this.gen = null; document.documentElement.classList.remove('film'); Store.all = JSON.parse(this.keep); Store.live = this.was[0]; Store.d = Store.all.slots[Store.all.cur] || freshSlot(); G.easy = Store.d.easy; TN.sig = null; TN.p = null; TN.got = new Set(); TN.van = null; G.mode = 'menu'; UI.film(); const b = this.one; WAG.home(); if (b) setTimeout(() => UI.book(), window.WAGTEST ? 0 : 320); },
  step() { const g = this.gen; if (g && g.next().done && this.gen === g) { this.gen = null; if (this.on && !this.fin) this.stop(); } },
  choose(L) { for (const w of [this.say, ...PICK]) if (w) { const i = L.findIndex(c => c[0].includes(w) && !c[2]); if (i >= 0) return i; } return 0; },
};
}
