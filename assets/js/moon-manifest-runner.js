(()=>{"use strict";
 const surface=document.getElementById('moon-manifest-surface');
 if(!surface||surface.querySelector('.manifest-runner'))return;
 const rows=[...surface.querySelectorAll('.manifest-line')];if(rows.length!==3)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const ns='http://www.w3.org/2000/svg';
 const el=(tag,attrs={},parent)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(parent)parent.append(n);return n};
 // Keep the actual punctuation in the document; only its visual opacity is animated.
 const glyphs=rows.slice(0,2).map((row,i)=>{
   const span=row.querySelector('[data-manifest-copy]');if(!span)return null;
   const text=span.textContent,match=text.match(i===0?/([\uFF0C,])$/u:/([\u3002.])$/u);if(!match)return null;
   const marker=document.createElement('span');marker.className='manifest-punctuation';marker.textContent=match[0];span.textContent=text.slice(0,-match[0].length);span.append(marker);return marker;
 });
 const showGlyphs=(a=1,b=1)=>glyphs.forEach((n,i)=>{if(n)n.style.opacity=String(i?b:a)});
 // Inline text runs preserve the original layout, readable text and punctuation anchors.
 const copyRuns=rows.slice(0,2).map((row,i)=>{
   const span=row.querySelector('[data-manifest-copy]');if(!span)return [];
   const mark=glyphs[i],text=mark?span.textContent.slice(0,-mark.textContent.length):span.textContent;
   const chars=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter('zh',{granularity:'grapheme'}).segment(text)].map(v=>v.segment):Array.from(text);
   const frag=document.createDocumentFragment(),nodes=chars.map(char=>{const n=document.createElement('span');n.className='manifest-letter';n.textContent=char;frag.append(n);return n});
   span.replaceChildren(frag);if(mark)span.append(mark);return nodes;
 });
 const notes=rows[2].querySelector('[data-manifest-copy]');
 const opacity=(n,value)=>{if(!n)return;const v=String(Math.round(value*1000)/1000);if(n.style.opacity!==v)n.style.opacity=v};
 const showCopy=(first=1,second=1,third=1,out=1)=>{
   for(const [i,nodes] of copyRuns.entries()){
     const progress=i?second:first;
     nodes.forEach((n,j)=>opacity(n,out*smooth((progress*(nodes.length+1.6)-j)/2.6)));
   }
   opacity(notes,third*out);
 };
 const restoreCopy=()=>{showCopy();showGlyphs()};
 const anchors=rows.map(row=>['left','right'].map(edge=>{const n=document.createElement('i');n.className='manifest-run-anchor';n.dataset.edge=edge;n.setAttribute('aria-hidden','true');row.append(n);return n}));
 const cardCorners=row=>['tl','tr','br','bl'].map(where=>{const n=document.createElement('i');n.setAttribute('aria-hidden','true');n.style.cssText='position:absolute;pointer-events:none;width:0;height:0;'+(where[0]==='t'?'top:0;':'bottom:0;')+(where[1]==='l'?'left:0;':'right:0;');row.append(n);return n});
 const corners=cardCorners(rows[1]),thirdCorners=cardCorners(rows[2]);
 const svg=el('svg',{class:'manifest-runner','aria-hidden':'true',focusable:'false',preserveAspectRatio:'none'},surface);
 let doors=[0].map(()=>{const g=el('g',{class:'runner-door'},svg);const light=el('rect',{x:-8,y:-29,width:16,height:29,rx:1.5,fill:'currentColor',opacity:.09,stroke:'none'},g);el('path',{d:'M-9 0V-30H9V0 M-11 0H11'},g);const leaf=el('path',{class:'runner-door-leaf',d:'M-8 -29H8V0H-8Z'},g);const knob=el('circle',{cx:4,cy:-14,r:1,fill:'currentColor',stroke:'none'},g);return {g,leaf,knob,light}});
 const trailLayer=el('g',{},svg),trail=el('g',{class:'runner-trail',opacity:0},trailLayer), trailPaths=[el('path',{d:'M-14 -13H-5'},trail),el('path',{d:'M-17 -7H-6'},trail)];
 // The two simple props use the same ink, with subtle wheels and ball seams.
 const board=el('g',{class:'runner-board','opacity':0},svg);
 const deck=el('path',{d:'M-15 -3Q-13 0 0 0T15 -3',fill:'none',stroke:'currentColor','stroke-width':2.5,'stroke-linecap':'round'},board);
 const wheels=el('g',{fill:'currentColor'},board);el('circle',{cx:-8,cy:3,r:2.4},wheels);el('circle',{cx:8,cy:3,r:2.4},wheels);
 // Small, short-lived friction sparks trail behind the rear wheel during the brake.
 const sparks=el('g',{class:'runner-brake-sparks',opacity:0,'stroke-linecap':'round',fill:'none'},svg);
 const sparkPaths=Array.from({length:3},(_,i)=>el('path',{'stroke-width':i===0?1.65:1.15,'stroke-linejoin':'round'},sparks));
 const sparkDots=Array.from({length:3},(_,i)=>el('circle',{r:i===0?1.05:.75,stroke:'none'},sparks));
 const curl=el('path',{d:'M-2 -3C3 -4 4 2 0 4L-3 7Q1 3 -2 2Z',fill:'currentColor',opacity:0},board);
 const ball=el('g',{class:'runner-ball',opacity:0},svg);
 const ballShell=el('circle',{r:5.2,fill:'currentColor','stroke':'currentColor','stroke-width':1.2},ball);
 const seam=el('path',{d:'M-5 0L-1 -3L3 -2L4 2L0 5M-1 -3L0 0L3 -2M0 0L4 2',stroke:'var(--mf,#f3efff)','stroke-width':.8,fill:'none','stroke-linecap':'round'},ball);
 const defs=el('defs',{},svg);const mask=el('mask',{id:'manifest-run-behind',maskUnits:'userSpaceOnUse',x:0,y:0,width:'100%',height:'100%'},defs);
 const maskGround=el('rect',{x:0,y:0,width:'100%',height:'100%',fill:'white'},mask);
 const occluder=el('polygon',{fill:'black'},mask);
 const thirdOccluder=el('polygon',{fill:'black',opacity:0},mask);
 // A small touch-ring reads as contact, rather than a decorative flash.
 const tapCue=el('g',{class:'runner-tap-cue',opacity:0,fill:'none',stroke:'currentColor','stroke-width':1.25,'stroke-linecap':'round'},svg);
 el('path',{d:'M-7 -2Q-9 -7 -4 -10 M6 -3Q9 -6 7 -9'},tapCue);
 const heroRing=el('circle',{r:5,opacity:0,'stroke-width':1.6},tapCue);
 const heroStar=el('path',{d:'M0 -14V-8 M0 8V14 M-14 0H-8 M8 0H14 M-9 -9L-5 -5 M9 -9L5 -5',opacity:0,'stroke-width':1.5},tapCue);
 const personLayer=el('g',{},svg);const person=el('g',{class:'runner-lined'},personLayer);
 const torso=el('path',{},person),head=el('circle',{r:4.6,fill:'currentColor',stroke:'none'},person);
 const eye=el('circle',{r:.9,fill:'var(--mf,#f3efff)',stroke:'none'},person);
 const armBack=el('path',{},person),legBack=el('path',{},person),armFront=el('path',{},person),legFront=el('path',{},person);
 const shadow=el('ellipse',{rx:10,ry:1.3,fill:'currentColor',opacity:.18},personLayer);
 function L(a,b,t){return a+(b-a)*t}const clamp=t=>Math.max(0,Math.min(1,t)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)},mix=(a,b,t)=>({x:L(a.x,b.x,t),y:L(a.y,b.y,t)});
 const line=(p,q,r)=>'M'+p[0]+' '+p[1]+'L'+q[0]+' '+q[1]+'L'+r[0]+' '+r[1];
 function pose(kind,phase,dir,reach=19,tilt=0,exitBlend=1){
   let lean=0,hip=[0,-15],shoulder=[0,-27],a1,a2,b1,b2;
   if(kind==='run'||kind==='dash'){
    lean=3;hip=[0,-15];shoulder=[3,-27];
    let k=Math.sin(phase),j=Math.cos(phase),front=Math.max(0,j),back=Math.max(0,-j);
    a1=[[-6*k,-7-4*front],[-10*k,-2-6*front]];a2=[[6*k,-7-4*back],[10*k,-2-6*back]];
    b1=[[3-7*k,-21],[3-10*k,-16]];b2=[[3+7*k,-21],[3+10*k,-16]];
    if(kind==='dash'){
      const f=smooth(exitBlend),blend=(a,b)=>[L(a[0],b[0],f),L(a[1],b[1],f)];
      hip=blend([-2,-12],hip);shoulder=blend([7,-19],shoulder);
      a1=[[11,-6],[15,0]].map((v,i)=>blend(v,a1[i]));a2=[[-10,-5],[-15,0]].map((v,i)=>blend(v,a2[i]));
      b1=[[12,-10],[14,-4]].map((v,i)=>blend(v,b1[i]));b2=[[-2,-13],[-8,-10]].map((v,i)=>blend(v,b2[i]));
    }
   }else if(kind==='starter'||kind==='tap'){
    // The crouch follows the final volley without a limb snap. The forehand
    // stays close to the card; a deliberate tap leads to the launch.
    const f=kind==='starter'?smooth(phase):1,touch=kind==='tap'?Math.pow(Math.sin(Math.PI*clamp(phase)),2):0;
    const blend=(a,b)=>[L(a[0],b[0],f),L(a[1],b[1],f)];
    hip=blend([0,-15],[-2,-12]);shoulder=blend([0,-27],[7,-19]);
    a1=[[3,-8],[5,0]].map((v,i)=>blend(v,[[11,-6],[15,0]][i]));a2=[[-3,-7],[-4,0]].map((v,i)=>blend(v,[[-10,-5],[-15,0]][i]));
    b1=[[4,-20],[9,-17]].map((v,i)=>blend(v,[[12,-10+2*touch],[14,-4+4*touch]][i]));
    b2=[[-5,-20],[-9,-17]].map((v,i)=>blend(v,[[-2,-13],[-8,-10]][i]));
   }else if(kind==='skate'||kind==='brake'||kind==='boardjump'){
    const brake=clamp(tilt/26),jump=kind==='boardjump'?Math.sin(Math.PI*clamp(phase)):0;
    hip=[-3*brake,-12-2*jump];shoulder=[-5-5*brake,-25+2*brake-2*jump];
    // Follow the tilted deck with both feet; the rear wheel is the pivot.
    const q=tilt*Math.PI/180,foot=x=>{const bx=x*dir-8,by=-6;return [(8+bx*Math.cos(q)-by*Math.sin(q))*dir,6+bx*Math.sin(q)+by*Math.cos(q)]};
    const f1=foot(9),f2=foot(-9);
    a1=[[8-3*brake,-7-2*jump],f1];a2=[[-8,-7-2*jump],f2];
    b1=[[2,-19],[14,-22-4*jump]];b2=[[-12,-20],[-19,-25-3*jump]];
   }else if(kind==='carry'){
    hip=[0,-15];shoulder=[2,-27];a1=[[7,-7],[9,-1]];a2=[[-5,-7],[-7,-1]];b1=[[9,-21],[12,-17]];b2=[[3,-20],[11,-17]];
   }else if(kind==='flipcarry'){
    hip=[0,-14];shoulder=[2,-25];a1=[[8,-10],[5,-19]];a2=[[-7,-10],[-4,-19]];b1=[[8,-20],[11,-17]];b2=[[3,-20],[11,-17]];
   }else if(kind==='windup'||kind==='strike'||kind==='follow'){
    const f=smooth(phase),back=kind==='windup'?f:kind==='strike'?1-f:0;
    const hit=kind==='strike'?f:kind==='follow'?1-f:0;
    hip=[0,-15];shoulder=[-6*back+4*hit,-27];
    a1=[[L(3,-9,back)+hit*reach*.45,-8-hit*2],[L(5,-17,back)+hit*(reach-5),L(0,-14,back)-hit*12]];
    a2=[[-3,-7],[-4,0]];
    b1=[[4+10*back,-20],[9+7*back,-17+4*hit]];
    b2=[[-5-9*back,-20],[-9-9*back,-17-4*hit]];
   }else if(kind==='kick'||kind==='dribblekick'){
    hip=[0,-14];shoulder=[-2,-28];a1=[[11,-8],[22,-10]];a2=[[-5,-7],[-6,0]];b1=[[0,-21],[10,-22]];b2=[[-10,-23],[-13,-19]];
   }else if(kind==='peek'){
    hip=[0,-13];shoulder=[7,-24];a1=[[4,-6],[6,0]];a2=[[-3,-6],[-6,0]];b1=[[13,-18],[16,-13]];b2=[[2,-18],[4,-13]];
   }else if(kind==='look'){
    hip=[0,-15];shoulder=[0,-27];a1=[[3,-7],[5,0]];a2=[[-3,-7],[-5,0]];b1=[[6,-24],[8,-31]];b2=[[-4,-20],[-5,-16]];
   }else if(kind==='slide'){
    hip=[-2,-10];shoulder=[-9,-20];a1=[[7,-5],[15,-2]];a2=[[5,-9],[12,-6]];b1=[[-14,-12],[-3,-7]];b2=[[-8,-9],[4,-6]];
   }else if(kind==='jump'){
    hip=[0,-16];shoulder=[3,-27];a1=[[9,-10],[15,-16]];a2=[[-9,-9],[-13,-2]];b1=[[8,-32],[13,-34]];b2=[[-5,-25],[-10,-31]];
   }else if(kind==='land'){
    hip=[0,-11];shoulder=[5,-21];a1=[[6,-6],[10,0]];a2=[[-5,-5],[-8,0]];b1=[[12,-17],[18,-16]];b2=[[-3,-17],[-9,-18]];
   }else{
    a1=[[3,-7],[4,0]];a2=[[-3,-7],[-4,0]];b1=[[5,-20],[7,-15]];b2=[[-5,-20],[-7,-15]];
   }
   torso.setAttribute('d','M'+shoulder.join(' ')+'L'+hip.join(' '));head.setAttribute('cx',shoulder[0]);head.setAttribute('cy',shoulder[1]-6.4);eye.setAttribute('cx',shoulder[0]+2.5);eye.setAttribute('cy',shoulder[1]-(kind==='peek'?4.7:7.8));
   [legFront,legBack].forEach((e,i)=>e.setAttribute('d',line(hip,...(i?a2:a1))));
   [armFront,armBack].forEach((e,i)=>e.setAttribute('d',line(shoulder,...(i?b2:b1))));
   armBack.setAttribute('opacity','.72');legBack.setAttribute('opacity','.72');
 }
 let frame=0,visible=false,start=0,geometry;
 function measure(){
   const s=surface.getBoundingClientRect(),w=surface.clientWidth,h=surface.clientHeight;if(w<1||h<1)return null;
   const scale=Math.max(.72,Math.min(1.08,w/780)),relative=n=>{const a=n.getBoundingClientRect();return{x:a.left-s.left,y:a.top-s.top}};
   svg.setAttribute('viewBox','0 0 '+w+' '+h);
   const [a,b,c]=anchors.map(pair=>pair.map(relative));
   const at=(row,t)=>mix(row[0],row[1],t);
   const poly=corners.map(relative),thirdPoly=thirdCorners.map(relative);
   // Edge distances are in actual rendered pixels, not fractional card widths.
   const inset=(row,dist,fromRight=false)=>at(row,clamp(fromRight?1-dist/Math.max(1,row[1].x-row[0].x):dist/Math.max(1,row[1].x-row[0].x)));
   const door1=inset(a,24*scale,true),exit=inset(a,43*scale,true);
   // Find the midpoint of the visible top edge of the third card, outside the second.
   const exposedLeft=Math.max(c[0].x,poly[1].x,poly[2].x);
   const exposedWidth=Math.max(0,c[1].x-exposedLeft);
   const land=at(c,clamp((exposedLeft+exposedWidth*.56-c[0].x)/Math.max(1,c[1].x-c[0].x)));
   const kickDistance=Math.max(5,Math.min(19,(exposedWidth*.56-5)/scale));
   mask.setAttribute('width',w);mask.setAttribute('height',h);maskGround.setAttribute('width',w);maskGround.setAttribute('height',h);occluder.setAttribute('points',poly.map(p=>p.x+','+p.y).join(' '));thirdOccluder.setAttribute('points',thirdPoly.map(p=>p.x+','+p.y).join(' '));
   const dashEnd=at(c,.43),secondEdge=Math.max(poly[1].x,poly[2].x);const target=(n,fallback)=>{if(!n)return fallback;const r=n.getBoundingClientRect();return{x:r.left-s.left+r.width*.38,y:r.top-s.top+r.height*.76}};
   return {scale,door1,exit,slideEdge:inset(a,8*scale),secondStart:inset(b,12*scale),runEnd:inset(b,10*scale,true),ballEdge:inset(b,4*scale,true),land,kickDistance,dashEnd,secondEdge,hide:{x:dashEnd.x,y:dashEnd.y+40*scale},comma:target(glyphs[0],at(a,.70)),period:target(glyphs[1],at(b,.60))};
 }
 const setDoor=(d,p,k,s)=>{d.g.setAttribute('transform','translate('+p.x+' '+p.y+') scale('+s+')');const x=L(8,-2,smooth(k)),y=L(-29,-25,smooth(k));d.leaf.setAttribute('d','M-8 -29L'+x+' '+y+'V'+L(0,-3,smooth(k))+'L-8 0Z');d.knob.setAttribute('cx',L(4,-4,smooth(k)));d.light.setAttribute('opacity',String(.09+.16*k))};
 let progLast='';
 function tick(now){
   frame=0;if(!visible||document.hidden||reduced.matches)return;
   const defaultLayout=Number(surface.dataset.progress||0)<.045&&!surface.hasAttribute('data-flat');
   svg.toggleAttribute('data-paused',!defaultLayout);
   if(!defaultLayout){start=0;geometry=null;rows.forEach(row=>row.style.translate='');tapCue.setAttribute('opacity','0');restoreCopy()}
   else{
     if(!start)start=now;
     if(!geometry)geometry=measure();
     if(geometry){
      const g=geometry,s=g.scale,t=((now-start)/1000)%16.78;let pos,kind='idle',dir=-1,alpha=1,op1=0,doorAlpha=1,turn=0,behind=false,actionProgress=0,boardP=null,boardK=1,boardRot=0,boardMorph=0,ballP=null,ballK=1,ballMorph=0,ballRot=0,sparkStrength=0,skateDistance=0,tapStrength=0,boardShake=0,exitBlend=1,behindThird=false;
      const segment=(a,b,lo,hi,kindName,ease=smooth)=>{let k=clamp((t-lo)/(hi-lo));kind=kindName;return mix(a,b,ease(k))};
      const arc=(a,b,k,h)=>{const v=mix(a,b,k);v.y-=Math.sin(Math.PI*k)*h;return v};
      const offset=(p,x,y,d=dir,rot=0)=>{let q=rot*Math.PI/180,rx=x*Math.cos(q)-(y+17)*Math.sin(q),ry=x*Math.sin(q)+(y+17)*Math.cos(q)-17;return{x:p.x+rx*s*d,y:p.y+ry*s}};
      const lift=(p,y)=>({x:p.x,y:p.y+y*s});
      let commaShow=0,periodShow=0;
      if(t<.55){pos=g.door1;op1=smooth(t/.55);doorAlpha=smooth(t/.18);alpha=0}
      else if(t<1.10){pos=segment(g.door1,g.exit,.55,1.10,'run');op1=1;alpha=smooth((t-.55)/.18)}
      else if(t<1.90){pos=g.exit;kind='look';dir=t<1.50?1:-1;op1=1-smooth((t-1.10)/.28);doorAlpha=1-smooth((t-1.10)/.38)}
      else if(t<2.42){pos=g.exit;kind='land';dir=-1;doorAlpha=0;let k=smooth((t-1.90)/.52);boardP=offset(pos,L(8,0,k),L(-20,0,k));boardK=L(.12,1,k);boardRot=L(-70,0,k)}
      else if(t<3.74){
        // Start braking slightly earlier: the final 42% of travel.
        // The two curves meet at the same peak velocity and end at zero.
        const k=clamp((t-2.42)/1.25),cut=.58;
        skateDistance=k<=cut?k*k/cut:1-(1-k)*(1-k)/(1-cut);
        const braking=clamp((k-cut)/(1-cut));
        pos=mix(g.exit,g.slideEdge,skateDistance);kind=k<cut?'skate':'brake';dir=-1;doorAlpha=0;boardP=pos;
        boardRot=26*smooth(braking/.38);
        sparkStrength=k<cut||k>=1?0:smooth(braking/.08)*(1-smooth((braking-.52)/.48));
      }
      else if(t<4.40){
        let k=clamp((t-3.74)/.66);pos=arc(g.slideEdge,g.secondStart,k,20*s);
        kind='boardjump';dir=-1;doorAlpha=0;boardP=pos;
        boardRot=26*(1-smooth(k/.60))-8*Math.sin(Math.PI*k);
        actionProgress=k;skateDistance=1;
      }
      else if(t<4.64){pos=g.secondStart;kind='land';dir=1;doorAlpha=0;boardP=pos}
      else if(t<5.40){pos=g.secondStart;kind='carry';dir=1;doorAlpha=0;let k=clamp((t-4.64)/.76);boardP=arc(g.secondStart,g.comma,smooth(k),36*s);boardRot=300*k;boardK=L(1,.55,smooth(k));boardMorph=smooth((k-.70)/.30);commaShow=smooth((k-.84)/.16)}
      else if(t<5.72){pos=g.secondStart;kind='carry';dir=1;doorAlpha=0;commaShow=1;let k=smooth((t-5.40)/.32);ballP=offset(pos,L(10,18,k),L(-17,-6,k));ballK=L(.2,1,k)}
      else if(t<8.42){
        // Two moving touches. Velocity stays positive at both ends of each
        // polynomial; the next kick accelerates the already rolling ball.
        const total=clamp((t-5.72)/2.70)*2,n=Math.min(1,Math.floor(total)),u=total-n;
        const a=mix(g.secondStart,g.runEnd,n/2),b=mix(g.secondStart,g.runEnd,(n+1)/2);
        const contact=p=>offset(p,18,-6,1),origin=contact(g.secondStart);
        const ba=contact(a),bb=n===1?lift(mix(g.runEnd,g.ballEdge,.2),-6):contact(b);
        const roll=u*(1.38-.38*u),catchup=roll-.19*Math.sin(Math.PI*u);
        pos=mix(a,b,catchup);kind=u<.12?'dribblekick':'run';dir=1;doorAlpha=0;commaShow=1;
        ballP=mix(ba,bb,roll);ballRot=(ballP.x-origin.x)*180/(Math.PI*5.2*s);
      }
      else if(t<8.97){
        pos=g.runEnd;kind='peek';dir=1;doorAlpha=0;commaShow=1;
        let k=clamp((t-8.42)/.55);ballP=lift(mix(g.runEnd,g.ballEdge,L(.2,1,k)),-6);
        ballRot=(ballP.x-offset(g.secondStart,18,-6,1).x)*180/(Math.PI*5.2*s);
      }
      else if(t<9.32){pos=g.runEnd;kind='carry';dir=1;doorAlpha=0;commaShow=1;let k=smooth((t-8.97)/.35);ballP=mix(lift(g.ballEdge,-6),offset(pos,11,-17),k);ballRot=L((g.ballEdge.x-offset(g.secondStart,18,-6,1).x)*180/(Math.PI*5.2*s),0,k)}
      else if(t<10.30){let k=clamp((t-9.32)/.98);pos=arc(g.runEnd,g.land,k,36*s);kind='flipcarry';dir=1;turn=360*smooth(k);doorAlpha=0;commaShow=1;ballP=offset(pos,11,-17,dir,turn)}
      // The final volley is the highlight: raise the ball, wind up the leg,
      // make contact in the air, then follow through as it arcs into the period.
      else if(t<10.64){pos=g.land;kind='carry';dir=-1;doorAlpha=0;commaShow=1;
        let k=smooth((t-10.30)/.34);ballP=mix(offset(pos,11,-17,1),offset(pos,Math.min(11,g.kickDistance),-23,-1),k)}
      else if(t<11.18){pos=g.land;kind='windup';dir=-1;doorAlpha=0;commaShow=1;
        actionProgress=clamp((t-10.64)/.54);
        let k=clamp((t-10.64)/.72);ballP=arc(offset(pos,Math.min(11,g.kickDistance),-23),offset(pos,g.kickDistance,-12),k,15*s)}
      else if(t<11.36){pos=g.land;kind='strike';dir=-1;doorAlpha=0;commaShow=1;
        actionProgress=clamp((t-11.18)/.18);
        let k=clamp((t-10.64)/.72);ballP=arc(offset(pos,Math.min(11,g.kickDistance),-23),offset(pos,g.kickDistance,-12),k,15*s)}
      else if(t<12.62){let k=clamp((t-11.36)/1.26),travel=1-Math.pow(1-k,1.55);
        // Keep the original ball flight and punctuation morph; the runner
        // finishes the kick at the third strip and watches the ball arrive.
        pos=g.land;dir=-1;doorAlpha=0;commaShow=1;
        if(t<11.68){kind='follow';actionProgress=clamp((t-11.36)/.32)}
        else{kind='starter';actionProgress=clamp((t-11.68)/.76)}
        ballP=arc(offset(g.land,g.kickDistance,-12,-1),g.period,travel,54*s);ballK=L(1,.68,smooth(k));
        ballRot=680*travel;ballMorph=smooth((k-.74)/.26);periodShow=smooth((k-.84)/.16)}
      else if(t<13.32){
        pos=g.land;kind='tap';dir=-1;doorAlpha=0;commaShow=1;periodShow=1;
        actionProgress=clamp((t-12.62)/.70);
      }else if(t<13.82){
        pos=g.land;kind='starter';dir=-1;doorAlpha=0;commaShow=1;periodShow=1;actionProgress=1;
      }else if(t<14.92){
        const k=clamp((t-13.82)/1.10),speed=Math.pow(k,1.55),drop=smooth((k-.58)/.42);
        pos=mix(g.land,g.dashEnd,speed);pos.y+=40*s*drop;
        kind='dash';dir=-1;doorAlpha=0;commaShow=1;periodShow=1;
        exitBlend=clamp(k/.24);behind=true;behindThird=true;
        // The entire silhouette and motion lines disappear at the second card's
        // edge. Never let a rear limb, shadow or streak reappear under a strip.
        const edgeSpan=Math.max(1,Math.min(22*s,g.land.x-g.secondEdge));
        const edgeFade=smooth((pos.x-g.secondEdge)/edgeSpan);
        alpha=Math.min(edgeFade,1-smooth((k-.77)/.23));
      }else{pos=g.hide;alpha=0;doorAlpha=0;behind=true;behindThird=true;commaShow=1;periodShow=1}
      // One decisive tap makes the strip shiver and releases its words.
      const touch2=t-12.97;
      const pulse=q=>q>=0&&q<.38?1-smooth(q/.38):0;
      tapStrength=pulse(touch2);
      const hero=touch2>=0&&touch2<.54?1-smooth(touch2/.54):0;
      heroRing.setAttribute('r',String(5+15*(1-hero)));
      heroRing.setAttribute('opacity',String(hero*.8));
      heroStar.setAttribute('opacity',String(hero*.85));
      heroStar.setAttribute('transform','scale('+(.8+.42*(1-hero))+')');
      const shiver=(q,amount)=>q>=0&&q<.46?Math.sin(q*37)*Math.exp(-q*8)*amount*s:0;
      boardShake=shiver(touch2,6.4);
      // The impact travels through the stacked strips with quickly decaying amplitude.
      const resonance=[shiver(touch2-.042,.85),shiver(touch2-.022,2.25),boardShake];
      rows.forEach((row,i)=>{const q=resonance[i];row.style.translate=Math.abs(q)>.02?q.toFixed(2)+'px '+(-Math.abs(q)*.28).toFixed(2)+'px':''});
      svg.dataset.resonance=resonance.map(v=>v.toFixed(2)).join(',');
      tapCue.setAttribute('transform','translate('+(g.land.x-14*s)+' '+g.land.y+') scale('+s*(1+.25*(1-tapStrength))+')');
      tapCue.setAttribute('opacity',String(Math.max(tapStrength*.72,hero)));
      // At the exact target, crossfade the prop into the original typographic glyph.
      const first=clamp((t-2.42)/1.98),second=clamp((t-5.72)/2.70),third=smooth((t-13.12)/.69);
      // Complete the sentence before gently clearing it for the next performance.
      const textOut=1-smooth((t-16.28)/.50);
      showCopy(first,second,third,textOut);
      showGlyphs((glyphs[0]?commaShow:1)*textOut,(glyphs[1]?periodShow:1)*textOut);
      svg.dataset.copyFirst=String(first.toFixed(3));svg.dataset.copySecond=String(second.toFixed(3));svg.dataset.copyNotes=String(third.toFixed(3));svg.dataset.copyOut=String(textOut.toFixed(3));
      if(boardP){board.setAttribute('transform','translate('+boardP.x+' '+(boardP.y-3*s)+') scale('+s*boardK+') rotate('+boardRot+(['brake','boardjump'].includes(kind)?' 8 3':'')+')');board.setAttribute('opacity',String(1-commaShow));deck.setAttribute('opacity',String(1-boardMorph));wheels.setAttribute('opacity',String(1-boardMorph));curl.setAttribute('opacity',String(boardMorph));}else board.setAttribute('opacity','0');
      // Contact is beneath the anchored right/rear wheel. Bright short
      // streaks leave that point, with a few small cooling particles.
      sparks.setAttribute('transform','translate('+(pos.x+8*s)+' '+(pos.y+.4*s)+') scale('+s+')');
      sparks.setAttribute('opacity',String(sparkStrength.toFixed(3)));
      if(sparkStrength>0){
        const moon=document.documentElement.dataset.studioMode==='moon';
        const hot=moon?'#f4b668':'#c96a20',warm=moon?'#e6a052':'#aa6428';
        sparkPaths.forEach((path,i)=>{
          const v=(t*13+i*.19)%1,spread=1.35+i*1.05,length=4.5+i*1.25;
          const x=i===0?0:1.5+v*(3.5+i*1.1),y=i===0?0:-v*spread;
          const endX=x+length*(.65+.35*(1-v)),endY=y-spread*(.65+.35*(1-v));
          path.setAttribute('d','M'+x+' '+y+'Q'+(x+length*.52)+' '+(y-spread*.25)+' '+endX+' '+endY);
          path.setAttribute('stroke',i%2?warm:hot);
          path.setAttribute('opacity',String(i===0?.86:(1-v)*.72));
        });
        sparkDots.forEach((dot,i)=>{
          const v=(t*9+i*.173)%1,x=2.5+v*(8+i*1.35),y=-v*(2+i*.7);
          dot.setAttribute('cx',x);dot.setAttribute('cy',y);
          dot.setAttribute('fill',i%2?warm:hot);dot.setAttribute('opacity',String((1-v)*.73));
        });
      }
      svg.dataset.skateDistance=String(skateDistance.toFixed(4));
      svg.dataset.boardTilt=String(boardRot.toFixed(2));
      svg.dataset.sparks=String(sparkStrength.toFixed(3));
      if(ballP){ball.setAttribute('transform','translate('+ballP.x+' '+ballP.y+') scale('+s*ballK+') rotate('+ballRot+')');ball.setAttribute('opacity',String(1-periodShow));ballShell.setAttribute('fill-opacity',String(1-ballMorph));seam.setAttribute('opacity',String(1-ballMorph));}else ball.setAttribute('opacity','0');
      svg.dataset.phase=kind;svg.dataset.comma=String(commaShow.toFixed(2));svg.dataset.period=String(periodShow.toFixed(2));
      setDoor(doors[0],g.door1,op1,s);doors[0].g.setAttribute('opacity',String(doorAlpha));
      thirdOccluder.setAttribute('opacity',behindThird?'1':'0');
      if(behind){personLayer.setAttribute('mask','url(#manifest-run-behind)');trailLayer.setAttribute('mask','url(#manifest-run-behind)')}else{personLayer.removeAttribute('mask');trailLayer.removeAttribute('mask')}
      person.setAttribute('transform','translate('+pos.x+' '+(pos.y-(boardP&&t>=2.42&&t<4.64?6*s:0))+') scale('+(s*dir)+' '+s+') rotate('+turn+' 0 -17)');person.setAttribute('opacity',String(alpha));pose(kind,['windup','strike','follow','boardjump','starter','tap'].includes(kind)?actionProgress:t*20,dir,g.kickDistance,boardRot,exitBlend);
      shadow.setAttribute('transform','translate('+pos.x+' '+(pos.y+2)+') scale('+s+')');shadow.setAttribute('opacity',String(alpha*(['jump','boardjump'].includes(kind)?0:.18)));
      trail.setAttribute('transform','translate('+pos.x+' '+pos.y+') scale('+s*dir+' '+s+')');trail.style.opacity=kind==='skate'?String(.10+.22*Math.sqrt(skateDistance/.58)):kind==='dash'?String(.20*smooth(exitBlend)*alpha*smooth((pos.x-g.secondEdge)/(44*s))):'0';
      svg.dataset.tap=String(tapStrength.toFixed(3));svg.dataset.shake=String(boardShake.toFixed(2));svg.dataset.behindThird=String(behindThird);
     }
   }
   frame=requestAnimationFrame(tick);
 }
 function schedule(){rows.forEach(row=>row.style.translate='');tapCue.setAttribute('opacity','0');if(frame)cancelAnimationFrame(frame);frame=0;start=0;geometry=null;if(visible&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(tick);else{svg.setAttribute('data-paused','');restoreCopy()}}
 if('IntersectionObserver'in window){new IntersectionObserver(es=>{visible=es[0].isIntersecting;schedule()},{threshold:.08}).observe(surface)}else{visible=true;schedule()}
 if('ResizeObserver'in window)new ResizeObserver(()=>{geometry=null}).observe(surface);
 const mo=new MutationObserver(()=>{geometry=null});mo.observe(surface,{attributes:true,attributeFilter:['data-flat']});
 document.addEventListener('visibilitychange',schedule);reduced.addEventListener?.('change',schedule);
})();