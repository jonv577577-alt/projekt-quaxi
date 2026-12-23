// Restlicht: Tageslicht. Kräftige Farben am Mittag, goldene Stunde am Morgen und Abend, blaue Stunde vor der Nacht, Sonnenstrahlen zwischen den Bäumen, Böen in den Kronen.
'use strict';
const glocke=(f,m,b)=>{const q=clamp(1-Math.abs(f-m)/b,0,1);return q*q*(3-2*q)};
const goldK=f=>Math.max(glocke(f,.655,.085),glocke(f,.325,.065)*.8),blauK=f=>Math.max(glocke(f,.765,.05),glocke(f,.245,.04)*.8);
// Eine Böe läuft sichtbar über die Karte
const boe=(x,y,t)=>{const s=Math.sin(t*.42-x*.085-y*.05);return s>0?s*s*s*s:0};
const wiege=(x,y,t)=>{const s=Math.sin(t*1.3+x*.7+y*.3),b=boe(x,y,t),v=s*(.86+b*.5)+b*1.3;return v>1.7?2:v>.75?1:v<-.75?-1:0};
let STRAHL=null;
function strahlBild(){if(STRAHL)return STRAHL;const w=74,h=96,c=cv(w,h),im=c.x.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const m=52-y*.42,b=5+y*.075,q=Math.max(0,1-Math.abs(x-m)/b),l=Math.min(1,y/16)*Math.pow(1-y/h,.8),a=q*l,n=Math.floor(a*7+BAY[(y&3)*4+(x&3)]/16)/7;s4(im.data,(y*w+x)*4,255,214,140,Math.min(255,n*200))}c.x.putImageData(im,0,0);const k=cv(w,h);k.x.translate(w,0);k.x.scale(-1,1);k.x.drawImage(c,0,0);return STRAHL=[c,k]}
function malLicht(X,ox,oy,t,rn){if(Z.lvl||S.in||blood())return;const f=frac(),vw=REN.vw,vh=REN.vh,klar=1-rn,tag=(1-night)*klar,g=goldK(f)*klar,b=blauK(f)*klar;
  if(tag>.02){X.globalCompositeOperation='overlay';X.globalAlpha=tag*(.2+.2*g);X.fillStyle=g>.02?`rgb(255,${lerp(214,158,g)|0},${lerp(142,72,g)|0})`:'rgb(255,214,142)';X.fillRect(0,0,vw,vh)}
  if(b>.02){X.globalCompositeOperation='soft-light';X.globalAlpha=b*.5;X.fillStyle='#7a5cff';X.fillRect(0,0,vw,vh)}
  if(tag>.05){const S0=strahlBild()[f<.5?0:1],k0=REN.spar>1?0:tag*(.2+.62*g);if(k0>0){X.globalCompositeOperation='lighter';const x0=(ox>>5)-2,x1=(ox+vw>>5)+2,y0=(oy>>5)-3,y1=(oy+vh>>5)+1;let n=0;
    for(let y=y0;y<=y1&&n<16;y++)for(let x=x0;x<=x1&&n<16;x++){const h=hash(x,y,61);if(h>.3||!inZ(x*2,y*2)||Z.g[idx(x*2,y*2)]!==G.FOREST)continue;n++;const a=k0*(.55+.45*Math.sin(t*.45+h*70));if(a<.02)continue;const X0=x*32-ox-30+(h*50|0),Y0=y*32-oy-34;X.globalAlpha=a;X.drawImage(S0,X0,Y0);
      // Staub tanzt im Licht
      for(let q=0;q<3;q++){const z=(t*.06+h*9+q*.33)%1,sx=X0+37+Math.sin(t*.5+q*2+h*40)*12+(f<.5?1:-1)*(8-z*22),sy=Y0+14+z*62;X.globalAlpha=Math.min(1,a*2.6)*Math.sin(z*Math.PI);X.fillStyle='#ffe9b0';X.fillRect(sx|0,sy|0,1,1)}}}}
  X.globalAlpha=1;X.globalCompositeOperation='source-over'}
