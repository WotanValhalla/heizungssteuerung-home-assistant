/*
 * Heizungsverwaltung - Kartenpaket (custom:heizungsverwaltung-grid-card) für Home Assistant
 * Teil des Pakets "Heizungssteuerung für Home Assistant" (MIT-Lizenz, siehe LICENSE).
 * Enthält: Gastank-Füllstand, Daten-Kacheln, RC310-Bedieneinheit, Warmwasserspeicher, Heizkreis, Kosten.
 *
 * ACHTUNG: Die RC310-Karte kann in die Heizung SCHREIBEN. Zum Ausprobieren in der Kartenkonfiguration
 * rc310: {read_only: true} setzen (siehe dashboard/heizungsverwaltung-karte-beispiel.yaml).
 *
 * Bilder (7 Stück, eigene bereitstellen) liegen in /config/www/heizungsverwaltung/, siehe README.
 * Heizkörper-Liste: window.HZ_ROOMS vor dem Laden setzen (genau 7 Einträge) oder ROOMS unten anpassen.
 * Die Fotos in den Karten wurden durch einfache Platzhalter ersetzt.
 */
window.GTK_IMG=window.GTK_IMG||{tank:'/local/heizungsverwaltung/tank.webp',clean:'/local/heizungsverwaltung/clean.webp',atlas:'/local/heizungsverwaltung/atlas.webp',mask:'/local/heizungsverwaltung/mask.webp',wv:'/local/heizungsverwaltung/wv.webp',meter:'/local/heizungsverwaltung/meter.webp',boiler:'/local/heizungsverwaltung/boiler.webp'};

/* ===== RC310-Bedieneinheit (Nachbau, Daten aus EMS-ESP) ===== */
(()=>{
const TAG='heizung-rc310-card';
if(customElements.get(TAG))return;
const IMG='data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1NDEiIGhlaWdodD0iMzI1IiB2aWV3Qm94PSIwIDAgNTQxIDMyNSI+PHJlY3Qgd2lkdGg9IjU0MSIgaGVpZ2h0PSIzMjUiIGZpbGw9IiNjZmQ0ZGEiLz48cmVjdCB4PSI0MCIgeT0iMjYiIHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiByeD0iMTAiIGZpbGw9IiMyYjMwMzYiLz48cmVjdCB4PSIzNzEiIHk9IjIyIiB3aWR0aD0iMTQ1IiBoZWlnaHQ9IjE3MCIgcng9IjEwIiBmaWxsPSIjYWViNWJkIi8+PGNpcmNsZSBjeD0iNDQ3IiBjeT0iMjQ2IiByPSI2NCIgZmlsbD0iIzhmOThhMiIvPjxjaXJjbGUgY3g9IjQ0NyIgY3k9IjI0NiIgcj0iNTIiIGZpbGw9IiNiOWMwYzgiIHN0cm9rZT0iIzdhODI4YyIgc3Ryb2tlLXdpZHRoPSIzIi8+PC9zdmc+';
const E={room:'sensor.thermostat_hc1_current_room_temperature',out:'sensor.boiler_outside_temperature',outd:'sensor.thermostat_damped_outdoor_temperature',
 sel:'number.thermostat_hc1_selected_room_temperature',man:'number.thermostat_hc1_manual_temperature',tmp:'number.thermostat_hc1_temporary_set_temperature_automode',
 mode:'select.thermostat_hc1_operating_mode',prog:'select.thermostat_hc1_program',summer:'select.thermostat_hc1_set_summer_mode',sumT:'number.thermostat_hc1_summer_temperature',
 comf:'number.thermostat_hc1_comfort_temperature',eco:'number.thermostat_hc1_eco_temperature',red:'number.thermostat_hc1_reduction_threshold',
 modeType:'sensor.thermostat_hc1_mode_type',vac:'binary_sensor.thermostat_hc1_vacation_mode',sumMode:'sensor.thermostat_hc1_summer_mode',tflow:'sensor.thermostat_hc1_target_flow_temperature',
 master:'input_boolean.heizautomatik',ctrl:'select.thermostat_hc1_control_mode',infl:'number.thermostat_hc1_room_influence',lower:'input_boolean.heizung_absenkung_manuell',setpoint:'climate.thermostat_hc1',
 vl:'sensor.boiler_current_flow_temperature',burner:'sensor.boiler_burner_current_power',gas:'binary_sensor.boiler_gas',
 maxHeat:'number.boiler_heating_temperature',ww:'switch.boiler_dhw_activated',wwComfort:'select.boiler_dhw_comfort',wwMode:'select.thermostat_dhw_operating_mode',
 wwSet:'number.thermostat_dhw_set_temperature',wwLow:'number.thermostat_dhw_set_low_temperature',wwOnce:'switch.thermostat_dhw_charge',wwDur:'number.thermostat_dhw_charge_duration',
 wwIs:'sensor.boiler_dhw_current_intern_temperature',wwAct:'binary_sensor.boiler_tapwater_active',wwChg:'binary_sensor.boiler_dhw_charging',
 zirk:'select.thermostat_dhw_circulation_pump_mode',zirkN:'select.boiler_dhw_circulation_pump_mode',
 dis:'number.boiler_dhw_disinfection_temperature',disD:'select.thermostat_dhw_disinfection_day',disT:'number.thermostat_dhw_disinfection_time',
 off:'number.thermostat_internal_temperature_offset',starts:'sensor.boiler_burner_starts',runtime:'sensor.boiler_total_burner_operating_time',svc:'sensor.boiler_service_code',svcN:'sensor.boiler_service_code_number',err:'sensor.thermostat_error_code'};
const CSS=`:host{display:block;position:relative;overflow:hidden;height:100%;min-height:120px}
.w{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:0;box-sizing:border-box;background:transparent}
svg{display:block;width:100%;height:100%;filter:drop-shadow(0 8px 16px rgba(0,0,0,.5));user-select:none;-webkit-user-select:none;touch-action:none}
.rcb{cursor:pointer}.rcb:hover{fill:rgba(255,255,255,.07)}.rcb.p{fill:rgba(255,255,255,.18)}.knob{cursor:grab}.knob:active{cursor:grabbing}
text{font-family:Outfit,Inter,system-ui,-apple-system,"Segoe UI",sans-serif}
@keyframes bl{0%,55%{opacity:1}56%,100%{opacity:.15}}.bl{animation:bl 1s steps(1) infinite}`;
const WD=['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'],WDK=['So','Mo','Di','Mi','Do','Fr','Sa'];
const p2=n=>String(n).padStart(2,'0'),f1=(v,d=1)=>v==null||isNaN(v)?'–':v.toFixed(d).replace('.',',');
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
class RC extends HTMLElement{
 constructor(){super();this.attachShadow({mode:'open'});this._h=null;this._L={};this._st=[];this._pend=null;this._pt=0;this._last=performance.now();this._dim=false;this._flash=null;this._ang=0;this._build();}
 setConfig(c){this._c=Object.assign({},E,(c&&c.entities)||{});this._write=!(c&&c.read_only);}
 set hass(h){this._h=h;this._rq();}
 getCardSize(){return 6;}
 connectedCallback(){this._tm=setInterval(()=>{this._tick()},1000);this._tf=setInterval(()=>{if(!this._st.length&&window.__gtkFL&&window.__gtkFL.fr&&((this._n('burner')||0)>0||this._on('gas')))this._draw();},100);}
 disconnectedCallback(){clearInterval(this._tm);clearInterval(this._tf);}
 _rq(){if(this._raf)return;this._raf=setTimeout(()=>{this._raf=0;this._draw();},60);}
 _tick(){const n=performance.now(),lim=this._st.length?1800000:30000;if(!this._dim&&n-this._last>lim){this._dim=true;this._applyDim();}
  if(this._pend!=null&&n-this._pt>9000){this._pend=null;}
  if(this._flash&&n>this._flash.until)this._flash=null;this._draw();}
 _applyDim(){const s=this.shadowRoot.getElementById('lcdW');if(s)s.style.opacity=this._dim?.38:1;}
 // ---------- Daten
 _s(k){const e=(this._c||E)[k]||k;const s=this._h&&this._h.states[e];return s?s.state:null;}
 _n(k){const v=parseFloat(this._s(k));return isNaN(v)?null:v;}
 _on(k){return this._s(k)==='on';}
 _a(k,a){const e=(this._c||E)[k]||k;const s=this._h&&this._h.states[e];return s&&s.attributes?s.attributes[a]:undefined;}
 _svc(d,s,data){try{if(this._write&&this._h)this._h.callService(d,s,data);}catch(e){console.warn('[RC310]',e);}if(window.__rcLog)window.__rcLog.push([d,s,data]);}
 _setNum(k,v){this._svc('number','set_value',{entity_id:(this._c||E)[k]||k,value:v});}
 _setSel(k,o){this._svc('select','select_option',{entity_id:(this._c||E)[k]||k,option:o});}
 _setSw(k,on){this._svc('switch',on?'turn_on':'turn_off',{entity_id:(this._c||E)[k]||k});}
 // ---------- Menübaum
 _tree(){
  const me=this,L=this._L;
  const V=(l,k,o={})=>({t:'val',l,k,min:o.min,max:o.max,step:o.step||1,u:o.u??'°C',d:o.d??0,fmt:o.fmt,loc:o.loc,def:o.def,zero:o.zero});
  const S=(l,k,opts,o={})=>({t:'sel',l,k,opts,loc:o.loc,def:o.def});
  const G=(l,k,o={})=>({t:'tgl',l,k,loc:o.loc,def:o.def,on:o.on||'Ein',off:o.off||'Aus',fn:o.fn});
  const M=(l,items,o={})=>({t:'sub',l,items,title:o.title});
  const A=(l,fn,msg)=>({t:'act',l,fn,msg});
  const I=(l,fn)=>({t:'inf',l,fn});
  const lcl=(k,l,opts,def)=>S(l,k,opts,{loc:true,def});
  const vacItem=n=>M('Urlaub '+n,[
   {t:'inf',l:'Urlaubszeitraum',fn:()=>L['uz'+n]||'nicht eingestellt'},
   {t:'inf',l:'Heizkreise und Zonen',fn:()=>'Heizkreis 1'},
   lcl('uh'+n,'Heizung',['Aus','Absenken','Wie Samstag','Konstante Temperatur'],'Absenken'),
   lcl('uw'+n,'Warmwasser',['Aus','Aus + Therm. Desinfektion','Wie Samstag'],'Aus'),
   A('Löschen',()=>{delete L['uz'+n];},'Urlaub '+n+' löschen?')]);
  const progItem=n=>({t:'sub',l:'Mein Zeitprogramm '+n,items:[
   {t:'txt',l:'Mo–Fr',txt:['Schaltzeiten dieses Zeitprogramms','sind per EMS-ESP nicht abrufbar.','Bearbeiten am Gerät.']},
   {t:'txt',l:'Sa–So',txt:['Schaltzeiten dieses Zeitprogramms','sind per EMS-ESP nicht abrufbar.','Bearbeiten am Gerät.']},
   A('Prog. zurücksetzen',()=>{},'Zeitprogramm zurücksetzen?')]});
  const sel=(k,list)=>({k,list});
  const wwModes=[['aus','Aus'],['normal','Immer an – Warmwasser red.'],['Komfort','Immer an – Warmwasser'],['auto','Wie Zeitprogramm Heizkreis'],['Eigenprog.','Eigenes Zeitprogramm']];
  const zMode=[['aus','Aus'],['an','Ein'],['auto','Wie Warmwassersystem I'],['Eigenprog.','Eigenes Zeitprogramm']];
  const zFreq=[['aus','Aus'],['1x3min','1x 3 min/h'],['2x3min','2x 3 min/h'],['3x3min','3x 3 min/h'],['4x3min','4x 3 min/h'],['5x3min','5x 3 min/h'],['6x3min','6x 3 min/h'],['kontinuierlich','Dauerhaft']];
  const main=[
   M('Wärmeerzeuger',[
     G('Notbetrieb',null,{loc:'notb',def:false,on:'Aktiv',off:'Aus',fn:'conf'}),
     V('Notbetrieb Vorlauftemp.',null,{loc:'notbT',def:50,min:30,max:80}),
     G('Heizung','master'),
     V('Heizung max. Temperatur','maxHeat',{min:30,max:90}),
     G('Warmwasser','ww'),
     S('Warmwasserkomfort','wwComfort',[['Heiß','Hoch'],['Eco','Reduziert'],['Intelligent','Intelligent']]),
     S('Warmwasser-Betriebsart','wwMode',wwModes),
     lcl('sperr','Sperrmodus',['Aus','Standard','Hoch'],'Aus')]),
   M('Heizung',[
     M('Temperatureinstellungen',[V('Heizen','comf',{min:5,max:30,step:.5,d:1}),V('Absenken','eco',{min:0,max:30,step:.5,d:1,zero:'Heizung aus'})]),
     V('Absenkschwelle','red',{min:12,max:22,step:.5,d:1}),
     M('Zeitprogramm',[
       lcl('zpArt','Art des Zeitprogramms',['2 Temperaturstufen','Frei einstellbare Temperatur'],'2 Temperaturstufen'),
       S('Zeitprogramm aktivieren','prog',[['prog 1','Mein Zeitprogramm 1'],['prog 2','Mein Zeitprogramm 2']]),
       progItem(1),progItem(2),
       {t:'inf',l:'Zeitprogr. umbenennen',fn:()=>'Mein Zeitprogramm'}]),
     G('Einschaltopt. Zeitprogr.',null,{loc:'einopt',def:false}),
     M('Sommer/Winter-Umschalt.',[S('Betriebsart','summer',[['Sommer','Ständig Sommer'],['auto','Sommerbetrieb ab'],['Winter','Ständig Winter']]),V('Sommerbetr. ab','sumT',{min:10,max:30})]),
     S('Betriebsart','mode',[['auto','Automatik'],['Manuell','Manuell']]),
     {t:'inf',l:'Heizkreis umbenennen',fn:()=>'Heizkreis 1'}]),
   M('Warmwasser',[
     M('Einmalladung',[G('Jetzt starten','wwOnce',{on:'Läuft',off:'Aus'}),V('Temperatur','wwSet',{min:15,max:60}),V('Haltedauer','wwDur',{min:15,max:2880,step:15,u:'',fmt:v=>v>=60?(Math.floor(v/60)+' h'+(v%60?' '+v%60+' min':'')):v+' min'})]),
     M('Temperatureinstellungen',[V('Warmwasser','wwSet',{min:15,max:60}),V('Warmwasser reduziert','wwLow',{min:15,max:60})]),
     M('Zeitprogramm',[S('Betriebsart','wwMode',wwModes),{t:'txt',l:'Mein Warmwasser-Zeitpr.',txt:['Schaltzeiten sind per EMS-ESP','nicht abrufbar.','Bearbeiten am Gerät.']},A('Prog. zurücksetzen',()=>{},'Zeitprogramm zurücksetzen?')]),
     M('Zirkulation',[S('Betriebsart','zirk',zMode),S('Einschalthäufigkeit','zirkN',zFreq),{t:'txt',l:'Mein Zirkulations-Zeitpr.',txt:['Schaltzeiten sind per EMS-ESP','nicht abrufbar.','Bearbeiten am Gerät.']}]),
     M('Thermische Desinfektion',[A('Start',()=>{},'Desinfektion jetzt starten?'),V('Temperatur','dis',{min:65,max:80}),S('Wochentag','disD',['Mo','Di','Mi','Do','Fr','Sa','So','Alle'].map(x=>[x,x==='Alle'?'Täglich':({Mo:'Montag',Di:'Dienstag',Mi:'Mittwoch',Do:'Donnerstag',Fr:'Freitag',Sa:'Samstag',So:'Sonntag'})[x]])),V('Uhrzeit','disT',{min:0,max:1425,step:15,u:'',fmt:v=>p2(Math.floor(v/60))+':'+p2(v%60)+' Uhr'})])]),
   M('Urlaub',[1,2,3,4,5].map(vacItem)),
   M('Einstellungen',[
     lcl('sprache','Sprache',['Deutsch','English','Français','Nederlands'],'Deutsch'),
     lcl('u24','Uhrzeitformat',['24 h','12 h'],'24 h'),
     I('Uhrzeit',()=>{const n=new Date();return p2(n.getHours())+':'+p2(n.getMinutes());}),
     lcl('dfmt','Datumsformat',['TT.MM.JJJJ','MM/TT/JJJJ','JJJJ-MM-TT'],'TT.MM.JJJJ'),
     I('Datum',()=>{const n=new Date();return p2(n.getDate())+'.'+p2(n.getMonth()+1)+'.'+n.getFullYear();}),
     G('Autom. Zeitumstellung',null,{loc:'zeitumst',def:true,on:'Ja',off:'Nein'}),
     V('Displaykontrast',null,{loc:'kontr',def:7,min:1,max:15,u:''}),
     V('Fühlerabgleich Raumtemp.','off',{min:-3,max:3,step:.1,d:1}),
     V('Uhrzeitkorrektur',null,{loc:'uhrk',def:0,min:-60,max:60,u:'s/Woche'}),
     M('Standardanzeige',[G('Außentemperatur',null,{loc:'sdAus',def:true,on:'Ja',off:'Nein'}),G('Warmwassertemperatur',null,{loc:'sdWw',def:false,on:'Ja',off:'Nein'})]),
     {t:'inf',l:'Internet-Passwort',fn:()=>'********'},
     {t:'inf',l:'Internet',fn:()=>'nicht verbunden'},
     M('Konfig. Favoritenmenü',FAV.map(f=>G(f.l,null,{loc:'fav_'+f.id,def:f.def,on:'Ja',off:'Nein'}))),
     {t:'inf',l:'Favoriten',fn:()=>FAV.filter(f=>this._favOn(f)).length+' aktiv'}])];
  const FAV_ITEMS=()=>FAV.filter(f=>this._favOn(f)).map(f=>f.item(me));
  return {main,favItems:FAV_ITEMS};
 }
 _favOn(f){const v=this._L['fav_'+f.id];return v==null?f.def:v;}
 _info(){
  const me=this,n=k=>this._n(k),x=(v,u='')=>v==null?'–':f1(v)+u,t=k=>this._s(k)||'–';
  const mode=this._modeTxt();
  const lines={
   'Heizung':[['Eingestellte Raumtemp.',x(n('sel'),' °C')],['Gemessene Raumtemp.',x(n('room'),' °C')],['Gemessene Vorlauftemp.',x(n('vl'),' °C')],['Betriebsart',mode]],
   'Warmwasser':[['Solltemperatur',x(n('wwSet'),' °C')],['Gemessene Temp.',x(n('wwIs'),' °C')],['Therm. Desinf. WWsp.',(this._h&&this._h.states[this._c.dis]?x(n('dis'),' °C'):'–')]],
   'Außentemperatur':[['Außentemperatur',x(n('out'),' °C')],['Gedämpfte Außentemp.',x(n('outd'),' °C')]],
   'Systeminformation':[['Brennerstarts',n('starts')==null?'–':String(Math.round(n('starts')))],['Brennerlaufzeit',n('runtime')==null?'–':Math.round(n('runtime')/60)+' h'],['Wasserdruck','–'],['Betriebs-Code',t('svc')],['Statuscode',t('svcN')]]};
  return Object.keys(lines).map(k=>({t:'txt',l:k,rows:lines[k]}));
 }
 _modeTxt(){const m=this._s('mode');return m==='auto'?'Automatik':m==='Manuell'?'Manuell':(m||'–');}
 // ---------- Bedienlogik
 _wake(){this._last=performance.now();if(this._dim){this._dim=false;this._applyDim();return true;}return false;}
 _cur(){return this._st[this._st.length-1];}
 _enter(it){const L=this._L;
  if(it.t==='sub'){this._st.push({ty:'menu',title:it.l,items:it.items.filter(Boolean),sel:0,off:0});return;}
  if(it.t==='txt'){this._st.push({ty:'txt',title:it.l,rows:it.rows,txt:it.txt});return;}
  if(it.t==='val'){const v=this._getVal(it);this._st.push({ty:'val',it,v:v==null?(it.min||0):v});return;}
  if(it.t==='sel'){const opts=it.opts.map(o=>Array.isArray(o)?o:[o,o]);const cur=this._getSel(it);const i=Math.max(0,opts.findIndex(o=>o[0]===cur));this._st.push({ty:'opts',it,opts,sel:i,off:0});return;}
  if(it.t==='tgl'){if(it.fn==='conf'){this._st.push({ty:'conf',msg:(this._getTgl(it)?'Notbetrieb deaktivieren?':'Notbetrieb aktivieren?'),yes:()=>this._setTgl(it,!this._getTgl(it)),sel:1});return;}
   this._setTgl(it,!this._getTgl(it));return;}
  if(it.t==='act'){this._st.push({ty:'conf',msg:it.msg||'Ausführen?',yes:it.fn,sel:1});return;}
 }
 _getVal(it){if(it.loc)return this._L[it.loc]??it.def;const v=this._n(it.k);return v;}
 _setVal(it,v){if(it.loc){this._L[it.loc]=v;return;}this._setNum(it.k,Math.round(v*100)/100);}
 _getSel(it){if(it.loc)return this._L[it.k]??it.def;return this._s(it.k);}
 _getTgl(it){if(it.loc)return this._L[it.loc]??it.def;return this._on(it.k);}
 _setTgl(it,v){if(it.loc){this._L[it.loc]=v;return;}if(it.k==='master'){this._svc('input_boolean',v?'turn_on':'turn_off',{entity_id:this._c.master});return;}this._setSw(it.k,v);}
 _turn(d){this._wake();const s=this._cur();
  if(!s){const sp=this._pend??this._sp()??19;const lo=16,hi=24;this._pend=Math.max(16,Math.min(24,Math.round((sp+d*.5)*2)/2));this._pt=performance.now();this._show=performance.now();this._draw();return;}
  if(s.ty==='menu'){s.sel=(s.sel+d+s.items.length)%s.items.length;const vis=5;if(s.sel<s.off)s.off=s.sel;if(s.sel>=s.off+vis)s.off=s.sel-vis+1;if(s.sel===0)s.off=0;}
  else if(s.ty==='opts'){s.sel=(s.sel+d+s.opts.length)%s.opts.length;if(s.sel<s.off)s.off=s.sel;if(s.sel>=s.off+5)s.off=s.sel-4;if(s.sel===0)s.off=0;}
  else if(s.ty==='val'){const it=s.it,lo=it.min??-1e9,hi=it.max??1e9;s.v=Math.max(lo,Math.min(hi,Math.round((s.v+d*it.step)*100)/100));}
  else if(s.ty==='conf'){s.sel=1-s.sel;}
  else if(s.ty==='txt'){s.sc=Math.max(0,(s.sc||0)+d);}
  this._draw();}
 _press(){if(this._wake())return;const s=this._cur();
  if(!s){if(this._pend!=null){this._applyTemp(this._pend);this._pend=null;}return this._draw();}
  if(s.ty==='menu'){this._enter(s.items[s.sel]);}
  else if(s.ty==='opts'){const o=s.opts[s.sel];if(s.it.loc)this._L[s.it.k]=o[0];else this._setSel(s.it.k,o[0]);this._st.pop();}
  else if(s.ty==='val'){this._setVal(s.it,s.v);this._st.pop();}
  else if(s.ty==='conf'){if(s.sel===0&&s.yes)s.yes();this._st.pop();}
  else if(s.ty==='txt'){this._st.pop();}
  this._draw();}
 _applyTemp(v){const auto=this._s('mode')==='auto';
  if(this._h&&this._h.states[this._c.setpoint])this._svc('climate','set_temperature',{entity_id:this._c.setpoint,temperature:v});
  else this._setNum(auto?'tmp':'man',v);
  this._show=performance.now();}
 _flashMsg(m,ms=2500){this._flash={m,until:performance.now()+ms};}
 _back(long){this._wake();if(long||!this._st.length){this._st=[];this._pend=null;}else{this._st.pop();}this._draw();}
 _key(b,long){if(this._wake()&&b!=='x')return;
  if(b==='auto'){this._setSel('mode','auto');this._flashMsg('Automatik');this._st=[];}
  else if(b==='man'){if(long){this._st=[{ty:'val',it:{t:'val',l:'Manuell bis (Std.)',loc:'manH',min:1,max:48,step:1,u:'h',d:0},v:this._L.manH||4,man:true}];}else{this._setSel('mode','Manuell');this._flashMsg('Manuell');this._st=[];}}
  else if(b==='menu'){const t=this._tree();this._st=[{ty:'menu',title:'Hauptmenü',items:t.main,sel:0,off:0,root:'main'}];}
  else if(b==='info'){const cur=this._cur();if(cur&&cur.root==='info'){this._st=[];}else this._st=[{ty:'menu',title:'Info',items:this._info(),sel:0,off:0,root:'info'}];}
  else if(b==='fav'){if(long){this._st=[{ty:'menu',title:'Konfig. Favoritenmenü',items:FAV.map(f=>({t:'tgl',l:f.l,loc:'fav_'+f.id,def:f.def,on:'Ja',off:'Nein'})),sel:0,off:0,root:'favcfg'}];}
   else{const it=this._tree().favItems();this._st=[{ty:'menu',title:'Favoriten',items:it.length?it:[{t:'inf',l:'Keine Favoriten aktiv',fn:()=>''}],sel:0,off:0,root:'fav'}];}}
  else if(b==='back'){this._back(long);return;}
  this._draw();}
 // ---------- Zeichnen
 _build(){
  const B=[['auto',412,47],['menu',495,47],['man',412,97],['info',495,97],['fav',412,147],['back',495,147]];
  this.shadowRoot.innerHTML=`<style>${CSS}</style><div class="w"><svg viewBox="0 0 541 325" preserveAspectRatio="xMidYMid meet"><defs><clipPath id="rr"><rect x="3" y="3" width="535" height="319" rx="19"/></clipPath><clipPath id="lc"><rect x="56" y="40" width="269" height="172"/></clipPath><linearGradient id="gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".07"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
  <g clip-path="url(#rr)"><image href="${IMG}" x="-6" y="-6" width="553" height="337"/></g><rect x="3" y="3" width="535" height="319" rx="19" fill="none" stroke="rgba(170,210,255,.28)" stroke-width="1.4"/>
  <g id="lbl" fill="#eef2f6" font-weight="700" font-size="12.5" letter-spacing=".4" text-anchor="middle" pointer-events="none" style="text-rendering:geometricPrecision">
  <text x="412" y="51">auto</text><text x="495" y="51">menu</text><text x="412" y="101">man</text><text x="495" y="101">info</text><text x="412" y="151">fav</text>
  <path d="M488 143.5h8.5a5.2 5.2 0 0 1 0 10.4H489.5M492 139.6 487.8 143.5 492 147.4" fill="none" stroke="#eef2f6" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="54" y="283" font-size="23" font-weight="800" text-anchor="start" textLength="96" lengthAdjust="spacingAndGlyphs" letter-spacing="0" style="font-family:Outfit,Inter,system-ui,sans-serif">RC310</text><rect x="54" y="286" width="96" height="2" fill="#eef2f6"/></g>
  <g id="stat" pointer-events="none" text-anchor="middle"></g>
  <rect x="56" y="40" width="269" height="172" fill="#05080b"/><g id="lcdW" style="transition:opacity .4s"><g clip-path="url(#lc)" id="lcd"></g></g><rect x="56" y="40" width="269" height="172" fill="url(#gl)"/><rect x="56.5" y="40.5" width="268" height="171" fill="none" stroke="#1d2329"/>
  ${B.map(([b,x,y])=>`<circle class="rcb" data-b="${b}" cx="${x}" cy="${y}" r="24" fill="transparent"/>`).join('')}
  <g id="kInd"><circle cx="447" cy="196" r="3.4" fill="#9fdcff" opacity=".9"/></g><circle class="knob" id="knob" cx="447" cy="246" r="64" fill="transparent"/></svg></div>`;
  const R=this.shadowRoot,self=this;
  R.querySelectorAll('.rcb').forEach(b=>{let t=null,lg=false;
   b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('p');lg=false;t=setTimeout(()=>{lg=true;self._key(b.dataset.b,true);},650);});
   const up=e=>{clearTimeout(t);b.classList.remove('p');};
   b.addEventListener('pointerup',e=>{if(!t)return;up();if(!lg)self._key(b.dataset.b,false);t=null;});
   b.addEventListener('pointerleave',()=>{clearTimeout(t);t=null;b.classList.remove('p');});b.addEventListener('pointercancel',()=>{clearTimeout(t);t=null;b.classList.remove('p');});});
  const k=R.getElementById('knob');let drag=null;
  const ang=e=>{const r=k.getBoundingClientRect();return Math.atan2(e.clientY-(r.top+r.height/2),e.clientX-(r.left+r.width/2))*180/Math.PI;};
  const rot=()=>R.getElementById('kInd').setAttribute('transform',`rotate(${this._ang} 447 246)`);
  k.addEventListener('pointerdown',e=>{e.preventDefault();k.setPointerCapture(e.pointerId);drag={a:ang(e),acc:0,mv:0};});
  k.addEventListener('pointermove',e=>{if(!drag)return;let a=ang(e),d=a-drag.a;if(d>180)d-=360;if(d<-180)d+=360;drag.a=a;drag.acc+=d;drag.mv+=Math.abs(d);this._ang+=d;rot();while(Math.abs(drag.acc)>=26){const s=Math.sign(drag.acc);drag.acc-=s*26;this._turn(s);}});
  k.addEventListener('pointerup',e=>{if(drag&&drag.mv<6)this._press();drag=null;});k.addEventListener('pointercancel',()=>drag=null);
  k.addEventListener('wheel',e=>{e.preventDefault();const s=e.deltaY<0?1:-1;this._ang+=s*26;rot();this._turn(s);},{passive:false});
  this._draw();}
 _ctrlTxt(){const m=this._s('ctrl'),infl=this._n('infl')||0;
  const l1=m==='Wetter kompensiert'?(infl>0?'Außentemperaturgeführt mit Raumeinfluss':'Außentemperaturgeführt'):m==='Basispunkt Außentemp.'?'Außentemperaturgeführt mit Basispunkt':m==='Raum'?'Raumtemperaturgeführt':m==='Leistung'?'Leistungsgeführt':m==='konstant'?'Konstante Vorlauftemperatur':null;
  const bits=[];const mt=this._s('modeType');if(mt&&mt!=='unavailable'&&mt!=='unknown')bits.push(mt);const tf=this._n('tflow');if(tf!=null)bits.push('Vorlauf-Soll '+f1(tf,0)+' °C');const sm=this._s('sumMode');if(sm&&sm!=='unavailable'&&sm!=='unknown')bits.push(sm);
  return [l1,bits.join(' · ')];}
 _draw(){const g=this.shadowRoot.getElementById('lcd');if(!g)return;g.innerHTML=this._screen();
  const st=this.shadowRoot.getElementById('stat');if(st){const [a,b]=this._ctrlTxt();st.innerHTML=(a?`<text x="190.5" y="234" font-size="13.5" font-weight="600" fill="#cfd8e1">${esc(a)}</text>`:'')+(b?`<text x="190.5" y="250" font-size="10.5" fill="#7f90a2">${esc(b)}</text>`:'');}}
 _screen(){const W=269,H=172,X=56,Y=40,C='#e9eef2',D='#8fa0b3';
  const t=(x,y,s,tx,o='')=>`<text x="${X+x}" y="${Y+y}" font-size="${s}" ${/fill=/.test(o)?'':`fill="${C}"`} ${o}>${esc(tx)}</text>`;
  const rc=(x,y,w,h,f,o='')=>`<rect x="${X+x}" y="${Y+y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
  const s=this._cur();let o='';
  if(!s)return this._std(t,rc,W,H,C,D,X,Y);
  // Kopfzeile
  const title=s.ty==='val'?s.it.l:s.ty==='opts'?s.it.l:s.title||'';
  o+=rc(0,0,W,24,'#0f1b27')+t(10,17,13,title,'font-weight="600"');
  const n=new Date();o+=t(W-8,16,10.5,p2(n.getHours())+':'+p2(n.getMinutes()),`text-anchor="end" fill="${D}"`);
  o+=rc(0,24,W,1,'#1f2c3a');
  if(s.ty==='menu'||s.ty==='opts'){
   const items=s.ty==='menu'?s.items:s.opts,vis=5,rh=27;
   for(let i=0;i<vis;i++){const idx=s.off+i;if(idx>=items.length)break;const it=items[idx],y=29+i*rh,sel=idx===s.sel;
    if(sel)o+=`<rect x="${X+5}" y="${Y+y}" width="${W-18}" height="${rh-3}" rx="4" fill="#e9eef2"/>`;
    const fg=sel?'#0b141c':C,fg2=sel?'#38485a':D;
    if(s.ty==='menu'){o+=t(12,y+17,13,it.l,`fill="${fg}"`);
     let v='';if(it.t==='sub')v='›';else if(it.t==='val'){const x=this._getVal(it);v=x==null?'–':it.zero&&x===0?it.zero:it.fmt?it.fmt(x):f1(x,it.d)+(it.u?' '+it.u:'');}
     else if(it.t==='sel'){const c=this._getSel(it),op=it.opts.map(q=>Array.isArray(q)?q:[q,q]).find(q=>q[0]===c);v=op?op[1]:(c||'–');}
     else if(it.t==='tgl')v=this._getTgl(it)?it.on:it.off;else if(it.t==='inf')v=it.fn?it.fn():'';
     else if(it.t==='txt')v='›';
     if(v)o+=t(W-16,y+17,v==='›'?16:12,v,`text-anchor="end" fill="${fg2}"`);}
    else{const cur=this._getSel(s.it)===it[0];o+=t(12,y+17,13,(cur?'● ':'○ ')+it[1],`fill="${fg}"`);}}
   if(items.length>vis){const th=Math.max(14,(H-34)*vis/items.length),ty=29+(H-36-th)*(s.off/(items.length-vis));o+=rc(W-8,28,3,H-34,'#1a2530')+`<rect x="${X+W-8}" y="${Y+ty}" width="3" height="${th}" rx="1.5" fill="#6f8399"/>`;}
   o+=t(W/2,H-1.5,8.5,'OK = Drehknopf drücken · ↩ zurück','text-anchor="middle" fill="#55667a"');
  }else if(s.ty==='val'){const it=s.it;let tx=it.zero&&s.v===0?it.zero:it.fmt?it.fmt(s.v):f1(s.v,it.d)+(it.u?' '+it.u:'');
   o+=`<g class="bl">${t(W/2,98,tx.length>9?30:42,tx,'text-anchor="middle" font-weight="300"')}</g>`;
   if(it.min!=null&&it.max!=null&&!it.fmt)o+=t(W/2,122,10.5,'Bereich '+f1(it.min,it.d)+' … '+f1(it.max,it.d)+(it.u?' '+it.u:''),`text-anchor="middle" fill="${D}"`);
   o+=t(W/2,H-20,10.5,'Drehen = ändern · Drücken = bestätigen','text-anchor="middle" fill="#6f8399"')+t(W/2,H-6,10.5,'↩ = verwerfen','text-anchor="middle" fill="#6f8399"');
  }else if(s.ty==='conf'){o+=t(W/2,76,15,s.msg,'text-anchor="middle"');
   [['Ja',0],['Nein',1]].forEach(([l,i],j)=>{const x=36+j*108,on=s.sel===i;o+=`<rect x="${X+x}" y="${Y+100}" width="88" height="34" rx="6" fill="${on?'#e9eef2':'#16212c'}" stroke="#2c3b4b"/>`+t(x+44,122,15,l,`text-anchor="middle" fill="${on?'#0b141c':C}"`);});
  }else if(s.ty==='txt'){const rows=s.rows||(s.txt||[]).map(x=>[x,'']);const info=!!s.rows;
   rows.forEach((r,i)=>{const y=44+i*25;if(info){o+=t(10,y+14,12.5,r[0],`fill="${D}"`)+t(W-12,y+14,14,r[1],'text-anchor="end" font-weight="600"');o+=rc(8,y+20,W-16,1,'#16212c');}else o+=t(W/2,56+i*20,12,r[0],'text-anchor="middle" fill="'+D+'"');});}
  return o;}
 _flameImg(){const F=window.__gtkFL&&window.__gtkFL.fr;if(!F||!F.length)return null;const n=performance.now();if(!this._fi||this._fi>=F.length)this._fi=0;if(!this._ft)this._ft=n;while(n-this._ft>=F[this._fi].d){this._ft+=F[this._fi].d;this._fi=(this._fi+1)%F.length;if(n-this._ft>2000){this._ft=n;break;}}
  const f=F[this._fi];if(!f.u){const c=document.createElement('canvas');c.width=64;c.height=Math.max(1,Math.round(64*f.c.height/f.c.width));c.getContext('2d').drawImage(f.c,0,0,c.width,c.height);f.u=c.toDataURL('image/png');}return f.u;}
 _sp(){const s=this._h&&this._h.states[this._c.setpoint];const v=s&&s.attributes?parseFloat(s.attributes.temperature):NaN;return isNaN(v)?this._n('sel'):v;}
 _std(t,rc,W,H,C,D,X,Y){
  const n=k=>this._n(k),now=new Date(),f=f1,mode=this._s('mode'),ma=this._s('master')!=='off',burn=(n('burner')||0)>0||this._on('gas'),ww=this._on('wwAct')||this._on('wwChg');
  const hm=p2(now.getHours())+':'+p2(now.getMinutes());
  let s=t(12,22,17,hm)+t(W/2+4,22,14.5,ma?'Heizung ein':'Heizung aus',`text-anchor="middle" fill="${ma?'#7fe0a0':'#8f9aab'}"`)+t(W-10,21,11.5,WDK[now.getDay()]+' '+p2(now.getDate())+'.'+p2(now.getMonth()+1)+'.'+String(now.getFullYear()).slice(2),`text-anchor="end" fill="#9aa6b6"`);
  const room=n('room'),out=n('out'),sp=this._pend??this._sp(),adj=this._pend!=null||(this._show&&performance.now()-this._show<3000);
  if(adj)s+=t(12,52,15,'Solltemperatur','fill="#ffb38a"')+(this._pend!=null?'<g class="bl">':'')+t(10,112,64,f(sp),'font-weight="300"')+(this._pend!=null?'</g>':'')+t(140,72,20,'°C');
  else s+=t(10,108,72,f(room),'font-weight="200"')+t(146,58,22,'°C');
  s+=`<g transform="translate(${X+W-52} ${Y+40}) scale(2.2)" stroke="${C}" fill="none" stroke-width=".9" stroke-linejoin="round"><path d="M2 8 L9 2 L16 8 M4 7 V14 H14 V7"/><path d="M-3 3 v7 M-3 10 a1.6 1.6 0 1 0 .01 0" /></g>`+t(W-12,100,21,f(out)+'°C','text-anchor="end"');
  s+=`<line x1="${X+10}" y1="${Y+116}" x2="${X+W-10}" y2="${Y+116}" stroke="${C}" stroke-width="1.6"/>`;
  const fl=this._flash&&performance.now()<this._flash.until;
  s+=t(12,140,17,fl?this._flash.m:(mode==='auto'?'auto':'man'))+t(80,140,14,'Soll '+f(sp)+'°','fill="#9aa6b6"');
  if(burn&&this._flameImg())s+=`<image href="${this._flameImg()}" x="${X+W-92}" y="${Y+118}" width="34" height="32" preserveAspectRatio="xMidYMax meet"/>`;
  else if(burn)s+=`<path transform="translate(${X+W-70} ${Y+124}) scale(2)" d="M4 10c-2.5 0-3.5-2-2.5-4 .6-1.2 1.3-1.8 1.2-3.5 1.3.8 2 2.2 1.9 3.5.5-.6.6-1.2.5-1.8 1.3 1.2 2 2.6 1.4 4S5.3 10 4 10z" fill="#ffb347"/>`;
  if(ww)s+=`<path transform="translate(${X+W-44} ${Y+126}) scale(2)" d="M0 3h7v3M3 3V1h4" stroke="#7fd3ff" stroke-width="1" fill="none"/>`;
  if(this._on('lower'))s+=`<path transform="translate(${X+W-24} ${Y+125}) scale(1.6)" d="M7 1a5 5 0 1 0 4 8 4 4 0 0 1-4-8z" fill="${C}"/>`;
  const hr=now.getHours()+now.getMinutes()/60,bx=X+12,bw=W-24;
  s+=`<rect x="${bx}" y="${Y+153}" width="${bw}" height="3" fill="#2a3038"/><rect x="${bx}" y="${Y+153}" width="${bw*hr/24}" height="3" fill="${C}"/><path d="M${bx+bw*hr/24} ${Y+159} l-4 6 h8z" fill="${C}"/>`;
  [0,6,12,18,24].forEach(v=>s+=t(12+bw*v/24,170,10,v,'text-anchor="middle" fill="#8f9aab"'));
  return s;}
}
const FAV=[
 {id:'t',l:'Raumtemperatur',def:true,item:m=>({t:'val',l:'Heizen',k:'comf',min:5,max:30,step:.5,u:'°C',d:1})},
 {id:'a',l:'Absenken',def:true,item:m=>({t:'val',l:'Absenken',k:'eco',min:0,max:30,step:.5,u:'°C',d:1,zero:'Heizung aus'})},
 {id:'w',l:'Warmwasser-Einmalladung',def:true,item:m=>({t:'tgl',l:'WW-Einmalladung',k:'wwOnce',on:'Läuft',off:'Aus'})},
 {id:'h',l:'Heizung Ein/Aus',def:true,item:m=>({t:'tgl',l:'Heizung',k:'master'})},
 {id:'ww',l:'Warmwassertemperatur',def:false,item:m=>({t:'val',l:'Warmwasser',k:'wwSet',min:15,max:60,u:'°C',d:0})}];
customElements.define(TAG,RC);
})();

(()=>{ if(customElements.get('heizung-speicher-card'))return;
const IMG='data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNDAiIGhlaWdodD0iMzUwIiB2aWV3Qm94PSIwIDAgMjQwIDM1MCI+PHJlY3QgeD0iOCIgeT0iMzAiIHdpZHRoPSIxMjgiIGhlaWdodD0iMzAwIiByeD0iMjAiIGZpbGw9IiMzYjQ1NTIiIHN0cm9rZT0iIzZjN2E4YiIgc3Ryb2tlLXdpZHRoPSIzIi8+PHJlY3QgeD0iOTgiIHk9IjIiIHdpZHRoPSIxMiIgaGVpZ2h0PSIzMiIgcng9IjMiIGZpbGw9IiM2YzdhOGIiLz48cmVjdCB4PSIxMzciIHk9IjgiIHdpZHRoPSIxMiIgaGVpZ2h0PSIyNiIgcng9IjMiIGZpbGw9IiM2YzdhOGIiLz48cmVjdCB4PSIxMTQiIHk9IjAiIHdpZHRoPSIxMiIgaGVpZ2h0PSIxMCIgcng9IjMiIGZpbGw9IiM2YzdhOGIiLz48cmVjdCB4PSIxNzAiIHk9IjQiIHdpZHRoPSIyNiIgaGVpZ2h0PSIxMiIgcng9IjMiIGZpbGw9IiM2YzdhOGIiLz48L3N2Zz4=';
const E={tank:'sensor.boiler_dhw_current_intern_temperature',set:'number.thermostat_dhw_set_temperature',tap:'binary_sensor.boiler_tapwater_active',valve:'binary_sensor.boiler_dhw_3_way_valve_active',chg:'binary_sensor.boiler_dhw_charging',flow:'sensor.boiler_dhw_current_tap_water_flow',circ:'switch.boiler_dhw_circulation_active',pump:'binary_sensor.boiler_heating_pump',vl:'sensor.boiler_current_flow_temperature'};
const CSS=`:host{display:block;position:relative;overflow:hidden;height:100%;min-height:120px}
.w{position:absolute;inset:0;container-type:size;font-family:Outfit,Inter,system-ui,-apple-system,"Segoe UI",sans-serif;color:#cfe3f5}
.glow{position:absolute;left:50%;top:50%;width:70cqh;height:70cqh;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,rgba(255,106,46,.5),rgba(255,106,46,0) 68%);opacity:0;transition:opacity 1.6s}
.tank{position:absolute;top:3%;height:94%;aspect-ratio:240/350;left:50%;transform:translateX(-50%);filter:drop-shadow(0 10px 14px rgba(0,0,0,.5))}
.tank svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.col{position:absolute;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;gap:2.2cqh}
.l{left:4%;align-items:flex-start;width:26%}.vv{width:100%;overflow:visible;display:block}.s2{font-size:3.5cqh;color:#7f93a8}.vs{}.r{right:5%;align-items:flex-end;width:25%;text-align:right}@container (max-aspect-ratio:1.5/1){.tank{left:36%}.r{right:3%;width:28%}.v{font-size:8cqh}}
.k{font-size:3.6cqh;letter-spacing:.08em;text-transform:uppercase;color:#8aa0b8}
.v{font-size:11cqh;font-weight:300;line-height:1;color:#eaf4ff;white-space:nowrap}.v small{font-size:4.6cqh;font-weight:400;color:#9fb4ca;margin-left:.6cqh}
.s{font-size:4.2cqh;color:#9fb4ca}.o{color:#ff9a62}.g{color:#7fe0a0}
@keyframes sw{from{transform:translateX(-120px)}to{transform:translateX(260px)}}
.sweep{animation:sw 7s ease-in-out infinite}@keyframes ca{0%,100%{opacity:.05;transform:translateY(0)}50%{opacity:.28;transform:translateY(14px)}}.cau{animation:ca 5s ease-in-out infinite;mix-blend-mode:screen}.cau:nth-of-type(2){animation-duration:7s;animation-delay:-2s}.cau:nth-of-type(3){animation-duration:6s;animation-delay:-4s}`;
const T=(x,y)=>((x-145)*1.5).toFixed(2)+' '+((y-470)*1.5).toFixed(2);
class SP extends HTMLElement{
 setConfig(c){this._cfg=c||{};if(!this._b)this._build();}
 _build(){this._b=true;const r=this.attachShadow({mode:'open'});
  const win='M'+T(162.5,512.5)+' Q'+T(192,515)+' '+T(222.5,521.5)+' L'+T(222.5,664.5)+' Q'+T(192,656)+' '+T(162.5,648)+' Z';
  r.innerHTML=`<style>${CSS}</style><div class="w"><div class="glow"></div>
  <div class="tank"><svg viewBox="0 0 240 350"><defs><clipPath id="cy"><path d="${win}"/></clipPath>
   <linearGradient id="gw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c357c"/><stop id="g1" offset=".1" stop-color="#2b7fe3"/><stop id="g2" offset=".2" stop-color="#7d6ad8"/><stop id="g3" offset=".25" stop-color="#ff8a4c"/><stop id="g4" offset=".4" stop-color="#ff5128"/><stop offset="1" stop-color="#c8260f"/></linearGradient>
   <linearGradient id="gs" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
   <filter id="so" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter><filter id="gl" x="-30%" y="-300%" width="160%" height="700%"><feGaussianBlur stdDeviation="1.6"/></filter></defs>
   <image href="${IMG}" width="240" height="350"/>
   <path d="${win}" fill="#04070b" opacity=".94"/>
   <g clip-path="url(#cy)"><g transform="translate(25.5 61.5) skewY(11.5) scale(1.5)">
    <rect x="0" y="0" width="62" height="156" fill="url(#gw)"/>
    <rect id="bd" x="-4" y="70" width="70" height="22" fill="#fff" opacity=".2" filter="url(#so)"/>
    <path id="w1" d="" fill="none" stroke="#ffffff" stroke-width="1.6" opacity=".7" filter="url(#gl)"/>
    <path id="w1b" d="" fill="none" stroke="#fff" stroke-width=".7" opacity=".8"/>
    <path id="w2" d="" fill="none" stroke="#cfe6ff" stroke-width="1" opacity=".4"/>
    <ellipse class="cau" cx="20" cy="50" rx="14" ry="26" fill="#fff" filter="url(#so)"/><ellipse class="cau" cx="44" cy="95" rx="12" ry="30" fill="#fff" filter="url(#so)"/><ellipse class="cau" cx="30" cy="130" rx="16" ry="20" fill="#fff" filter="url(#so)"/><g id="bb"></g>
    <rect x="0" y="0" width="10" height="156" fill="#000" opacity=".3"/><rect x="52" y="0" width="10" height="156" fill="#000" opacity=".24"/><rect x="9" y="0" width="5" height="156" fill="#fff" opacity=".18"/>
    <rect class="sweep" x="-40" y="-20" width="26" height="200" fill="url(#gs)"/>
   </g></g>
   <path d="${win}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.2"/>
   <text id="pc" x="70.5" y="190" text-anchor="middle" fill="#fff" font-size="24" font-family="Outfit,Inter,sans-serif" style="paint-order:stroke" stroke="rgba(0,0,0,.45)" stroke-width="4">– %</text>
   <text id="lt" x="70.5" y="211" text-anchor="middle" fill="#fff" font-size="13" opacity=".9" style="paint-order:stroke" stroke="rgba(0,0,0,.45)" stroke-width="3">&nbsp;</text>
  </svg></div>
  <div class="col r"><div class="k">Speicher</div><div class="v" id="tp">–<small>°C</small></div><div class="s" id="so2">Soll –</div><div class="s" id="st">–</div></div></div>`;
  this.$=id=>r.getElementById(id);this._vinit();this._lv=null;this._tg=.5;this._bub=[];this._t0=performance.now();this._on=false;this._tap=false;
  let lt=performance.now();const loop=now=>{requestAnimationFrame(loop);if(!this.isConnected)return;const d=Math.min(.1,(now-lt)/1000);lt=now;(this._vfl||[]).forEach(f=>f.tick(d));this._tick((now-this._t0)/1000);};requestAnimationFrame(loop);}
 set hass(h){this._h=h;const g=k=>{const s=h.states[E[k]];return s?s.state:null},n=k=>{const v=parseFloat(g(k));return isNaN(v)?null:v},on=k=>g(k)==='on';
  const tk=n('tank'),so=n('set')||50;if(tk!=null)this._tg=Math.max(0,Math.min(1,(tk-10)/Math.max(1,so-10)));if(this._lv==null&&tk!=null)this._lv=this._tg;
  this._on=on('chg')||on('valve');this._tap=on('tap');const fl=n('flow')||0,f1=v=>v.toFixed(1).replace('.',',');
  const $=this.$;if(!$)return;$('tp').innerHTML=(tk!=null?f1(tk):'–')+'<small>°C</small>';$('so2').textContent='Soll '+(so!=null?f1(so).replace(',0',''):'–')+' °C';
  const st=this._tap?'Zapfung':(this._on?'Ladung läuft':'Bereit');$('st').textContent=st;$('st').className='s '+(this._on?'o':(this._tap?'':'g'));
  
  this.shadowRoot.querySelector('.glow').style.opacity=this._on?'.55':(this._tg>.8?'.18':'0');}

 _vinit(){if(!this.$('v1'))return;const NS='http://www.w3.org/2000/svg',$=this.$,pw=9,P=[['v1','M100,34 V77'],['v2','M123,100 H192'],['v3','M100,123 V180']];this._vfl=[];
  P.forEach(([id,d])=>{$(id).innerHTML=`<path d="${d}" stroke="rgba(0,0,0,.6)" stroke-width="${pw+3}"/><path d="${d}" stroke="#4b5766" stroke-width="${pw}"/><path d="${d}" stroke="rgba(255,255,255,.18)" stroke-width="1.4" transform="translate(-2 -2)"/><path class="fz" d="${d}" stroke-width="${pw*.64}" opacity="0" style="transition:opacity .8s,stroke .8s"/>`;});
  const g=$('vf');P.forEach(([id,d],i)=>{const pe=this.shadowRoot.querySelector('#'+id+' .fz');const f=window.__hzFlow&&window.__hzFlow(g,pe,{r:3.6,gap:15,sp:()=>this._vsp||38,col:()=>this._vcol||'#ff7a45'});if(f)this._vfl.push(f);});}
 _vst(ww,pump,vl){const $=this.$;if(!$||!this._vfl)return;const heat=pump&&!ww&&(vl||0)>25,rc=window.__hzRcol||(()=>'#ff6a3a');this._vcol=ww?'#ff7a45':rc(vl||40);const col=ww?'#ff6a3a':rc(vl||40);
  const z=n=>this.shadowRoot.querySelector('#'+n+' .fz');[['v1',ww||heat],['v2',heat],['v3',ww]].forEach(([id,on])=>{const e=z(id);e.setAttribute('stroke',col);e.setAttribute('opacity',on?.95:0);});
  this._vfl.forEach((f,i)=>{f.on=i===0?(ww||heat):(i===1?heat:ww);});this._vsp=ww?48:38;
  const r=ww?90:0;$('va').style.transform='rotate('+r+'deg)';$('va2').style.transform='rotate('+r+'deg)';$('va').setAttribute('fill',ww?'#ffb347':'#ff5a2e');$('va2').setAttribute('fill',ww?'#ffb347':'#ff5a2e');
  $('vt').textContent=vl!=null?vl.toFixed(0)+'°':'–';$('vs').textContent=ww?'Warmwasser-Bereitung':(heat?'Heizbetrieb':'Bereit');$('vs').className='s '+(ww?'o':(heat?'g':''));}
 get charging(){return this._on;}
 tankRect(){const t=this.shadowRoot&&this.shadowRoot.querySelector('.tank');return t?t.getBoundingClientRect():null;}
 ports(){const t=this.shadowRoot&&this.shadowRoot.querySelector('.tank');if(!t)return null;const r=t.getBoundingClientRect();if(!r.width)return null;const s=r.width/240;return{blue:{x:r.left+104*s,y:r.top+11*s},red:{x:r.left+143*s,y:r.top+16*s},hb:{x:r.left+120*s,y:r.top+5*s},hr:{x:r.left+183.5*s,y:r.top+11*s}};}
 _tick(dt){const $=this.$;if(this._lv==null)return;this._lv+=(this._tg-this._lv)*.02;const off=1-this._lv,cl=v=>Math.max(0,Math.min(1,v)).toFixed(4);
  $('g1').setAttribute('offset',cl(off-.2));$('g2').setAttribute('offset',cl(off-.07));$('g3').setAttribute('offset',cl(off+.02));$('g4').setAttribute('offset',cl(off+.16));
  const yb=156*off,ph=dt*2.2;$('bd').setAttribute('y',yb-11);let a='',b='';for(let x=0;x<=62;x+=2){const y=yb+Math.sin(x/9+ph)*1.6+Math.sin(x/4.3-ph*1.7)*.5;a+=(x?'L':'M')+x+' '+y.toFixed(2);b+=(x?'L':'M')+x+' '+(yb-7+Math.sin(x/7-ph*1.3)*1.2).toFixed(2);}
  $('w1').setAttribute('d',a);$('w1b').setAttribute('d',a);$('w2').setAttribute('d',b);
  $('pc').textContent=Math.round(this._lv*100)+' %';$('lt').textContent='≈ '+Math.round(this._lv*120)+' L warm';
  const NS='http://www.w3.org/2000/svg',g=$('bb'),h=156-yb,want=Math.min(22,Math.round(h/9)*(this._on?1.5:.8));
  if(this._bub.length<want&&Math.random()<(this._on?.35:.14)){const e=document.createElementNS(NS,'circle');e.setAttribute('fill','rgba(255,255,255,.2)');e.setAttribute('stroke','rgba(255,255,255,.85)');e.setAttribute('stroke-width','.4');g.appendChild(e);this._bub.push({e,x:4+Math.random()*54,y:150,r:.8+Math.random()*1.9,v:6+Math.random()*9,p:Math.random()*6});}
  for(let i=this._bub.length-1;i>=0;i--){const q=this._bub[i];q.y-=q.v*.016*(this._on?1.6:1);q.p+=.05;if(q.y<yb+1){q.e.remove();this._bub.splice(i,1);continue;}q.e.setAttribute('cx',(q.x+Math.sin(q.p)*1.4).toFixed(2));q.e.setAttribute('cy',q.y.toFixed(2));q.e.setAttribute('r',q.r.toFixed(2));}}
}
customElements.define('heizung-speicher-card',SP);})();

(()=>{ if(customElements.get('heizung-kreis-card'))return;
const E={vl:'sensor.boiler_current_flow_temperature',rl:'sensor.heizung_rucklauf_temperatur_heizungs_rucklauf',burner:'sensor.boiler_burner_current_power',pump:'binary_sensor.boiler_heating_pump',heating:'binary_sensor.boiler_heating_active',valve:'binary_sensor.boiler_dhw_3_way_valve_active',chg:'binary_sensor.boiler_dhw_charging',tap:'binary_sensor.boiler_tapwater_active'};
const ROOMS=window.HZ_ROOMS||[{n:'Küche',e:'sensor.humidity_kuche_temperature',t:'22',f:.7,c:'climate.thermostat_kuche_typ_22'},{n:'Keller',e:'sensor.humidity_keller_temperature',t:'22',f:.7,c:'climate.thermostat_keller_typ_22'},{n:'Bad',e:'sensor.humidity_badezimmer_temperature',t:'22',f:.7,c:'climate.thermostat_badezimmer_typ_22'},{n:'Wohnzimmer',e:'sensor.thermostat_hc1_current_room_temperature',t:'33',f:.95,c:'climate.thermostat_wohnzimmer_typ_33'},{n:'Arbeitszimmer',e:'sensor.humidity_arbeitszimmer_temperature',t:'33',f:.8,c:'climate.thermostat_arbeitszimmer_typ_33'},{n:'Schlafzimmer',e:'sensor.humidity_schlafzimmer_temperature',t:'22',f:.92,c:null,noTrv:true},{n:'Schlafzimmer',e:'sensor.humidity_schlafzimmer_temperature',t:'33',f:.92,hide:true,c:null,noTrv:true}];
const TRV_IMG='data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4OSIgaGVpZ2h0PSI3NyIgdmlld0JveD0iMCAwIDg5IDc3Ij48cmVjdCB4PSI2IiB5PSIxNCIgd2lkdGg9IjY0IiBoZWlnaHQ9IjUwIiByeD0iMTAiIGZpbGw9IiNlNmU5ZWQiIHN0cm9rZT0iIzlhYTNhZCIgc3Ryb2tlLXdpZHRoPSIzIi8+PHJlY3QgeD0iNzAiIHk9IjMwIiB3aWR0aD0iMTYiIGhlaWdodD0iMTgiIHJ4PSIzIiBmaWxsPSIjOWFhM2FkIi8+PC9zdmc+';
const climT=(h,e)=>{if(!h||!e)return null;const s=h.states[e];return s&&s.attributes&&s.attributes.temperature!=null?s.attributes.temperature:null};
const HD=[.1,.15,.2,.5,.7,.95,1];
const RC=[[22,[63,169,255]],[27,[110,140,255]],[31,[168,110,240]],[35,[230,95,160]],[39,[255,95,70]],[45,[255,75,34]]];
const rcol=t=>{if(t==null||isNaN(t))t=22;const S=RC;if(t<=S[0][0])return'rgb('+S[0][1]+')';for(let i=1;i<S.length;i++)if(t<=S[i][0]){const a=S[i-1],b=S[i],q=(t-a[0])/(b[0]-a[0]);return'rgb('+a[1].map((v,j)=>Math.round(v+(b[1][j]-v)*q))+')'}return'rgb('+S[S.length-1][1]+')'};
const lt=c=>{let m=/rgb\((\d+),(\d+),(\d+)\)/.exec(c);let r,g,b;if(m){r=+m[1];g=+m[2];b=+m[3];}else{m=/#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(c);if(!m)return c;r=parseInt(m[1],16);g=parseInt(m[2],16);b=parseInt(m[3],16);}const f=.7;return'rgb('+Math.round(r+(255-r)*f)+','+Math.round(g+(255-g)*f)+','+Math.round(b+(255-b)*f)+')';};
window.__hzFlow=(grp,pathEl,o)=>{const NS='http://www.w3.org/2000/svg',L=pathEl.getTotalLength(),n=Math.max(1,Math.round(L/o.gap)),dots=[],s=o.r;
 for(let i=0;i<n;i++){const e=document.createElementNS(NS,'path');e.setAttribute('d',`M${-s*.9},${-s} L${s*.55},0 L${-s*.9},${s}`);e.setAttribute('fill','none');e.setAttribute('stroke-linecap','round');e.setAttribute('stroke-linejoin','round');e.setAttribute('stroke-width',Math.max(1.7,s*.5).toFixed(2));e.setAttribute('opacity',0);grp.appendChild(e);dots.push({o:i*(L/n),e});}
 return{on:false,_was:false,t:0,fc:0,tick(dt){if(!this.on){if(this._was){dots.forEach(d=>d.e.setAttribute('opacity',0));this._was=false;}return;}this._was=true;this.t+=dt*o.sp();this.fc++;
  for(const d of dots){const p=(d.o+this.t)%L,pt=pathEl.getPointAtLength(p),p2=pathEl.getPointAtLength(Math.min(L,p+2)),q=pathEl.getPointAtLength(Math.max(0,p-2)),ang=Math.atan2(p2.y-q.y,p2.x-q.x)*57.2958,u=p/L,fade=Math.min(1,Math.min(u,1-u)*Math.max(10,L/40));d.e.setAttribute('transform',`translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${ang.toFixed(0)})`);d.e.setAttribute('opacity',(.95*fade).toFixed(2));if(!d.i||(this.fc+((d.o*7)|0))%10===0){d.i=1;d.e.setAttribute('stroke',lt(o.col(pt.x,pt.y)));}}}};};
const CSS=`:host{display:block;position:relative;overflow:hidden;height:100%;min-height:120px}
.w{position:absolute;inset:0;container-type:size;font-family:Outfit,Inter,system-ui,-apple-system,"Segoe UI",sans-serif;color:#cfe3f5}
svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.chip{position:absolute;transform:translateX(-50%);border-radius:14px;padding:.9cqh 1.6cqh 1cqh;text-align:center;white-space:nowrap;background:rgba(255,255,255,.055);border:1px solid rgba(160,205,255,.16);box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 6px 14px rgba(0,0,0,.22)}
.chip small{display:block;color:#9fb4ca;font-size:3.6cqh}.chip b{display:block;font-weight:300;font-size:8.4cqh;line-height:1.1;color:#f0f6ff}.chip em{display:block;font-style:normal;font-size:3.4cqh;color:#7f8a99;transition:color .8s}
.trv{position:absolute;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;gap:2px;pointer-events:none;z-index:6}
.trv img{width:26px;height:auto;display:block;filter:drop-shadow(0 2px 4px rgba(0,0,0,.6))}
.trv .ro{background:rgba(8,16,12,.9);border:1px solid rgba(110,230,160,.55);border-radius:5px;padding:1px 4px;font:700 9px/1.3 Outfit,monospace;color:#7CF2A6;letter-spacing:.02em;white-space:nowrap;box-shadow:0 0 6px rgba(70,230,140,.3)}
@keyframes rise{0%{transform:translateY(6px);opacity:0}50%{opacity:.9}100%{transform:translateY(-12px);opacity:0}}
@keyframes puff{0%{transform:translateY(0) scale(.45);opacity:0}22%{opacity:.85}100%{transform:translateY(var(--rise,-40px)) scale(1.9);opacity:0}}.puff{transform-box:fill-box;transform-origin:center;animation:puff 3.4s ease-out infinite}
.wave{animation:rise 1.8s ease-in-out infinite}.mv{animation:mv var(--d,1.4s) linear infinite}`;
window.__hzRcol=rcol;
class KR extends HTMLElement{
 setConfig(c){this._cfg=c||{};if(!this._b)this._build();}
 _build(){this._b=true;const r=this.attachShadow({mode:'open'});r.innerHTML=`<style>${CSS}</style><div class="w"><svg></svg></div>`;this._svg=r.querySelector('svg');this._w=r.querySelector('.w');this._F=null;this._R=null;this._m=null;
  this._ro=new ResizeObserver(()=>this._size());this._ro.observe(this._w);this._size();}
 disconnectedCallback(){if(this._ro)this._ro.disconnect();}
 _size(){const b=this._w.getBoundingClientRect();if(b.width&&(b.width!==this._cw||b.height!==this._ch)){this._cw=b.width;this._ch=b.height;this._draw();}}
 setEntry(f,r){if(f!==this._F||r!==this._R){this._F=f;this._R=r;this._draw();}}
 get vl(){return this._m?this._m.VL:null}get rl(){return this._m?this._m.RL:null}get heatOn(){return !!(this._m&&this._m.heatOn)}
 _draw(){try{this.__draw();}catch(e){console.error('[heizung-kreis-card] _draw failed:',e);}}
 __draw(){const cw=this._cw,ch=this._ch,F=this._F,R=this._R;if(!cw||!ch||F==null)return;const NS='http://www.w3.org/2000/svg',svg=this._svg;
  const mk=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);(p||svg).appendChild(e);return e};
  svg.innerHTML='';this._w.querySelectorAll('.chip').forEach(c=>c.remove());svg.setAttribute('viewBox',`0 0 ${cw} ${ch}`);
  const pw=Math.max(7,ch*.034),ym=ch*.085,yr=ch-ch*.075,left=ch*.07,right=F-pw*3,pitch=(right-left)/7,rw=Math.min(pitch*.8,ch*.72),rh=Math.min(rw*.62,ch*(ch<170?.34:.4)),ry=ym+ch*.125;
  const defs=mk('defs',{});
  defs.innerHTML=`<linearGradient id="gRad" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f3f5f8"/><stop offset="1" stop-color="#b3bac4"/></linearGradient><linearGradient id="gSh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/></linearGradient><radialGradient id="gPf" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff4e8" stop-opacity=".85"/><stop offset=".55" stop-color="#ffb98a" stop-opacity=".45"/><stop offset="1" stop-color="#ff8a4c" stop-opacity="0"/></radialGradient><radialGradient id="gGl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff6a2e" stop-opacity=".7"/><stop offset="1" stop-color="#ff6a2e" stop-opacity="0"/></radialGradient><filter id="sf" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${Math.max(2,ch*.014)}"/></filter>`;
  const slots=[];for(let j=0;j<7;j++){const i=6-j,x=left+j*pitch+(pitch-rw)/2;slots.push({i,j,x,xf:x+rw*.12,xr:x+rw*.88});}
  const gF=mk('linearGradient',{id:'gF',gradientUnits:'userSpaceOnUse',x1:F,y1:0,x2:slots[0].xf,y2:0},defs),gR=mk('linearGradient',{id:'gR',gradientUnits:'userSpaceOnUse',x1:slots[0].xr,y1:0,x2:R,y2:0},defs);
  this._gF=gF;this._gR=gR;this._sl=slots;
  const dF=`M${F},0V${ym}H${slots[0].xf}`,dR=`M${slots[0].xr},${yr}H${R}V0`;
  this._tint=[];
  const pipe=(d,stroke,key)=>{mk('path',{d,fill:'none',stroke:'rgba(0,0,0,.55)','stroke-width':pw+4,'stroke-linecap':'butt'});mk('path',{d,fill:'none',stroke:'#232a34','stroke-width':pw});mk('path',{d,fill:'none',stroke:'#4a5566','stroke-width':Math.max(1.5,pw*.16),transform:`translate(${-pw*.2} ${-pw*.2})`,opacity:.6});const t=mk('path',{d,fill:'none',stroke,'stroke-width':pw*.62,opacity:0,style:'transition:opacity .8s'});this._tint.push({t,d,key});return t;};
  // Abzweige zuerst (unter den Hauptleitungen)
  slots.forEach(s=>{s.fd=pipe(`M${s.xf},${ym}V${ry}`,'#ff4b22','f');s.rd=pipe(`M${s.xr},${ry+rh}V${yr}`,'#5fb4ff','r');});
  pipe(dF,'url(#gF)','f');pipe(dR,'url(#gR)','r');
  // Heizkoerper
  slots.forEach(s=>{const c=ROOMS[s.i],x=s.x,y=ry,g=mk('g',{});s.c=c;
   mk('path',{d:`M${s.xf} ${y-8}V${y}`,stroke:'#232a34','stroke-width':pw*.8,'stroke-linecap':'round'},g);mk('path',{d:`M${s.xr} ${y+rh}V${y+rh+8}`,stroke:'#232a34','stroke-width':pw*.8,'stroke-linecap':'round'},g);
   s.glow=mk('ellipse',{cx:x+rw/2,cy:y+rh/2,rx:rw*.8,ry:rh*.9,fill:'url(#gGl)',opacity:0,style:'transition:opacity 2s'},g);
   mk('rect',{x:x+4,y:y+8,width:rw,height:rh,rx:rh*.07,fill:'#000',opacity:.45,filter:'url(#sf)'},g);
   mk('rect',{x,y,width:rw,height:rh,rx:rh*.07,fill:'url(#gRad)'},g);
   const lg=mk('linearGradient',{id:'h'+s.i,x1:0,x2:0,y1:0,y2:1},defs);s.s1=mk('stop',{offset:0,'stop-color':'#ff4b22','stop-opacity':0},lg);s.s2=mk('stop',{offset:1,'stop-color':'#ffb347','stop-opacity':0},lg);
   mk('rect',{x,y,width:rw,height:rh,rx:rh*.07,fill:`url(#h${s.i})`},g);
   const st=c.t=='11'?rw*.077:c.t=='22'?rw*.054:rw*.038;for(let xx=x+st;xx<x+rw-2;xx+=st)mk('rect',{x:xx-1,y:y+rh*.07,width:2,height:rh*.86,rx:1,fill:'#5d6672',opacity:.35},g);
   mk('rect',{x,y,width:rw,height:rh*.45,rx:rh*.07,fill:'url(#gSh)',opacity:.5},g);mk('rect',{x:x+.5,y:y+.5,width:rw-1,height:rh-1,rx:rh*.06,fill:'none',stroke:'#fff','stroke-opacity':.5},g);
   s.wv=mk('g',{opacity:0,style:'transition:opacity 1.5s'},g);const rise=ch*.13;for(let q=0;q<5;q++){const cxp=x+rw*(.12+q*.19),r0=Math.max(5,rh*(.07+(q%2)*.025));mk('circle',{cx:cxp,cy:y-r0*.4,r:r0,fill:'url(#gPf)',class:'puff',style:`--rise:${-rise}px;animation-delay:${(q*.7).toFixed(2)}s;animation-duration:${(3.2+(q%3)*.5).toFixed(2)}s`},s.wv);}
   mk('text',{x:x+rw-7,y:y+rh-8,'text-anchor':'end',fill:'#6b7480','font-size':ch*.03},g).textContent='Typ '+c.t;
   s.est=mk('text',{x:x+rw/2,y:y+rh*.5,'text-anchor':'middle','dominant-baseline':'central',fill:'#2a0d08','font-size':rh*.4,'font-weight':600,'font-family':'Outfit,Inter,sans-serif',opacity:0,style:'transition:opacity 1s;paint-order:stroke',stroke:'rgba(255,240,230,.75)','stroke-width':Math.max(3,rh*.045),'stroke-linejoin':'round'},g);
   if(!c.hide){const d=document.createElement('div');d.className='chip';d.style.left=(x+rw/2)+'px';d.style.top=(y+rh+ch*.035)+'px';d.innerHTML=`<small>${c.n}</small><b>–</b>${(ch<170||pitch<150)?'':'<em>&nbsp;</em>'}`;this._w.appendChild(d);s.chip=d;}
if(!c.noTrv){const tv=document.createElement('div');tv.className='trv';tv.style.left=s.xf+'px';tv.style.top=(y-8)+'px';tv.innerHTML=`<img src="${TRV_IMG}" alt=""><div class="ro">–</div>`;this._w.appendChild(tv);s.trv=tv.querySelector('.ro');}
});
  const fg=mk('g',{});this._fl=[];this._pw=pw;const self=this;
  const mkf=(d,colf)=>{const pe=mk('path',{d,fill:'none',stroke:'none'});const f=window.__hzFlow(fg,pe,{r:Math.max(3,pw*.4),gap:Math.max(34,pw*4.4),sp:()=>self._spd||0,col:colf});this._fl.push(f);return f;};
  const interp=(S,v)=>{if(!S)return 22;if(v<=S[0][0])return S[0][1];for(let q=1;q<S.length;q++)if(v<=S[q][0]){const a=S[q-1],b=S[q],u=(v-a[0])/((b[0]-a[0])||1);return a[1]+(b[1]-a[1])*u}return S[S.length-1][1]};
  mkf(dF,(x)=>rcol(interp(self._stF,(F-x)/(F-slots[0].xf))));mkf(dR,(x)=>rcol(interp(self._stR,(x-slots[0].xr)/(R-slots[0].xr))));
  slots.forEach(s=>{mkf(`M${s.xf},${ym}V${ry}`,()=>rcol(self._Tv?self._Tv[s.i]:35));mkf(`M${s.xr},${ry+rh}V${yr}`,()=>rcol(self._Tr?self._Tr[s.i]:30));});
  if(!this._loop){this._loop=true;let last=performance.now();const lp=now=>{requestAnimationFrame(lp);if(!this.isConnected)return;const dt=Math.min(.1,(now-last)/1000);last=now;(this._fl||[]).forEach(f=>f.tick(dt));};requestAnimationFrame(lp);}
  this._apply();}
 set hass(h){this._h=h;this._apply();}
 _apply(){try{this.__apply();}catch(e){console.error('[heizung-kreis-card] _apply failed:',e);}}
 __apply(){const h=this._h,sl=this._sl;if(!h||!sl)return;const g=k=>{const s=h.states[k];return s?s.state:null},n=k=>{const v=parseFloat(g(k));return isNaN(v)?null:v},on=k=>g(k)==='on';
  const VL=n(E.vl)??0,RL=n(E.rl)??0,ww=on(E.valve)||on(E.chg),pump=on(E.pump),heatOn=pump&&!ww&&VL>25,SP=Math.max(0,VL-RL);
  const rooms=ROOMS.map(r=>n(r.e));
  const W=HD.map(d=>1.25-.6*d),dbar=HD.reduce((a,d,i)=>a+d*W[i],0)/W.reduce((a,b)=>a+b,0);
  const Tv=HD.map(d=>VL-1.8*d),Tr=HD.map((d,i)=>{const rt=rooms[i]??20;return Math.max(rt+.5,Math.min(Tv[i]-1,RL+SP*.55*(dbar-d)))});
  const cum=[];{let a=0,b=0;for(let i=6;i>=0;i--){a+=W[i]*Tr[i];b+=W[i];cum[i]=a/b;}}
  this._m={VL,RL,heatOn};
  const x0=this._F-sl[0].xf,x1=sl[6].xr-sl[0].xr;// Gradienten-Stops
  const stF=[[0,VL]];sl.slice().sort((a,b)=>b.i-a.i).reverse();for(let i=0;i<7;i++){const s=sl[6-i];stF.push([(this._F-s.xf)/(this._F-sl[0].xf),Tv[i]]);}
  const stR=[];for(let j=0;j<7;j++){const s=sl[j];stR.push([(s.xr-sl[0].xr)/(this._R-sl[0].xr),cum[s.i]]);}stR.push([1,RL]);
  const fill=(gr,st)=>{gr.innerHTML='';st.forEach(([o,t])=>{const e=document.createElementNS('http://www.w3.org/2000/svg','stop');e.setAttribute('offset',Math.max(0,Math.min(1,o)).toFixed(4));e.setAttribute('stop-color',heatOn?rcol(t):'#40586f');gr.appendChild(e);});};
  fill(this._gF,stF);fill(this._gR,stR);
  sl.forEach(s=>{const i=s.i;s.fd.setAttribute('stroke',heatOn?rcol(Tv[i]):'#40586f');s.rd.setAttribute('stroke',heatOn?rcol(Tr[i]):'#40586f');});
  const sp=Math.max(.5,Math.min(2,(n(E.burner)||0)>0?1.3:.7));
  this._tint.forEach(o=>{o.t.setAttribute('opacity',heatOn?.9:0);});this._Tv=Tv;this._Tr=Tr;this._stF=stF.map(a=>[a[0],a[1]]);this._stR=stR.map(a=>[a[0],a[1]]);this._spd=heatOn?95*sp:0;(this._fl||[]).forEach(f=>f.on=heatOn);
  const fmt=v=>v==null?'–':v.toFixed(1).replace('.',',');
  sl.forEach(s=>{const i=s.i,t=rooms[i]??20,f=s.c.f||.8,top=heatOn?t+(Tv[i]-t)*(.6+.4*f):t,bot=heatOn?t+(Tr[i]-t)*(.5+.5*f):t,avg=(top+bot)/2,a=v=>Math.max(0,Math.min(.85,(v-22)/22));
   s.s1.setAttribute('stop-color',rcol(top));s.s1.setAttribute('stop-opacity',a(top));s.s2.setAttribute('stop-color',rcol(bot));s.s2.setAttribute('stop-opacity',a(bot)*.8);
   s.glow.setAttribute('opacity',heatOn?Math.min(.7,a(avg)):0);s.wv.setAttribute('opacity',heatOn&&avg>28?1:0);s.est.textContent=Math.round(avg)+'°';s.est.setAttribute('opacity',heatOn?1:0);
   const ctgt=climT(h,s.c.c);
if(s.chip){s.chip.querySelector('b').textContent=fmt(rooms[i])+' °C';const em=s.chip.querySelector('em');if(em){em.textContent=heatOn?`Heizkörper ≈ ${Math.round(avg)} °C`:'Heizkörper kalt';em.style.color=heatOn?'#ffb38a':'#7f8a99';}}
if(s.trv)s.trv.textContent=ctgt!=null?`${fmt(ctgt)}°C`:'–';
});}
}
customElements.define('heizung-kreis-card',KR);})();


(()=>{
const TAG='gastank-fuellstand-card';
if(customElements.get(TAG))return;
function mountGastank(root,host,fitEl,IMG){

const META=[{"ax": 0, "ay": 0, "w": 29, "h": 29, "ox": 14.1, "oy": 13.6, "x": 350.1, "y": 93.6, "r": 5.0}, {"ax": 30, "ay": 0, "w": 71, "h": 71, "ox": 34.5, "oy": 35.2, "x": 539.5, "y": 104.2, "r": 16.2}, {"ax": 102, "ay": 0, "w": 25, "h": 25, "ox": 12.1, "oy": 11.8, "x": 250.1, "y": 156.8, "r": 3.8}, {"ax": 128, "ay": 0, "w": 39, "h": 39, "ox": 19.0, "oy": 18.6, "x": 307.0, "y": 163.6, "r": 7.5}, {"ax": 168, "ay": 0, "w": 25, "h": 25, "ox": 11.9, "oy": 12.0, "x": 493.9, "y": 128.0, "r": 3.8}, {"ax": 194, "ay": 0, "w": 33, "h": 33, "ox": 16.4, "oy": 16.1, "x": 181.4, "y": 336.1, "r": 6.2}, {"ax": 228, "ay": 0, "w": 33, "h": 33, "ox": 16.2, "oy": 16.2, "x": 178.2, "y": 384.2, "r": 6.2}, {"ax": 262, "ay": 0, "w": 43, "h": 43, "ox": 20.6, "oy": 20.5, "x": 187.6, "y": 425.5, "r": 8.8}, {"ax": 306, "ay": 0, "w": 39, "h": 39, "ox": 19.2, "oy": 19.0, "x": 108.2, "y": 453.0, "r": 7.5}, {"ax": 346, "ay": 0, "w": 29, "h": 29, "ox": 14.1, "oy": 14.5, "x": 125.1, "y": 380.5, "r": 5.0}, {"ax": 376, "ay": 0, "w": 53, "h": 53, "ox": 25.6, "oy": 26.0, "x": 237.6, "y": 368.0, "r": 11.2}, {"ax": 430, "ay": 0, "w": 39, "h": 39, "ox": 19.2, "oy": 19.2, "x": 473.2, "y": 334.2, "r": 7.5}, {"ax": 470, "ay": 0, "w": 29, "h": 29, "ox": 13.9, "oy": 14.5, "x": 438.9, "y": 310.5, "r": 5.0}, {"ax": 500, "ay": 0, "w": 39, "h": 39, "ox": 19.0, "oy": 19.4, "x": 547.0, "y": 312.4, "r": 7.5}, {"ax": 540, "ay": 0, "w": 33, "h": 33, "ox": 16.4, "oy": 16.1, "x": 576.4, "y": 316.1, "r": 6.2}, {"ax": 574, "ay": 0, "w": 39, "h": 39, "ox": 18.8, "oy": 18.6, "x": 560.8, "y": 348.6, "r": 7.5}, {"ax": 614, "ay": 0, "w": 101, "h": 101, "ox": 49.6, "oy": 50.0, "x": 462.6, "y": 383.0, "r": 23.8}, {"ax": 716, "ay": 0, "w": 47, "h": 47, "ox": 22.9, "oy": 23.4, "x": 543.9, "y": 407.4, "r": 10.0}, {"ax": 764, "ay": 0, "w": 25, "h": 25, "ox": 12.4, "oy": 11.9, "x": 526.4, "y": 369.9, "r": 3.8}, {"ax": 790, "ay": 0, "w": 29, "h": 29, "ox": 14.4, "oy": 14.4, "x": 641.4, "y": 382.4, "r": 5.0}, {"ax": 820, "ay": 0, "w": 29, "h": 29, "ox": 14.2, "oy": 14.0, "x": 633.2, "y": 428.0, "r": 5.0}, {"ax": 850, "ay": 0, "w": 43, "h": 43, "ox": 21.2, "oy": 21.2, "x": 183.2, "y": 484.2, "r": 8.8}, {"ax": 894, "ay": 0, "w": 29, "h": 29, "ox": 14.2, "oy": 13.9, "x": 228.2, "y": 419.9, "r": 5.0}, {"ax": 924, "ay": 0, "w": 25, "h": 25, "ox": 12.1, "oy": 12.2, "x": 250.1, "y": 424.2, "r": 3.8}, {"ax": 950, "ay": 0, "w": 21, "h": 21, "ox": 10.5, "oy": 10.4, "x": 264.5, "y": 422.4, "r": 3}, {"ax": 972, "ay": 0, "w": 25, "h": 25, "ox": 11.6, "oy": 11.8, "x": 357.6, "y": 381.8, "r": 3.8}, {"ax": 998, "ay": 0, "w": 29, "h": 29, "ox": 13.6, "oy": 14.2, "x": 362.6, "y": 409.2, "r": 5.0}, {"ax": 1028, "ay": 0, "w": 25, "h": 25, "ox": 12.1, "oy": 12.1, "x": 345.1, "y": 436.1, "r": 3.8}, {"ax": 1054, "ay": 0, "w": 25, "h": 25, "ox": 12.5, "oy": 11.8, "x": 334.5, "y": 371.8, "r": 3.8}, {"ax": 1080, "ay": 0, "w": 25, "h": 25, "ox": 11.9, "oy": 11.6, "x": 483.9, "y": 438.6, "r": 3.8}, {"ax": 1106, "ay": 0, "w": 21, "h": 21, "ox": 9.9, "oy": 9.6, "x": 438.9, "y": 443.6, "r": 3}, {"ax": 1128, "ay": 0, "w": 25, "h": 25, "ox": 11.8, "oy": 11.6, "x": 190.8, "y": 363.6, "r": 3.8}, {"ax": 1154, "ay": 0, "w": 21, "h": 21, "ox": 10.4, "oy": 10.0, "x": 176.4, "y": 358.0, "r": 3}, {"ax": 1176, "ay": 0, "w": 21, "h": 21, "ox": 10.4, "oy": 9.5, "x": 306.4, "y": 335.5, "r": 3.1}, {"ax": 1198, "ay": 0, "w": 21, "h": 21, "ox": 9.8, "oy": 10.2, "x": 515.8, "y": 404.2, "r": 3.1}, {"ax": 1220, "ay": 0, "w": 21, "h": 21, "ox": 10.1, "oy": 9.8, "x": 540.1, "y": 386.8, "r": 3}, {"ax": 1242, "ay": 0, "w": 21, "h": 21, "ox": 10.1, "oy": 9.8, "x": 550.1, "y": 386.8, "r": 3}, {"ax": 1264, "ay": 0, "w": 33, "h": 33, "ox": 16.1, "oy": 15.8, "x": 555.1, "y": 321.8, "r": 6.2}, {"ax": 1298, "ay": 0, "w": 29, "h": 29, "ox": 13.6, "oy": 13.8, "x": 332.6, "y": 371.8, "r": 5.0}, {"ax": 1328, "ay": 0, "w": 29, "h": 29, "ox": 14.5, "oy": 14.2, "x": 484.5, "y": 439.2, "r": 5.0}, {"ax": 1358, "ay": 0, "w": 25, "h": 25, "ox": 11.8, "oy": 12.0, "x": 515.8, "y": 403.0, "r": 3.8}, {"ax": 0, "ay": 102, "w": 21, "h": 21, "ox": 9.6, "oy": 9.5, "x": 577.6, "y": 415.5, "r": 3.1}, {"ax": 22, "ay": 102, "w": 21, "h": 21, "ox": 10.1, "oy": 10.0, "x": 275.1, "y": 438.0, "r": 3.1}, {"ax": 44, "ay": 102, "w": 25, "h": 25, "ox": 11.8, "oy": 12.0, "x": 185.8, "y": 378.0, "r": 3.8}], ROI={x:430,y:240,w:724,h:552};
const DATA={meter:null,flow:0,vl:null,rl:null,burner:0,gasOn:false,pct:50,cap:2700,limit:85,lastFill:'–',prog20:'–',gasToday:0,ltr:null,ref:null};
const load=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s});
const $=id=>root.getElementById(id);
const cv=$('cv'),ctx=cv.getContext('2d',{willReadFrequently:true});
let sW=1,sB=1,paused=false,last=null,ready=false,target=DATA.pct,lev=DATA.pct,demoT=-1,alive=true,visible=true;
const EDG={"T": [116, 116, 116, 116, 116, 116, 116, 116, 116, 116, 116, 116, 116, 116, 116, 113, 108, 103, 97, 92, 87, 81, 75, 70, 67, 66, 65, 64, 63, 62, 61, 60, 59, 58, 57, 57, 56, 56, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 55, 54, 54, 54, 54, 54, 54, 54, 54, 54, 54, 54, 54, 54, 54, 54, 54, 54, 54, 54, 54, 54, 54, 54, 54, 54, 54, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 53, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52, 52, 51, 51, 51, 51, 51, 51, 51, 51, 51, 51, 51, 51, 51, 51, 51, 51, 51, 51, 51, 51, 51, 51, 51, 51, 51, 51, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 49, 49, 49, 49, 49, 49, 49, 49, 49, 49, 49, 49, 49, 49, 49, 49, 49, 49, 49, 49, 49, 49, 49, 49, 49, 49, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 47, 47, 47, 47, 47, 47, 47, 47, 47, 47, 47, 47, 47, 47, 47, 47, 47, 47, 47, 47, 47, 47, 47, 47, 47, 47, 46, 46, 46, 46, 46, 46, 46, 46, 46, 46, 46, 46, 46, 46, 46, 46, 46, 46, 46, 46, 46, 46, 46, 46, 46, 46, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 44, 44, 44, 44, 44, 44, 44, 44, 44, 44, 44, 44, 44, 43, 43, 43, 43, 43, 43, 43, 43, 43, 43, 43, 43, 43, 42, 42, 42, 42, 42, 42, 42, 42, 42, 42, 42, 42, 42, 41, 41, 41, 41, 41, 41, 41, 41, 41, 41, 41, 41, 41, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 39, 39, 39, 39, 39, 39, 39, 39, 39, 39, 39, 39, 39, 38, 38, 38, 38, 38, 38, 38, 38, 38, 38, 38, 38, 38, 37, 37, 37, 37, 37, 37, 37, 37, 37, 37, 37, 37, 37, 36, 36, 36, 36, 36, 36, 36, 36, 36, 36, 36, 36, 36, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 35, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 34, 33, 33, 33, 33, 33, 33, 33, 33, 33, 33, 33, 33, 33, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 31, 31, 31, 31, 31, 31, 31, 31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 29, 29, 29, 29, 29, 29, 29, 29, 29, 29, 29, 29, 29, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 27, 27, 27, 27, 27, 27, 27, 27, 27, 27, 27, 27, 27, 26, 26, 26, 26, 26, 26, 26, 26, 26, 26, 26, 26, 26, 25, 25, 25, 25, 25, 25, 25, 25, 25, 25, 25, 25, 25, 25, 25, 25, 25, 25, 25, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 23, 24, 24, 24, 24, 25, 25, 25, 26, 26, 26, 27, 27, 27, 28, 28, 28, 29, 29, 29, 30, 30, 30, 31, 31, 31, 32, 32, 32, 33, 33, 33, 34, 34, 34, 35, 35, 35, 36, 36, 37, 37, 38, 38, 39, 40, 41, 42, 43, 44, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 62, 63, 64, 65, 66, 67, 69, 71, 73, 75, 78, 81, 84, 87, 91, 94, 97, 100, 104, 107, 113, 123, 139, 159, 179, 199, 219, 238, 256, 272, 283, 288, 288, 288, 288, 288, 288, 288, 288, 288, 288, 288, 288, 288, 288, 288, 288, 288, 288], "B": [103, 103, 103, 103, 103, 103, 103, 103, 103, 103, 103, 103, 103, 103, 103, 106, 112, 120, 131, 144, 159, 177, 196, 218, 238, 257, 275, 293, 310, 326, 341, 356, 369, 382, 393, 405, 415, 423, 432, 439, 446, 452, 457, 461, 465, 469, 472, 476, 479, 482, 485, 487, 489, 491, 493, 494, 495, 495, 496, 497, 498, 498, 499, 500, 500, 501, 502, 502, 503, 504, 504, 505, 506, 507, 507, 508, 508, 509, 509, 510, 510, 510, 510, 510, 509, 509, 509, 509, 509, 509, 509, 509, 509, 509, 508, 508, 508, 508, 508, 508, 508, 508, 508, 508, 507, 507, 507, 507, 507, 507, 507, 507, 507, 507, 507, 506, 506, 506, 506, 506, 506, 506, 506, 506, 506, 505, 505, 505, 505, 505, 505, 505, 505, 505, 505, 504, 504, 504, 504, 504, 504, 504, 504, 504, 504, 504, 504, 503, 503, 503, 503, 503, 503, 503, 503, 503, 503, 503, 503, 503, 502, 502, 502, 502, 502, 502, 502, 502, 502, 502, 502, 502, 501, 501, 501, 501, 501, 501, 501, 501, 501, 501, 501, 501, 501, 500, 500, 500, 500, 500, 500, 500, 500, 500, 500, 500, 500, 500, 499, 499, 499, 499, 499, 499, 499, 499, 499, 499, 499, 499, 499, 498, 498, 498, 498, 498, 498, 498, 498, 498, 498, 498, 498, 498, 497, 497, 497, 497, 497, 497, 497, 497, 497, 497, 497, 497, 496, 496, 496, 496, 496, 496, 496, 496, 496, 496, 496, 496, 496, 495, 495, 495, 495, 495, 495, 495, 495, 495, 495, 495, 495, 495, 494, 494, 494, 494, 494, 494, 494, 494, 494, 494, 494, 494, 494, 493, 493, 493, 493, 493, 493, 493, 493, 493, 493, 493, 493, 492, 492, 492, 492, 492, 492, 492, 492, 492, 492, 492, 492, 492, 491, 491, 491, 491, 491, 491, 491, 491, 491, 491, 491, 491, 491, 490, 490, 490, 490, 490, 490, 490, 490, 490, 490, 490, 490, 490, 489, 489, 489, 489, 489, 489, 489, 489, 489, 489, 489, 489, 489, 488, 488, 488, 488, 488, 488, 488, 488, 488, 488, 488, 488, 487, 487, 487, 487, 487, 487, 487, 487, 487, 487, 487, 487, 487, 486, 486, 486, 486, 486, 486, 486, 486, 486, 486, 486, 486, 486, 485, 485, 485, 485, 485, 485, 485, 485, 485, 485, 485, 485, 485, 484, 484, 484, 484, 484, 484, 484, 484, 484, 484, 484, 484, 483, 483, 483, 483, 483, 483, 483, 483, 483, 483, 483, 483, 483, 482, 482, 482, 482, 482, 482, 482, 482, 482, 482, 482, 482, 482, 481, 481, 481, 481, 481, 481, 481, 481, 481, 481, 481, 481, 481, 480, 480, 480, 480, 480, 480, 480, 480, 480, 480, 480, 480, 480, 479, 479, 479, 479, 479, 479, 479, 479, 479, 479, 479, 479, 478, 478, 478, 478, 478, 478, 478, 478, 478, 478, 478, 478, 478, 477, 477, 477, 477, 477, 477, 477, 477, 477, 477, 477, 477, 477, 476, 476, 476, 476, 476, 476, 476, 476, 476, 476, 476, 476, 476, 475, 475, 475, 475, 475, 475, 475, 475, 475, 475, 475, 475, 474, 474, 474, 474, 474, 474, 474, 474, 474, 474, 474, 474, 474, 473, 473, 473, 473, 473, 473, 473, 473, 473, 473, 473, 473, 473, 472, 472, 472, 472, 472, 472, 472, 472, 472, 472, 472, 472, 472, 471, 471, 471, 471, 471, 471, 471, 471, 471, 471, 471, 471, 471, 470, 470, 470, 470, 470, 470, 470, 470, 470, 470, 470, 470, 469, 469, 469, 469, 469, 469, 469, 469, 469, 469, 469, 469, 469, 468, 468, 468, 468, 468, 468, 468, 468, 467, 467, 467, 467, 466, 466, 466, 466, 465, 465, 465, 465, 464, 464, 464, 463, 463, 463, 463, 462, 462, 462, 462, 461, 461, 461, 461, 460, 460, 460, 459, 459, 459, 459, 458, 458, 458, 458, 457, 457, 457, 456, 456, 456, 455, 455, 454, 454, 453, 453, 452, 451, 451, 450, 450, 449, 449, 448, 447, 447, 446, 446, 445, 445, 444, 443, 443, 442, 442, 441, 441, 440, 439, 439, 438, 438, 437, 436, 435, 434, 432, 431, 429, 427, 425, 423, 421, 419, 417, 416, 414, 412, 410, 408, 404, 395, 381, 368, 355, 342, 330, 318, 305, 296, 291, 291, 291, 291, 291, 291, 291, 291, 291, 291, 291, 291, 291, 291, 291, 291, 291, 291]}, T0A=EDG.T, B0A=EDG.B; const PADY=20, W=ROI.w, H=ROI.h, T0=70, B0=H-80;
function maskAlpha(im){const k=document.createElement('canvas');k.width=im.width;k.height=im.height;const q=k.getContext('2d');q.drawImage(im,0,0);const d=q.getImageData(0,0,k.width,k.height);for(let i=0;i<d.data.length;i+=4){d.data[i+3]=d.data[i];d.data[i]=d.data[i+1]=d.data[i+2]=255;}q.putImageData(d,0,0);return k;}
let WV,TW,TKD,DW,tank,sprites=[],wgt,wm,out,dX,dY,CLN,colC=new Float32Array(W),colS=new Float32Array(W);
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let R=Math.random; const rr=(a,b)=>a+(b-a)*R();
const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const YB=[[0,246],[22,246],[59,247],[172,256],[284,269],[342,253],[397,234],[459,216],[553,209],[647,197],[684,195]];
const ycB=x=>{for(let i=1;i<YB.length;i++) if(x<=YB[i][0]){const a=YB[i-1],b=YB[i];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);} return 195;};
const HU=52, HL=60, SLOPE=-0.065, XR=22+331, SO=42; // Wellenzone oben/unten im Original, Neigung des Tanks, Abstand Mitte->Oberfläche
let fitA=0,fitB=0;{let sx=0,sy=0,sxx=0,sxy=0;const NF=662;for(let x=22;x<22+NF;x++){const y=ycB(x);sx+=x;sy+=y;sxx+=x*x;sxy+=x*y;}fitB=(NF*sxy-sx*sy)/(NF*sxx-sx*sx);fitA=(sy-fitB*sx)/NF;}
// --- Füllhöhe liegender Zylinder: Volumenanteil -> Höhenanteil ---
function volFrac(h){const th=2*Math.acos(1-2*h);return (th-Math.sin(th))/(2*Math.PI)}
function hOfVol(f){let a=0,b=1;for(let i=0;i<40;i++){const m=(a+b)/2;if(volFrac(m)<f)a=m;else b=m;}return (a+b)/2}
const H85=hOfVol(0.85), S_TOP=78, S_EMPTY=498;
const tOf=p=>Math.min(1,hOfVol(Math.max(0,p)/100)/H85);
const topN=x=>T0A[x]+12, botN=x=>B0A[x]-4, cx_=x=>Math.max(0,Math.min(W-1,Math.round(x)));
const surfAt=(p,x)=>{const a=topN(cx_(x)),b=botN(cx_(x));return b-tOf(p)*(b-a);};
const EXs=t=>-40*sm(0.95,1,t)+40*(1-sm(0,0.05,t));
function updateColumns(){for(let x=0;x<W;x++){colC[x]=surfAt(lev,x)+SO+(ycB(x)-(fitA+fitB*x))+EXs(tOf(lev));}}
function mapY(y,x){const T0=T0A[x],B0=B0A[x];if(y<=T0||y>=B0)return y;const c=colC[x],yb=ycB(x),ub=yb-HU,lb=yb+HL;
  const uo=Math.max(T0+1,Math.min(c-HU,B0-3)),lo=Math.max(uo+2,Math.min(c+HL,B0-1));
  if(y<uo)return T0+(y-T0)*(ub-T0)/(uo-T0);if(y<=lo)return ub+(y-uo)*(lb-ub)/(lo-uo);return lb+(y-lo)*(B0-lb)/(B0-lo);}
// --- Farbe nach Füllstand: blau (ab ca. 46 %) -> grün/gelb (30 %) -> orange (20 %) -> rot (unter 14 %) ---
const HK=[[0,0],[14,22],[20,62],[27,108],[33,150],[39,172],[46,190]];
function hueT(p){return 190;if(p>=46)return 190;if(p<=0)return 0;for(let i=1;i<HK.length;i++)if(p<=HK[i][0]){const a=HK[i-1],b=HK[i],u=(p-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*(u*u*(3-2*u));}return 190;}
function tintCss(p,l){return l>=70?'rgba(235,248,255,.95)':'#fff';}
// --- Wellen ---
let T=0,events=[],nextEv=0; const CEN=22+331;
function addPacket(ts,dir,x0,A,lam,sig,v,dur){events.push({ts,dir,x0,A,k:2*Math.PI/lam,sig,v,dur});}
function spawnEvent(t){const mode=Math.floor(R()*6),A=rr(5.5,9.5),lam=rr(150,230),sig=rr(95,140),v=rr(85,150),cross=(W+2.4*sig)/v;
  if(mode===0)addPacket(t,1,-1.2*sig,A,lam,sig,v,cross);else if(mode===1)addPacket(t,-1,W+1.2*sig,A,lam,sig,v,cross);
  else if(mode===2)addPacket(t,-1,CEN+rr(-40,40),A,lam,sig,v,(CEN+1.2*sig)/v+1.2);else if(mode===3)addPacket(t,1,CEN+rr(-40,40),A,lam,sig,v,(CEN+1.2*sig)/v+1.2);
  else{const x=CEN+rr(-50,50);addPacket(t,-1,x,A*.9,lam,sig,v,(x+1.2*sig)/v+1.2);addPacket(t,1,x,A*.9,lam,sig,v,(W-x+1.2*sig)/v+1.2);}}
function wavesStep(dt){T+=dt;while(T>=nextEv){spawnEvent(nextEv);nextEv+=rr(1.4,3.4);}events=events.filter(e=>T-e.ts<e.dur);}
// --- Blasen steigen bis zur Wasseroberfläche ---
let bubs=[],respawn=[]; const surf=x=>colC[Math.max(0,Math.min(W-1,Math.round(x)))]-SO;
function mkBubble(i,x,y,fade){const m=META[i];return{i,x,y,r:m.r,v:Math.min(70,20+m.r*1.5+rr(0,10)),sx:x,t0:rr(0,10),sw:rr(1.8,4.2),sa:rr(1,3.2),a:fade?0:1};}
function bubStep(dt){for(const b of bubs){b.y-=b.v*dt;b.t0+=dt;b.x=b.sx+b.sa*Math.sin(b.t0*2*Math.PI/b.sw);if(b.a<1)b.a=Math.min(1,b.a+dt/0.8);
    const s=surf(b.x);b.ac=sm(s,s+26,b.y);if(b.y<s-b.r*0.3)b.dead=true;}
  const dead=bubs.filter(b=>b.dead);bubs=bubs.filter(b=>!b.dead);for(const d of dead)respawn.push({t:T+rr(0.6,5),i:d.i});
  for(let k=respawn.length-1;k>=0;k--)if(T>=respawn[k].t){let i=respawn[k].i;for(let n=0;n<4;n++){const j=Math.floor(R()*META.length);if(META[j].r<META[i].r||R()<.3)i=j;}
    const x=rr(112,W-120),y=H-50-rr(34,62);if(y>surf(x)+50){bubs.push(mkBubble(i,x,y,true));respawn.splice(k,1);}else respawn[k].t=T+2;}}
function initSim(seed){R=seed===null?Math.random:rng(seed);T=0;events=[];nextEv=0;bubs=[];respawn=[];updateColumns();
  for(let i=0;i<META.length;i++){const m=META[i];if(m.y>surf(m.x)+30)bubs.push(mkBubble(i,m.x,m.y,false));else respawn.push({t:rr(0.5,8),i});}
  for(let k=0;k<120;k++)wavesStep(1/30);}
// --- Rendering ---
function waveField(){dX.fill(0);dY.fill(0);const s=sW*Math.min(1,lev/4);
  for(let x=0;x<W;x++){const c=colC[x];const y0=Math.max(0,Math.floor(c-130)),y1=Math.min(H-1,Math.ceil(c+130));
    const tube=1-0.92*Math.exp(-Math.pow((x-393)/13,2));
    for(let y=y0;y<=y1;y++){const i=y*W+x;const d=(y-c)/52;const b=Math.exp(-d*d)*tube*wgt[i];if(b<0.01)continue;
      let dy=1.5*Math.sin(2*Math.PI*x/310-0.55*T+y*0.01)+1.0*Math.sin(2*Math.PI*x/210+0.8*T),dx=0.9*Math.sin(2*Math.PI*x/260-0.55*T);
      for(const e of events){const age=T-e.ts,u=x-(e.x0+e.dir*e.v*age),E=Math.exp(-(u*u)/(e.sig*e.sig));if(E<0.01)continue;
        const te=sm(0,0.7,age)*(1-sm(e.dur-1.2,e.dur,age)),ph=e.k*u,a=e.A*E*te;dy+=a*Math.sin(ph);dx+=e.dir*a*0.75*Math.cos(ph);}
      dY[i]=dy*b*s;dX[i]=dx*b*s;}}}
function drawOverlay(){
  const ox=ROI.x,oy=ROI.y+PADY; ctx.save(); ctx.translate(ox,oy);
  ctx.beginPath();ctx.rect(56,18,594,470);ctx.clip();
  ctx.font='700 25px system-ui,sans-serif';ctx.textBaseline='middle';
  const tx=W-158,fl=1e9; ctx.strokeStyle='rgba(225,245,255,.75)';ctx.fillStyle='rgba(235,248,255,.9)';ctx.shadowColor='rgba(0,20,40,.9)';ctx.shadowBlur=4;
  for(const p of [0,50,85]){let y=surfAt(p,tx);if(p===0)y=Math.min(y,fl);const major=true;ctx.lineWidth=major?3:1.2;ctx.beginPath();ctx.moveTo(tx,y);ctx.lineTo(tx+(major?22:12),y);ctx.stroke();
    if(major){ctx.textAlign='left';ctx.fillText(p+' %',tx+30,y);}}
  const mark=(p,col,txt)=>{ctx.save();ctx.setLineDash([9,8]);ctx.lineWidth=1.6;ctx.strokeStyle=col;ctx.globalAlpha=.55;ctx.beginPath();ctx.moveTo(66,surfAt(p,66));for(let xx=80;xx<tx-8;xx+=14)ctx.lineTo(xx,surfAt(p,xx));ctx.lineTo(tx-8,surfAt(p,tx-8));ctx.stroke();ctx.restore();
    ctx.fillStyle=col;ctx.textAlign='left';ctx.font='700 15px system-ui,sans-serif';ctx.save();ctx.translate(70,surfAt(p,70)-13);ctx.rotate(Math.atan((surfAt(p,130)-surfAt(p,70))/60));ctx.fillText(txt,0,0);ctx.restore();};
  
  const bx=tx-150,bw=128,bh=52;let y=surfAt(lev,bx+bw);y=Math.min(y,fl);ctx.shadowBlur=0;ctx.fillStyle='rgba(6,24,44,.9)';ctx.strokeStyle=tintCss(lev,72);ctx.lineWidth=3.5;
  ctx.beginPath();ctx.moveTo(bx,y-bh/2);ctx.lineTo(bx+bw,y-bh/2);ctx.lineTo(bx+bw+24,y);ctx.lineTo(bx+bw,y+bh/2);ctx.lineTo(bx,y+bh/2);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#fff';ctx.font='800 36px system-ui,sans-serif';ctx.textAlign='center';ctx.shadowColor='rgba(0,0,0,.7)';ctx.shadowBlur=4;ctx.fillText(lev.toFixed(0)+' %',bx+bw/2,y+2);ctx.shadowBlur=0;
  ctx.restore();}
function updatePanel(){const L=lev/100*DATA.cap;$('pct').textContent=Math.round(lev);$('ltr').textContent=(DATA.ltr!==null?DATA.ltr:Math.round(L)).toLocaleString('de-DE');
  $('ref').textContent=(DATA.ref!==null?DATA.ref:Math.max(0,Math.round(DATA.limit/100*DATA.cap-L))).toLocaleString('de-DE');$('lim').textContent=DATA.limit;$('gh').textContent=DATA.gasToday.toFixed(2).replace('.',',');
  $('lastf').textContent=DATA.lastFill;$('p20').textContent=DATA.prog20;$('pct').parentElement.style.color=tintCss(lev,66);}
function render(){
  waveField();const hs=hueT(lev)-190,ca=Math.cos(hs*Math.PI/180),sa=Math.sin(hs*Math.PI/180);
  const M=[.213+ca*.787-sa*.213,.715-ca*.715-sa*.715,.072-ca*.072+sa*.928,.213-ca*.213+sa*.143,.715+ca*.285+sa*.14,.072-ca*.072-sa*.283,.213-ca*.213-sa*.787,.715-ca*.715+sa*.715,.072+ca*.928+sa*.072]; const S=CLN.data,O=out.data;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,o=i*4;
    let sx=x-dX[i],yi=y-dY[i],sy=yi+(mapY(yi,x)-yi)*wm[i]*(1-sm(B0A[x]-70,B0A[x],y));if(sx<0)sx=0;else if(sx>W-1.001)sx=W-1.001;if(sy<0)sy=0;else if(sy>H-1.001)sy=H-1.001;
    const x0=sx|0,y0=sy|0,fx=sx-x0,fy=sy-y0,a=(y0*W+x0)*4,b=a+4,c=a+W*4,d=c+4,w00=(1-fx)*(1-fy),w10=fx*(1-fy),w01=(1-fx)*fy,w11=fx*fy;
    let r=S[a]*w00+S[b]*w10+S[c]*w01+S[d]*w11,g=S[a+1]*w00+S[b+1]*w10+S[c+1]*w01+S[d+1]*w11,bl=S[a+2]*w00+S[b+2]*w10+S[c+2]*w01+S[d+2]*w11;
    if(hs!==0){const mx=Math.max(r,g,bl),mn=Math.min(r,g,bl),dd=mx-mn;if(dd>1){let h=mx===r?((g-bl)/dd)%6:(mx===g?(bl-r)/dd+2:(r-g)/dd+4);h=((h*60+hs)%360+360)%360/60;
        const cc=dd,xx=cc*(1-Math.abs(h%2-1)),m0=mn;let r2,g2,b2;
        if(h<1){r2=cc;g2=xx;b2=0}else if(h<2){r2=xx;g2=cc;b2=0}else if(h<3){r2=0;g2=cc;b2=xx}else if(h<4){r2=0;g2=xx;b2=cc}else if(h<5){r2=xx;g2=0;b2=cc}else{r2=cc;g2=0;b2=xx}
        const k=Math.min(1,(WV[y0*W+x0]*w00+WV[y0*W+x0+1]*w10+WV[(y0+1)*W+x0]*w01+WV[(y0+1)*W+x0+1]*w11)*1.0)*wm[i]*Math.min(1,lev/3);r+=((r2+m0)-r)*k;g+=((g2+m0)-g)*k;bl+=((b2+m0)-bl)*k;}}
    {const cw=DW[i];O[o]=TKD[o]+(r-TKD[o])*cw;O[o+1]=TKD[o+1]+(g-TKD[o+1])*cw;O[o+2]=TKD[o+2]+(bl-TKD[o+2])*cw;O[o+3]=255;}}
  for(const b of bubs){const sp=sprites[b.i],al=b.a*(b.ac===undefined?1:b.ac)*Math.min(1,sB)*Math.min(1,lev/12);if(al<=0.003)continue;
    const ox0=Math.round(b.x-sp.ox),oy0=Math.round(b.y-sp.oy);
    for(let j=0;j<sp.h;j++){const yy=oy0+j;if(yy<0||yy>=H)continue;for(let k=0;k<sp.w;k++){const xx=ox0+k;if(xx<0||xx>=W)continue;
      const q=(j*sp.w+k)*3,o=(yy*W+xx)*4,e=wgt[yy*W+xx]*al;const d0=sp.d[q],d1=sp.d[q+1],d2=sp.d[q+2];if(hs!==0){O[o]+=(M[0]*d0+M[1]*d1+M[2]*d2)*e;O[o+1]+=(M[3]*d0+M[4]*d1+M[5]*d2)*e;O[o+2]+=(M[6]*d0+M[7]*d1+M[8]*d2)*e;}else{O[o]+=d0*e;O[o+1]+=d1*e;O[o+2]+=d2*e;}}}}
  ctx.clearRect(0,0,cv.width,cv.height);ctx.drawImage(tank,0,PADY);ctx.putImageData(out,ROI.x,ROI.y+PADY);drawOverlay();updatePanel();}
function step(dt){
  lev+=(target-lev)*(1-Math.exp(-dt/0.5)); updateColumns(); wavesStep(dt); bubStep(dt);}
async function init(){
  const [t,c,a,mk0,wvI]=await Promise.all([load(IMG.tank),load(IMG.clean),load(IMG.atlas),load(IMG.mask),load(IMG.wv)]);
  const TK=document.createElement('canvas');TK.width=1600;TK.height=1081;TK.getContext('2d').drawImage(t,0,0,1600,1081);tank=TK;cv.width=1600;cv.height=1081+PADY*2;
  const mk=im=>{const k=document.createElement('canvas');k.width=im.width;k.height=im.height;const q=k.getContext('2d');q.drawImage(im,0,0);return q;};
  CLN=mk(c).getImageData(0,0,W,H);TKD=mk(TK).getImageData(ROI.x,ROI.y,W,H).data;{const q=mk(wvI).getImageData(0,0,W,H).data;WV=new Float32Array(W*H);for(let i=0;i<W*H;i++)WV[i]=q[i*4]/255;}const aq=mk(a);
  for(const m of META){const id=aq.getImageData(m.ax,m.ay,m.w,m.h).data,d=new Float32Array(m.w*m.h*3);for(let i=0,j=0;i<id.length;i+=4,j+=3){d[j]=(id[i]-128)*2;d[j+1]=(id[i+1]-128)*2;d[j+2]=(id[i+2]-128)*2;}sprites.push({w:m.w,h:m.h,d,ox:m.ox,oy:m.oy});}
  out=ctx.createImageData(W,H);dX=new Float32Array(W*H);dY=new Float32Array(W*H);wgt=new Float32Array(W*H);wm=new Float32Array(W*H);DW=new Float32Array(W*H);
  {const D=mk(mk0).getImageData(0,0,W,H).data;for(let i=0;i<W*H;i++){wm[i]=sm(2,10,D[i*4]/8);DW[i]=sm(1,8,D[i*4]/8);}}
  TW=new Float32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)TW[y*W+x]=1;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)wgt[y*W+x]=Math.min(sm(30,70,x),sm(30,70,W-x),sm(40,76,y),sm(60,98,H-y));
  lev=target=DATA.pct;
  initSim(null);ready=true;fit();render();}
function fit(){const w=host.clientWidth||1,h=host.clientHeight||1,k=Math.min(w/6560,h/1121);setQ(k);fitEl.style.transform='translate('+((w-6560*k)/2)+'px,'+((h-1121*k)/2)+'px) scale('+k+')';}

/* ---- Gaszähler + Leitung + Therme ---- */
const SW=6560,MS=1.35,MOX=2795,MOY=170,MCX=330,MCY=30,GPX0=1280,GPW=5200,GMX0=2700,GBX0=5100,GBW=700;
const BS=2.7,BX=5240,BY=45; // Therme: Bild-px -> Stage
const GM=$('gm'),GP=$('gp'),GB=$('gb'),gmx=GM.getContext('2d'),gpx=GP.getContext('2d'),gbx=GB.getContext('2d');
let Q=1,mimg=null,bimg=null,mready=false,mInt=0,mPos=0,Vd=null,mT=0,fI=0,vlD=null,rlD=null;
function drawStatic(){if(mimg){gmx.setTransform(1,0,0,1,0,0);gmx.clearRect(0,0,GM.width,GM.height);gmx.setTransform(Q,0,0,Q,0,0);gmx.imageSmoothingQuality='high';gmx.drawImage(mimg,MOX-GMX0,MOY,mimg.width*MS,mimg.height*MS);}
 if(bimg){gbx.setTransform(1,0,0,1,0,0);gbx.clearRect(0,0,GB.width,GB.height);gbx.setTransform(Q,0,0,Q,0,0);gbx.imageSmoothingQuality='high';gbx.drawImage(bimg,BX-GBX0,BY,bimg.width*BS,bimg.height*BS);}}
function setQ(k){const q=Math.max(0.25,Math.min(2.5,k*(window.devicePixelRatio||1)));if(Math.abs(q-Q)<0.01&&GM.width>300)return;Q=q;
 GM.style.width='1200px';GM.style.height='1121px';GP.style.width=GPW+'px';GP.style.height='1121px';GB.style.width=GBW+'px';GB.style.height='1121px';
 GM.width=Math.round(1200*q);GM.height=Math.round(1121*q);GP.width=Math.round(GPW*q);GP.height=Math.round(1121*q);GB.width=Math.round(GBW*q);GB.height=Math.round(1121*q);drawStatic();}
function keyBg(im){try{const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,w,h),p=d.data;if(p[3]<20)return im;const lim=34,M=new Uint8Array(w*h),st=[];const lum=i=>Math.max(p[i*4],p[i*4+1],p[i*4+2]);const push=i=>{if(!M[i]&&lum(i)<lim){M[i]=1;st.push(i);}};for(let X=0;X<w;X++){push(X);push((h-1)*w+X);}for(let Y=0;Y<h;Y++){push(Y*w);push(Y*w+w-1);}while(st.length){const i=st.pop(),X=i%w,Y=(i/w)|0;if(X>0)push(i-1);if(X<w-1)push(i+1);if(Y>0)push(i-w);if(Y<h-1)push(i+w);}
const E=new Uint8Array(M);for(let Y=1;Y<h-1;Y++)for(let X=1;X<w-1;X++){const i=Y*w+X;if(!M[i]&&(M[i-1]||M[i+1]||M[i-w]||M[i+w])&&lum(i)<70)E[i]=1;}
for(let i=0;i<w*h;i++)if(E[i])p[i*4+3]=0;x.putImageData(d,0,0);return c;}catch(e){return im;}}
Promise.all([load(IMG.meter),load(IMG.boiler)]).then(r=>{mimg=keyBg(r[0]);bimg=r[1];drawStatic();mready=true;});
function mkPath(P){const PL=[],PC=[0];PL.push([P[0][0],P[0][1]]);
 for(let i=1;i<P.length;i++){const q=P[i],r=q[2]||0;
  if(!r||i===P.length-1){PL.push([q[0],q[1]]);continue;}
  const a=P[i-1],b=P[i+1];let ux=q[0]-a[0],uy=q[1]-a[1],ul=Math.hypot(ux,uy);ux/=ul;uy/=ul;let vx=b[0]-q[0],vy=b[1]-q[1],vl=Math.hypot(vx,vy);vx/=vl;vy/=vl;
  const p1=[q[0]-ux*r,q[1]-uy*r],p2=[q[0]+vx*r,q[1]+vy*r],c=[p1[0]+vx*r,p1[1]+vy*r];
  const a1=Math.atan2(p1[1]-c[1],p1[0]-c[0]);let a2=Math.atan2(p2[1]-c[1],p2[0]-c[0]);let da=a2-a1;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;
  PL.push(p1);const n=14;for(let k=1;k<n;k++){const t=a1+da*k/n;PL.push([c[0]+r*Math.cos(t),c[1]+r*Math.sin(t)]);}PL.push(p2);}
 for(let i=1;i<PL.length;i++)PC.push(PC[i-1]+Math.hypot(PL[i][0]-PL[i-1][0],PL[i][1]-PL[i-1][1]));
 const PLEN=PC[PC.length-1],pathObj=new Path2D();pathObj.moveTo(PL[0][0],PL[0][1]);for(let i=1;i<PL.length;i++)pathObj.lineTo(PL[i][0],PL[i][1]);
 const ptAt=s=>{s=((s%PLEN)+PLEN)%PLEN;let lo=0,hi=PC.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(PC[m]<=s)lo=m;else hi=m;}
  const t=(s-PC[lo])/(PC[hi]-PC[lo]||1),a=PL[lo],b=PL[hi],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return [a[0]+dx*t,a[1]+dy*t,-dy/l,dx/l];};
 const BUB=[];const nb=Math.round(PLEN/65);for(let i=0;i<nb;i++)BUB.push({s:Math.random()*PLEN,o:(Math.random()-.5)*13,r:1.6+Math.random()*2.6,v:.7+Math.random()*.6});
 return {PLEN,pathObj,ptAt,BUB};}
const PATHS=[
 mkPath([[1345,140],[1629,140,60],[1629,790,60],[2577,790,60],[2577,90,60],[2977,90,50],[2977,192]]),
 mkPath([[3578,192],[3578,100,50],[4720,100,60],[4720,1062,60],[5310,1062,40],[5310,1015]])];
const SPK=[];for(let i=0;i<16;i++)SPK.push({x:Math.random(),y:Math.random(),v:.5+Math.random(),ph:Math.random()*6.3});
function mstep(dt){mT+=dt;fDt=dt;const bn=(DATA.burner||0)>0||DATA.gasOn;const f=Math.max(DATA.flow||0,bn?0.5+1.5*Math.min(1,(DATA.burner||0)/100):0);const tg=f>=0.1?Math.min(1,0.45+f/3):0;mInt+=(tg-mInt)*Math.min(1,dt*2.2);
 mPos+=(26+(f>=0.1?150*Math.min(1,f/3):0))*mInt*dt+8*dt*(1-mInt);
 for(const P of PATHS)for(const b of P.BUB)b.s+=b.v*(20+170*Math.min(1,f/3))*mInt*dt+b.v*5*dt;
 const R=DATA.meter;if(R!=null){if(Vd===null||Math.abs(Vd-R)>1)Vd=R;else{if(R>Vd)Vd+=(R-Vd)*Math.min(1,dt*3);Vd=Math.min(Math.max(Vd,R-0.0001)+(DATA.flow||0)/3600*dt,R+0.0099);}}
 const burn=(DATA.burner||0)>0||DATA.gasOn;fI+=((burn?1:0)-fI)*Math.min(1,dt*2.5);
 if(DATA.vl!=null){vlD=vlD===null?DATA.vl:vlD+(DATA.vl-vlD)*Math.min(1,dt*1.4);}
 if(DATA.rl!=null){rlD=rlD===null?DATA.rl:rlD+(DATA.rl-rlD)*Math.min(1,dt*1.4);}}
function brass(c,x,y,w,h,vert){const g=vert?c.createLinearGradient(x,0,x+w,0):c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#7a5a22');g.addColorStop(.25,'#e9c46a');g.addColorStop(.5,'#fff0b8');g.addColorStop(.75,'#c79a3c');g.addColorStop(1,'#5e4318');c.fillStyle=g;c.beginPath();c.roundRect(x,y,w,h,5);c.fill();c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=1.5;c.stroke();}
const SEG=[0x7e,0x30,0x6d,0x79,0x33,0x5b,0x5f,0x70,0x7f,0x7b];
function seg7(c,x,y,w,h,d,col,on){c.lineJoin='round';const t=Math.max(2.6,h*.125),gw=w*.62,gx=x+(w-gw)/2+t/2,gx2=gx+gw-t,gy=y+h*.1+t/2,gy2=y+h*.9-t/2,gm=(gy+gy2)/2;
 const L=[[gx+t*.55,gy,gx2-t*.55,gy],[gx2,gy+t*.55,gx2,gm-t*.55],[gx2,gm+t*.55,gx2,gy2-t*.55],[gx+t*.55,gy2,gx2-t*.55,gy2],[gx,gm+t*.55,gx,gy2-t*.55],[gx,gy+t*.55,gx,gm-t*.55],[gx+t*.55,gm,gx2-t*.55,gm]];
 const m=SEG[d];c.lineCap='round';c.lineWidth=t;
 for(let k=0;k<7;k++){if(!((m>>(6-k))&1))continue;const q=L[k];c.beginPath();c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3]);c.stroke();}}
function drum(c,x,y,w,h,val,frac,col,glow){
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 c.fillStyle='#030606';c.fillRect(x,y,w,h);
 // ausgeschaltete Segmente schwach sichtbar (LCD-Look)
 c.strokeStyle=glow?'rgba(255,70,50,.10)':'rgba(255,255,255,.07)';seg7(c,x,y,w,h,8,null,true);
 for(const k of [0,1]){const d=(val+k)%10,yy=y+(k-frac)*h;
  if(glow){c.shadowColor='rgba(255,30,20,.85)';c.shadowBlur=5;c.strokeStyle='#ff3d2e';seg7(c,x,yy,w,h,d,null,true);c.shadowBlur=0;c.strokeStyle='#ff9a8c';c.globalAlpha=.55;c.lineWidth=1;seg7(c,x,yy,w,h,d,null,true);c.globalAlpha=1;}
  else{c.strokeStyle=col;seg7(c,x,yy,w,h,d,null,true);}}
 c.restore();}

/* ---- Flamme: GIF aus /local (wie Heizzentrale), sonst feiner Ersatz ---- */
function keyBlack(c){const x=c.getContext('2d',{willReadFrequently:true}),im=x.getImageData(0,0,c.width,c.height),d=im.data;
  for(let i=0;i<d.length;i+=4){const a=Math.max(d[i],d[i+1],d[i+2])*d[i+3]/255;if(a<8){d[i+3]=0;continue;}const k=255/Math.max(d[i],d[i+1],d[i+2]);d[i]*=k;d[i+1]*=k;d[i+2]*=k;d[i+3]=a;}
  x.putImageData(im,0,0);}
function flameSel(fr){const t=document.createElement('canvas');t.width=t.height=24;const x=t.getContext('2d',{willReadFrequently:true});
 const b=fr.map(f=>{x.clearRect(0,0,24,24);x.drawImage(f.c,0,0,24,24);const d=x.getImageData(0,0,24,24).data;let q=0;for(let i=0;i<d.length;i+=4)q+=(d[i]+d[i+1]+d[i+2])*d[i+3]/255;return q;});
 const mx=Math.max(...b),th=mx*.7;let bs=0,bl=0,cs=0,cl=0;b.forEach((v,i)=>{if(v>=th){if(!cl)cs=i;cl++;if(cl>bl){bl=cl;bs=cs;}}else cl=0;});
 const seg=bl>=6?fr.slice(bs,bs+bl):fr;seg.forEach(f=>keyBlack(f.c));return seg;}
function decodeGif(buf,maxF){
  const b=new Uint8Array(buf);let p=0;const u8=()=>b[p++],u16=()=>{const v=b[p]|(b[p+1]<<8);p+=2;return v;};
  if(String.fromCharCode(b[0],b[1],b[2])!=='GIF')throw new Error('kein GIF');p=6;
  const W=u16(),H=u16(),pk=u8();u8();u8();let gct=null;
  const rdCT=n=>{const t=new Uint8Array(n*3);t.set(b.subarray(p,p+n*3));p+=n*3;return t;};
  if(pk&0x80)gct=rdCT(1<<((pk&7)+1));
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const cx=cv.getContext('2d',{willReadFrequently:true});
  let full=cx.createImageData(W,H),delay=80,tIdx=-1,disp=0,prev=null;const out=[];
  while(p<b.length&&out.length<maxF){
    const c=u8();
    if(c===0x3B)break;
    if(c===0x21){const l=u8();if(l===0xF9){u8();const f=u8();disp=(f>>2)&7;delay=u16()*10||80;const ti=u8();tIdx=(f&1)?ti:-1;u8();}else{while(true){const s=u8();if(!s)break;p+=s;}}continue;}
    if(c!==0x2C)break;
    const ix=u16(),iy=u16(),iw=u16(),ih=u16(),ip=u8();const ct=(ip&0x80)?rdCT(1<<((ip&7)+1)):gct;const inter=ip&0x40;
    const mcs=u8();const chunks=[];let tot=0;while(true){const s=u8();if(!s)break;chunks.push(b.subarray(p,p+s));tot+=s;p+=s;}
    const data=new Uint8Array(tot);let o=0;for(const ch of chunks){data.set(ch,o);o+=ch.length;}
    // LZW
    const px=new Uint8Array(iw*ih);const clr=1<<mcs,eoi=clr+1;let cs=mcs+1,cm=(1<<cs)-1,nx=eoi+1;
    const pre=new Int16Array(4096),suf=new Uint8Array(4096),stk=new Uint8Array(4097);for(let i=0;i<clr;i++){pre[i]=-1;suf[i]=i;}
    let bits=0,acc=0,dp=0,op=0,old=-1,first=0;
    while(op<px.length){
      while(bits<cs&&dp<data.length){acc|=data[dp++]<<bits;bits+=8;}if(bits<cs)break;
      let code=acc&cm;acc>>=cs;bits-=cs;
      if(code===clr){cs=mcs+1;cm=(1<<cs)-1;nx=eoi+1;old=-1;continue;}if(code===eoi)break;
      let sp=0,cur=code;
      if(old===-1){px[op++]=suf[code];old=code;first=code;continue;}
      if(code>=nx){stk[sp++]=first;cur=old;}
      while(cur>=clr){stk[sp++]=suf[cur];cur=pre[cur];}first=suf[cur];stk[sp++]=first;
      while(sp&&op<px.length)px[op++]=stk[--sp];
      if(nx<4096){pre[nx]=old;suf[nx]=first;nx++;if(nx>cm&&cs<12){cs++;cm=(1<<cs)-1;}}
      old=code;
    }
    if(disp===3)prev=new Uint8ClampedArray(full.data);
    const fd=full.data;
    const rows=[];if(inter){for(const[st,stp]of[[0,8],[4,8],[2,4],[1,2]])for(let y=st;y<ih;y+=stp)rows.push(y);}else for(let y=0;y<ih;y++)rows.push(y);
    for(let r=0;r<ih;r++){const y=rows[r]+iy;if(y>=H)continue;for(let x=0;x<iw;x++){const X=x+ix;if(X>=W)continue;const ci=px[r*iw+x];if(ci===tIdx||!ct)continue;const q=(y*W+X)*4;fd[q]=ct[ci*3];fd[q+1]=ct[ci*3+1];fd[q+2]=ct[ci*3+2];fd[q+3]=255;}}
    cx.putImageData(full,0,0);
    const sc=Math.min(1,320/Math.max(W,H)),fc=document.createElement('canvas');fc.width=Math.max(1,Math.round(W*sc));fc.height=Math.max(1,Math.round(H*sc));fc.getContext('2d').drawImage(cv,0,0,fc.width,fc.height);
    out.push({c:fc,d:Math.max(30,delay)});
    if(disp===2){for(let y=iy;y<Math.min(H,iy+ih);y++)for(let x=ix;x<Math.min(W,ix+iw);x++){const q=(y*W+x)*4;fd[q+3]=0;}}
    else if(disp===3&&prev){full.data.set(prev);}
    tIdx=-1;disp=0;delay=80;
  }
  return out;
}

const FLAME_URLS=(window.GTK_FLAME?[window.GTK_FLAME]:[]).concat(['/local/heizungsverwaltung/flame.gif']);
const FL={fr:null,i:0,acc:0};window.__gtkFL=FL;let fDt=0;
(async()=>{for(const u of FLAME_URLS){try{const r=await fetch(u,{cache:'force-cache'});if(!r.ok)continue;const ct=r.headers.get('content-type')||'';if(ct&&!ct.startsWith('image'))continue;const fr=decodeGif(await r.arrayBuffer(),240);if(fr.length){FL.fr=flameSel(fr);console.info('[Gastank] Flamme geladen:',u,fr.length+' Bilder');return;}}catch(e){}}})();
function flame(c,cx,by,W,Hh,t,k){ // feine, schmale Flamme (k 0..1)
 if(k<.01)return;c.save();c.globalCompositeOperation='lighter';
 const N=15;
 for(let L=0;L<3;L++){
  const col=L===0?[255,95,20]:L===1?[255,175,60]:[255,240,190],sc=L===0?1:L===1?.7:.4;
  for(let i=0;i<N;i++){const u=(i/(N-1)-.5)*2,ph=i*2.3+L*1.1;
   const env=Math.pow(1-Math.abs(u)*.8,1.2);
   const fl=.55+.45*Math.sin(t*(7+i*.9)+ph)*Math.sin(t*(3.3+i*.37)+ph*1.7);
   const hh=Hh*sc*k*env*(.55+.45*fl),x0=cx+u*W*.5,sway=Math.sin(t*(4+i*.5)+ph)*W*.06*k+Math.sin(t*1.3+ph)*W*.04,bw=W*.1*(L===2?.7:1);
   c.beginPath();c.moveTo(x0-bw,by);c.bezierCurveTo(x0-bw,by-hh*.4,x0+sway-bw*.25,by-hh*.72,x0+sway,by-hh);c.bezierCurveTo(x0+sway+bw*.25,by-hh*.72,x0+bw,by-hh*.4,x0+bw,by);c.closePath();
   const g=c.createLinearGradient(0,by,0,by-hh);g.addColorStop(0,'rgba('+col[0]+','+col[1]+','+col[2]+','+(.34*k)+')');g.addColorStop(.6,'rgba('+col[0]+','+col[1]+','+col[2]+','+(.16*k)+')');g.addColorStop(1,'rgba('+col[0]+','+col[1]+','+col[2]+',0)');c.fillStyle=g;c.fill();}}
 const bg=c.createRadialGradient(cx,by-4,2,cx,by-4,W*.55);bg.addColorStop(0,'rgba(90,160,255,'+(.5*k)+')');bg.addColorStop(1,'rgba(40,100,255,0)');c.fillStyle=bg;c.fillRect(cx-W,by-W,W*2,W*1.2);
 c.restore();}
function boilerFx(c){const S=BS,px=x=>BX+x*S,py=y=>BY+y*S;
 const pw=DATA.burner||0,k=Math.max(fI,0);
 // Waerme-Schein am Geraet
 if(k>.01){c.save();c.globalCompositeOperation='lighter';const gg=c.createRadialGradient(px(90),py(335),10,px(90),py(335),330);gg.addColorStop(0,'rgba(255,120,40,'+(.28*k)+')');gg.addColorStop(1,'rgba(255,90,20,0)');c.fillStyle=gg;c.fillRect(px(90)-360,py(335)-360,720,720);c.restore();}
 // LCD
 c.fillStyle='rgba(4,16,28,.7)';c.beginPath();c.roundRect(px(20.4),py(313.2),141.6*S,34.8*S,8);c.fill();c.strokeStyle='rgba(44,106,160,.5)';c.lineWidth=2;c.stroke();
 c.textAlign='center';c.textBaseline='alphabetic';c.font='500 24px "Outfit",system-ui,-apple-system,"Segoe UI",sans-serif';c.fillStyle='#5f8fb8';
 c.fillText('RÜCKLAUF',px(46),py(324));c.fillText('VORLAUF',px(136),py(324));
 const pulse=.85+.15*Math.sin(mT*3.2);c.font='600 52px "Outfit",system-ui,-apple-system,"Segoe UI",sans-serif';
 const vt=vlD===null?'–':Math.round(vlD)+'°',rt=rlD===null?'–':Math.round(rlD)+'°';
 c.shadowColor='rgba(143,216,255,'+(.6+.3*k)+')';c.shadowBlur=14;c.fillStyle='#8fd8ff';c.fillText(rt,px(46),py(343));
 c.shadowColor='rgba(255,140,80,'+(.5+.45*k*pulse)+')';c.shadowBlur=14+10*k;c.fillStyle='#ffb38a';c.fillText(vt,px(136),py(343));c.shadowBlur=0;
 // LED / Flamme
 c.globalAlpha=1-k;c.fillStyle='#3fdc7a';c.shadowColor='#3fdc7a';c.shadowBlur=10;c.beginPath();c.arc(px(91),py(330),6,0,6.3);c.fill();c.shadowBlur=0;c.globalAlpha=1;
 const fk=k*(0.55+0.45*Math.min(1,pw/60));
 if(FL.fr&&k>.01){const F=FL.fr;F.length>1&&(FL.acc+=fDt*1000);while(FL.acc>=F[FL.i].d){FL.acc-=F[FL.i].d;FL.i=(FL.i+1)%F.length;}
  const f=F[FL.i].c,bw=40*S,bh=48*S,sc=Math.min(bw/f.width,bh/f.height),w=f.width*sc,h=f.height*sc;
  c.save();c.globalCompositeOperation='screen';c.globalAlpha=Math.min(1,k*1.2);c.drawImage(f,px(91)-w/2,py(347)-h,w,h);c.restore();}
 else flame(c,px(91),py(346),44,185,mT,fk);
 if(k>.05&&!FL.fr){c.save();c.globalCompositeOperation='lighter';for(const p of SPK){const ph=((mT*.45*p.v+p.ph/6.3)%1),x=px(91)+(p.x-.5)*30+Math.sin(mT*3+p.ph)*8*ph,y=py(343)-ph*150*fk;c.globalAlpha=Math.max(0,(1-ph))*.9*k;c.fillStyle='#ffc060';c.beginPath();c.arc(x,y,1.8*(1-ph*.6),0,6.3);c.fill();}c.restore();}}
function mrender(){if(!mready)return;const c=gpx;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,GP.width,GP.height);c.setTransform(Q,0,0,Q,0,0);c.save();c.translate(-GPX0,0);
 const I=mInt;
 for(const P of PATHS){const pathObj=P.pathObj;
 c.lineCap='butt';c.lineJoin='round';
 c.strokeStyle='#4f6377';c.lineWidth=40;c.stroke(pathObj);
 c.strokeStyle='#0e1a26';c.lineWidth=36;c.stroke(pathObj);
 c.strokeStyle='#07263e';c.lineWidth=28;c.stroke(pathObj);
 c.strokeStyle='rgba(28,160,228,'+(0.22+0.55*I)+')';c.lineWidth=26;c.stroke(pathObj);
 c.lineCap='round';c.setLineDash([110,170]);c.lineDashOffset=-mPos;c.strokeStyle='rgba(120,222,255,'+(0.04+0.22*I)+')';c.lineWidth=20;c.stroke(pathObj);
 c.setLineDash([60,230]);c.lineDashOffset=-mPos*1.2-70;c.strokeStyle='rgba(200,245,255,'+(0.03+0.2*I)+')';c.lineWidth=11;c.stroke(pathObj);c.setLineDash([]);c.lineCap='butt';
 for(const w of [[1,.8,3.2,-5],[1.7,.45,2,3]]){c.beginPath();for(let s=0;s<=P.PLEN;s+=6){const p=P.ptAt(s),o=w[3]+(2+5*I)*Math.sin(s/(48/w[0])-mPos*.05*w[0]*(1+I)+w[0]);const x=p[0]+p[2]*o,y=p[1]+p[3]*o;if(s===0)c.moveTo(x,y);else c.lineTo(x,y);}
  c.strokeStyle='rgba(235,252,255,'+(w[1]*(0.12+0.88*I))+')';c.lineWidth=w[2];c.stroke();}
 c.setLineDash([]);c.save();c.translate(-3,-10);c.strokeStyle='rgba(255,255,255,.17)';c.lineWidth=3;c.stroke(pathObj);c.restore();
 for(const b of P.BUB){const p=P.ptAt(b.s);const x=p[0]+p[2]*b.o,y=p[1]+p[3]*b.o;c.beginPath();c.arc(x,y,b.r,0,6.3);c.fillStyle='rgba(215,245,255,'+(0.08+0.34*I)+')';c.fill();c.strokeStyle='rgba(255,255,255,'+(0.08+0.5*I)+')';c.lineWidth=1;c.stroke();}}
 // Armaturen
 brass(c,1306,121,26,36,true);brass(c,1330,128,22,24,false);
 brass(c,2935,184,84,34,true);brass(c,3536,184,84,34,true);
 brass(c,5268,1000,84,32,true);
 // Therme: Temperaturen + Flamme
 boilerFx(c);
 // Zaehlwerk
 c.save();c.translate(MOX-MCX*MS,MOY-MCY*MS);c.scale(MS,MS);
 c.fillStyle='#050a0b';c.fillRect(576,357,251,33);c.strokeStyle='rgba(255,255,255,.07)';c.lineWidth=1;c.strokeRect(577.5,358.5,248,30);
 const V=Vd===null?0:Vd;c.font='700 26px "Roboto Mono",ui-monospace,Menlo,Consolas,"DejaVu Sans Mono",monospace';
 const cw=28,X0=586,Y0=359,H=29;
 const exps=[4,3,2,1,0,-1,-2,-3];const xs=[];for(let i=0;i<5;i++)xs.push(X0+i*cw);for(let j=0;j<3;j++)xs.push(X0+5*cw+8+j*cw);
 const cont=[];for(let i=0;i<8;i++){cont.push(V/Math.pow(10,exps[i]));}
 const fr=new Array(8),dg=new Array(8);
 for(let i=7;i>=0;i--){const x=Math.floor(cont[i]+1e-9);dg[i]=((x%10)+10)%10;if(i===7){fr[i]=cont[i]-Math.floor(cont[i]);}else{const lowCont=(dg[i+1]+fr[i+1]);fr[i]=Math.max(0,lowCont-9);}}
 for(let i=0;i<8;i++){const dec=i>=5;let col='#ffffff';if(!dec){const leading=cont[i]<1&&i<4;if(leading)col='#6b8283';}
  drum(c,xs[i]+1,Y0,cw-2,H,dg[i],fr[i],col,dec);}
 c.fillStyle='#ff4636';c.shadowColor='rgba(255,30,20,.95)';c.shadowBlur=6;c.textAlign='center';c.fillText(',',X0+5*cw+4,Y0+H/2+6);c.shadowBlur=0;
 const fl=1+0.06*Math.sin(mT*47)*I;c.save();c.beginPath();c.rect(576,357,251,33);c.clip();c.globalCompositeOperation='lighter';const rg=c.createRadialGradient(X0+6.6*cw+8,Y0+H/2,4,X0+6.6*cw+8,Y0+H/2,70);rg.addColorStop(0,'rgba(255,40,25,'+(0.16*fl)+')');rg.addColorStop(1,'rgba(255,40,25,0)');c.fillStyle=rg;c.fillRect(640,340,200,70);c.restore();
 c.restore();
 c.restore();}
const ro=new ResizeObserver(fit);ro.observe(host);
let acc=0;
function loop(ts){if(!alive)return;if(last===null)last=ts;const dt=Math.min(0.1,(ts-last)/1000);last=ts;acc+=dt;
  if(ready&&!document.hidden&&visible&&acc>=1/24){const q=Math.min(acc,0.1);step(q);mstep(q);acc=0;render();mrender();}requestAnimationFrame(loop);}
const io=new IntersectionObserver(e=>{visible=e[0].isIntersecting});io.observe(host);
init().then(()=>{if(window.GTK_MANUAL){window.__gtkAdv=dt=>{step(dt);mstep(dt);render();mrender();};}else requestAnimationFrame(loop);});

{const st=root.getElementById('stage'),fit=root.getElementById('fit');if(st&&fit){
 const Z=[{n:'meter',x:3050,y:560,w:470,h:140},{n:'boiler',x:5250,y:850,w:510,h:160},{n:'tank',x:800,y:370,w:250,h:100}];
 const bb=document.createElement('div');bb.style.cssText='position:absolute;display:none;z-index:50;pointer-events:none;padding:26px 44px;border-radius:36px;background:linear-gradient(160deg,rgba(18,34,58,.94),rgba(8,16,30,.96));border:3px solid rgba(150,205,255,.55);box-shadow:0 0 90px rgba(60,150,255,.45),0 26px 80px rgba(0,0,0,.6);color:#fff;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;white-space:nowrap;text-align:center';st.appendChild(bb);
 const f1=v=>v==null?'–':v.toFixed(1).replace('.',',');let cur=null;
 const html=n=>{if(n==='meter'){const v=Vd!=null?Vd:DATA.meter;const s=v==null?'–':v.toFixed(3).padStart(9,'0');const i=s.length>4?s.slice(0,-4):s,d=s.length>4?s.slice(-3):'';return `<div style="font-size:40px;color:#9cc2e4;letter-spacing:4px;margin-bottom:6px">GASZÄHLERSTAND</div><div style="font-family:ui-monospace,Menlo,Consolas,monospace;font-size:170px;font-weight:700;letter-spacing:6px;line-height:1.05"><span style="color:#e8f3ff">${i}</span><span style="color:#ff4a3a;text-shadow:0 0 24px rgba(255,60,40,.8)">,${d}</span><span style="font-size:70px;color:#9cc2e4;margin-left:16px">m³</span></div>`;}
  if(n==='boiler'){const c=t=>t==null?'#fff':(window.__hzRcol?window.__hzRcol(t):'#ff8a66');return `<div style="display:flex;gap:70px"><div><div style="font-size:38px;color:#9cc2e4;letter-spacing:4px">RÜCKLAUF</div><div style="font-size:190px;font-weight:700;line-height:1;color:${c(rlD)}">${rlD==null?'–':Math.round(rlD)}°</div></div><div><div style="font-size:38px;color:#9cc2e4;letter-spacing:4px">VORLAUF</div><div style="font-size:190px;font-weight:700;line-height:1;color:${c(vlD)}">${vlD==null?'–':Math.round(vlD)}°</div></div></div>`;}
  const L=Math.round(lev/100*DATA.cap);return `<div style="font-size:38px;color:#9cc2e4;letter-spacing:4px">FÜLLSTAND</div><div style="font-size:210px;font-weight:700;line-height:1;color:${tintCss(lev,66)}">${Math.round(lev)}<span style="font-size:110px"> %</span></div><div style="font-size:50px;color:#cfe3f5;margin-top:6px">${(DATA.ltr!==null?DATA.ltr:L).toLocaleString('de-DE')} L von ${DATA.cap.toLocaleString('de-DE')} L</div>`;};
 const show=n=>{const z=Z.find(q=>q.n===n);bb.innerHTML=html(n);bb.style.display='block';bb.style.opacity='1';const w=bb.offsetWidth,h=bb.offsetHeight;let x=z.x+z.w/2-w/2,y=z.y+z.h/2-h/2;x=Math.max(10,Math.min(6560-w-10,x));y=Math.max(10,Math.min(1121-h-10,y));bb.style.left=x+'px';bb.style.top=y+'px';};
 host.addEventListener('mousemove',e=>{const r=fit.getBoundingClientRect(),k=r.width/6560;const x=(e.clientX-r.left)/k,y=(e.clientY-r.top)/k;const z=Z.find(q=>x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h);const n=z?z.n:null;if(n!==cur){cur=n;if(n)show(n);else bb.style.display='none';}else if(n)bb.innerHTML=html(n);});
 host.addEventListener('mouseleave',()=>{cur=null;bb.style.display='none';});}}
return {setData(d){Object.assign(DATA,d);target=DATA.pct;},stop(){alive=false;ro.disconnect();io.disconnect();}};

}

const HTML="<style>\n:host{display:block;position:relative;overflow:hidden;color:#cfe3f5;font-family:system-ui,-apple-system,\"Segoe UI\",sans-serif;height:100%;min-height:120px}\n#fit{position:absolute;left:0;top:0;transform-origin:0 0;width:6560px;height:1121px}\n#stage{position:relative;width:6560px;height:1121px;display:flex;align-items:center;background:transparent}\n#gm{position:absolute;left:2700px;top:0;pointer-events:none;mix-blend-mode:lighten}#gb{position:absolute;left:5100px;top:0;pointer-events:none}#gp{position:absolute;left:1280px;top:0;pointer-events:none}\ncanvas{display:block;flex:none}\n#panel{display:none;flex:none;width:430px;margin-left:30px;padding:44px 44px 40px;border-radius:34px;background:linear-gradient(160deg,rgba(80,140,200,.16),rgba(30,60,100,.10));border:1.5px solid rgba(150,200,255,.28);box-shadow:0 0 60px rgba(40,140,255,.18) inset,0 20px 60px rgba(0,0,0,.4);backdrop-filter:blur(6px)}\n.big{font-size:150px;font-weight:700;line-height:1;color:#fff;letter-spacing:-3px}.big small{font-size:70px;font-weight:600;margin-left:6px}\n.lab{font-size:36px;color:#b9d6ef;margin-top:8px}\nhr{border:0;border-top:1.5px solid rgba(160,200,240,.28);margin:30px 0}\n.mid{font-size:68px;font-weight:700;color:#fff;line-height:1.05}.mid small{font-size:36px;font-weight:600;margin-left:6px}\n.row{display:flex;justify-content:space-between;align-items:baseline;font-size:28px;margin-top:22px;color:#a9c6e0}.row b{color:#fff;font-size:32px;font-weight:650}\n.amber{color:#ffc15e!important}\nbody.cap </style><div id=\"fit\"><div id=\"stage\"><canvas id=\"cv\"></canvas><canvas id=\"gm\" width=\"1200\" height=\"1121\"></canvas><canvas id=\"gb\" width=\"700\" height=\"1121\"></canvas><canvas id=\"gp\" width=\"5200\" height=\"1121\"></canvas><div id=\"panel\"><div class=\"big\"><span id=\"pct\">–</span><small>%</small></div><div class=\"lab\">F\u00fcllstand</div><hr>\n<div class=\"mid\"><span id=\"ltr\">–</span><small>L</small></div><div class=\"lab\">Inhalt</div><hr>\n<div class=\"row\"><span>nachf\u00fcllbar bis <span id=\"lim\">85</span> %</span><b><span id=\"ref\">–</span> L</b></div>\n<div class=\"row\"><span>Letzte F\u00fcllung</span><b id=\"lastf\">–</b></div>\n<div class=\"row\"><span class=\"amber\">20 %-Marke</span><b class=\"amber\" id=\"p20\">–</b></div>\n<div class=\"row\"><span>Gas heute</span><b><span id=\"gh\">–</span> m\u00b3</b></div></div></div>";
const ENT={vl:'sensor.boiler_current_flow_temperature',rl:'sensor.heizung_rucklauf_temperatur_heizungs_rucklauf',burner:'sensor.boiler_burner_current_power',gasb:'binary_sensor.boiler_gas',meter:'sensor.gaszahler_stand',flow:'sensor.gasleser_realtime_gas_flow',pct:'sensor.gastank_fullstand',ltr:'sensor.gastank_inhalt',ref:'sensor.gastank_nachfullbar',limit:'input_number.gastank_fullgrenze',last:'input_datetime.gastank_letzte_fullung',p20:'input_datetime.gastank_prognose_20_marke',gas:'sensor.gasleser_gas_heute'};
const num=(h,e)=>{const s=h.states[e];if(!s)return null;const v=parseFloat(s.state);return isNaN(v)?null:v};
const dat=(h,e)=>{const s=h.states[e];if(!s||!/^\d{4}-\d{2}-\d{2}/.test(s.state))return null;const p=s.state.slice(0,10).split('-');return p[2]+'.'+p[1]+'.'+p[0]};
class GastankFuellstandCard extends HTMLElement{
  setConfig(c){this._cfg=c||{};}
  set hass(h){this._h=h;this._push();}
  _push(){if(!this._m||!this._h)return;const h=this._h,d={};
    let v=num(h,ENT.pct);if(v!==null)d.pct=Math.max(0,Math.min(100,v));
    v=num(h,ENT.ltr);if(v!==null)d.ltr=Math.round(v);v=num(h,ENT.ref);if(v!==null)d.ref=Math.round(v);
    v=num(h,ENT.limit);if(v!==null)d.limit=Math.round(v);v=num(h,'input_number.gastank_volumen');if(v!==null&&v>0)d.cap=v;v=num(h,ENT.gas);if(v!==null)d.gasToday=v;v=num(h,ENT.meter);if(v!==null)d.meter=v;v=num(h,ENT.vl);if(v!==null)d.vl=v;v=num(h,ENT.rl);if(v!==null)d.rl=v;v=num(h,ENT.burner);if(v!==null)d.burner=Math.max(0,v);if(h.states[ENT.gasb])d.gasOn=h.states[ENT.gasb].state==='on';v=num(h,ENT.flow);if(v!==null)d.flow=Math.max(0,v);
    let s=dat(h,ENT.last);if(s)d.lastFill=s;s=dat(h,ENT.p20);if(s)d.prog20=s;
    this._m.setData(d);}
  connectedCallback(){
    if(this._started)return;this._started=true;
    const root=this.attachShadow({mode:'open'});root.innerHTML=HTML;
    const go=()=>{const I=window.GTK_IMG||{};if(!(I.tank&&I.clean&&I.atlas&&I.mask&&I.wv&&I.meter&&I.boiler)){setTimeout(go,150);return;}
      this._m=mountGastank(root,this,root.getElementById('fit'),I);this._push();};
    go();}

  disconnectedCallback(){}
  getCardSize(){return 6;}
  static getStubConfig(){return {};}
}
customElements.define(TAG,GastankFuellstandCard);
window.customCards=window.customCards||[];window.customCards.push({type:TAG,name:'Gastank Füllstand',description:'Animierter Gastank mit Live-Füllstand'});


// ---- Datenkachel (mittig links) ----
class HZDaten extends HTMLElement{
  setConfig(){if(this._b)return;this._b=1;const r=this.attachShadow({mode:'open'});
   r.innerHTML=`<style>:host{display:block;position:absolute;inset:0;container-type:size;color:#e8f3ff;font-family:Outfit,Inter,system-ui,-apple-system,"Segoe UI",sans-serif}
   .w{position:absolute;inset:0;padding:4cqh 3cqw;display:grid;grid-template-columns:1fr 1fr 1fr;grid-template-rows:1fr 1fr 1.05fr;gap:3cqh 2cqw}
   .t{position:relative;border-radius:10px;background:rgba(10,24,46,.42);border:1px solid rgba(160,205,255,.16);padding:2.2cqh 1.6cqw;display:flex;flex-direction:column;justify-content:center;min-width:0;overflow:hidden}
   .k{font-size:5.2cqh;letter-spacing:.13em;color:#8fb2d3;text-transform:uppercase;white-space:nowrap}
   .v{font-size:17cqh;font-weight:650;line-height:1.02;white-space:nowrap;letter-spacing:-.01em}.v small{font-size:7.5cqh;font-weight:600;color:#a9c6e0;margin-left:.3cqw;letter-spacing:0}
   .w2{grid-column:span 2}.w3{grid-column:span 3}
   .z{font-family:ui-monospace,Menlo,Consolas,monospace;letter-spacing:.04em}.z i{font-style:normal;color:#ff5a48;text-shadow:0 0 14px rgba(255,70,50,.55)}
   .hk{display:flex;align-items:baseline;gap:1.2cqw;flex-wrap:nowrap}.hk div{white-space:nowrap}.hk b{font-size:10.5cqh;font-weight:650}.hk small{font-size:4.4cqh;color:#8fb2d3;letter-spacing:.04em;display:block;text-transform:uppercase;font-weight:400}
   .ar{font-size:7cqh;color:#6f8fb0}
@container (max-width:620px) and (max-aspect-ratio:1/1){.wo{grid-column:span 2}.w{grid-template-columns:1fr 1fr;grid-template-rows:none;grid-auto-rows:1fr}.w2{grid-column:span 2}.w3{grid-column:span 2}.k{font-size:3.1cqw}.v{font-size:10.5cqw}.v small{font-size:5cqw}.hk b{font-size:6.6cqw}.hk small{font-size:2.6cqw}.ar{font-size:5cqw}.t{padding:1.6cqw 3cqw}}
   </style><div class="w">
   <div class="t w2"><div class="k">Gaszählerstand</div><div class="v z" id="mt">–</div></div>
   <div class="t"><div class="k">Füllstand</div><div class="v" id="pct">–</div></div>
   <div class="t"><div class="k">Restmenge</div><div class="v" id="ltr">–</div></div>
   <div class="t"><div class="k">Vorlauf</div><div class="v" id="vl">–</div></div>
   <div class="t"><div class="k">Rücklauf</div><div class="v" id="rl">–</div></div>
   <div class="t w2"><div class="k">Heizkurve</div><div class="hk"><div><small>Fußpunkt</small><b id="fp">–</b></div><span class="ar">→</span><div><small>Auslegung</small><b id="au">–</b></div><div style="margin-left:auto"><small>Soll aktuell</small><b id="so">–</b></div></div></div>
   <div class="t wo"><div class="k">Außen</div><div class="v" id="out">–</div></div>
   </div>`;this.$=i=>r.getElementById(i);}
  set hass(h){if(!this._b)return;const g=e=>{const s=h.states[e];if(!s||s.state==='unavailable'||s.state==='unknown')return null;const v=parseFloat(s.state);return isNaN(v)?null:v;};
   const f=(v,d)=>v==null?'–':v.toFixed(d).replace('.',','),rc=window.__hzRcol||(()=>'#fff'),$=this.$;
   const p=g('sensor.gastank_fullstand'),l=g('sensor.gastank_inhalt'),m=g('sensor.gaszahler_stand'),vl=g('sensor.boiler_current_flow_temperature'),rl=g('sensor.heizung_rucklauf_temperatur_heizungs_rucklauf');
   $('pct').innerHTML=p==null?'–':Math.round(p)+'<small>%</small>';
   $('ltr').innerHTML=l==null?'–':Math.round(l).toLocaleString('de-DE')+'<small>L</small>';
   if(m==null)$('mt').textContent='–';else{const s=m.toFixed(3),[a,b]=s.split('.');$('mt').innerHTML=a.padStart(5,'0')+'<i>,'+b+'</i><small>m³</small>';}
   $('vl').innerHTML=vl==null?'–':`<span style="color:${rc(vl)}">${f(vl,0)}°</span>`;
   $('rl').innerHTML=rl==null?'–':`<span style="color:${rc(rl)}">${f(rl,0)}°</span>`;
   const o=g('sensor.heizkurve_aussentemperatur_wetterbereinigt');$('out').innerHTML=o==null?'–':f(o,1)+'<small>°C</small>';
   $('fp').textContent=f(g('input_number.heizkurve_fusspunkt'),1)+'°';$('au').textContent=f(g('input_number.heizkurve_auslegung'),1)+'°';$('so').textContent=f(g('sensor.heizkurve_vorlauf_soll'),1)+'°';}
}
if(!customElements.get('heizung-daten-card'))customElements.define('heizung-daten-card',HZDaten);

// ---- 3x3-Raster der Heizungsverwaltung ----
const GT='heizungsverwaltung-grid-card';
class HZGrid extends HTMLElement{
  setConfig(c){this._cfg=c||{};if(!this._built){try{this._build();}catch(e){console.error('[heizungsverwaltung-grid-card] _build failed:',e);throw new Error('heizungsverwaltung-grid-card: '+(e&&e.message||e));}}}
  _build(){this._built=true;const r=this.attachShadow({mode:'open'});
    r.innerHTML='<style>:host{display:block;overflow:hidden;height:calc(100vh - var(--header-height,56px) - 2px);box-sizing:border-box;padding:12px}'+
    '.g{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(3,minmax(0,1fr));gap:12px;height:100%}'+
    '.c{position:relative;border-radius:16px;overflow:hidden;background:var(--gl);border:1px solid rgba(160,205,255,.2);box-shadow:inset 0 1px 0 rgba(255,255,255,.1),inset 0 -30px 60px rgba(255,255,255,.012),0 8px 28px rgba(0,0,0,.28);z-index:1}'+
    '.c.e{background:var(--gl);border:1px solid rgba(160,205,255,.2)}'+
    '.c.t{background:transparent;border:0;box-shadow:none}.c.t2{border-radius:0 0 16px 16px}'+
    '.c>*{position:absolute;inset:0}'+
    '.tl{position:absolute;left:0;top:0;z-index:0;background:var(--gl);filter:drop-shadow(0 8px 14px rgba(0,0,0,.25))}.bg{position:absolute;inset:-12px;z-index:0;overflow:hidden;pointer-events:none;background:radial-gradient(ellipse 70% 38% at 50% -6%,rgba(110,185,255,.55),rgba(60,130,230,.18) 55%,transparent 80%),radial-gradient(ellipse 80% 40% at 50% 108%,rgba(255,95,70,.17),rgba(190,50,60,.06) 55%,transparent 80%),linear-gradient(180deg,#123763 0%,#0c2142 26%,#0a1226 52%,#150e1d 78%,#1e1018 100%)}.bg i{position:absolute;display:block;mix-blend-mode:screen;will-change:transform,opacity}.bg .wv{position:absolute;inset:0;width:100%;height:100%;mix-blend-mode:screen;display:block;filter:blur(7px);opacity:.8}.bg .l1x{left:-20%;top:-30%;width:80%;height:160%;background:linear-gradient(100deg,transparent 42%,rgba(150,210,255,.12) 50%,transparent 58%);animation:sw1 17s ease-in-out infinite alternate}.bg .l2{left:30%;top:-30%;width:90%;height:160%;background:linear-gradient(105deg,transparent 44%,rgba(255,140,110,.05) 50%,transparent 56%);animation:sw2 23s ease-in-out infinite alternate}.bg .l3{left:0;top:0;width:100%;height:100%;background:radial-gradient(ellipse 22% 14% at 22% 18%,rgba(140,205,255,.2),transparent 70%),radial-gradient(ellipse 24% 16% at 78% 14%,rgba(140,205,255,.16),transparent 70%),radial-gradient(ellipse 26% 14% at 40% 92%,rgba(255,120,90,.08),transparent 70%),radial-gradient(ellipse 22% 14% at 84% 88%,rgba(255,120,90,.06),transparent 70%);animation:br 9s ease-in-out infinite alternate}@keyframes sw1{from{transform:translateX(-12%)}to{transform:translateX(70%)}}@keyframes sw2{from{transform:translateX(40%)}to{transform:translateX(-45%)}}@keyframes br{from{opacity:.55}to{opacity:1}}.g{--gl:linear-gradient(180deg,rgba(255,255,255,.075) 0%,rgba(255,255,255,.03) 45%,rgba(255,255,255,.045) 100%)}'+
    '.ts,.cb,.p2{position:absolute;left:0;top:0;pointer-events:none;overflow:visible;z-index:5}.pp{position:absolute;left:0;top:0;pointer-events:none;overflow:visible}.ts{z-index:2}.cb{z-index:3}.pp{z-index:4}@keyframes pf{to{stroke-dashoffset:-60}}.pp .fl{display:none}.pp.on .fl{display:block;animation:pf 1.1s linear infinite}.pp .hot,.pp .hot2{stroke:#ff4d2c}.pp .cold{stroke:#3a98f2}.pp .hot,.pp .hot2,.pp .cold{opacity:0}.p2 .hh,.p2 .hc{opacity:0;transition:opacity .8s}.pp.on .hot,.pp.on .cold{opacity:.95}.p2.on .hh,.p2.on .hc{opacity:.95}'+

    ':host([sh]){overflow-y:auto;-webkit-overflow-scrolling:touch}:host([sh]) .g{height:auto;min-height:560px;grid-template-rows:minmax(0,1.15fr) minmax(0,1fr) minmax(0,1fr)}'+
    ':host([pt]){height:calc(100dvh - var(--header-height,56px) - 2px);overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;padding:8px}'+
    ':host([pt]) .g{display:flex;flex-direction:column;height:auto;gap:10px}'+
    ':host([pt]) .tl,:host([pt]) .ts,:host([pt]) .cb,:host([pt]) .pp,:host([pt]) .p2{display:none}'+
    ':host([pt]) .c{flex:none;width:100%;box-sizing:border-box;grid-column:auto!important}'+
    ':host([pt]) .c.t{background:var(--gl);border:1px solid rgba(160,205,255,.2);box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 8px 28px rgba(0,0,0,.28)}'+
    ':host([pt]) .k0{order:0;height:210px;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch}:host([pt]) .k0>*{right:auto;width:1300px}'+
    ':host([pt]) .k1{order:1;height:440px}:host([pt]) .k3{order:2;height:320px}:host([pt]) .k2{order:3;height:270px}'+
    ':host([pt]) .k4{order:4;height:300px;overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch}:host([pt]) .k4>*{right:auto;width:900px}'+
    '</style><div class="g"><div class="bg"><canvas class="wv"></canvas><i class="l3"></i></div><div class="tl"></div><svg class="ts"></svg><svg class="cb"></svg><svg class="pp"></svg><svg class="p2"></svg></div>';
    const g=r.querySelector('.g');this._g=g;this._cells=[];
    for(let i=0;i<5;i++){const d=document.createElement('div');d.className='c k'+i+(i===1?' e':' t');if(i===0||i===4)d.style.gridColumn='1 / span 3';g.appendChild(d);this._cells.push(d);}
    const t=document.createElement(TAG);t.setConfig({});this._cells[0].appendChild(t);this._tank=t;
    {const dd=document.createElement('heizung-daten-card');dd.setConfig({});this._cells[1].appendChild(dd);this._dd=dd;}
    if(customElements.get('heizung-rc310-card')){const rc=document.createElement('heizung-rc310-card');rc.setConfig(this._cfg.rc310||{});this._cells[2].appendChild(rc);this._rc=rc;}
    if(customElements.get('heizung-speicher-card')){const sp=document.createElement('heizung-speicher-card');sp.setConfig({});this._cells[3].appendChild(sp);this._ww=sp;}
    if(customElements.get('heizung-kreis-card')){const kr=document.createElement('heizung-kreis-card');kr.setConfig({});this._cells[4].appendChild(kr);this._kr=kr;}
    this._ro=new ResizeObserver(()=>this._layout());this._ro.observe(g);
    this._waves();this._bitsInit();let n=0;const kick=()=>{this._layout();if(n++<40)setTimeout(kick,100);};kick();if(this._costInit)this._costInit();}
  _waves(){const cv=this._g.querySelector('.wv'),x=cv.getContext('2d');const W=400,H=225;cv.width=W;cv.height=H;const ev=[];let last=performance.now(),nxt=0;const R=(a,b)=>a+Math.random()*(b-a);
    const col=(y)=>{const red=Math.random()<.08+.55*Math.pow(y/H,2);return red?[255,128,100]:(Math.random()<.5?[175,218,255]:[215,236,255]);};
    const spawn=()=>{const type=Math.random()<.55?'band':'ring',y=R(0,H),c=col(y),life=R(9,17);
      if(type==='band'){const ang=R(-.9,.9)+(Math.random()<.5?0:Math.PI/2*.0),horiz=Math.random()<.35;ev.push({t:'b',x:R(0,W),y,ang:horiz?R(-.25,.25)+Math.PI/2:ang,vx:R(-9,9)*(horiz?0:1),vy:horiz?R(-6,6):R(-3,3),w:R(9,20),amp:R(5,14),f:R(.025,.06),ph:R(0,6.3),ps:R(.4,1.1),c,a:R(.04,.07),age:0,life,len:R(220,380)});}
      else ev.push({t:'r',x:R(0,W),y,r:R(8,30),vr:R(7,14),w:R(10,22),sx:R(1.3,2.2),c,a:R(.07,.13),age:0,life});};
    for(let i=0;i<5;i++){spawn();ev[i].age=R(0,ev[i].life*.6);}
    const tick=(now)=>{if(!this.isConnected){return;}const dt=Math.min(.1,(now-last)/1000);last=now;nxt-=dt;if(nxt<=0&&ev.length<9){spawn();nxt=R(1.2,3.2);}
      x.clearRect(0,0,W,H);x.globalCompositeOperation='lighter';
      for(let i=ev.length-1;i>=0;i--){const e=ev[i];e.age+=dt;if(e.age>e.life){ev.splice(i,1);continue;}const u=e.age/e.life,env=Math.sin(Math.PI*u),al=e.a*env*env*(.6+.4*env),[r,g,b]=e.c;
        if(e.t==='b'){e.x+=e.vx*dt;e.y+=e.vy*dt;e.ph+=e.ps*dt;const ca=Math.cos(e.ang),sa=Math.sin(e.ang),n=36;
          const gx0=e.x-ca*e.len/2,gy0=e.y-sa*e.len/2,gx1=e.x+ca*e.len/2,gy1=e.y+sa*e.len/2;
          for(let k=0;k<4;k++){const wd=e.w*(1.9-k*.5),aa=al*(.12+k*.1),gr=x.createLinearGradient(gx0,gy0,gx1,gy1),cc='rgba('+r+','+g+','+b+',';gr.addColorStop(0,cc+'0)');gr.addColorStop(.5,cc+aa+')');gr.addColorStop(1,cc+'0)');x.strokeStyle=gr;x.lineWidth=wd;x.lineCap='round';x.lineJoin='round';x.beginPath();for(let j=0;j<=n;j++){const s=(j/n-.5)*e.len,o=Math.sin(s*e.f+e.ph)*e.amp+Math.sin(s*e.f*2.3+e.ph*1.7)*e.amp*.3,px=e.x+ca*s-sa*o,py=e.y+sa*s+ca*o;j?x.lineTo(px,py):x.moveTo(px,py);}x.stroke();}}
        else{e.r+=e.vr*dt;x.save();x.translate(e.x,e.y);x.scale(e.sx,1);const rr=e.r,w=e.w,gr=x.createRadialGradient(0,0,Math.max(0,rr-w),0,0,rr+w);gr.addColorStop(0,'rgba('+r+','+g+','+b+',0)');gr.addColorStop(.5,'rgba('+r+','+g+','+b+','+al+')');gr.addColorStop(1,'rgba('+r+','+g+','+b+',0)');x.fillStyle=gr;x.beginPath();x.arc(0,0,rr+w,0,6.2832);x.fill();x.restore();}}
      requestAnimationFrame(tick);};requestAnimationFrame(tick);}

  _bitsInit(){const NS='http://www.w3.org/2000/svg';this._bits=[];this._act=0;const poke=()=>{this._act=performance.now();};
    if(this._rc){['pointerdown','wheel','click','keydown'].forEach(n=>this._rc.addEventListener(n,poke,true));this._rc.addEventListener('pointermove',e=>{if(e.buttons)poke();},true);}
    let last=performance.now(),acc=0,ack=0;
    const loop=now=>{if(!this.isConnected){return;}const dt=Math.min(.1,(now-last)/1000);last=now;
      const cb=this._g.querySelector('.cb'),pa=cb&&cb.querySelector('.cpth'),gr=cb&&cb.querySelector('.bits');
      if(pa&&gr){const L=pa.getTotalLength(),on=now-this._act<1500,w=this._cw||6,sp=Math.max(260,L*.55);
        if(on){acc+=dt;while(acc>.055){acc-=.055;const rev=Math.random()<.14;const el=document.createElementNS(NS,'text');el.setAttribute('text-anchor','middle');el.setAttribute('dominant-baseline','central');el.setAttribute('font-family','ui-monospace,Consolas,monospace');el.setAttribute('font-weight','700');el.setAttribute('font-size',Math.max(9,w*1.9));el.setAttribute('fill',rev?'#7fe0a0':'#ffb45f');el.style.filter='drop-shadow(0 0 3px '+(rev?'rgba(127,224,160,.9)':'rgba(255,170,80,.9)')+')';gr.appendChild(el);this._bits.push({el,s:rev?L:0,dir:rev?-1:1,v:sp*(.8+Math.random()*.5),f:0,L});}}
        for(let i=this._bits.length-1;i>=0;i--){const b=this._bits[i];if(!b.el.isConnected){this._bits.splice(i,1);continue;}b.s+=b.dir*b.v*dt;if(b.s<0||b.s>L){b.el.remove();this._bits.splice(i,1);continue;}
          b.f-=dt;if(b.f<=0){b.el.textContent=Math.random()<.5?'0':'1';b.f=.09+Math.random()*.1;}
          const p=pa.getPointAtLength(b.s),u=b.s/L,fade=Math.min(1,Math.min(u,1-u)*14);b.el.setAttribute('x',p.x);b.el.setAttribute('y',p.y);b.el.setAttribute('opacity',(.95*fade).toFixed(2));}}
      requestAnimationFrame(loop);};requestAnimationFrame(loop);}
  _p2s(){const g=this._g;if(!g||!this._kr)return;const p2=g.querySelector('.p2'),pp=g.querySelector('.pp'),hon=this._kr.heatOn,con=!!(this._ww&&this._ww.charging),rc=window.__hzRcol||(()=>'#ff6a3a');if(p2){p2.classList.toggle('on',hon);const hh=p2.querySelector('.hh'),hc=p2.querySelector('.hc');if(hh)hh.setAttribute('stroke',rc(this._kr.vl));if(hc)hc.setAttribute('stroke',rc(this._kr.rl));}const act=con||hon;if(pp){const o=(s,v)=>{const e=pp.querySelector(s);if(e)e.style.opacity=v?.95:0;};o('.hot',act);o('.hot2',act);o('.cold',act);}if(p2){const va=p2.querySelector('.va'),vg=p2.querySelector('.vg'),vt=p2.querySelector('.vt');if(va){this._vt=con?90:0;vg.style.setProperty('fill',con?'#ffb347':(hon?'#ff5a2e':'#7b8794'),'important');vt.textContent=con?'WARMWASSER':(hon?'HEIZUNG':'BEREIT');vt.setAttribute('fill',con?'#ffb347':(hon?'#ff8a66':'#8aa0b8'));}}this._fspd=hon?85:65;(this._flows||[]).forEach(f=>{f.on=f.g==='pp'?(f.k==='h2'?con:act):hon;});}
  disconnectedCallback(){if(this._ro)this._ro.disconnect();}
  _layout(){try{this.__layout();}catch(e){console.error('[heizungsverwaltung-grid-card] _layout failed:',e);}}
  __layout(){const g=this._g;if(!g)return;const hw=this.getBoundingClientRect().width;if(hw){const pt=hw<700;const sh=!pt&&this.getBoundingClientRect().height<520;if(sh!==this.hasAttribute('sh'))this.toggleAttribute('sh',sh);if(pt!==this.hasAttribute('pt'))this.toggleAttribute('pt',pt);if(pt){const kw=this._kr&&this._kr.getBoundingClientRect().width;if(kw&&this._kr.setEntry)this._kr.setEntry(kw-48,kw-16);return;}}const R=g.getBoundingClientRect(),c0=this._cells[0].getBoundingClientRect(),c2=this._cells[2].getBoundingClientRect();
    if(!R.width||!c0.width)return;
    const c4=this._cells[4].getBoundingClientRect();
    const W=R.width,y1=c0.bottom-R.top,s0=c2.left-R.left,y3=c4.top-R.top,y2=c4.bottom-R.top,r=16,q=12;
    const P=`M${r},0H${W-r}A${r},${r} 0 0 1 ${W},${r}V${y2-r}A${r},${r} 0 0 1 ${W-r},${y2}H${r}A${r},${r} 0 0 1 0,${y2-r}V${y3+r}A${r},${r} 0 0 1 ${r},${y3}H${s0-q}A${q},${q} 0 0 0 ${s0},${y3-q}V${y1+q}A${q},${q} 0 0 0 ${s0-q},${y1}H${r}A${r},${r} 0 0 1 0,${y1-r}V${r}A${r},${r} 0 0 1 ${r},0Z`;
    const tl=g.querySelector('.tl');tl.style.width=W+'px';tl.style.height=y2+'px';tl.style.clipPath='path("'+P+'")';
    const ts=g.querySelector('.ts');ts.setAttribute('width',W);ts.setAttribute('height',y2);ts.innerHTML='<path d="'+P+'" fill="none" stroke="rgba(160,205,255,.22)" stroke-width="1"/>';
    // Kabel RC310 -> Therme (Koordinaten der Therme aus dem Stage-Raster der Tank-Karte)
    const th=this._tank.getBoundingClientRect(),k=Math.min(th.width/6560,th.height/1121);if(!k||!isFinite(k))return;
    const ox=th.left-R.left+(th.width-6560*k)/2,oy=th.top-R.top+(th.height-1121*k)/2,X=v=>ox+v*k,Y=v=>oy+v*k;
    const xc=(s0+(c2.right-R.left))/2,yTop=c2.top-R.top+Math.max(2,10*k),yRun=Y(1096),xe=X(5645),yEnd=Y(1030),rad=Math.max(10,44*k),w=Math.max(5,22*k);
    const D=`M${xc},${yTop}V${yRun+rad}Q${xc},${yRun} ${xc+rad},${yRun}H${xe-rad}Q${xe},${yRun} ${xe},${yRun-rad}V${yEnd}`;
    const pp=g.querySelector('.pp');pp.setAttribute('width',W);pp.setAttribute('height',y2);
    const po=this._ww&&this._ww.ports&&this._ww.ports();this._flows=[];
    const lay=(nm)=>{const pe=this._ww;return pe;};
    const pwh=Math.max(6,27*k),sleeve=(d,cl)=>`<path d="${d}" stroke="rgba(0,0,0,.6)" stroke-width="${pwh+3}" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="#6d7b89" stroke-width="${pwh}" fill="none" stroke-linejoin="round"/><path class="${cl}" d="${d}" stroke-width="${pwh*.62}" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="rgba(255,255,255,.28)" stroke-width="${Math.max(1,pwh*.12)}" fill="none" stroke-linejoin="round" transform="translate(${-pwh*.2} ${-pwh*.2})"/>`;
    const mf=(el,sel,col,tg)=>{const pe=el.querySelector(sel),gp=el.querySelector('.pf');if(pe&&gp){const f=window.__hzFlow(gp,pe,{r:Math.max(3,pwh*.4),gap:Math.max(34,pwh*4.4),sp:()=>this._fspd||75,col});f.g=el.classList.contains('pp')?'pp':'p2';f.k=tg;this._flows.push(f);}};
    const fit=(x,yy)=>`<rect x="${x-pwh*.85}" y="${yy-pwh*.2}" width="${pwh*1.7}" height="${pwh*.9}" rx="${pwh*.18}" fill="#c9a24a" stroke="#6b5420" stroke-width="1"/>`;
    if(po){const y0=Y(1018),xr=po.red.x-R.left,xb=po.blue.x-R.left,yr=po.red.y-R.top,yu=po.blue.y-R.top,ym=yr-pwh*2.3;this._vpos={x:xr,y:ym};
      pp.innerHTML=sleeve(`M${xr},${y0}V${ym}`,'hot')+sleeve(`M${xr},${ym}V${yr}`,'hot2')+sleeve(`M${xb},${yu}V${y0}`,'cold')+fit(xr,y0-pwh*.5)+fit(xb,y0-pwh*.5)+'<g class="pf"></g>';
      mf(pp,'.hot',()=>'#ff7a45','h1');mf(pp,'.hot2',()=>'#ff7a45','h2');mf(pp,'.cold',()=>'#58b0ff','c');}
    const p2=g.querySelector('.p2');p2.setAttribute('width',W);p2.setAttribute('height',y2);
    const tkr=this._ww&&this._ww.tankRect&&this._ww.tankRect();
    if(po&&po.hb&&tkr&&tkr.width){const Fx=tkr.right-R.left+Math.max(16,.1*tkr.width),Rx=Fx+pwh*2.2,yE=y3+3,rr=pwh*1.3,yBot=Y(1040),pb={x:po.hb.x-R.left,y:po.hb.y-R.top},pd={x:po.hr.x-R.left,y:po.hr.y-R.top},sp=Math.max(pwh*4,pb.y-yBot);
      const yRt=pb.y-Math.max(pwh*3.2,sp*.55),yFl=pd.y-Math.max(pwh*1.5,sp*.22);
      const dR=`M${Rx},${yE}V${yRt+rr}Q${Rx},${yRt} ${Rx-rr},${yRt}H${pb.x+rr}Q${pb.x},${yRt} ${pb.x},${yRt+rr}V${pb.y}`,vp=this._vpos||{x:pd.x,y:yFl},dF=`M${vp.x},${vp.y}H${Fx-rr}Q${Fx},${vp.y} ${Fx},${vp.y+rr}V${yE}`;
      const vr=pwh*1.9;p2.innerHTML=sleeve(dR,'hc')+sleeve(dF,'hh')+'<g class="pf"></g>'+`<g class="vlv" transform="translate(${vp.x} ${vp.y})"><circle r="${vr*1.12}" fill="rgba(0,0,0,.55)"/><circle r="${vr}" fill="#141a22" stroke="#46556a" stroke-width="2"/><circle r="${vr*.72}" fill="none" stroke="#2a3340" stroke-width="1.2"/><g class="va" transform="rotate(${this._vang==null?0:this._vang})"><path class="vg" d="M${-vr*.36} ${-vr*.42} L${vr*.5} 0 L${-vr*.36} ${vr*.42} Z" fill="#7b8794"/></g><text class="vt" x="${vr*1.45}" y="${vr*1.75}" text-anchor="start" stroke="#0a1226" stroke-width="3" paint-order="stroke" stroke-linejoin="round" font-family="system-ui,Segoe UI,sans-serif" font-size="${Math.max(11,vr*.5)}" font-weight="600" fill="#8aa0b8" letter-spacing=".5">BEREIT</text></g>`;
      mf(p2,'.hh',()=>(window.__hzRcol||(()=>'#ff6a3a'))(this._kr?this._kr.vl:40));mf(p2,'.hc',()=>(window.__hzRcol||(()=>'#5fb4ff'))(this._kr?this._kr.rl:33));
      if(this._kr&&this._kr.setEntry)this._kr.setEntry(Fx-(c4.left-R.left),Rx-(c4.left-R.left));this._p2s();}
    if(!this._flowLoop){this._flowLoop=true;let last=performance.now();const lp=now=>{requestAnimationFrame(lp);if(!this.isConnected)return;const dt=Math.min(.1,(now-last)/1000);last=now;(this._flows||[]).forEach(f=>f.tick(dt));if(this._vt!=null){const va=this._g.querySelector('.va');if(this._vang==null)this._vang=this._vt;this._vang+=(this._vt-this._vang)*Math.min(1,dt*6);if(Math.abs(this._vt-this._vang)<.3)this._vang=this._vt;if(va)va.setAttribute('transform','rotate('+this._vang+')');}};requestAnimationFrame(lp);}
    const cb=g.querySelector('.cb');cb.setAttribute('width',W);cb.setAttribute('height',y2);
    this._cw=w;cb.innerHTML=`<path class="cpth" d="${D}" fill="none" stroke="none"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${D}" stroke="rgba(0,0,0,.55)" stroke-width="${w+4}"/><path d="${D}" stroke="#14181d" stroke-width="${w}"/><path d="${D}" stroke="#2b333c" stroke-width="${w*.62}"/><path d="${D}" stroke="rgba(190,210,230,.34)" stroke-width="${Math.max(1,w*.14)}" transform="translate(${-w*.16} ${-w*.2})"/></g>`+
     `<rect x="${xc-w*.9}" y="${yTop-w*.2}" width="${w*1.8}" height="${w*1.5}" rx="${w*.25}" fill="#151b22" stroke="#46525e" stroke-width="1"/><rect x="${xe-w*.9}" y="${yEnd-w*1.0}" width="${w*1.8}" height="${w*1.3}" rx="${w*.25}" fill="#151b22" stroke="#46525e" stroke-width="1"/>`+
     [0.2,0.4,0.6,0.8].map(f=>{const px=xc+rad+(xe-xc-2*rad)*f;return `<rect x="${px-w*.55}" y="${yRun-w*.95}" width="${w*1.1}" height="${w*1.9}" rx="${w*.3}" fill="#3a444f" stroke="rgba(0,0,0,.6)" stroke-width="1"/><circle cx="${px}" cy="${yRun}" r="${w*.17}" fill="#8b98a6"/>`}).join('')+'<g class="bits"></g>';;}
  set hass(h){if(this._dd)this._dd.hass=h;if(this._tank)this._tank.hass=h;if(this._rc)this._rc.hass=h;if(this._kr){this._kr.hass=h;this._p2s();}if(this._ww){this._ww.hass=h;this._p2s();}if(this._costH)this._costH(h);}
  getCardSize(){return 10;}
}
HZGrid.prototype._costInit=function(){
  const g=this._g,r=this.shadowRoot,cfg=Object.assign({gas_heute:'sensor.gasleser_gas_heute',zaehler:'sensor.gaszahler_stand',preis_m3:'sensor.gaspreis_pro_m3',aussen:'sensor.heizkurve_aussentemperatur_wetterbereinigt',kwh_m3:27.80,liter_m3:3.93,abschlag:100},(this._cfg&&this._cfg.kosten)||{});this._kc=cfg;
  const st=document.createElement('style');st.textContent=
  '.kx{position:absolute;inset:0;pointer-events:none;z-index:7}'+
  '.kt{position:absolute;box-sizing:border-box;pointer-events:auto;cursor:default;border-radius:16px;background:linear-gradient(160deg,rgba(255,255,255,.09),rgba(8,14,28,.55));border:1px solid rgba(255,179,71,.3);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:0 0 30px rgba(255,120,50,.16),inset 0 1px 0 rgba(255,255,255,.12);display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;padding:10px 8px;font-family:Outfit,Inter,system-ui,sans-serif;color:#e8f3ff;container-type:size;transition:border-color .3s,box-shadow .3s}'+
  '.kt:hover{border-color:rgba(255,179,71,.65);box-shadow:0 0 40px rgba(255,120,50,.35),inset 0 1px 0 rgba(255,255,255,.14)}'+
  '.kt .lb{font-size:clamp(8px,6.4cqw,13px);letter-spacing:.16em;color:#9fb3cc;white-space:nowrap}.kt .dot{display:inline-block;width:.6em;height:.6em;border-radius:50%;background:#3ddc84;box-shadow:0 0 8px #3ddc84;margin-right:.5em;animation:kp 1.6s infinite}@keyframes kp{50%{opacity:.3;transform:scale(1.5)}}'+
  '.kt svg{height:auto;overflow:visible;flex:none}.kt .eu{font-family:"JetBrains Mono",ui-monospace,Consolas,monospace;font-weight:700;fill:#fff}'+
  '.kt .ln{font-size:clamp(9px,6.2cqw,14px);color:#cfe0f3;white-space:nowrap}.kt .ln b{font-weight:600;color:#fff}'+
  '.ef{display:inline-flex;align-items:center;gap:.45em;padding:.3em .8em;border-radius:999px;font-size:clamp(8px,5.6cqw,12px);font-weight:600;white-space:nowrap;background:color-mix(in srgb,var(--ec) 16%,transparent);border:1px solid color-mix(in srgb,var(--ec) 55%,transparent);color:var(--ec)}.ef i{width:.55em;height:.55em;border-radius:50%;background:var(--ec);box-shadow:0 0 8px var(--ec)}'+
  '.kp{position:absolute;box-sizing:border-box;width:380px;padding:20px 22px;border-radius:20px;background:linear-gradient(160deg,rgba(26,36,58,.94),rgba(8,12,24,.96));border:1px solid rgba(255,179,71,.45);box-shadow:0 30px 80px rgba(0,0,0,.55),0 0 60px rgba(255,110,50,.28),inset 0 1px 0 rgba(255,255,255,.12);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);font-family:Outfit,Inter,system-ui,sans-serif;color:#e8f3ff;opacity:0;transform:scale(.88);filter:blur(6px);transition:opacity .35s,transform .45s cubic-bezier(.2,.9,.25,1.15),filter .35s;pointer-events:none}'+
  '.kp.on{opacity:1;transform:none;filter:none}'+
  '.kp h4{margin:0 0 14px;font-size:12px;letter-spacing:.2em;font-weight:600;color:#ffb347}.kp table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}'+
  '.kp th{font-size:11px;letter-spacing:.12em;font-weight:500;color:#8ea3bd;text-align:right;padding:0 0 8px}.kp th:first-child{text-align:left}'+
  '.kp td{padding:9px 0;border-top:1px solid rgba(255,255,255,.08);text-align:right;font:500 15px "JetBrains Mono",ui-monospace,Consolas,monospace;color:#dbe7f5;white-space:nowrap}.kp td:first-child{text-align:left;font:600 15px Outfit,Inter,system-ui,sans-serif;color:#fff}.kp td.e{color:#ffcf8a;font-weight:700}'+
  '.kp .pr{margin-top:14px;display:flex;justify-content:space-between;align-items:baseline;font-size:13px;color:#9fb3cc}.kp .pr b{font:700 17px "JetBrains Mono",ui-monospace,monospace;color:#fff}'+
  '.kp .bar{margin-top:8px;height:8px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden}.kp .bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#3ddc84,#ffb347 70%,#ff3d5a);transition:width .8s}'+
  '.kp .ev{margin-top:16px;padding:12px 14px;border-radius:14px;background:color-mix(in srgb,var(--ec) 10%,transparent);border:1px solid color-mix(in srgb,var(--ec) 40%,transparent)}.kp .ev .t{display:flex;align-items:center;gap:8px;font-weight:700;font-size:15px;color:var(--ec)}.kp .ev .t i{width:9px;height:9px;border-radius:50%;background:var(--ec);box-shadow:0 0 10px var(--ec)}.kp .ev .d{margin-top:5px;font-size:12.5px;line-height:1.45;color:#b5c5d8}.kp .ev .y{margin-top:8px;font-size:12px;color:#8ea3bd}'+
  ':host([pt]) .kx{display:none}';
  r.appendChild(st);
  const kx=document.createElement('div');kx.className='kx';g.appendChild(kx);
  kx.innerHTML='<div class="kt"><div class="lb"><span class="dot"></span>GAS HEUTE</div><svg viewBox="0 0 120 120"><defs><linearGradient id="kcg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd59a"/><stop offset=".55" stop-color="#ff7a3d"/><stop offset="1" stop-color="#ff3d6e"/></linearGradient><filter id="kgl"><feGaussianBlur stdDeviation="3.5"/></filter></defs><circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="9"/><circle class="r2" cx="60" cy="60" r="50" fill="none" stroke="url(#kcg)" stroke-width="12" stroke-linecap="round" transform="rotate(-90 60 60)" stroke-dasharray="314" stroke-dashoffset="314" filter="url(#kgl)" opacity=".7"/><circle class="r1" cx="60" cy="60" r="50" fill="none" stroke="url(#kcg)" stroke-width="9" stroke-linecap="round" transform="rotate(-90 60 60)" stroke-dasharray="314" stroke-dashoffset="314"/><text class="eu" x="60" y="63" text-anchor="middle" font-size="24">–</text><text class="pc" x="60" y="84" text-anchor="middle" font-size="9.5" fill="#9fb3cc"></text><text class="pc2" x="60" y="96" text-anchor="middle" font-size="8" fill="#7f93ad"></text></svg><div class="ln"><b class="l">–</b> L · <span class="m">–</span> m³</div><div class="ef" style="--ec:#8ea3bd"><i></i><span>Bewertung lädt</span></div></div>'+
  '<div class="kp"><h4>GASVERBRAUCH &amp; KOSTEN</h4><table><thead><tr><th></th><th>m³</th><th>≈ Liter</th><th>Kosten</th></tr></thead><tbody><tr><td>Heute</td><td class="d1"></td><td class="d2"></td><td class="e d3"></td></tr><tr><td>Woche</td><td class="w1"></td><td class="w2"></td><td class="e w3"></td></tr><tr><td class="mn">Monat</td><td class="m1"></td><td class="m2"></td><td class="e m3"></td></tr></tbody></table>'+
  '<div class="pr"><span>Prognose Monat</span><span><b class="pg">–</b> / '+cfg.abschlag+' € Abschlag</span></div><div class="bar"><i style="width:0"></i></div>'+
  '<div class="ev" style="--ec:#8ea3bd"><div class="t"><i></i><span class="et">Bewertung lädt</span></div><div class="d"></div><div class="y"></div></div></div>';
  const K=this._k={kx,kt:kx.querySelector('.kt'),kp:kx.querySelector('.kp'),m3:null,pm3:3.8256,show:0,stats:null,last:0};
  K.kt.addEventListener('pointerenter',()=>K.kp.classList.add('on'));K.kt.addEventListener('pointerleave',()=>K.kp.classList.remove('on'));
  const $=s=>kx.querySelector(s);K.el={eu:$('.eu'),pc:$('.pc'),r1:$('.r1'),r2:$('.r2'),l:$('.l'),m:$('.m'),ef:$('.ef'),efs:$('.ef span'),ev:$('.ev'),et:$('.et'),ed:$('.ev .d'),ey:$('.ev .y'),pg:$('.pg'),bar:$('.bar i'),mn:$('.mn')};
  ['d','w','m'].forEach(p=>[1,2,3].forEach(i=>K.el[p+i]=$('.'+p+i)));
  let last=performance.now(),acc=1;
  const loop=now=>{if(!this.isConnected){setTimeout(()=>requestAnimationFrame(loop),800);return;}const dt=Math.min(.1,(now-last)/1000);last=now;acc+=dt;if(acc>.5){acc=0;try{this._kPlace();}catch(e){}}
    if(K.m3!=null){K.show+=(K.m3*K.pm3-K.show)*Math.min(1,dt*2.2);const ex=K.expTot,bud=ex||cfg.abschlag/30.4,pr=K.show/bud,fr=Math.min(1,pr),o=(314*(1-fr)).toFixed(1);K.el.eu.textContent=this._kF(K.show,2)+' €';K.el.r1.setAttribute('stroke-dashoffset',o);K.el.r2.setAttribute('stroke-dashoffset',o);K.el.pc.textContent=Math.round(pr*100)+' % von '+this._kF(bud,2)+' €';if(!K.el.pc2)K.el.pc2=K.kt.querySelector('.pc2');K.el.pc2.textContent=ex?'Erwartung heute':'Abschlag pro Tag';}
    requestAnimationFrame(loop);};requestAnimationFrame(loop);
};
HZGrid.prototype._kF=function(v,d){return v==null||isNaN(v)?'–':v.toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d});};
HZGrid.prototype._kPlace=function(){const K=this._k,g=this._g;if(!K||!this._cells[3])return;const gr=g.getBoundingClientRect(),c3=this._cells[3].getBoundingClientRect(),c2=this._cells[2].getBoundingClientRect();if(!c3.width)return;
  let x0=c3.left-gr.left,x1=x0+c3.width*.36;const tk=this._ww&&this._ww.shadowRoot&&this._ww.shadowRoot.querySelector('.tank');if(tk){const tb=tk.getBoundingClientRect();if(tb.width)x1=Math.min(x1,tb.left-gr.left-6);}const wpx=Math.min(x1-x0-24,190),hpx=Math.min(c3.height-20,wpx*1.45),cx=(x0+x1)/2-4,top=c3.top-gr.top+(c3.height-hpx)/2;
  const sv=K.kt.querySelector('svg');sv.style.width=Math.min(wpx*.8,hpx*.5)+'px';const s=K.kt.style;s.left=(cx-wpx/2)+'px';s.top=top+'px';s.width=wpx+'px';s.height=hpx+'px';
  const pw=380,ph=K.kp.offsetHeight||360;let px=cx+wpx/2-pw,py=top+hpx/2-ph/2;py=Math.max(4,Math.min(gr.height-ph-4,py));px=Math.max(4,px);const p=K.kp.style;p.left=px+'px';p.top=py+'px';p.transformOrigin=(cx-px)+'px '+(top+hpx/2-py)+'px';};
HZGrid.prototype._costH=function(h){const K=this._k;if(!K)return;const c=this._kc,N=e=>{const s=h.states[e];const v=s?parseFloat(s.state):NaN;return isNaN(v)?null:v;};
  const m3=N(c.gas_heute),pm=N(c.preis_m3);if(pm!=null)K.pm3=pm;if(m3!=null)K.m3=m3;this._hass=h;
  const now=Date.now();if(h.callWS&&(!K.stats||now-K.last>6e5)&&!K.busy){K.busy=true;K.last=now;const d=new Date();const ms=new Date(d.getFullYear(),d.getMonth(),1),s35=new Date(d.getFullYear(),d.getMonth(),d.getDate()-35);const start=ms<s35?ms:s35;
    h.callWS({type:'recorder/statistics_during_period',start_time:start.toISOString(),statistic_ids:[c.zaehler,c.aussen],period:'day',types:['change','mean']}).then(r=>{K.stats=r;K.busy=false;this._kCalc();}).catch(()=>{K.busy=false;});}
  this._kCalc();};
HZGrid.prototype._kCalc=function(){const K=this._k,c=this._kc,E=K.el,F=(v,d)=>this._kF(v,d);if(K.m3==null)return;const pm=K.pm3,L=c.liter_m3;
  const d=new Date(),t0=new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime(),wd=(d.getDay()+6)%7,w0=t0-wd*864e5,mo0=new Date(d.getFullYear(),d.getMonth(),1).getTime();
  let wk=K.m3,mo=K.m3;const gas=(K.stats&&K.stats[c.zaehler])||[],tmp=(K.stats&&K.stats[c.aussen])||[],tm={};tmp.forEach(x=>tm[x.start]=x.mean);
  const days=[];gas.forEach(x=>{const s=typeof x.start==='number'?x.start:Date.parse(x.start);if(s>=t0)return;const ch=x.change||0;if(s>=w0)wk+=ch;if(s>=mo0)mo+=ch;days.push({s,ch,t:tm[x.start]});});
  E.d1.textContent=F(K.m3,2);E.d2.textContent=F(K.m3*L,1);E.d3.textContent=F(K.m3*pm,2)+' €';E.w1.textContent=F(wk,2);E.w2.textContent=F(wk*L,1);E.w3.textContent=F(wk*pm,2)+' €';E.m1.textContent=F(mo,2);E.m2.textContent=F(mo*L,1);E.m3.textContent=F(mo*pm,2)+' €';
  E.mn.textContent=d.toLocaleDateString('de-DE',{month:'long'});E.l.textContent=F(K.m3*L,1);E.m.textContent=F(K.m3,2);
  const dim=new Date(d.getFullYear(),d.getMonth()+1,0).getDate(),el=(d.getDate()-1)+(d.getHours()+d.getMinutes()/60)/24,prog=el>0.5?mo/el*dim*pm:null;E.pg.textContent=prog==null?'–':F(prog,0)+' €';E.bar.style.width=prog==null?'0':Math.min(100,prog/c.abschlag*100)+'%';
  // Wirtschaftlichkeit: Regression Verbrauch ~ Heizgradtage (20/15) der letzten 30 Tage
  const hgt=t=>t==null?null:(t<15?20-t:0);const pts=days.filter(x=>x.s>=t0-30*864e5&&x.ch>.15&&x.t!=null).map(x=>[hgt(x.t),x.ch]);
  let a=null,b=null;if(pts.length>=7){const n=pts.length,mx=pts.reduce((s,p)=>s+p[0],0)/n,my=pts.reduce((s,p)=>s+p[1],0)/n;let sxy=0,sxx=0;pts.forEach(p=>{sxy+=(p[0]-mx)*(p[1]-my);sxx+=(p[0]-mx)**2;});b=sxx>0?sxy/sxx:0;a=my-b*mx;if(b<=0){b=0;a=my;}}
  const rate=(act,exp)=>{const dv=(act-exp)/exp*100;return dv<=-8?['Wirtschaftlich geheizt','#3ddc84',dv]:dv<8?['Im normalen Rahmen','#ffb347',dv]:['Erhöhter Verbrauch','#ff5a5a',dv];};
  const todayRow=gas.find(x=>(typeof x.start==='number'?x.start:Date.parse(x.start))>=t0),tT=todayRow?tm[todayRow.start]:null;K.expTot=(a!=null&&tT!=null)?Math.max(.1,(a+b*hgt(tT)))*pm:null;
  const y=days.find(x=>x.s===t0-864e5);const fr=(d.getHours()+d.getMinutes()/60)/24;
  if(a==null){E.efs.textContent='Bewertung ab 7 Tagen';return;}
  let txt,col,det,yl='';
  if(y&&y.t!=null&&y.ch>.15){const ey=a+b*hgt(y.t),ry=rate(y.ch,ey);yl='Gestern: '+ry[0]+' ('+(ry[2]>0?'+':'')+F(ry[2],0)+' %, Ø '+F(y.t,1)+' °C)';}
  if(fr>=.3&&tT!=null){const ex=(a+b*hgt(tT))*fr,rt=rate(K.m3,ex);txt=rt[0];col=rt[1];det='Heute bisher '+F(K.m3,2)+' m³ statt erwarteter '+F(ex,2)+' m³ bei Ø '+F(tT,1)+' °C außen ('+(rt[2]>0?'+':'')+F(rt[2],0)+' %). Vergleich: deine letzten 30 Tage, temperaturbereinigt.';}
  else if(y&&y.t!=null){const ey=a+b*hgt(y.t),ry=rate(y.ch,ey);txt=ry[0];col=ry[1];det='Gestern '+F(y.ch,2)+' m³ statt erwarteter '+F(ey,2)+' m³ bei Ø '+F(y.t,1)+' °C außen. Heute ist es für eine Bewertung noch zu früh.';yl='';}
  else{E.efs.textContent='Bewertung folgt';return;}
  E.ef.style.setProperty('--ec',col);E.efs.textContent=txt.replace(' geheizt','').replace('Im normalen Rahmen','Im Rahmen').replace('Erhöhter Verbrauch','Erhöht');E.ev.style.setProperty('--ec',col);E.et.textContent=txt;E.ed.textContent=det;E.ey.textContent=yl;};

if(!customElements.get(GT))customElements.define(GT,HZGrid);
})();
