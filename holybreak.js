(function(){
'use strict';
var cv=null,g=null,dpr=1,raf=0,t0=0,on=false,started=false,cb=null,fired=false,vw=0,vh=0,dmEl=null;
var castAt=-1,castT=0,splashed=false,curedP=false,skelP=false,castParts=[];
var sh=null;
var TS=2.72,J0=2.78,T1=3.92,T2A=4.52,T2B=5.62,T3A=6.02,T3B=7.18,B1=7.44,B2=8.66,FSC=3.4;
var PHRASE='stripped to the bone and become skeletons';
var IM={};
var SRC={possessed:'/images/mobs/the_possessed.png',eyes:'/images/mobs/the_possessed_eyes.png',zombie:'/images/mobs/zombie.png',skeleton:'/images/mobs/skeleton.png',villager:'/images/mobs/villager.png'};
for(var key in SRC){var im=new Image();im.src=SRC[key];IM[key]=im;}
var POT=['..oo..','..cc..','.cmcc.','cmllLc','.cllLc','.clLLc','..cLLc','..ccc.'];
var PCOL={c:'#d6ecfb',l:'#4ea7ff',L:'#2a6fd0',o:'#8a6a3f',m:'#f2fbff'};
function hs(x,y){var n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296;}
function ez(p){p=p<0?0:p>1?1:p;return p*p*(3-2*p);}
function lp(a,b,p){return a+(b-a)*p;}
function pl(t,a,d){if(t<a||t>a+d)return 0;return Math.sin(Math.PI*(t-a)/d);}
function hop(u,d,h){if(u<0||u>d)return 0;return -h*Math.sin(Math.PI*u/d);}
function bounce1(u){return hop(u,0.34,30)+hop(u-0.34,0.2,11);}
function bounce2(u){return hop(u,0.24,16)+hop(u-0.24,0.12,5);}
function rayPts(ox,oy,ang,len,seed){var segs=7,a=ang,x=ox,y=oy,pts=[[x,y]];for(var s=1;s<=segs;s++){a+=(hs(seed+s*3,7)-0.5)*0.7;x+=Math.cos(a)*len/segs;y+=Math.sin(a)*len/segs;pts.push([x,y]);}return pts;}
function strokePts(pts,prog,color,width){var segs=pts.length-1,f=Math.max(0,Math.min(1,prog))*segs,n=Math.floor(f),fr=f-n;if(n<=0&&fr<=0.01)return;g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(var s=1;s<=n&&s<=segs;s++)g.lineTo(pts[s][0],pts[s][1]);if(n<segs){var p0=pts[n],p1=pts[n+1];g.lineTo(p0[0]+(p1[0]-p0[0])*fr,p0[1]+(p1[1]-p0[1])*fr);}g.strokeStyle=color;g.lineWidth=width;g.stroke();}
function ray(ox,oy,ang,len,width,prog,seed,depth){var pts=rayPts(ox,oy,ang,len,seed),i;strokePts(pts,prog,'rgba(150,190,240,0.16)',width*3.4);strokePts(pts,prog,'rgba(238,247,255,'+(0.55+0.4*prog).toFixed(3)+')',width);if(depth>0&&prog>0.3){for(i=2;i<pts.length-1;i+=2){if(hs(seed+i,23)<0.3)continue;var q=pts[i],ba=Math.atan2(pts[i+1][1]-pts[i-1][1],pts[i+1][0]-pts[i-1][0])+(hs(seed+i,29)<0.5?-1:1)*(0.55+hs(seed+i,31)*0.45);var bl=len*(0.2+hs(seed+i,37)*0.25)*(prog-0.3)/0.7;if(bl<4)continue;var bp=rayPts(q[0],q[1],ba,bl,seed+i*11+5);strokePts(bp,Math.min(1,(prog-0.3)/0.5),'rgba(226,240,255,'+(0.5+0.3*prog).toFixed(3)+')',Math.max(0.6,width*0.55));}}}
function crackWeb(ox,oy,R,prog,seed,a0,a1){if(prog<=0.01)return;var rays=8,i,angs=[],lens=[];g.save();g.lineCap='round';g.lineJoin='round';for(i=0;i<rays;i++){angs.push(a0+(a1-a0)*(i/(rays-1))+(hs(seed+i,3)-0.5)*0.2);lens.push(R*(0.5+hs(seed+i,5)*0.5));}for(i=0;i<rays;i++)ray(ox,oy,angs[i],lens[i],2.1-i*0.12,prog,seed+i*19+1,1);for(i=0;i<6;i++)ray(ox,oy,hs(seed+i,71)*6.283,R*0.2,1.1,Math.min(1,prog*2),seed+i*7+3,0);if(prog>0.5){var cp=Math.min(1,(prog-0.5)/0.5);g.beginPath();for(i=0;i<rays-1;i++){var r0=R*(0.3+hs(seed+i,61)*0.22)*cp,r1=R*(0.3+hs(seed+i+1,61)*0.22)*cp;var ma=(angs[i]+angs[i+1])/2,mr=Math.min(r0,r1)*0.85;g.moveTo(ox+Math.cos(angs[i])*r0,oy+Math.sin(angs[i])*r0);g.quadraticCurveTo(ox+Math.cos(ma)*mr,oy+Math.sin(ma)*mr,ox+Math.cos(angs[i+1])*r1,oy+Math.sin(angs[i+1])*r1);}g.lineWidth=1.2;g.strokeStyle='rgba(220,238,255,'+(0.55*cp).toFixed(3)+')';g.stroke();}g.restore();}
function shape(w,h){var P=[[-w/2,-h/2],[w/2,-h/2],[w/2,h*0.12],[w*0.16,h/2],[-w/2,h*0.34]];g.beginPath();g.moveTo(P[0][0],P[0][1]);for(var i=1;i<P.length;i++)g.lineTo(P[i][0],P[i][1]);g.closePath();}
function rangeRect(el,phrase){
if(!el)return null;
if(phrase){
var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null,false),n,i;
while((n=w.nextNode())){
i=n.nodeValue?n.nodeValue.indexOf(phrase):-1;
if(i>=0){
var rg=document.createRange();
rg.setStart(n,i);rg.setEnd(n,i+phrase.length);
var rc=rg.getBoundingClientRect();
if(rc&&rc.width>0&&rc.height>0)return rc;
}
}
return null;
}
var rg2=document.createRange();
rg2.selectNodeContents(el);
var rc2=rg2.getBoundingClientRect();
if(rc2&&rc2.width>0&&rc2.height>0)return rc2;
return el.getBoundingClientRect();
}
function getTargets(){
var fsh=document.getElementById('flesh');
var ta=fsh?rangeRect(fsh,'Flesh and bone'):null;
if(!ta&&fsh)ta=fsh.getBoundingClientRect();
var p=fsh?fsh.nextElementSibling:null;
while(p&&p.tagName!=='P')p=p.nextElementSibling;
var tb=p?rangeRect(p,PHRASE):null;
if(!tb&&p)tb=p.getBoundingClientRect();
return {a:ta,b:tb};
}
function btnRect(){
var b=document.querySelector('.hw-throw');
if(!b)return null;
var r=b.getBoundingClientRect();
if(r.width<=0||r.height<=0)return null;
return r;
}
function zCloseX(){
var half=10.5*1.02*4*FSC+6;
var b=btnRect();
if(b&&b.bottom>0&&b.top<vh&&b.right>0&&b.left<vw){
var xr=b.right+half+10;
if(xr+half<=vw-6)return xr;
var xl=b.left-half-10;
if(xl-half>=6)return Math.min(vw*0.8,xl);
}
return vw*0.8;
}
function closeScale(){
var sc=FSC;
var b=btnRect();
if(b&&b.bottom>0&&b.top<vh&&b.left<vw*0.2&&b.right>vw*0.8){
var room=vh+14-(b.bottom+10);
var cap=room/139;
if(cap<sc)sc=Math.max(1.9,cap);
}
return sc;
}
function inView(st){
var r=st.getBoundingClientRect();
if(r.width<=0||r.height<=0)return true;
var vis=Math.min(r.bottom,vh)-Math.max(r.top,0);
if(vis<=0)return false;
return vis>=Math.min(r.height,vh)*0.5;
}
function mob(who,x,y,sc,pose,shf){
var M=window.HWM;
if(!M)return;
var tex,eyes,mdl,yaw;
if(who==='pos'){tex=IM.possessed;eyes=IM.eyes;mdl=M.POSS;yaw=0.3;}
else if(who==='vil'){tex=IM.villager;eyes=null;mdl=M.VIL;yaw=0.1;}
else if(who==='skel'){tex=IM.skeleton;eyes=null;mdl=M.SKEL;yaw=-0.3;}
else{tex=IM.zombie;eyes=null;mdl=M.ZOM;yaw=-0.3;}
x=Math.round(x);
y=Math.round(y);
if(shf==null)shf=1;
g.setTransform(dpr,0,0,dpr,0,0);
if(shf>0.03){
g.fillStyle='rgba(0,0,0,'+(0.35*shf).toFixed(3)+')';
g.beginPath();
g.ellipse(x,y+2,18*sc*shf,5*sc*Math.max(0.5,shf),0,0,6.283);
g.fill();
}
g.setTransform(1,0,0,1,0,0);
g.imageSmoothingEnabled=false;
M.draw(g,4*dpr,mdl,pose,tex,eyes,x/4,y/4,yaw,sc,0);
g.setTransform(dpr,0,0,dpr,0,0);
}
function drawPot(x,y,k){
for(var py=0;py<POT.length;py++){
for(var pq=0;pq<POT[py].length;pq++){
var pc=PCOL[POT[py].charAt(pq)];
if(!pc)continue;
g.fillStyle=pc;
g.fillRect(Math.round(x+(pq-3)*k),Math.round(y+(py-4)*k),Math.ceil(k),Math.ceil(k));
}
}
}
function spawnSplash(x,y){
var cols=['#eaf6ff','#a9d6ff','#6fb2f7','#ffffff'],i,a,sp;
for(i=0;i<54;i++){
a=Math.random()*6.283;
sp=120+Math.random()*Math.min(vw,vh)*0.85;
castParts.push({b:0.5,x:x,y:y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*0.8-80,g:260,l:0.55+Math.random()*0.6,s:Math.random()<0.35?5:3,c:cols[i&3]});
}
}
function spawnMorph(x,y,sc,kind,b){
var cols=kind?['#5d8a4a','#7fae68','#44683a','#d8d4c0']:['#241338','#3d1e5e','#5a2c86','#ff3b30'],i,a,sp;
var cy=y-16*1.02*4*sc;
for(i=0;i<26;i++){
a=Math.random()*6.283;
sp=60+Math.random()*260;
castParts.push({b:b,x:x+(Math.random()-0.5)*60*sc,y:cy+(Math.random()-0.5)*80*sc,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-140,g:420,l:0.5+Math.random()*0.5,s:Math.random()<0.3?6:4,c:cols[i&3]});
}
}
function fadeOut(){
if(!cv)return;
on=false;
cancelAnimationFrame(raf);
cv.style.transform='';
if(dmEl&&dmEl.style.transform)dmEl.style.transform='';
var c=cv;
cv=null;
g=null;
c.style.transition='opacity 0.35s';
c.style.opacity='0';
setTimeout(function(){if(c&&c.parentNode)c.parentNode.removeChild(c);},380);
}
function draw(ms){
vw=window.innerWidth;
vh=window.innerHeight;
var bw=Math.round(vw*dpr),bh=Math.round(vh*dpr);
if(cv.width!==bw||cv.height!==bh){cv.width=bw;cv.height=bh;}
g.setTransform(dpr,0,0,dpr,0,0);
g.imageSmoothingEnabled=true;
g.clearRect(0,0,vw,vh);
var M=window.HWM,st=document.querySelector('.hw-stage');
if(!st)return;
if(!started){
if(!inView(st))return;
started=true;
t0=ms;
sh=null;
fired=false;
}
var nowS=ms/1000;
var cast=castAt>=0;
var u=cast?(ms-castAt)/1000:0;
if(u<0)u=0;
var t=cast?castT:(ms-t0)/1000;
var r=st.getBoundingClientRect();
var clx=r.left+r.width*0.06,cly=r.bottom-r.height*0.16,crx=r.right-r.width*0.06,i,j;
if(t<TS){
g.save();
g.beginPath();
g.rect(r.left+1,r.top+1,r.width-2,r.height-2);
g.clip();
g.fillStyle='rgba(214,232,255,0.045)';
g.beginPath();
g.moveTo(r.left+r.width*0.10,r.top);
g.lineTo(r.left+r.width*0.22,r.top);
g.lineTo(r.left+r.width*0.06,r.bottom);
g.lineTo(r.left-r.width*0.04,r.bottom);
g.closePath();
g.fill();
g.beginPath();
g.moveTo(r.left+r.width*0.62,r.top);
g.lineTo(r.left+r.width*0.67,r.top);
g.lineTo(r.left+r.width*0.52,r.bottom);
g.lineTo(r.left+r.width*0.47,r.bottom);
g.closePath();
g.fill();
var pL=t<1.36?0:t<2.1?Math.min(0.3,(t-1.36)/0.25*0.3):Math.min(1,0.3+Math.max(0,t-2.1)/0.3*0.7);
var pR=t<1.66?0:t<2.4?Math.min(0.3,(t-1.66)/0.25*0.3):Math.min(1,0.3+Math.max(0,t-2.4)/0.3*0.7);
crackWeb(clx,cly,r.width*0.62,pL,11,-1.45,0.15);
crackWeb(crx,cly,r.width*0.62,pR,29,Math.PI-0.15,Math.PI+1.45);
if(t>2.0){
var cw=Math.min(1,(t-2.0)/0.6);
crackWeb(r.left+r.width*0.5,r.top+r.height*0.9,r.width*0.62,cw*0.95,47,Math.PI*1.02,Math.PI*1.98);
}
g.restore();
}
if(t>=TS){
if(!sh){
sh=[];
for(i=0;i<34;i++){
sh.push({x:r.left+r.width*hs(i,5),y:r.top+r.height*hs(i,7),vx:(hs(i,5)-0.5)*r.width*1.5+(hs(i,13)-0.5)*240,vy:-140-hs(i,15)*330,w:16+hs(i,9)*52,h:14+hs(i,11)*44,a:hs(i,17)*6.283,va:(hs(i,19)-0.5)*10,dl:hs(i,21)*0.16});
}
}
var sa=t-TS;
g.save();
g.lineJoin='round';
for(i=0;i<sh.length;i++){
var s=sh[i];
if(sa<s.dl)continue;
var dt2=sa-s.dl,x=s.x+s.vx*dt2,y=s.y+s.vy*dt2+640*dt2*dt2;
if(y>vh+120)continue;
g.save();
g.translate(x,y);
g.rotate(s.a+s.va*dt2);
shape(s.w,s.h);
g.fillStyle='rgba(196,222,255,0.20)';
g.fill();
g.strokeStyle='rgba(240,248,255,0.9)';
g.lineWidth=1.3;
g.stroke();
g.beginPath();
g.moveTo(s.w*0.2,-s.h*0.32);
g.lineTo(s.w*0.38,s.h*0.12);
g.strokeStyle='rgba(255,255,255,0.55)';
g.lineWidth=1.2;
g.stroke();
g.restore();
}
g.restore();
if(sa<0.12){
g.fillStyle='rgba(238,246,255,'+(0.45*(1-sa/0.12)).toFixed(3)+')';
g.fillRect(r.left,r.top,r.width,r.height);
}
}
var pC=r.left+r.width*0.13,zC=r.right-r.width*0.13,gy=r.top+r.height*(46/52);
var tg=getTargets(),A=tg.a,B=tg.b;
var haX=A?A.left+A.width*0.22:vw*0.27,hzX=A?A.left+A.width*0.8:vw*0.73;
var haY=A?A.bottom-A.height*0.18:r.bottom+140,hzY=haY+2;
var pbX=B?B.left+B.width*0.24:haX+60,pzX=B?B.left+B.width*0.8:haX+260;
var pbY=B?B.bottom-B.height*0.2:haY+54,pzY=pbY+2;
var FSC2=closeScale();
var fx=vw*0.23,fy=vh+14,gzx=zCloseX(),gzy=vh+22;
var px,py,sc1=1.05,zx,zy,sc2=1.05,walk=false,liftA=0,liftB=0;
if(t<J0){
if(t<1.5){
var e=ez(t/1.5);
px=lp(r.left+r.width*0.37,pC,e);py=gy;zx=lp(r.left+r.width*0.63,zC,e);zy=gy;walk=true;
}else{px=pC;py=gy;zx=zC;zy=gy;}
}else if(t<T1){
var e=ez((t-J0)/(T1-J0));
px=lp(pC,haX,e);py=lp(gy,haY,e)-90*Math.sin(Math.PI*e);sc1=lp(1.05,1.3,e);liftA=90*Math.sin(Math.PI*e);
zx=lp(zC,hzX,e);zy=lp(gy,hzY,e)-110*Math.sin(Math.PI*e);sc2=lp(1.05,1.3,e);liftB=110*Math.sin(Math.PI*e);
walk=true;
}else if(t<T2A){
var bu=t-T1,bo=bounce1(bu);
px=haX;py=haY+bo;sc1=1.3;zx=hzX;zy=hzY+bo;sc2=1.3;
liftA=-bo;liftB=-bo;walk=bo<-0.5;
}else if(t<T2B){
var e=ez((t-T2A)/(T2B-T2A));
px=lp(haX,pbX,e);py=lp(haY,pbY,e)-70*Math.sin(Math.PI*e);sc1=1.3;liftA=70*Math.sin(Math.PI*e);
zx=lp(hzX,pzX,e);zy=lp(hzY,pzY,e)-85*Math.sin(Math.PI*e);sc2=1.3;liftB=85*Math.sin(Math.PI*e);
walk=true;
}else if(t<T3A){
var bu=t-T2B,bo=bounce2(bu);
px=pbX;py=pbY+bo;sc1=1.3;zx=pzX;zy=pzY+bo;sc2=1.3;
liftA=-bo;liftB=-bo;walk=bo<-0.5;
}else if(t<T3B){
var e=ez((t-T3A)/(T3B-T3A)),ah=lp(110,170,e),ah2=lp(125,190,e);
px=lp(pbX,fx,e);py=lp(pbY,fy,e)-ah*Math.sin(Math.PI*e);sc1=lp(1.3,FSC2,e);liftA=ah*Math.sin(Math.PI*e);
zx=lp(pzX,gzx,e);zy=lp(pzY,gzy,e)-ah2*Math.sin(Math.PI*e);sc2=lp(1.3,FSC2,e);liftB=ah2*Math.sin(Math.PI*e);
walk=true;
}else{
px=fx;py=fy;sc1=FSC2;zx=gzx;zy=gzy;sc2=FSC2;
}
var b1=pl(t,B1,0.46),b2=pl(t,B2,0.46),lz=0;
if(t>=B2+2.6)lz=pl((t-B2-2.6)%2.6,0,0.5);
if(cast){b1=0;b2=0;lz=0;}
var ppP=Math.max(pl(t,1.3,0.42),pl(t,2.05,0.42),b1,b2,lz),zzP=Math.max(pl(t,1.6,0.42),pl(t,2.35,0.42),b1,b2,lz);
var ix=(px+zx)/2,iy=Math.min(py,zy)-18*1.02*4*((sc1+sc2)/2);
if(cast){
if(u>=0.5&&!splashed){splashed=true;spawnSplash(ix,iy);}
if(u>=0.72&&!curedP){curedP=true;spawnMorph(px,py,sc1,0,0.72);}
if(u>=1.12&&!skelP){skelP=true;spawnMorph(zx,zy,sc2,1,1.12);}
}
var skA=0,skAge=0,fl=0;
if(!cast){
var a1=t-B1,a2=t-B2;
if(a1>=0&&a1<0.5){skA=Math.pow(1-a1/0.5,1.4)*30;skAge=a1;fl=Math.max(fl,0.42*(1-a1/0.17));}
if(a2>=0&&a2<0.5){skA=Math.pow(1-a2/0.5,1.4)*30;skAge=a2;fl=Math.max(fl,0.42*(1-a2/0.17));}
if(t>=B2+2.6){
var ia=(t-B2-2.6)%2.6;
if(ia<0.4){var sa3=Math.pow(1-ia/0.4,1.4)*11;if(sa3>skA){skA=sa3;skAge=ia;}fl=Math.max(fl,0.1*(1-ia/0.16));}
}
}
var cvT='',dmT='';
if(skA>0.05){
var ox=Math.sin(skAge*92)*skA,oy=Math.cos(skAge*73)*skA*0.75;
cvT='translate('+ox.toFixed(1)+'px,'+oy.toFixed(1)+'px)';
var dx=ox*0.55,dy=oy*0.55;
if(dx>14)dx=14;
if(dx<-14)dx=-14;
if(dy>14)dy=14;
if(dy<-14)dy=-14;
dmT='translate('+dx.toFixed(1)+'px,'+dy.toFixed(1)+'px)';
}
if(cv.style.transform!==cvT)cv.style.transform=cvT;
if(dmEl&&dmEl.style.transform!==dmT)dmEl.style.transform=dmT;
if(M){
var shfA=1-Math.min(0.55,Math.max(0,liftA)/80),shfB=1-Math.min(0.55,Math.max(0,liftB)/80);
if(curedP)mob('vil',px,py,sc1,M.poseVillager(nowS),shfA);
else mob('pos',px,py,sc1,ppP>0.01?M.posePossessedLunge(ppP):M.posePossessed(nowS,walk),shfA);
if(skelP)mob('skel',zx,zy,sc2,M.poseSkeleton(nowS),shfB);
else mob('zom',zx,zy,sc2,zzP>0.01?M.poseZombieLunge(zzP):M.poseZombie(nowS,walk,false),shfB);
}
if(cast){
var br=btnRect();
var sx0=br&&br.bottom>0&&br.top<vh?br.left+br.width/2:vw*0.84;
var sy0=br&&br.bottom>0&&br.top<vh?br.top+br.height/2:vh*0.94;
if(u<0.5){
var e2=Math.min(1,u/0.5);
var qx=lp(sx0,ix,e2),qy=lp(sy0,iy,e2)-70*Math.sin(Math.PI*e2);
drawPot(qx,qy,5.5);
}else{
var su=u-0.5;
if(su<0.45){
var g1=Math.max(0,1-su/0.45),rr=50+su*420;
var gr=g.createRadialGradient(ix,iy,0,ix,iy,rr);
gr.addColorStop(0,'rgba(214,238,255,'+(0.55*g1).toFixed(3)+')');
gr.addColorStop(1,'rgba(110,170,250,0)');
g.fillStyle=gr;
g.beginPath();
g.arc(ix,iy,rr,0,6.283);
g.fill();
}
if(su<0.55){
var rp=su/0.55,rad=22+rp*Math.min(vw,vh)*0.42,stp=Math.max(48,Math.round(rad*0.55));
for(j=0;j<stp;j++){
if(hs(j,7)<0.34)continue;
var an=j/stp*6.283,rr2=rad*(0.94+hs(j,3)*0.12);
g.fillStyle='rgba(226,244,255,'+(0.75*(1-rp)).toFixed(3)+')';
g.fillRect(Math.round(ix+Math.cos(an)*rr2)-2,Math.round(iy+Math.sin(an)*rr2*0.82)-2,4,4);
}
}
for(j=0;j<castParts.length;j++){
var cp=castParts[j],cu=u-cp.b;
if(cu<0||cu>cp.l)continue;
g.globalAlpha=Math.max(0,1-cu/cp.l);
g.fillStyle=cp.c;
g.fillRect(Math.round(cp.x+cp.vx*cu),Math.round(cp.y+cp.vy*cu+cp.g*cu*cu),cp.s,cp.s);
}
g.globalAlpha=1;
}
}
if(fl>0){
g.fillStyle='rgba(244,248,255,'+fl.toFixed(3)+')';
g.fillRect(-60,-60,vw+120,vh+120);
}
if(t>=B2+0.05&&!fired){fired=true;if(cb)cb();}
if(cast&&u>=2.15)fadeOut();
}
function loop(ms){
if(!on)return;
draw(ms);
if(on)raf=requestAnimationFrame(loop);
}
function start(callback){
if(on)return;
cb=callback||null;
fired=false;
started=false;
castAt=-1;
castParts=[];
splashed=false;
curedP=false;
skelP=false;
sh=null;
dpr=Math.min(2,window.devicePixelRatio||1);
dmEl=document.querySelector('.hw-demo');
cv=document.createElement('canvas');
cv.className='hw-break';
cv.setAttribute('aria-hidden','true');
cv.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:60';
cv.width=Math.round(window.innerWidth*dpr);
cv.height=Math.round(window.innerHeight*dpr);
document.body.appendChild(cv);
g=cv.getContext('2d');
t0=0;
on=true;
raf=requestAnimationFrame(loop);
}
function doCast(){
if(!on||castAt>=0||!started)return;
castAt=performance.now();
castT=Math.max(0,(castAt-t0)/1000);
splashed=false;
curedP=false;
skelP=false;
castParts=[];
}
function splash(){
if(!on)return;
if(!started){castAt=-1;fadeOut();return;}
doCast();
}
window.HWB={start:start,splash:splash,cast:doCast};
})();