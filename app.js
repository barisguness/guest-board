var D=window.__D,UP=window.__UP,cur='jm',map=document.getElementById('map'),base=document.getElementById('base'),tilesEl=document.getElementById('tiles'),pinsEl=document.getElementById('pins'),
plane=document.getElementById('plane'),ps=document.getElementById('ps'),pb=document.getElementById('pb'),card=document.getElementById('card');
var W=0,H=0,s=1,tx=0,ty=0,smin=1,smax=1,dpr=window.devicePixelRatio||1,dirty=false,sel=null,cache={},pinEls=[],labEls=[],small=null,CR=window.__CR;
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function size(){W=map.clientWidth||document.getElementById('app').clientWidth;var av=window.innerHeight-document.getElementById('top').offsetHeight-document.getElementById('legend').offsetHeight-(function(){var b=document.querySelector('.seg');return b&&getComputedStyle(b).position==='fixed'?b.offsetHeight+12:34;})();
H=Math.max(280,Math.min(Math.round(W*1.25),av));map.style.height=H+'px';plane.setAttribute('width',W);plane.setAttribute('height',H);}
function clamp(){var d=D[cur];s=Math.min(smax,Math.max(smin,s));tx=Math.min(0,Math.max(W-d.IW*s,tx));ty=Math.min(0,Math.max(H-d.IH*s,ty));}
function fit(){size();var d=D[cur];smin=Math.max(W/d.IW,H/d.IH);smax=Math.max(smin*3,1.1);s=smin;tx=(W-d.IW*s)/2;ty=(H-d.IH*s)/2;clamp();req();}
function req(){if(!dirty){dirty=true;requestAnimationFrame(render);}}
function render(){dirty=false;var d=D[cur];
base.style.transform='translate('+tx+'px,'+ty+'px) scale('+(s*d.IW/d.bw)+')';
var need=s*dpr,lv=need*4<=1.35?-1:(need*2<=1.35?1:0),want={};
if(lv>=0){var L=d.L[lv],ts=512*(lv?2:1),c0=Math.max(0,Math.floor(-tx/s/ts)),c1=Math.min(L.c-1,Math.floor((W-tx)/s/ts)),r0=Math.max(0,Math.floor(-ty/s/ts)),r1=Math.min(L.r-1,Math.floor((H-ty)/s/ts));
for(var r=r0;r<=r1;r++)for(var c=c0;c<=c1;c++){var key=cur+lv+'_'+r+'_'+c,im=cache[key];want[key]=1;
if(!im){im=new Image();im.decoding='async';im.alt='';im.src='data:image/jpeg;base64,'+L.t[r*L.c+c];cache[key]=im;}
var x0=Math.round(tx+c*ts*s),y0=Math.round(ty+r*ts*s),x1=Math.round(tx+Math.min((c+1)*ts,d.IW)*s),y1=Math.round(ty+Math.min((r+1)*ts,d.IH)*s);
im.style.transform='translate('+x0+'px,'+y0+'px)';im.style.width=(x1-x0+1)+'px';im.style.height=(y1-y0+1)+'px';if(im.parentNode!==tilesEl)tilesEl.appendChild(im);}}
var n=0;for(var k in cache){if(!want[k]){if(cache[k].parentNode)tilesEl.removeChild(cache[k]);if(++n>40){cache[k].src='';delete cache[k];}}}
var rp=Math.min(13,6.5*d.ku*s),sc=rp/13;if(small!==(rp<8)){small=rp<8;pinsEl.classList.toggle('small',small);}
for(var i=0;i<pinEls.length;i++){var v=d.villas[i];pinEls[i].style.transform='translate('+(tx+v.px*s-13)+'px,'+(ty+v.py*s-13)+'px) scale('+sc+')';
if(labEls[i])labEls[i].style.transform='translate('+Math.round(tx+v.px*s+13*sc+8)+'px,'+Math.round(ty+v.py*s-9)+'px)';}}
function zoomAt(f,px,py){var ux=(px-tx)/s,uy=(py-ty)/s;s=Math.min(smax,Math.max(smin,s*f));tx=px-ux*s;ty=py-uy*s;clamp();req();}
function load(k){cur=k;var d=D[k];for(var c in cache){if(cache[c].parentNode)tilesEl.removeChild(cache[c]);cache[c].src='';}cache={};
base.src='data:image/jpeg;base64,'+d.base;pinsEl.innerHTML='';pinEls=d.villas.map(function(v){var e=document.createElement('div');e.className='pin p-'+v.s+(v.cp?' comp':'');e.innerHTML='<b>'+esc(v.n)+'</b>';pinsEl.appendChild(e);return e;});
labEls=d.villas.map(function(v){if(!v.cp||v.cp==='COMP')return null;var e=document.createElement('div');e.className='cl';e.textContent=v.cp.split(' / ')[0].split(' & ')[0].split(' + ')[0];pinsEl.appendChild(e);return e;});
small=null;sel=null;closeCard();var t=d.stats;
document.getElementById('sub').textContent=d.name+' \u00b7 '+d.date+(t.pax?' \u00b7 '+t.pax+' guests':'')+(t.adr?' \u00b7 ADR $'+Math.round(t.adr).toLocaleString('en-US'):'');
var ul=document.getElementById('upl'),old=d.rts&&Date.now()-new Date(d.rts).getTime()>28*3600e3;ul.className='upl'+(old?' old':'');ul.textContent=old?'No new report since '+d.upd:'Updated '+(UP.up||UP.built)+(d.upd?' \u00b7 report '+d.upd:'');
var sh='<div class="st"><b>'+esc(t.occ)+'%</b><span>Occupancy</span></div><div class="st"><b>'+esc(t.inhouse)+'</b><span>Villas in use</span></div><div class="st"><b>'+esc(t.arr)+'</b><span>Arrivals</span></div><div class="st"><b>'+esc(t.dep)+'</b><span>Departures</span></div>',se=document.getElementById('stats');
se.innerHTML=d.nat?'<div class="sg">'+sh+'</div>'+donut(d.nat):sh;if(d.nat)se.querySelector('.dn').onclick=natCard;
document.getElementById('fc').innerHTML=d.fc.map(function(f,i){return '<div class="fd'+(i?'':' t')+'">'+esc(f.day+' '+f.d.split('-')[0])+'<b>'+esc(f.occ)+'%</b>'+esc(f.arr)+' in &middot; '+esc(f.dep)+' out<s><u style="width:'+Math.min(100,+f.occ||0)+'%"></u></s>'+(f.adr?'<i>$'+Math.round(f.adr).toLocaleString('en-US')+'</i>':'')+'</div>';}).join('');
document.getElementById('sp').innerHTML='&#9992; '+(d.ins.length?'In '+d.ins.map(esc).join(' &middot; '):'')+(d.ins.length&&d.outs.length?'<br>':'')+(d.outs.length?'Out '+d.outs.map(esc).join(' &middot; '):'')+(d.ins.length||d.outs.length?'':'No transfers listed');
document.querySelectorAll('.seg button').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-i')===k)});fit();}
var P={},rect=null,moved=false,lastTap=0,downAt=null;
function pos(e){return [e.clientX-rect.left,e.clientY-rect.top];}
map.addEventListener('pointerdown',function(e){if(e.target.closest('.zb'))return;map.setPointerCapture(e.pointerId);rect=map.getBoundingClientRect();P[e.pointerId]=pos(e);
if(Object.keys(P).length===1){moved=false;downAt=pos(e);}else moved=true;});
map.addEventListener('pointermove',function(e){if(!P[e.pointerId])return;var p=pos(e),ids=Object.keys(P);
if(ids.length===1){var o=P[e.pointerId];if(Math.abs(p[0]-downAt[0])+Math.abs(p[1]-downAt[1])>7)moved=true;if(moved){tx+=p[0]-o[0];ty+=p[1]-o[1];clamp();req();}P[e.pointerId]=p;}
else if(ids.length===2){var a=P[ids[0]],b=P[ids[1]],m0=[(a[0]+b[0])/2,(a[1]+b[1])/2],d0=Math.hypot(a[0]-b[0],a[1]-b[1]);P[e.pointerId]=p;a=P[ids[0]];b=P[ids[1]];
var m1=[(a[0]+b[0])/2,(a[1]+b[1])/2],d1=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d0>0){var ux=(m0[0]-tx)/s,uy=(m0[1]-ty)/s;s=Math.min(smax,Math.max(smin,s*d1/d0));tx=m1[0]-ux*s;ty=m1[1]-uy*s;clamp();req();}}});
function up(e){if(!P[e.pointerId])return;var p=pos(e);delete P[e.pointerId];if(moved||Object.keys(P).length)return;var t=Date.now();
if(t-lastTap<300){zoomAt(2.2,p[0],p[1]);lastTap=0;return;}lastTap=t;tap(p[0],p[1]);}
map.addEventListener('pointerup',up);map.addEventListener('pointercancel',function(e){delete P[e.pointerId];});
map.addEventListener('wheel',function(e){e.preventDefault();rect=map.getBoundingClientRect();var p=pos(e);zoomAt(e.deltaY<0?1.15:1/1.15,p[0],p[1]);},{passive:false});
function tap(x,y){var d=D[cur],best=-1,bd=1e9;d.villas.forEach(function(v,i){var q=Math.hypot(tx+v.px*s-x,ty+v.py*s-y);if(q<bd){bd=q;best=i;}});
if(best>=0&&bd<26)pick(best);else closeCard();}
function zbtn(id,f){var b=document.getElementById(id);b.addEventListener('click',function(){if(f)zoomAt(f,W/2,H/2);else fit();});}
zbtn('zi',1.6);zbtn('zo',1/1.6);zbtn('zr',0);
document.querySelectorAll('.seg button').forEach(function(b){b.onclick=function(){load(b.getAttribute('data-i'));};});
function closeCard(){card.classList.remove('open');if(sel)sel.classList.remove('sel');sel=null;}
document.getElementById('cx').onclick=closeCard;
function pick(i){var v=D[cur].villas[i];if(sel)sel.classList.remove('sel');sel=pinEls[i];sel.classList.add('sel');
var h=(v.cp?'<div class="ch">&#9733; COMP'+(v.gk?' &middot; G&uuml;rok':'')+'</div>':'')+'<h2>Villa '+v.n+'</h2><div class="vt">'+esc(v.type)+'</div>';
if(!v.g.length)h+='<span class="tag" style="background:#9aa5b1">EMPTY TONIGHT</span>';
v.g.forEach(function(x){h+='<span class="tag" style="background:'+x.c+'">'+esc(x.t)+'</span>'+(x.k?'<div><span class="ck">&#9733; '+esc(x.k)+'</span></div>':'')+'<div class="g1">'+x.n.map(esc).join('<br>')+'</div>'+x.d.map(function(l){return '<div class="g2">'+esc(l)+'</div>';}).join('');});
if(v.f.length)h+='<div class="vh">VILLA DETAILS</div><div class="vi">'+v.f.map(function(r){return '<div><span>'+esc(r[0])+'</span><b>'+esc(r[1])+'</b></div>';}).join('')+'</div>';
document.getElementById('cb').innerHTML=h;card.scrollTop=0;card.classList.add('open');}
/* guests by nationality (Barış, 18 Dec 2026): ring right of Departures, the biggest five + Other; tap = the full list.
   Colours go by rank in a fixed order checked for neighbours on this dark tile; every one has its code and share beside it. */
var NCD=['#338ced','#e76624','#00a888','#d28e05','#e24d8b'],NCL=['#257de0','#f47230','#00b894','#f2a600','#ee7fac'],NC=NCD,NO='#8fa3b3',RN=null;
/* light mode (sand) takes the light steps of the same hues; a light / dark switch while open redraws the island */
function ncSet(){var c=document.documentElement.classList,dk=!c.contains('pro')||c.contains('dark');NC=dk?NCD:NCL;NO=dk?'#8fa3b3':'#9aa3ab';}
if(window.matchMedia){var MQ=matchMedia('(prefers-color-scheme: dark)'),RR=function(){var e=document.getElementById('ev');if(e&&e.style.display==='block')return;load(cur);};if(MQ.addEventListener)MQ.addEventListener('change',RR);else if(MQ.addListener)MQ.addListener(RR);}
function n1(x){return Math.round(x*10)/10;}
function cname(c){if(c==='??')return 'Not in the report';try{RN=RN||new Intl.DisplayNames(['en'],{type:'region'});return RN.of(c)||c;}catch(e){return c;}}
function donut(nt){ncSet();var a=[],u=0,rn=0,rest=nt.mix.slice(5),at=0,sv='',lg='';
nt.mix.slice(0,5).forEach(function(m,i){var p=Math.round(100*m[1]/nt.n);u+=p;a.push({c:m[0],l:cname(m[0]),n:m[1],p:p,col:NC[i]});});
rest.forEach(function(m){rn+=m[1];});if(rn)a.push({c:'Other',l:rest.length+' other nationalities',n:rn,p:Math.max(0,100-u),col:NO});
var G=a.length>1?1.1:0;a.forEach(function(x){var f=100*x.n/nt.n,L=Math.max(.5,f-G);
sv+='<circle cx="21" cy="21" r="15.9155" fill="none" stroke="'+x.col+'" stroke-width="5" stroke-dasharray="'+L.toFixed(2)+' '+(100-L).toFixed(2)+'" stroke-dashoffset="'+(-(at+G/2)).toFixed(2)+'"><title>'+esc(x.l)+' &middot; '+esc(n1(x.n))+' guests &middot; '+x.p+'%</title></circle>';
at+=f;lg+='<div><i style="background:'+x.col+'"></i><b>'+esc(x.c)+'</b><span>'+x.p+'%</span></div>';});
return '<div class="dn" role="button" aria-label="Guests by nationality"><svg viewBox="0 0 42 42"><g transform="rotate(-90 21 21)">'+sv+'</g><text x="21" y="22.2" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fff">'+esc(Math.round(nt.n))+'</text><text x="21" y="27.8" text-anchor="middle" font-size="4.6" fill="#cfe0ec">guests</text></svg><div class="dl">'+lg+'</div></div>';}
function natCard(){ncSet();var d=D[cur],nt=d.nat;if(!nt)return;if(sel)sel.classList.remove('sel');sel=null;
var h='<h2>Guests by nationality</h2><div class="vt">'+esc(d.name)+' &middot; '+esc(d.date)+' &middot; '+esc(n1(nt.n))+' guests in house tonight</div><div class="g2">Adults and children, complimentary stays included.'+(nt.rep&&nt.rep!==nt.n?' The report total is '+esc(nt.rep)+' guests.':'')+'</div><div class="nl"><div class="nr nh"><i></i><b>NATIONALITY</b><span>GUESTS</span><u>SHARE</u></div>';
function row(m,col,cl){var p=100*m[1]/nt.n,nm=cname(m[0]);return '<div class="nr'+(cl||'')+'"><i style="background:'+col+'"></i><b>'+esc(nm)+(nm!==m[0]?'<em>'+esc(m[0])+'</em>':'')+'</b><span>'+esc(n1(m[1]))+'</span><u>'+(p<.5?'&lt;1':Math.round(p))+'%</u></div>';}
/* same groups as the ring: the biggest five, then Other with the nationalities it holds under it (Barış, 18 Dec 2026) */
var u=0;nt.mix.slice(0,5).forEach(function(m,i){u+=Math.round(100*m[1]/nt.n);h+=row(m,NC[i]);});var rest=nt.mix.slice(5),rn=0;rest.forEach(function(m){rn+=m[1];});
if(rest.length){h+='<div class="nr no"><i style="background:'+NO+'"></i><b>Other<em>'+rest.length+' nationalit'+(rest.length>1?'ies':'y')+'</em></b><span>'+esc(n1(rn))+'</span><u>'+Math.max(0,100-u)+'%</u></div>';rest.forEach(function(m){h+=row(m,NO,' ns');});}
document.getElementById('cb').innerHTML=h+'</div>';card.scrollTop=0;card.classList.add('open');}
/* seaplane: own small layer, the photo is never repainted by it */
function scr(x,y,z){var d=D[cur],R=d.rot*Math.PI/180,T=d.tilt,ZK=Math.cos(Math.asin(T)),vx=x*Math.cos(R)-y*Math.sin(R),vy=-(x*Math.sin(R)+y*Math.cos(R))*T-z*ZK;
return [tx+(vx-d.vb[0])*d.ku*s,ty+(vy-d.vb[1])*d.kv*s];}
function mat(hd,x,y,z){var d=D[cur],R=d.rot*Math.PI/180,T=d.tilt,c=Math.cos(hd),sn=Math.sin(hd),cr=Math.cos(R),sr=Math.sin(R),p=scr(x,y,z),kx=d.ku*s,ky=d.kv*s,g=Math.min(1.8,2.3/kx);
return 'matrix('+(g*(cr*c-sr*sn)*kx)+' '+(-g*T*(sr*c+cr*sn)*ky)+' '+(g*(cr*sn+sr*c)*kx)+' '+(g*T*(cr*c-sr*sn)*ky)+' '+p[0]+' '+p[1]+')';}
var CYC=42000,t0=performance.now(),seg=[0,.22,.36,.47,.56,.66];
function frame(t){var pa=D[cur].path,u=((t-t0)%CYC)/CYC;
if(u>.82){plane.style.display='none';}else{plane.style.display='';var tt=Math.min(u,.66),i=0;while(i<seg.length-2&&tt>seg[i+1])i++;
var f=(tt-seg[i])/(seg[i+1]-seg[i]);f=i>=3?1-Math.pow(1-f,2):f;var A=pa[i],B=pa[i+1],x=A[0]+(B[0]-A[0])*f,y=A[1]+(B[1]-A[1])*f,z=A[2]+(B[2]-A[2])*f,hd=Math.atan2(B[1]-A[1],B[0]-A[0]);
ps.setAttribute('transform',mat(hd,x+z*.15,y+z*.25,0));pb.setAttribute('transform',mat(hd,x,y,z));plane.style.opacity=u<.03?u/.03:(u>.78?(.82-u)/.04:1);}
requestAnimationFrame(frame);}
var CC={'in':'#0b6b3a','out':'#a44d00','stay':'#1a4f9c'};
function go(i,n){if(cur!==i)load(i);var k=-1;D[i].villas.forEach(function(v,j){if(v.n===n)k=j;});if(k>=0)pick(k);}
function band(){var h='';CR.forEach(function(r,j){if(r.w){h+='<div class="cw">&#9888; '+esc(r.w)+'</div>';return;}
h+='<div class="cr" data-j="'+j+'"><span class="cv">&#9733; '+r.i.toUpperCase()+' '+esc(r.lab)+'</span><span>'+(r.name?'<span class="cn">'+esc(r.name)+'</span> &middot; ':'')+'<span class="cs" style="color:'+CC[r.k]+'">'+esc(r.txt)+'</span></span></div>';});
var el=document.getElementById('comp');el.innerHTML=h;el.querySelectorAll('.cr').forEach(function(e){e.addEventListener('click',function(){var r=CR[+e.getAttribute('data-j')];go(r.i,r.n);});});}
band();requestAnimationFrame(frame);window.addEventListener('resize',function(){fit();});load('jm');
var hm=/^#(jm|jb)-(\d+)$/.exec(location.hash);if(hm)go(hm[1],+hm[2]);
