(()=>{"use strict";
 const surface=document.getElementById('moon-manifest-surface');
 if(!surface||surface.querySelector('.manifest-runner'))return;
 const rows=[...surface.querySelectorAll('.manifest-line')];if(rows.length!==3)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const ns='http://www.w3.org/2000/svg';
 const el=(tag,attrs={},parent)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(parent)parent.append(n);return n};
 const anchors=rows.map(row=>['left','right'].map(edge=>{const n=document.createElement('i');n.className='manifest-run-anchor';n.dataset.edge=edge;n.setAttribute('aria-hidden','true');row.append(n);return n}));
 const corners=['tl','tr','br','bl'].map((where,i)=>{const n=document.createElement('i');n.setAttribute('aria-hidden','true');n.style.cssText='position:absolute;pointer-events:none;width:0;height:0;'+(where[0]==='t'?'top:0;':'bottom:0;')+(where[1]==='l'?'left:0;':'right:0;');rows[1].append(n);return n});
 const svg=el('svg',{class:'manifest-runner','aria-hidden':'true',focusable:'false',preserveAspectRatio:'none'},surface);
 let doors=[0].map(()=>{const g=el('g',{class:'runner-door'},svg);const light=el('rect',{x:-8,y:-29,width:16,height:29,rx:1.5,fill:'currentColor',opacity:.09,stroke:'none'},g);el('path',{d:'M-9 0V-30H9V0 M-11 0H11'},g);const leaf=el('path',{class:'runner-door-leaf',d:'M-8 -29H8V0H-8Z'},g);const knob=el('circle',{cx:4,cy:-14,r:1,fill:'currentColor',stroke:'none'},g);return {g,leaf,knob,light}});
 const trail=el('g',{class:'runner-trail',opacity:0},svg), trailPaths=[el('path',{d:'M-14 -13H-5'},trail),el('path',{d:'M-17 -7H-6'},trail)];
 const defs=el('defs',{},svg);const mask=el('mask',{id:'manifest-run-behind',maskUnits:'userSpaceOnUse',x:0,y:0,width:'100%',height:'100%'},defs);
 const maskGround=el('rect',{x:0,y:0,width:'100%',height:'100%',fill:'white'},mask);
 const occluder=el('polygon',{fill:'black'},mask);
 const personLayer=el('g',{},svg);const person=el('g',{class:'runner-lined'},personLayer);
 const torso=el('path',{},person),head=el('circle',{r:4.6,fill:'currentColor',stroke:'none'},person);
 const armBack=el('path',{},person),legBack=el('path',{},person),armFront=el('path',{},person),legFront=el('path',{},person);
 const shadow=el('ellipse',{rx:10,ry:1.3,fill:'currentColor',opacity:.18},personLayer);
 function L(a,b,t){return a+(b-a)*t}const clamp=t=>Math.max(0,Math.min(1,t)),smooth=t=>{t=clamp(t);return t*t*(3-2*t)},mix=(a,b,t)=>({x:L(a.x,b.x,t),y:L(a.y,b.y,t)});
 const line=(p,q,r)=>'M'+p[0]+' '+p[1]+'L'+q[0]+' '+q[1]+'L'+r[0]+' '+r[1];
 function pose(kind,phase,dir){
   let lean=0,hip=[0,-15],shoulder=[0,-27],a1,a2,b1,b2;
   if(kind==='run'){
    lean=3;hip=[0,-15];shoulder=[3,-27];
    let k=Math.sin(phase),j=Math.cos(phase),front=Math.max(0,j),back=Math.max(0,-j);
    a1=[[-6*k,-7-4*front],[-10*k,-2-6*front]];a2=[[6*k,-7-4*back],[10*k,-2-6*back]];
    b1=[[3-7*k,-21],[3-10*k,-16]];b2=[[3+7*k,-21],[3+10*k,-16]];
   }else if(kind==='slide'){
    hip=[-2,-10];shoulder=[-9,-20];a1=[[7,-5],[15,-2]];a2=[[5,-9],[12,-6]];b1=[[-14,-12],[-3,-7]];b2=[[-8,-9],[4,-6]];
   }else if(kind==='jump'){
    hip=[0,-16];shoulder=[3,-27];a1=[[9,-10],[15,-16]];a2=[[-9,-9],[-13,-2]];b1=[[8,-32],[13,-34]];b2=[[-5,-25],[-10,-31]];
   }else if(kind==='land'){
    hip=[0,-11];shoulder=[5,-21];a1=[[6,-6],[10,0]];a2=[[-5,-5],[-8,0]];b1=[[12,-17],[18,-16]];b2=[[-3,-17],[-9,-18]];
   }else{
    a1=[[3,-7],[4,0]];a2=[[-3,-7],[-4,0]];b1=[[5,-20],[7,-15]];b2=[[-5,-20],[-7,-15]];
   }
   torso.setAttribute('d','M'+shoulder.join(' ')+'L'+hip.join(' '));head.setAttribute('cx',shoulder[0]);head.setAttribute('cy',shoulder[1]-6.4);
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
   const door1=at(a,.95),poly=corners.map(relative);
   mask.setAttribute('width',w);mask.setAttribute('height',h);maskGround.setAttribute('width',w);maskGround.setAttribute('height',h);occluder.setAttribute('points',poly.map(p=>p.x+','+p.y).join(' '));
   return {scale,door1,exit:at(a,.83),slideEdge:at(a,.01),secondStart:at(b,.05),runEnd:at(b,.98),land:at(c,.98),hide:at(c,.58)};
 }
 const setDoor=(d,p,k,s)=>{d.g.setAttribute('transform','translate('+p.x+' '+p.y+') scale('+s+')');const x=L(8,-2,smooth(k)),y=L(-29,-25,smooth(k));d.leaf.setAttribute('d','M-8 -29L'+x+' '+y+'V'+L(0,-3,smooth(k))+'L-8 0Z');d.knob.setAttribute('cx',L(4,-4,smooth(k)));d.light.setAttribute('opacity',String(.09+.16*k))};
 let progLast='';
 function tick(now){
   frame=0;if(!visible||document.hidden||reduced.matches)return;
   const defaultLayout=Number(surface.dataset.progress||0)<.045&&!surface.hasAttribute('data-flat');
   svg.toggleAttribute('data-paused',!defaultLayout);
   if(!defaultLayout){start=0;geometry=null}
   else{
     if(!start)start=now;
     if(!geometry)geometry=measure();
     if(geometry){
      const g=geometry,s=g.scale,t=((now-start)/1000)%9.05;let pos,kind='idle',dir=-1,alpha=1,op1=0,doorAlpha=1,turn=0,behind=false;
      const segment=(a,b,lo,hi,kindName,ease=smooth)=>{let k=clamp((t-lo)/(hi-lo));kind=kindName;return mix(a,b,ease(k))};
      if(t<.55){pos=g.door1;op1=smooth(t/.55);doorAlpha=smooth(t/.18);alpha=0}
      else if(t<1.13){pos=segment(g.door1,g.exit,.55,1.13,'run');op1=1;alpha=smooth((t-.55)/.18)}
      else if(t<2.55){pos=segment(g.exit,g.slideEdge,1.13,2.55,'slide',x=>1-(1-x)*(1-x));op1=1-smooth((t-1.13)/.28);doorAlpha=1-smooth((t-1.13)/.38)}
      else if(t<3.23){let k=clamp((t-2.55)/.68);pos=mix(g.slideEdge,g.secondStart,k);pos.y-=Math.sin(k*Math.PI)*18*s;kind='jump';dir=-1;doorAlpha=0}
      else if(t<3.43){pos=g.secondStart;kind='land';dir=1;doorAlpha=0}
      else if(t<5.91){pos=segment(g.secondStart,g.runEnd,3.43,5.91,'run',x=>x);dir=1;doorAlpha=0}
      else if(t<6.89){let k=clamp((t-5.91)/.98);pos=mix(g.runEnd,g.land,k);pos.y-=Math.sin(k*Math.PI)*36*s;kind='jump';dir=1;turn=360*smooth(k);doorAlpha=0}
      else if(t<7.09){pos=g.land;kind='land';dir=-1;doorAlpha=0;behind=true}
      else if(t<8.5){pos=segment(g.land,g.hide,7.09,8.5,'run',x=>x);dir=-1;behind=true;doorAlpha=0;alpha=1-smooth((t-7.9)/.6)}
      else{pos=g.hide;alpha=0;doorAlpha=0;behind=true}
      setDoor(doors[0],g.door1,op1,s);doors[0].g.setAttribute('opacity',String(doorAlpha));
      if(behind)personLayer.setAttribute('mask','url(#manifest-run-behind)');else personLayer.removeAttribute('mask');
      person.setAttribute('transform','translate('+pos.x+' '+pos.y+') scale('+(s*dir)+' '+s+') rotate('+turn+' 0 -17)');person.setAttribute('opacity',String(alpha));pose(kind,t*20,dir);
      shadow.setAttribute('transform','translate('+pos.x+' '+(pos.y+2)+') scale('+s+')');shadow.setAttribute('opacity',String(alpha*(kind==='jump'?0:.18)));
      trail.setAttribute('transform','translate('+pos.x+' '+pos.y+') scale('+s*dir+' '+s+')');trail.style.opacity=kind==='slide'?'.32':'0';
     }
   }
   frame=requestAnimationFrame(tick);
 }
 function schedule(){if(frame)cancelAnimationFrame(frame);frame=0;start=0;geometry=null;if(visible&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(tick);else svg.setAttribute('data-paused','')}
 if('IntersectionObserver'in window){new IntersectionObserver(es=>{visible=es[0].isIntersecting;schedule()},{threshold:.08}).observe(surface)}else{visible=true;schedule()}
 if('ResizeObserver'in window)new ResizeObserver(()=>{geometry=null}).observe(surface);
 const mo=new MutationObserver(()=>{geometry=null});mo.observe(surface,{attributes:true,attributeFilter:['data-flat']});
 document.addEventListener('visibilitychange',schedule);reduced.addEventListener?.('change',schedule);
})();