// Restlicht: Der Bauplan. „Bauen“ nimmt ihn sofort in die Hand, mit dem Teil der Aufgabe oder dem zuletzt benutzten. Die ganze Liste liegt hinter „Liste“.
'use strict';
let PLANT=null;
function planTeil(){const geht=k=>k&&k!=='x'&&(k==='floor'||OID[k])&&kenntB(k),a=typeof HI!=='undefined'&&HI&&HI.ok&&HI.t==='build'&&(HI.b||HI.id||HI.k);if(geht(a))return a;return geht(PLANT)?PLANT:'wall1'}
function planAuf(){if(dead||!EGO.on||S.in||faehrt()||reitet())return UI.open('build');$('bbui').classList.remove('neu');UI.startBuild(planTeil())}
{const s0=UI.startBuild;UI.startBuild=function(id){if(id&&id!=='x')PLANT=id;return s0.call(this,id)};const e0=UI.endBuild;UI.endBuild=function(...a){if(build&&build.id!=='x')PLANT=build.id;return e0.apply(this,a)}}
{const u0=update;update=function(dt){u0(dt);IN.neu=0;if(IN.los){IN.los=0;IN.act=false}}}
