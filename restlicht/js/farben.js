// Restlicht: Farben und Licht wie im Film. Gedecktes Grün, warme Lichter, kühle Schatten, Dunst mit Sonne darin, Wolken mit Licht- und Schattenseite.
'use strict';
{const C=THREE.ShaderChunk,f0=C.fog_fragment;
// Läuft in jedem Stoff ganz am Ende, auf der fertigen Bildfarbe
C.fog_fragment=`{vec3 fc=clamp(gl_FragColor.rgb,0.,1.);float fl=dot(fc,vec3(.3,.59,.11));
float fg=clamp((fc.g-(fc.r+fc.b)*.5)*5.,0.,1.);fc=mix(fc,mix(vec3(fl),fc,.7)*vec3(.94,.95,.9),fg*.85);
fc=mix(fc,fc*fc*(3.-2.*fc),.2);fl=dot(fc,vec3(.3,.59,.11));fc*=mix(vec3(.94,.99,1.07),vec3(1.045,1.,.93),smoothstep(.08,.72,fl));gl_FragColor.rgb=fc;}
#ifdef USE_FOG
float fogFactor=smoothstep(fogNear,fogFar,vFogDepth);vec3 fC=fogColor;
#if (defined(LAMBERT)||defined(PHONG))&&NUM_DIR_LIGHTS>0
float fS=max(dot(-normalize(vViewPosition),directionalLights[0].direction),0.);fS*=fS;fC+=directionalLights[0].color*(fS*.022+fS*fS*fS*.05);fogFactor=min(1.,fogFactor+fS*fS*smoothstep(3.,fogFar,vFogDepth)*.16*directionalLights[0].color.g*.3);
#endif
gl_FragColor.rgb=mix(gl_FragColor.rgb,fC,fogFactor);
#endif`;
if(!/fogNear/.test(f0))C.fog_fragment=f0;
const h0=EGO.himmel;EGO.himmel=function(){h0.call(this);const m=this.him;let s=m.fragmentShader;const a=s.indexOf('if(d.y>.015){'),b=s.indexOf('if(d.y<.12){'),c=s.indexOf('if(b>.5)c=');if(a<0||b<a||c<b)return;
  m.fragmentShader=s.slice(0,a)+`if(d.y>.01){vec2 p=d.xz/(d.y+.13)*.62+t*.004,l=normalize(s.xz+.001)*.075;float a1=F(p*2.1),k=a1*.72+F(p*6.7+7.)*.28,g=mix(.5,.26,r),wo=smoothstep(g,g+.17,k);float li=clamp(.52+(k-(F((p+l)*2.1)*.72+F((p+l)*6.7+7.)*.28))*3.2,0.,1.);li*=mix(1.,.45,r);
vec3 hw=h*1.02+sf*.3+.05*(1.-n),sw=mix(h,o,.45)*.74;vec3 wc=mix(sw,hw,li);wc+=sf*pow(q,6.)*.35*(1.-wo*.6)*(1.-r);c=mix(c,wc,wo*smoothstep(.01,.13,d.y)*.93);}
`+s.slice(b,c)+`c+=sf*(pow(q,5.)*.16+pow(q,2.)*.05)*(1.-r)*(1.-smoothstep(.0,.3,y));
`+s.slice(c)};
const l0=EGO.licht;EGO.licht=function(){l0.call(this);if(Z.lvl)return;const d=night,tag=1-clamp(d*1.8,0,1),k=tag*(1-REN.rn*.7);this.son.intensity*=1+.14*k;this.hem.intensity*=1-.06*k;const c=this.son.color;c.g*=1-.035*k;c.b*=1-.09*k}}
