/*
 * Heizzentrale-Karte (custom:heizzentrale-card) - Heizungsvisualisierung für Buderus/Bosch-Thermen mit EMS-ESP
 * Teil des Pakets "Heizungssteuerung für Home Assistant" (MIT-Lizenz, siehe LICENSE).
 *
 * Alle Entitäten sind in HZ_DEFAULTS eingetragen und lassen sich in der Karten-Konfiguration überschreiben
 * (siehe dashboard/heizzentrale-karte-beispiel.yaml). Die vier Produktfotos wurden durch Platzhalter ersetzt;
 * eigene Fotos können als <image href="..."> in den SVG-Teilen eingesetzt werden (siehe README).
 */

const HZ_DEFAULTS={
flow:'sensor.boiler_current_flow_temperature', ret:'sensor.heizung_rucklauf_temperatur_heizungs_rucklauf',
burner:'sensor.boiler_burner_current_power', gas:'binary_sensor.boiler_gas', pump:'binary_sensor.boiler_heating_pump',
pump_mod:'sensor.boiler_heating_pump_modulation', heating:'binary_sensor.boiler_heating_active',
tapwater:'binary_sensor.boiler_tapwater_active', valve_ww:'binary_sensor.boiler_dhw_3_way_valve_active', dhw_charging:'binary_sensor.boiler_dhw_charging',
tap_flow:'sensor.boiler_dhw_current_tap_water_flow', circulation:'switch.boiler_dhw_circulation_active',
tank:'sensor.boiler_dhw_current_intern_temperature', tank_set:'number.thermostat_dhw_set_temperature',
outside:'sensor.boiler_outside_temperature', outside_damped:'sensor.thermostat_damped_outdoor_temperature', outside_mean:'sensor.ems_esp_boiler_aussentemperatur_tagesmittel',
starts_heat:'sensor.ems_esp_boiler_brennerstarts_heizung_heute', starts_ww:'sensor.ems_esp_boiler_brennerstarts_warmwasser_heute',
master:'input_boolean.heizautomatik',setpoint:'climate.thermostat_hc1',room:'sensor.thermostat_hc1_current_room_temperature',rc_mode:'select.thermostat_hc1_operating_mode',lower:'input_boolean.heizung_absenkung_manuell',dhw_charge:'switch.thermostat_dhw_charge',heat_today:'sensor.heizwarme_heizung_heute', ww_today:'sensor.heizwarme_warmwasser_heute',
gas_total:'sensor.gaszahler_stand',gas_today:'sensor.gasleser_gas_heute',gas_flow:'sensor.gasleser_realtime_gas_flow',gas_price:'sensor.gaspreis_pro_m3',gas_hs:'input_number.gas_brennwert',gas_z:'input_number.gas_zustandszahl',m3_per_l:'input_number.gastank_m3_je_liter',tank_l:'sensor.gastank_inhalt',tank_pct:'sensor.gastank_fullstand',tank_prog:'input_datetime.gastank_prognose_20_marke',gas_cost_total:'sensor.gas_kosten_gesamt',gas_base_day:'input_number.abschluss_basis_tag_gas',
wp_cost_pv:'sensor.warmepumpe_kosten_mit_pv_gesamt',wp_cost_nopv:'sensor.warmepumpe_kosten_ohne_pv_gesamt',wp_base_pv:'input_number.abschluss_basis_tag_wp_mit_pv',wp_base_nopv:'input_number.abschluss_basis_tag_wp_ohne_pv',wp_cop:'sensor.warmepumpe_cop_heizung',wp_cop_ww:'sensor.warmepumpe_cop_warmwasser',el_price:'input_number.strompreis',boiler_kw:24,since:'input_datetime.abrechnung_start_gas',wp_start:'2026-10-06 00:00:00',wp_invest:7000,
rooms:[
{name:'Küche',entity:'sensor.humidity_kuche_temperature',type:'22',factor:.70,climate:'climate.thermostat_kuche_typ_22'},
{name:'Keller',entity:'sensor.humidity_keller_temperature',type:'22',factor:.70,climate:'climate.thermostat_keller_typ_22'},
{name:'Bad',entity:'sensor.humidity_badezimmer_temperature',type:'22',factor:.70,climate:'climate.thermostat_badezimmer_typ_22'},
{name:'Wohnzimmer',entity:'sensor.thermostat_hc1_current_room_temperature',type:'33',factor:.95,climate:'climate.thermostat_wohnzimmer_typ_33'},
{name:'Arbeitszimmer',entity:'sensor.humidity_arbeitszimmer_temperature',type:'33',factor:.80,climate:'climate.thermostat_arbeitszimmer_typ_33'},
{name:'Schlafzimmer',entity:'sensor.humidity_schlafzimmer_temperature',type:'33',factor:.92,climate:'climate.thermostat_schlafzimmer_typ_33'},
{name:'Schlafzimmer',entity:'sensor.humidity_schlafzimmer_temperature',type:'22',factor:.92,hide:true,climate:'climate.thermostat_schlafzimmer_typ_22'}
]
};
const HZ_POS=[[470,112],[650,112],[830,112],[1010,112],[470,422],[650,422],[830,422]];
const HZ_DEMO={
heat:{vl:41.3,rl:34.0,br:36,pu:80,tank:45.7,tap:0,txt:'Heizbetrieb · Vorschau',sp:1,flows:['vl','sup','supB','retA','retB','ret'],valve:0,burn:1,target:null},
ww:{vl:71.0,rl:46.5,br:100,pu:80,tank:47.2,tap:0,txt:'Speicherladung · Vorschau',sp:1.4,flows:['vl','ww','retW'],valve:1,burn:1,target:1},
tap:{vl:18.9,rl:18.8,br:0,pu:0,tank:45.1,tap:6.5,txt:'Warmwasser zapfen · Vorschau',sp:1.1,flows:['cold','hot'],valve:0,burn:0,target:.5},
circ:{vl:18.9,rl:18.8,br:0,pu:0,tank:45.4,tap:0,txt:'Zirkulation · Vorschau',sp:.7,flows:['hot','circ'],valve:0,burn:0,target:null}
};
class HeizzentraleCard extends HTMLElement{
setConfig(c){this._cfg=Object.assign({},HZ_DEFAULTS,c||{});if(c&&c.rooms)this._cfg.rooms=c.rooms;this._demo='live';this._sig='';}
getCardSize(){return 12}
getGridOptions(){return {columns:'full',rows:'auto'}}
connectedCallback(){if(this._root&&!this._raf)this._loop();}
disconnectedCallback(){cancelAnimationFrame(this._raf);this._raf=null;}
set hass(h){this._hass=h;if(!this._root)this._build();this._update();}
_build(){
if(!document.getElementById('hz-fonts')){const l=document.createElement('link');l.id='hz-fonts';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Outfit:wght@200;300;500&display=swap';document.head.appendChild(l);}
const r=this._root=this.attachShadow({mode:'open'});
r.innerHTML=`<style>
:host{display:block;--ink:#eef2f6;--mut:#8f9aab;--line:rgba(255,255,255,.09);--hot:#ff5a2e;--heat:0}
*{box-sizing:border-box;min-width:0}
ha-card{position:relative;overflow:hidden;background:#06080c;color:var(--ink);font:15px/1.5 Inter,system-ui,sans-serif;border-radius:22px;border:1px solid var(--line)}
.aur{position:absolute;inset:-20%;pointer-events:none;filter:blur(90px);opacity:.75}
.aur i{position:absolute;border-radius:50%;display:block}
.aur .a{width:46%;aspect-ratio:1;left:4%;top:8%;background:radial-gradient(circle,#ff5a2e,transparent 65%);opacity:calc(.12 + var(--heat)*.4);transition:opacity 2s}
.aur .b{width:52%;aspect-ratio:1;right:0;bottom:0;background:radial-gradient(circle,#1d6fd6,transparent 65%);opacity:.32}
.aur .c{width:30%;aspect-ratio:1;left:45%;top:30%;background:radial-gradient(circle,#7b4dff,transparent 65%);opacity:.12}
@media (prefers-reduced-motion:no-preference){.aur .a{animation:dr 18s ease-in-out infinite alternate}.aur .b{animation:dr 24s ease-in-out infinite alternate-reverse}.aur .c{animation:dr 30s ease-in-out infinite alternate}}
@keyframes dr{to{transform:translate(6%,4%) scale(1.12)}}
.wrap{position:relative;z-index:1;padding:clamp(10px,1.6vw,22px)}
.glass{background:linear-gradient(145deg,rgba(255,255,255,.075),rgba(255,255,255,.02));backdrop-filter:blur(18px) saturate(140%);-webkit-backdrop-filter:blur(18px) saturate(140%);border:1px solid var(--line);box-shadow:inset 0 1px 0 rgba(255,255,255,.12),inset 0 -1px 0 rgba(0,0,0,.3),0 20px 50px -24px rgba(0,0,0,.9)}
header{display:flex;flex-wrap:wrap;gap:12px 18px;align-items:center;margin-bottom:4px}
h1{font:300 clamp(22px,2.4vw,32px)/1.05 Outfit,sans-serif;margin:0;letter-spacing:.3px}
.sub{color:var(--mut);font-size:13px}
.pill{display:inline-flex;align-items:center;gap:9px;padding:8px 14px;border-radius:99px;font-size:13px}
.dot{width:9px;height:9px;border-radius:50%;background:#3fdc7a;box-shadow:0 0 10px #3fdc7a}
.dot.on{background:var(--hot);box-shadow:0 0 14px var(--hot)}
.dot.idle{background:#8f9aab;box-shadow:none}
@media (prefers-reduced-motion:no-preference){.dot.on{animation:pu 1.4s ease-in-out infinite}}
@keyframes pu{50%{box-shadow:0 0 22px 4px var(--hot)}}
.out{display:flex;align-items:center;gap:12px;padding:6px 16px;border-radius:16px}
.out b{font:200 28px/1 Outfit,sans-serif}
.out small{display:block;color:var(--mut);font-size:11px;line-height:1.35}
.out small span{color:var(--ink)}
.seg{margin-left:auto;display:flex;flex-wrap:wrap;border-radius:16px;padding:5px;gap:4px}
.seg button{font:500 13px Inter,sans-serif;color:var(--mut);background:none;border:0;border-radius:12px;padding:9px 14px;min-height:40px;cursor:pointer;transition:.3s}
.seg button:hover{color:var(--ink)}
.seg button.act{color:#fff;background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,.05));box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 6px 18px -6px rgba(0,0,0,.8)}
.seg .lbl{color:var(--mut);font-size:11px;align-self:center;padding:0 4px 0 10px}
.stage{position:relative;width:100%;max-width:calc((100vh - 250px) * 1.605);margin:0 auto;aspect-ratio:1220/760}
.stage>svg{position:absolute;inset:0;width:100%;height:100%}
.chip{position:absolute;transform:translate(-50%,0);border-radius:14px;padding:6px 12px 7px;text-align:center;white-space:nowrap;font-size:clamp(8px,.8vw,12px)}
.chip small{display:block;color:var(--mut);font-size:1em}
.chip b{font:300 1.75em/1.1 Outfit,sans-serif}
.chip em{display:block;font-style:normal;font-size:.95em;color:#ffb38a;transition:color .8s}
.info{position:absolute;border-radius:16px;padding:10px 14px;font-size:clamp(8px,.8vw,12px)}
.info small{color:var(--mut);display:block}
.info b{font:200 2.6em/1 Outfit,sans-serif;display:block;margin:2px 0}
.info .r{display:flex;justify-content:space-between;gap:12px;color:var(--mut)}.info .r span:last-child{color:var(--ink)}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:10px;margin-top:12px}
.tile{border-radius:16px;padding:10px 14px;position:relative;overflow:hidden}
.tile small{display:block;color:var(--mut);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tile b{font:200 26px/1.15 Outfit,sans-serif;white-space:nowrap}
.tile b span{font-size:13px;color:var(--mut);margin-left:3px;font-family:Inter}
.tile::before{content:"";position:absolute;left:14px;right:14px;bottom:0;height:2px;border-radius:2px;background:var(--c);box-shadow:0 0 12px var(--c);opacity:.9}
text{font-family:Inter,sans-serif}
@media (prefers-reduced-motion:no-preference){.wave{animation:rise 1.8s ease-in-out infinite}.bub{animation:bub 2.4s linear infinite}.sweep{animation:sw 4s ease-in-out infinite}}
@keyframes rise{0%{transform:translateY(6px);opacity:0}50%{opacity:.9}100%{transform:translateY(-12px);opacity:0}}
@keyframes sw{0%{transform:skewX(-18deg) translateX(0)}60%,100%{transform:skewX(-18deg) translateX(140px)}}
@keyframes bub{0%{transform:translateY(0);opacity:0}15%{opacity:.8}100%{transform:translateY(-140px);opacity:0}}
.rcw{position:relative;z-index:5;cursor:zoom-in;width:100%;transition:transform .45s;filter:drop-shadow(0 10px 18px rgba(0,0,0,.75))}
.rcw svg{display:block;width:100%;height:auto}
.rcw.big{position:absolute;left:50%!important;top:50%!important;width:min(80%,900px)!important;transform:translate(-50%,-50%);cursor:default;z-index:9}
.rcHost{position:relative;margin-bottom:4px;padding:6px 2px 2px}
.rcHost::before{content:"";position:absolute;inset:-22px;z-index:-1;border-radius:50%;background:radial-gradient(circle,rgba(255,106,46,.55),rgba(255,106,46,0) 65%);filter:blur(28px);opacity:.85;pointer-events:none}
.rcbg{position:absolute;inset:-60px;z-index:8;background:rgba(4,6,10,.62);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);opacity:0;pointer-events:none;transition:opacity .4s}.rcbg.on{opacity:1;pointer-events:auto}
.rcw .rcb,.rcw .knob{pointer-events:none}.rcw.big .rcb,.rcw.big .knob{pointer-events:auto;cursor:pointer}.rcw.big .rcb:hover{fill:rgba(255,255,255,.08)}.rcw.big .knob{cursor:grab}
.rcx{position:absolute;right:0;top:-46px;display:none;font:500 13px Inter,sans-serif;color:#cfd6de;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.15);border-radius:10px;padding:8px 14px;cursor:pointer}.rcw.big .rcx{display:block}
.rch{position:absolute;left:0;right:0;bottom:-34px;text-align:center;color:#8f9aab;font-size:12px;display:none}.rcw.big .rch{display:block}
.row{display:flex;justify-content:center;align-items:center;gap:clamp(10px,1.1vw,18px)}
.row .stage{flex:1 1 auto;margin:0}
.side{display:none;flex:0 0 var(--sw,260px);border-radius:20px;padding:14px 14px 12px;flex-direction:column;gap:10px;position:relative;overflow:hidden}
.row.wide .side{display:flex}
.colR{display:none;flex:0 0 var(--sw,260px)}
.row.wide .colR{display:flex;flex-direction:column;gap:10px}
.sh{display:flex;align-items:flex-end;justify-content:space-between;gap:6px 8px;flex-wrap:wrap}
.sh small{white-space:nowrap}
.lg{display:flex;justify-content:space-between;gap:8px;margin-top:5px;font-size:11px;color:var(--mut);white-space:nowrap}.lg span span{color:var(--ink)}
.sh small{display:block;color:var(--mut);font-size:11px;letter-spacing:.4px;text-transform:uppercase}
.sh b{font:300 21px/1.1 Outfit,sans-serif}
.sh .bad{font-size:11px;padding:3px 9px;border-radius:99px;border:1px solid var(--line);color:var(--mut);white-space:nowrap}
.sh .bad.on{color:#ffb38a;border-color:rgba(255,120,60,.45);box-shadow:0 0 12px -2px rgba(255,90,46,.6)}
.sh .bad.cool{color:#8fd8ff;border-color:rgba(95,208,255,.45);box-shadow:0 0 12px -2px rgba(63,169,255,.6)}
.sg{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.st{border-radius:13px;padding:7px 10px 8px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.06);position:relative;overflow:hidden}
.st.w{grid-column:1/-1}
.st small{display:block;color:var(--mut);font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.st b{font:200 21px/1.15 Outfit,sans-serif;white-space:nowrap;font-variant-numeric:tabular-nums}
.st b i{font-style:normal;font-size:12px;color:var(--mut);margin-left:3px;font-family:Inter}
.st b em{font-style:normal;font-size:.62em;opacity:.55}
.st::after{content:"";position:absolute;left:10px;right:10px;bottom:0;height:2px;border-radius:2px;background:var(--c,transparent);box-shadow:0 0 10px var(--c,transparent);opacity:.85}
.hp{width:100%;height:auto;display:block}
.odo{display:flex;justify-content:center;align-items:center;gap:3px;padding:12px 10px 10px;border-radius:14px;background:linear-gradient(180deg,#1b1f25,#0d1014);border:1px solid rgba(255,255,255,.08);box-shadow:inset 0 2px 8px rgba(0,0,0,.8)}
.odo .d{width:1.02em;height:1.45em;overflow:hidden;border-radius:4px;background:linear-gradient(180deg,#050607,#1d2026 45%,#1d2026 55%,#050607);color:#f2f2f2;font:500 clamp(17px,1.45vw,24px)/1.45em 'Roboto Mono',ui-monospace,monospace;text-align:center;box-shadow:inset 0 0 0 1px rgba(255,255,255,.05)}
.odo .d.r{background:linear-gradient(180deg,#5a0b0b,#b3191d 45%,#b3191d 55%,#5a0b0b);color:#fff}
.odo .d span{display:block;will-change:transform}
.odo .sep{color:#ccd;font:500 20px/1 Outfit;margin:0 1px;align-self:flex-end}
.odo .u{color:var(--mut);font-size:12px;margin-left:6px;align-self:flex-end}
.bar{height:6px;border-radius:4px;background:rgba(255,255,255,.08);margin-top:5px;overflow:hidden}.bar i{display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,#3fa9ff,#7fe3ff);box-shadow:0 0 10px #3fa9ff}
.cmp{display:flex;height:8px;border-radius:5px;overflow:hidden;margin-top:6px;background:rgba(255,255,255,.06)}
@media(max-width:700px){.seg{margin-left:0;width:100%}.info{display:none}}
/* Handy/Tablet: Waermepumpe, Raumregler und Gaszaehler unter dem Schema (Hochkant: untereinander, Quer: nebeneinander) */
.row:not(.wide){display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start}
.row:not(.wide) .stage{grid-column:1/-1;order:-1;width:100%;max-width:none}
.row:not(.wide) .side{display:flex;flex:none;width:auto;min-width:0}
.row:not(.wide) .colR{display:flex;flex-direction:column;gap:10px;flex:none;min-width:0}
.row:not(.wide) .rcHost{width:100%;max-width:300px;margin:0 auto 4px}
@media(max-width:700px){.row:not(.wide){grid-template-columns:1fr}}
</style><ha-card><div class="aur"><i class="a"></i><i class="b"></i><i class="c"></i></div><div class="wrap" id="wrap">
<header><div><h1>Heizzentrale</h1><div class="sub">Gasheizung · Warmwasserspeicher · 7 Heizkörper</div></div>
<div class="out glass"><div><small>Außen</small><b id="oT">–</b></div><small>gedämpft <span id="oD">–</span><br>Tagesmittel <span id="oM">–</span></small></div>
<div class="out glass"><div><small>Therme</small><b id="iVl">–</b></div><small>Brenner <span id="iBr">–</span> · Pumpe <span id="iPu">–</span><br>Rücklauf <span id="iRl">–</span></small></div>
<span class="pill glass"><span class="dot" id="dot"></span><span id="pilltxt">…</span></span>
<div class="seg glass"><button data-m="live" class="act">Live</button><span class="lbl">Vorschau</span><button data-m="heat">Heizen</button><button data-m="ww">Speicher laden</button><button data-m="tap">Zapfen</button><button data-m="circ">Zirkulation</button></div></header>
<div class="row" id="row"><aside class="side glass" id="sideL"></aside><div class="stage" id="stage"><svg viewBox="0 0 1220 760" aria-label="Schema der Heizungsanlage">
<defs>
<linearGradient id="gCase" x1="0" x2="1"><stop offset="0" stop-color="#cfd4da"/><stop offset=".08" stop-color="#f7f8fa"/><stop offset=".7" stop-color="#eceff2"/><stop offset=".94" stop-color="#c9ced5"/><stop offset="1" stop-color="#a9b0b9"/></linearGradient>
<linearGradient id="gShine" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="gPanel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a414b"/><stop offset="1" stop-color="#1e232a"/></linearGradient>
<linearGradient id="gLcd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d2238"/><stop offset="1" stop-color="#061220"/></linearGradient>
<linearGradient id="gCyl" x1="0" x2="1"><stop offset="0" stop-color="#8d96a2"/><stop offset=".15" stop-color="#f4f6f8"/><stop offset=".5" stop-color="#dfe3e8"/><stop offset=".85" stop-color="#b9c0c9"/><stop offset="1" stop-color="#7e8792"/></linearGradient>
<linearGradient id="gWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c357c"/><stop id="g1" offset=".1" stop-color="#2b7fe3"/><stop id="g2" offset=".2" stop-color="#7d6ad8"/><stop id="g3" offset=".25" stop-color="#ff8a4c"/><stop id="g4" offset=".4" stop-color="#ff5128"/><stop offset="1" stop-color="#c8260f"/></linearGradient>
<linearGradient id="gSweep" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="gGlassV" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".2" stop-color="#fff" stop-opacity=".22"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="gRad" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f3f5f8"/><stop offset="1" stop-color="#b3bac4"/></linearGradient>
<radialGradient id="gGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff6a2e" stop-opacity=".7"/><stop offset="1" stop-color="#ff6a2e" stop-opacity="0"/></radialGradient>
<radialGradient id="gFloor" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".7"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<filter id="glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="12"/></filter>
<clipPath id="cylClip"><path d="M162.5 512.5 Q192 515 222.5 521.5 L222.5 664.5 Q192 656 162.5 648 Z"/></clipPath>
</defs>
<ellipse cx="225" cy="712" rx="130" ry="16" fill="url(#gFloor)"/>
<ellipse cx="175" cy="346" rx="110" ry="12" fill="url(#gFloor)"/>
<g id="pipes" fill="none" stroke-linecap="round" stroke-linejoin="round"></g>
<g id="tint" fill="none" stroke-linecap="round" stroke-linejoin="round"></g>
<!-- Therme GB172 -->
<circle id="bGlow" cx="175" cy="190" r="175" fill="url(#gGlow)" opacity="0" style="transition:opacity 1.5s"/>
<g>
<rect x="106" y="44" width="142" height="290" rx="10" fill="#000" opacity=".55" filter="url(#soft)" transform="translate(8 10)"/>
<image href="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNTAiIGhlaWdodD0iMzA0IiB2aWV3Qm94PSIwIDAgMTUwIDMwNCI+PHJlY3QgeD0iMiIgeT0iMiIgd2lkdGg9IjE0NiIgaGVpZ2h0PSIzMDAiIHJ4PSIxMiIgZmlsbD0iIzFiMjQzMCIgc3Ryb2tlPSIjM2E1YTdhIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1kYXNoYXJyYXk9IjggNiIvPjx0ZXh0IHg9Ijc1LjAiIHk9IjE1Mi4wIiBmaWxsPSIjN2ZhNmM5IiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgdGV4dC1hbmNob3I9Im1pZGRsZSI+VGhlcm1lPC90ZXh0Pjx0ZXh0IHg9Ijc1LjAiIHk9IjE3MC4wIiBmaWxsPSIjNWQ3YTk2IiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiIgZm9udC1zaXplPSIxMSIgdGV4dC1hbmNob3I9Im1pZGRsZSI+ZWlnZW5lcyBGb3RvIGVpbnNldHplbjwvdGV4dD48L3N2Zz4=" x="100" y="30" width="150" height="304"/>
<rect x="117" y="291" width="118" height="29" rx="3" fill="#04101c" opacity=".7"/>
<rect x="117" y="291" width="118" height="29" rx="3" fill="none" stroke="#2c6aa0" stroke-opacity=".5"/>
<text x="140" y="300" text-anchor="middle" fill="#5f8fb8" font-size="7.5" letter-spacing=".5">RÜCKLAUF</text>
<text x="212" y="300" text-anchor="middle" fill="#5f8fb8" font-size="7.5" letter-spacing=".5">VORLAUF</text>
<text x="212" y="315" text-anchor="middle" fill="#ffb38a" font-size="13" font-family="Outfit" id="lcdVl" filter="url(#glow)">19°</text>
<text x="140" y="315" text-anchor="middle" fill="#8fd8ff" font-size="13" font-family="Outfit" id="lcdRl" filter="url(#glow)">19°</text>
<g id="lcdFlame" opacity="0" style="transition:opacity .6s"><path id="lcdFlameV" transform="translate(0 38)" d="M176 274c-4 0-6-3-4-7 1-2 2-3 2-6 2 1 3 4 3 6 1-1 1-2 1-3 2 2 3 4 2 6s-2 4-4 4z" fill="#ffb347" filter="url(#glow)"/><image id="lcdFlameG" x="155" y="284" width="42" height="36" preserveAspectRatio="xMidYMax meet" style="display:none;mix-blend-mode:screen"/></g>
<circle cx="176" cy="305" r="2.2" id="led" fill="#3fdc7a" filter="url(#glow)"/>
<rect id="ventGlow" x="112" y="326" width="126" height="8" rx="3" fill="#ff6a2e" opacity="0" filter="url(#glow)" style="transition:opacity 1s"/>
</g>
<!-- 3-Wege-Ventil -->
<g transform="translate(230 400)">
<circle r="19" fill="#141a22" stroke="#3a4554" stroke-width="2"/>
<circle r="13" fill="none" stroke="#2a3340" stroke-width="1"/>
<path id="valveArrow" d="M-6 -7 L8 0 L-6 7 Z" fill="#ff5a2e" filter="url(#glow)" style="transition:transform .8s"/>
</g>
<!-- Warmwasserspeicher -->
<circle id="tGlow" cx="225" cy="590" r="140" fill="url(#gGlow)" opacity="0" style="transition:opacity 1.5s"/>
<g>
<rect x="150" y="490" width="150" height="214" rx="12" fill="#000" opacity=".55" filter="url(#soft)" transform="translate(8 8)"/>
<image href="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNjAiIGhlaWdodD0iMjMzIiB2aWV3Qm94PSIwIDAgMTYwIDIzMyI+PHJlY3QgeD0iMiIgeT0iMiIgd2lkdGg9IjE1NiIgaGVpZ2h0PSIyMjkiIHJ4PSIxMiIgZmlsbD0iIzFiMjQzMCIgc3Ryb2tlPSIjM2E1YTdhIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1kYXNoYXJyYXk9IjggNiIvPjx0ZXh0IHg9IjgwLjAiIHk9IjExNi41IiBmaWxsPSIjN2ZhNmM5IiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgdGV4dC1hbmNob3I9Im1pZGRsZSI+U3BlaWNoZXI8L3RleHQ+PHRleHQgeD0iODAuMCIgeT0iMTM0LjUiIGZpbGw9IiM1ZDdhOTYiIGZvbnQtZmFtaWx5PSJzYW5zLXNlcmlmIiBmb250LXNpemU9IjExIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5laWdlbmVzIEZvdG8gZWluc2V0emVuPC90ZXh0Pjwvc3ZnPg==" x="145" y="470" width="160" height="233"/>
<path d="M162.5 512.5 Q192 515 222.5 521.5 L222.5 664.5 Q192 656 162.5 648 Z" fill="#04070b" opacity=".92"/>
<g clip-path="url(#cylClip)">
<g transform="translate(162 511) skewY(11.5)">
<rect x="0" y="0" width="62" height="156" fill="url(#gWater)"/>
<rect id="wBand" x="-4" y="70" width="70" height="22" fill="#ffd9c2" opacity=".28" filter="url(#soft)"/>
<path id="wWave" d="" fill="none" stroke="#ffe3cf" stroke-width="1.4" opacity=".75" filter="url(#glow)"/>
<path id="wWave2" d="" fill="none" stroke="#b8d8ff" stroke-width="1" opacity=".45"/>
<g id="bubbles" opacity="0" style="transition:opacity .8s"></g>
<rect x="0" y="0" width="10" height="156" fill="#000" opacity=".28"/>
<rect x="52" y="0" width="10" height="156" fill="#000" opacity=".22"/>
<rect x="9" y="0" width="5" height="156" fill="#fff" opacity=".18"/>
<rect class="sweep" x="-40" y="-20" width="26" height="200" fill="url(#gSweep)"/>
</g>
</g>
<path d="M162.5 512.5 Q192 515 222.5 521.5 L222.5 664.5 Q192 656 162.5 648 Z" fill="none" stroke="#fff" stroke-opacity=".5"/>
<path d="M164 514 Q192 517 221 523 L221 540 Q192 534 164 530 Z" fill="#fff" opacity=".09"/>
<text x="192" y="592" text-anchor="middle" fill="#fff" font-size="15" font-family="Outfit" id="wPct" style="paint-order:stroke" stroke="rgba(0,0,0,.4)" stroke-width="3">89 %</text>
<text x="192" y="606" text-anchor="middle" fill="#fff" font-size="9.5" id="wLit" opacity=".85" style="paint-order:stroke" stroke="rgba(0,0,0,.4)" stroke-width="2.5">≈ 107 L warm</text>
</g>
<!-- Zirkulation -->
<g transform="translate(90 545)">
<circle r="17" fill="#0e131a" stroke="rgba(255,255,255,.2)" stroke-width="1.5"/>
<circle id="pRing" r="17" fill="none" stroke="#3fdc7a" stroke-width="2" opacity="0" filter="url(#glow)" style="transition:opacity .6s"/>
<g id="rotor"><path d="M0 -10 L4 0 L0 10 L-4 0 Z M-10 0 L0 -4 L10 0 L0 4 Z" fill="#cfd6de"/></g>
<circle r="2.5" fill="#0e131a"/>
</g>
<text x="90" y="581" text-anchor="middle" fill="#8f9aab" font-size="10">Zirkulation</text>
<text x="90" y="594" text-anchor="middle" fill="#8f9aab" font-size="10" id="pTxt">aus</text>
<!-- Zapfstelle -->
<g transform="translate(90 440)">
<circle r="21" fill="#0e131a" stroke="rgba(255,255,255,.15)"/>
<path d="M-8 -4 h12 a4 4 0 0 1 4 4 v6 M-8 -4 v-4 h6 v4" fill="none" stroke="#eef2f6" stroke-width="2" stroke-linecap="round"/>
<circle id="drop" cx="8" cy="12" r="2.5" fill="#7fd3ff" opacity="0"/>
</g>
<text x="420" y="638" text-anchor="middle" fill="#7fd3ff" font-size="11">Kaltwasser</text>
<text x="90" y="412" text-anchor="middle" fill="#ff8a5c" font-size="12" font-family="Outfit" id="iTap">0,0 L/min</text>
<text x="90" y="396" text-anchor="middle" fill="#ff8a5c" font-size="11">Warmwasser</text>
<g id="rads"></g>
<g id="particles" filter="url(#glow)"></g>
</svg><div id="overlay"></div></div><div class="colR" id="colR"><div class="rcHost" id="rcHost"></div><aside class="side glass" id="sideR"></aside></div></div><div class="tiles" id="tiles"></div></div></ha-card>`;
const $=this.$=id=>r.getElementById(id);
this._sideInit();this._rcInit();
r.querySelectorAll('.seg button').forEach(b=>b.addEventListener('click',()=>{this._demo=b.dataset.m;r.querySelectorAll('.seg button').forEach(x=>x.classList.toggle('act',x==b));this._sig='';this._update();}));
const NS='http://www.w3.org/2000/svg',mk=this.mk=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p&&p.appendChild(e);return e};
const pct=(x,y)=>`left:${x/1220*100}%;top:${y/760*100}%`;
const P=this.P={vl:'M230 332 V381',sup:'M249 400 H420 V92 H1022',supB:'M420 400 H842',retA:'M588 232 H1180',retB:'M588 542 H1180',ret:'M1180 232 V718 H40 V362 H120 V332',ww:'M230 419 V505',circ:'M90 462 V528 M107 545 H149',retW:'M150 660 H40 V362 H120 V332',cold:'M470 650 H303',hot:'M214 482 V440 H111'};
this.els={};this.lens={};
for(const k in P){mk('path',{d:P[k],stroke:'#000','stroke-width':17,opacity:.55},$('pipes'));mk('path',{d:P[k],stroke:'#232a34','stroke-width':12},$('pipes'));mk('path',{d:P[k],stroke:'#4a5566','stroke-width':2.5,transform:'translate(0 -3)',opacity:.6},$('pipes'));this.els[k]=mk('path',{d:P[k],stroke:'#000','stroke-width':8,opacity:0,style:'transition:opacity .8s,stroke .8s'},$('tint'));}
this.HK=['vl','sup','supB','retA','retB','ret'];this.tg={};for(const k of this.HK)this.tg[k]=mk('g',{style:'opacity:0;transition:opacity .8s'},$('tint'));
const defs=r.querySelector('defs'),ov=$('overlay');
this.rooms=this._cfg.rooms.slice(0,7).map((c,i)=>{
const [x,y]=HZ_POS[i],w=130,h=90,g=mk('g',{},$('rads')),o={c,x,y};
mk('path',{d:`M${x+12} ${y-20} V${y}`,stroke:'#232a34','stroke-width':8,'stroke-linecap':'round'},g);
mk('path',{d:`M${x+w-12} ${y+h} V${y+h+20}`,stroke:'#232a34','stroke-width':8,'stroke-linecap':'round'},g);
o.glow=mk('ellipse',{cx:x+w/2,cy:y+h/2,rx:w*.8,ry:h*.9,fill:'url(#gGlow)',opacity:0,style:'transition:opacity 2s'},g);
mk('rect',{x:x+4,y:y+8,width:w,height:h,rx:6,fill:'#000',opacity:.45,filter:'url(#soft)'},g);
mk('rect',{x,y,width:w,height:h,rx:6,fill:'url(#gRad)'},g);
const lg=mk('linearGradient',{id:'h'+i,x1:0,x2:0,y1:0,y2:1},defs);
o.s1=mk('stop',{offset:0,'stop-color':'#ff4b22','stop-opacity':0},lg);o.s2=mk('stop',{offset:1,'stop-color':'#ffb347','stop-opacity':0},lg);
mk('rect',{x,y,width:w,height:h,rx:6,fill:`url(#h${i})`},g);
const s=c.type=='11'?10:c.type=='22'?7:5;
for(let xx=x+s;xx<x+w-2;xx+=s)mk('rect',{x:xx-1,y:y+6,width:2,height:h-12,rx:1,fill:'#5d6672',opacity:.35},g);
mk('rect',{x,y,width:w,height:h*.45,rx:6,fill:'url(#gShine)',opacity:.5},g);
mk('rect',{x:x+.5,y:y+.5,width:w-1,height:h-1,rx:5.5,fill:'none',stroke:'#fff','stroke-opacity':.5},g);
o.wv=mk('g',{opacity:0,style:'transition:opacity 1.5s'},g);
for(let k=0;k<3;k++)mk('path',{d:`M${x+28+k*37} ${y-6} q6 -8 0 -16 q-6 -8 0 -16`,fill:'none',stroke:'#ff9a5c','stroke-width':2,'stroke-linecap':'round',class:'wave',style:`animation-delay:${k*.45}s`},o.wv);
mk('text',{x:x+w-7,y:y+h-8,'text-anchor':'end',fill:'#6b7480','font-size':10},g).textContent='Typ '+c.type;
o.est=mk('text',{x:x+8,y:y+16,fill:'#fff','font-size':12,'font-family':'Outfit',opacity:0,style:'transition:opacity 1s;paint-order:stroke',stroke:'rgba(120,30,0,.55)','stroke-width':3},g);
if(!c.hide){const cx=c.name=='Schlafzimmer'&&i==5?x+w+25:x+w/2;const d=document.createElement('div');d.className='chip glass';d.style.cssText=pct(cx,y+h+28);d.innerHTML=`<small>${c.name}</small><b>–</b><em>&nbsp;</em>`;ov.appendChild(d);o.chip=d;}
return o;});
for(let i=0;i<12;i++)mk('circle',{cx:6+Math.random()*50,cy:150,r:1+Math.random()*2,fill:'#fff',opacity:.7,class:'bub',style:`animation-delay:${(i*.17).toFixed(2)}s;animation-duration:${(1.8+Math.random()*1.6).toFixed(2)}s`},$('bubbles'));
const add=(css,html)=>{const d=document.createElement('div');d.className='info glass';d.style.cssText=css;d.innerHTML=html;ov.appendChild(d);};
(async()=>{const L=this._cfg.flame?[this._cfg.flame]:['/local/images/flame.gif','/local/dieflamme.gif','/local/flamme.gif','/local/Flamme.gif','/local/DieFlamme.gif','/local/die_flamme.gif','/local/die-flamme.gif','/local/dieflamme/dieflamme.gif','/local/dieflamme/flamme.gif','/local/flamme/flamme.gif','/local/flames/flame.gif','/local/flames/flamme.gif','/local/Flames/flame.gif','/local/images/flamme.gif','/local/flame.gif'];for(const u of L){try{const x=await fetch(u,{method:'HEAD',cache:'force-cache'});if(x.ok){$('lcdFlameG').setAttribute('href',u);$('lcdFlameG').style.display='';$('lcdFlameV').style.display='none';break}}catch(e){}}})();
add(pct(316,500),'<small>Speicher</small><b id="iTank" style="color:#ffb347">–</b><div class="r"><span>Soll</span><span id="iSoll">–</span></div>');
this.level=null;this.target=.5;this.parts=[];this.t0=performance.now();
requestAnimationFrame(()=>{for(const k in this.els)this.lens[k]=this.els[k].getTotalLength();this._sig='';this._update();});
this._loop();
}
_t(e){const s=this._hass&&this._hass.states[e];return s?s.state:null}
_sp(){const s=this._hass&&this._hass.states[this._cfg.setpoint];return s?parseFloat(s.attributes.temperature):null}
_rcInit(){const wrap=this.$('wrap'),host=this.$('rcHost'),R=this._rc={scr:'main',sel:0,page:0,pend:null,ask:null,show:0,ang:0};
const bg=document.createElement('div');bg.className='rcbg';wrap.appendChild(bg);
const w=document.createElement('div');w.className='rcw';
const B=[['auto',412,47],['menu',495,47],['man',412,97],['info',495,97],['fav',412,147],['back',495,147]];
w.innerHTML=`<button class="rcx">Schließen</button><svg viewBox="0 0 541 325"><defs><clipPath id="lcdc"><rect x="56" y="40" width="269" height="172"/></clipPath><linearGradient id="rcgl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".07"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><image href="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1NDEiIGhlaWdodD0iMzI1IiB2aWV3Qm94PSIwIDAgNTQxIDMyNSI+PHJlY3QgeD0iMiIgeT0iMiIgd2lkdGg9IjUzNyIgaGVpZ2h0PSIzMjEiIHJ4PSIxMiIgZmlsbD0iIzFiMjQzMCIgc3Ryb2tlPSIjM2E1YTdhIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1kYXNoYXJyYXk9IjggNiIvPjx0ZXh0IHg9IjI3MC41IiB5PSIxNjIuNSIgZmlsbD0iIzdmYTZjOSIgZm9udC1mYW1pbHk9InNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iNDUiIHRleHQtYW5jaG9yPSJtaWRkbGUiPkJlZGllbnRlaWw8L3RleHQ+PHRleHQgeD0iMjcwLjUiIHk9IjIxNi41IiBmaWxsPSIjNWQ3YTk2IiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiIgZm9udC1zaXplPSIzMCIgdGV4dC1hbmNob3I9Im1pZGRsZSI+ZWlnZW5lcyBGb3RvIGVpbnNldHplbjwvdGV4dD48L3N2Zz4=" x="0" y="0" width="541" height="325"/><rect x="56" y="40" width="269" height="172" fill="#06080a"/><g clip-path="url(#lcdc)" id="lcd"></g><rect x="56" y="40" width="269" height="172" fill="url(#rcgl)"/><rect x="56.5" y="40.5" width="268" height="171" fill="none" stroke="#1d2329"/>${B.map(([b,x,y])=>`<circle class="rcb" data-b="${b}" cx="${x}" cy="${y}" r="24" fill="transparent"/>`).join('')}<g id="kInd"><circle cx="447" cy="196" r="3.2" fill="#9fdcff" opacity=".85"/></g><circle class="knob" cx="447" cy="246" r="64" fill="transparent"/></svg><div class="rch">Drehregler: ziehen oder Mausrad · Drehregler antippen = OK · fav = Heizung ein/aus</div>`;
host.appendChild(w);this._rcw=w;
const open=v=>{w.classList.toggle('big',v);bg.classList.toggle('on',v);if(v){wrap.appendChild(w)}else{host.appendChild(w);R.scr='main';R.ask=null;this._lcd()}};
w.addEventListener('click',()=>{if(!w.classList.contains('big'))open(true)});bg.addEventListener('click',()=>open(false));w.querySelector('.rcx').addEventListener('click',e=>{e.stopPropagation();open(false)});
w.querySelectorAll('.rcb').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();this._rcBtn(b.dataset.b)}));
const k=w.querySelector('.knob');let drag=null;
const ang=e=>{const r=k.getBoundingClientRect();return Math.atan2(e.clientY-(r.top+r.height/2),e.clientX-(r.left+r.width/2))*180/Math.PI};
k.addEventListener('pointerdown',e=>{e.stopPropagation();k.setPointerCapture(e.pointerId);drag={a:ang(e),acc:0,mv:0}});
k.addEventListener('pointermove',e=>{if(!drag)return;let a=ang(e),d=a-drag.a;if(d>180)d-=360;if(d<-180)d+=360;drag.a=a;drag.acc+=d;drag.mv+=Math.abs(d);R.ang+=d;this.$('kInd').setAttribute('transform',`rotate(${R.ang} 447 246)`);while(Math.abs(drag.acc)>=28){const s=Math.sign(drag.acc);drag.acc-=s*28;this._rcStep(s)}});
k.addEventListener('pointerup',e=>{if(drag&&drag.mv<6)this._rcPress();drag=null});k.addEventListener('pointercancel',()=>drag=null);
k.addEventListener('click',e=>e.stopPropagation());
k.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();const s=e.deltaY<0?1:-1;R.ang+=s*28;this.$('kInd').setAttribute('transform',`rotate(${R.ang} 447 246)`);this._rcStep(s)},{passive:false});
setInterval(()=>this._lcd(),20000);}
_rcBtn(b){const R=this._rc,c=this._cfg,h=this._hass;
if(b=='auto'||b=='man'){this._rcMode(b=='auto'?'auto':'Manuell');return}
else if(b=='menu'){R.scr=R.scr=='menu'?'main':'menu';R.sel=0}
else if(b=='info'){R.page=R.scr=='info'?(R.page+1)%2:0;R.scr='info'}
else if(b=='back'){R.scr='main';R.ask=null;R.mAsk=null}
else if(b=='fav')this._rcPower();
this._lcd()}
_rcMode(o){const R=this._rc,c=this._cfg,now=performance.now(),nm=o=='auto'?'Automatik':'Manuell';if(this._t(c.rc_mode)==o){R.mAsk=null;R.flash=nm;R.ft=now;this._lcd();return}if(R.mAsk&&R.mAsk.o==o&&now-R.mAsk.t<6000){R.mAsk=null;this._hass.callService('select','select_option',{entity_id:c.rc_mode,option:o});R.scr='main';R.flash=nm;R.ft=now;setTimeout(()=>this._lcd(),2600)}else{R.mAsk={o,t:now};setTimeout(()=>this._lcd(),6100)}this._lcd()}
_rcPower(){const R=this._rc,M=this._cfg.master,now=performance.now();if(this._on(M)){R.ask=null;this._hass.callService('input_boolean','turn_off',{entity_id:M})}else if(R.ask&&now-R.ask<6000){R.ask=null;this._hass.callService('input_boolean','turn_on',{entity_id:M})}else{R.ask=now;setTimeout(()=>this._lcd(),6100)}this._lcd()}
_rcStep(d){const R=this._rc;if(R.ask)return;if(R.scr=='menu'){R.sel=(R.sel+d+4)%4;this._lcd();return}if(R.scr=='info'){R.page=(R.page+d+2)%2;this._lcd();return}
const cur=R.pend??this._sp()??20,v=Math.max(16,Math.min(24,Math.round((cur+d*.5)*2)/2));R.pend=v;R.show=performance.now();this._lcd();clearTimeout(R.t);
R.t=setTimeout(()=>{this._hass.callService('climate','set_temperature',{entity_id:this._cfg.setpoint,temperature:v});setTimeout(()=>{R.pend=null;this._lcd()},4000)},1200);setTimeout(()=>this._lcd(),3100)}
_rcPress(){const R=this._rc,c=this._cfg,h=this._hass,on=e=>this._on(e);if(R.scr!='menu')return;
if(R.sel==0)this._rcPower();else if(R.sel==1)h.callService('input_boolean',on(c.lower)?'turn_off':'turn_on',{entity_id:c.lower});
else if(R.sel==2)h.callService('switch',on(c.dhw_charge)?'turn_off':'turn_on',{entity_id:c.dhw_charge});
else if(R.sel==3){this._rcMode(this._t(c.rc_mode)=='auto'?'Manuell':'auto');return}this._lcd()}
_lcd(){const $=this.$,R=this._rc,c=this._cfg,h=this._hass;if(!R||!h)return;const L=$('lcd');if(!L)return;const n=e=>this._n(e),on=e=>this._on(e),f=(v,d=1)=>v==null||isNaN(v)?'–':v.toFixed(d).replace('.',',');
const X=56,Y=40,W=269,H=172,C='#e9eef2',t=(x,y,sz,tx,o='')=>`<text x="${X+x}" y="${Y+y}" font-size="${sz}" ${/fill=/.test(o)?'':`fill="${C}"`} font-family="Outfit,Inter,sans-serif" ${o}>${tx}</text>`;
const now=new Date(),hm=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0'),mode=this._t(c.rc_mode),ma=on(c.master),burn=(n(c.burner)||0)>0||on(c.gas),ww=on(c.tapwater)||on(c.dhw_charging),ask=R.ask&&performance.now()-R.ask<6000;
let s=t(12,22,17,hm)+t(W-12,22,15,ma?'Heizung ein':'Heizung aus',`text-anchor="end" fill="${ma?'#7fe0a0':'#8f9aab'}"`);
if(ask){s+=t(W/2,86,24,'Heizung starten?','text-anchor="middle"')+t(W/2,118,16,'fav nochmal drücken','text-anchor="middle" fill="#ffb38a"')}
else if(R.mAsk&&performance.now()-R.mAsk.t<6000){s+=t(W/2,74,15,'Betriebsart wechseln auf','text-anchor="middle" fill="#9aa6b6"')+t(W/2,102,24,R.mAsk.o=='auto'?'Automatik?':'Manuell?','text-anchor="middle"')+t(W/2,132,15,'zum Bestätigen nochmal drücken','text-anchor="middle" fill="#ffb38a"')}
else if(R.scr=='menu'){const it=[['Heizung',ma?'ein':'aus'],['Absenkung',on(c.lower)?'ein':'aus'],['Warmwasser laden',on(c.dhw_charge)?'läuft':'starten'],['Betriebsart',mode=='auto'?'Auto':'Manuell']];
s+=t(12,48,17,'Menü','font-weight="500"');it.forEach((q,i)=>{const y=58+i*27;const sel=i==R.sel,o=sel?'fill="#06080a"':'';if(sel)s+=`<rect x="${X+8}" y="${Y+y}" width="${W-16}" height="24" rx="4" fill="${C}"/>`;s+=t(16,y+17,15,q[0],o)+t(W-16,y+17,15,q[1],'text-anchor="end" '+o)})}
else if(R.scr=='info'){const it=R.page==0?[['Vorlauf',f(n(c.flow))+' °C'],['Rücklauf',f(n(c.ret))+' °C'],['Brenner',Math.round(n(c.burner)||0)+' %'],['Pumpe',Math.round(n(c.pump_mod)||0)+' %']]:[['Speicher',f(n(c.tank))+' °C'],['WW-Soll',f(n(c.tank_set),0)+' °C'],['Außen gedämpft',f(n(c.outside_damped))+' °C'],['Starts heute',(n(c.starts_heat)??'–')+' / '+(n(c.starts_ww)??'–')]];
s+=t(12,48,17,'Info '+(R.page+1)+'/2','font-weight="500"');it.forEach((q,i)=>{s+=t(16,78+i*25,15,q[0],'fill="#9aa6b6"')+t(W-16,78+i*25,16,q[1],'text-anchor="end"')})}
else{const room=n(c.room),out=n(c.outside),sp=R.pend??this._sp(),adj=R.pend!=null||performance.now()-(R.show||0)<3000;
if(adj)s+=t(12,52,15,'Solltemperatur','fill="#ffb38a"')+t(10,112,64,f(sp),'font-weight="300"')+t(140,72,20,'°C');
else s+=t(10,108,72,f(room),'font-weight="200"')+t(146,58,22,'°C');
s+=`<g transform="translate(${X+W-52} ${Y+40}) scale(2.2)" stroke="${C}" fill="none" stroke-width=".9" stroke-linejoin="round"><path d="M2 8 L9 2 L16 8 M4 7 V14 H14 V7"/><path d="M-3 3 v7 M-3 10 a1.6 1.6 0 1 0 .01 0" /></g>`+t(W-12,100,21,f(out)+'°C','text-anchor="end"');
s+=`<line x1="${X+10}" y1="${Y+116}" x2="${X+W-10}" y2="${Y+116}" stroke="${C}" stroke-width="1.6"/>`;
const fl=R.flash&&performance.now()-R.ft<2500;s+=t(12,140,17,fl?R.flash:(mode=='auto'?'auto':'man'))+t(80,140,14,'Soll '+f(sp)+'°','fill="#9aa6b6"');
if(burn)s+=`<path transform="translate(${X+W-70} ${Y+124}) scale(2)" d="M4 10c-2.5 0-3.5-2-2.5-4 .6-1.2 1.3-1.8 1.2-3.5 1.3.8 2 2.2 1.9 3.5.5-.6.6-1.2.5-1.8 1.3 1.2 2 2.6 1.4 4S5.3 10 4 10z" fill="#ffb347"/>`;
if(ww)s+=`<path transform="translate(${X+W-44} ${Y+126}) scale(2)" d="M0 3h7v3M3 3V1h4" stroke="#7fd3ff" stroke-width="1" fill="none"/>`;
if(this._on(c.lower))s+=`<path transform="translate(${X+W-24} ${Y+125}) scale(1.6)" d="M7 1a5 5 0 1 0 4 8 4 4 0 0 1-4-8z" fill="${C}"/>`;
const hr=now.getHours()+now.getMinutes()/60,bx=X+12,bw=W-24;s+=`<rect x="${bx}" y="${Y+153}" width="${bw}" height="3" fill="#2a3038"/><rect x="${bx}" y="${Y+153}" width="${bw*hr/24}" height="3" fill="${C}"/><path d="M${bx+bw*hr/24} ${Y+159} l-4 6 h8z" fill="${C}"/>`;
[0,6,12,18,24].forEach(v=>s+=t(12+bw*v/24,170,10,v,'text-anchor="middle" fill="#8f9aab"'))}
L.innerHTML=s}
_n(e){const s=this._hass&&this._hass.states[e];if(!s)return null;const v=parseFloat(s.state);return isNaN(v)?null:v}
_on(e){const s=this._hass&&this._hass.states[e];return !!s&&s.state==='on'}
_live(){
const c=this._cfg,n=e=>this._n(e),on=e=>this._on(e);
const br=n(c.burner)||0,burn=br>0||on(c.gas),pump=on(c.pump),heat=on(c.heating),ww=on(c.tapwater)||on(c.valve_ww)||on(c.dhw_charging);
const tap=n(c.tap_flow)||0,circ=on(c.circulation),vl=n(c.flow),rl=n(c.ret);
let flows=[],sp=.35,valve=0,txt='Bereitschaft';
if(ww){flows=['vl','ww','retW'];sp=burn?1.4:.6;valve=1;txt=burn?`Speicherladung · Brenner ${Math.round(br)} %`:'Speicherladung';}
else if(pump){flows=['vl','sup','supB','retA','retB','ret'];sp=burn?1:.35;txt=burn?`Heizbetrieb · Brenner ${Math.round(br)} %`:(heat?'Heizbetrieb · Brenner aus':'Brenner aus · Pumpe läuft');}
if(tap>0){flows.push('cold','hot');txt+=' · Zapfung';}
if(circ){if(!flows.includes('hot'))flows.push('hot');flows.push('circ');}
return {vl:vl??0,rl:rl??0,br,pu:n(c.pump_mod)||0,tank:n(c.tank)??0,tap,txt,sp,flows,valve,burn:burn?1:0,target:null,circ};
}
_update(){
if(!this._root||!this._hass||!this.lens.vl)return;
const c=this._cfg,$=this.$,n=e=>this._n(e),fmt=(v,d=1)=>v==null?'–':v.toFixed(d).replace('.',',');
const live=this._live(),m=this._demo=='live'?live:Object.assign({},HZ_DEMO[this._demo],{circ:this._demo=='circ'});
const soll=n(c.tank_set)||50,rooms=this.rooms.map(r=>n(r.c.entity)),climT=e=>{const s=this._hass.states[e];return s&&s.attributes&&s.attributes.temperature!=null?s.attributes.temperature:null},climTargets=this.rooms.map(r=>r.c.climate?climT(r.c.climate):null);
const sig=JSON.stringify([m,soll,rooms,climTargets,n(c.outside),n(c.heat_today),n(c.ww_today),n(c.starts_heat),n(c.starts_ww),this._on(c.master),this._t(c.rc_mode),this._t(c.lower),this._t(c.dhw_charge),this._sp()]);
if(sig===this._sig)return;this._sig=sig;
const col=t=>t>=38?'#ff4b22':t>=30?'#ff8a3c':t>=24?'#ffc56b':'#5fb4ff';
const rcol=this.rcol=t=>{const S=[[22,[63,169,255]],[27,[110,140,255]],[31,[168,110,240]],[35,[230,95,160]],[39,[255,95,70]],[45,[255,75,34]]];if(t==null||isNaN(t))t=22;if(t<=S[0][0])return 'rgb('+S[0][1]+')';for(let i=1;i<S.length;i++)if(t<=S[i][0]){const a=S[i-1],b=S[i],q=(t-a[0])/(b[0]-a[0]);return 'rgb('+a[1].map((v,j)=>Math.round(v+(b[1][j]-v)*q))+')'}return 'rgb('+S[S.length-1][1]+')'};
const colK=this.colK=(k,t)=>k=='circ'?'#ffa070':k=='cold'?'#7fd3ff':k=='hot'?'#ff7a45':k.startsWith('ret')?rcol(t):col(t);
const ip=(v,S)=>{if(v<=S[0][0])return S[0][1];for(let i=1;i<S.length;i++)if(v<=S[i][0]){const a=S[i-1],b=S[i];return a[1]+(b[1]-a[1])*(v-a[0])/((b[0]-a[0])||1)}return S[S.length-1][1]};
const HD=(this._cfg.distance||[.1,.15,.2,.5,.7,.95,1]);
const heatOn=m.flows.includes('sup')&&m.vl>25,VL=m.vl,RL=m.rl,SP=Math.max(0,VL-RL);
const W=HD.map(d=>1.25-.6*d),wsum=W.reduce((a,b)=>a+b,0),dbar=HD.reduce((a,d,i)=>a+d*W[i],0)/wsum;
const Tv=HD.map(d=>VL-1.8*d),Tr=HD.map((d,i)=>{const rt=rooms[i]??20;return Math.max(rt+.5,Math.min(Tv[i]-1,RL+SP*.55*(dbar-d)))});
const mix=ids=>{let a=0,b=0;return ids.map(i=>{a+=W[i]*Tr[i];b+=W[i];return a/b})};
const mT=mix([0,1,2,3]),mB=mix([4,5,6]),Vb=VL-.3;
this.tv=Tv;this.tr=Tr;
this.tf={vl:()=>VL,
sup:(x,y)=>y<100&&x>=419?ip(x,[[420,Vb],[482,Tv[0]],[662,Tv[1]],[842,Tv[2]],[1022,Tv[3]]]):ip(x,[[249,VL],[420,Vb]]),
supB:(x)=>ip(x,[[420,Vb],[482,Tv[4]],[662,Tv[5]],[842,Tv[6]]]),
retA:(x)=>ip(x,[[588,mT[0]],[768,mT[1]],[948,mT[2]],[1128,mT[3]]]),
retB:(x)=>ip(x,[[588,mB[0]],[768,mB[1]],[948,mB[2]]]),
ret:(x,y)=>x>1170&&y<720?ip(y,[[232,mT[3]],[542,RL]]):RL};
if(!this.segs){this.segs={};for(const k of this.HK){const el=this.els[k],L=this.lens[k]||el.getTotalLength(),g=this.tg[k],arr=[];for(let q=0;q<L;q+=5){const a=el.getPointAtLength(q),b=el.getPointAtLength(Math.min(L,q+6.5));arr.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2,el:this.mk('line',{x1:a.x.toFixed(1),y1:a.y.toFixed(1),x2:b.x.toFixed(1),y2:b.y.toFixed(1),'stroke-width':8},g)})}this.segs[k]=arr}}
for(const k of this.HK){const tf=this.tf[k],ret=k.startsWith('ret');for(const sg of this.segs[k])sg.el.setAttribute('stroke',heatOn?rcol(tf(sg.x,sg.y)):colK(k,ret?RL:VL))}

for(const k in this.els){const f=m.flows.includes(k),op=f?(m.sp<.5?.4:.8):0;if(this.tg[k]){this.tg[k].style.opacity=op;this.els[k].style.opacity=0;continue}this.els[k].style.opacity=op;if(f)this.els[k].style.stroke=colK(k,k.startsWith('ret')?m.rl:m.vl);}
this.style.setProperty('--heat',m.burn?Math.min(1,.4+m.br/120):0);
$('bGlow').setAttribute('opacity',m.burn?Math.min(.9,.35+m.br/150):0);$('ventGlow').setAttribute('opacity',m.burn?.55:0);
$('lcdFlame').setAttribute('opacity',m.burn?1:0);$('led').setAttribute('opacity',m.burn?0:1);
$('lcdVl').textContent=Math.round(m.vl)+'°';$('lcdRl').textContent=Math.round(m.rl)+'°';$('lcdRl').setAttribute('fill',rcol(m.rl));
$('tGlow').setAttribute('opacity',m.flows.includes('ww')?.6:0);
const dot=$('dot');dot.classList.toggle('on',!!m.burn);dot.classList.toggle('idle',!m.burn&&!m.flows.length);$('pilltxt').textContent=m.txt;
$('valveArrow').style.transform=m.valve?'rotate(90deg)':'rotate(0deg)';$('valveArrow').setAttribute('fill',m.valve?'#ffb347':'#ff5a2e');
$('bubbles').setAttribute('opacity',m.flows.includes('ww')?1:0);
$('iVl').textContent=fmt(m.vl)+'°';$('iBr').textContent=Math.round(m.br)+' %';$('iPu').textContent=Math.round(m.pu)+' %';$('iRl').textContent=fmt(m.rl)+' °C';$('iRl').style.color=rcol(m.rl);
$('iTank').textContent=fmt(m.tank)+'°';$('iSoll').textContent=fmt(soll,0)+' °C';$('iTap').textContent=fmt(m.tap)+' L/min';$('drop').setAttribute('opacity',m.tap?1:0);
$('pRing').setAttribute('opacity',m.circ?1:0);$('pTxt').textContent=m.circ?'läuft':'aus';$('pTxt').setAttribute('fill',m.circ?'#3fdc7a':'#8f9aab');this._circ=m.circ;this._tap=m.tap>0;
$('oT').textContent=fmt(n(c.outside))+'°';$('oD').textContent=fmt(n(c.outside_damped))+' °C';$('oM').textContent=fmt(n(c.outside_mean))+' °C';
this._lcd();
this.target=m.target!=null?m.target:Math.max(0,Math.min(1,(m.tank-10)/Math.max(1,soll-10)));if(this.level==null)this.level=this.target;this._slow=m.target===1;
const heating=m.flows.includes('sup')&&m.vl>25;
this.rooms.forEach((r,i)=>{const t=rooms[i]??20,f=r.c.factor||.8;
const top=heating?t+(Tv[i]-t)*(.6+.4*f):t,bot=heating?t+(Tr[i]-t)*(.5+.5*f):t,avg=(top+bot)/2,a=v=>Math.max(0,Math.min(.85,(v-22)/22));
r.s1.setAttribute('stop-color',rcol(top));r.s1.setAttribute('stop-opacity',a(top));r.s2.setAttribute('stop-color',rcol(bot));r.s2.setAttribute('stop-opacity',a(bot)*.8);
r.glow.setAttribute('opacity',heating?Math.min(.7,a(avg)):0);r.wv.setAttribute('opacity',heating&&avg>28?1:0);
r.est.textContent='≈ '+Math.round(avg)+'°';r.est.setAttribute('opacity',heating?1:0);
if(r.chip){r.chip.querySelector('b').textContent=fmt(rooms[i])+' °C';const em=r.chip.querySelector('em');const ctgt=climTargets[i];em.textContent=ctgt!=null?`Thermostat ${fmt(ctgt,1)} °C`:(heating?`Heizkörper ≈ ${Math.round(avg)} °C`:'Heizkörper kalt');em.style.color=ctgt!=null?'#6bc9ff':(heating?'#ffb38a':'#7f8a99');}});
const T=[['Außen',fmt(n(c.outside)),'°C','#ffb347'],['Vorlauf',fmt(m.vl),'°C',col(m.vl)],['Rücklauf',fmt(m.rl),'°C',rcol(m.rl)],['Spreizung',fmt(m.vl-m.rl),'K','#9aa6b6'],['Brenner',Math.round(m.br),'%','#ff5a2e'],['Speicher',fmt(m.tank),'°C','#ffb347'],['Starts heute',`${n(c.starts_heat)??'–'} / ${n(c.starts_ww)??'–'}`,'','#9aa6b6'],['Wärme heute',fmt(n(c.heat_today)),'kWh','#ff5a2e'],['WW heute',fmt(n(c.ww_today)),'kWh','#3fa9ff']];
$('tiles').innerHTML=T.map(([l,v,u,cc])=>`<div class="tile glass" style="--c:${cc}"><small>${l}</small><b>${v}<span>${u}</span></b></div>`).join('');
const pg=$('particles');pg.innerHTML='';this.parts=[];
m.flows.forEach(k=>{const t=k.startsWith('ret')?m.rl:k=='ww'?60:m.vl,L=this.lens[k],nn=Math.max(3,Math.round(L/40)),cc=colK(k,t),cf=heatOn&&this.tf[k]?this.tf[k]:null;
for(let i=0;i<nn;i++){const tr=[0,1,2,3].map(j=>this.mk('circle',{r:[4.2,3.2,2.4,1.6][j],fill:cc,opacity:[1,.55,.3,.15][j]},pg));this.parts.push({k,L,o:i*L/nn,sp:m.sp,tr,cf,n:i});}});
}
_sideInit(){const $=this.$,row=$('row'),c=this._cfg;
$('sideL').innerHTML=`<div class="sh"><div><small>Simulation</small><b>Wärmepumpe</b></div><span class="bad" id="hpSt">Stand-by</span></div>
<svg class="hp" viewBox="0 -6 469 336" aria-label="Wärmepumpe Außeneinheit">
<defs><radialGradient id="hpAir"><stop offset=".3" stop-color="#7fd4ff" stop-opacity=".0"/><stop offset=".75" stop-color="#7fd4ff" stop-opacity=".35"/><stop offset="1" stop-color="#7fd4ff" stop-opacity="0"/></radialGradient>
<linearGradient id="hpBl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9aa3ad"/><stop offset=".55" stop-color="#5d6570"/><stop offset="1" stop-color="#363c44"/></linearGradient>
<radialGradient id="hpDk"><stop offset="0" stop-color="#15191e"/><stop offset="1" stop-color="#050607"/></radialGradient>
<filter id="hpSh" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#000" flood-opacity=".7"/></filter></defs>
<ellipse cx="234" cy="322" rx="215" ry="9" fill="#000" opacity=".6"/>
<circle cx="115" cy="141.5" r="86" fill="url(#hpDk)"/>
<g id="hpFan" transform="translate(115 141.5)"><g fill="url(#hpBl)" stroke="#2a3038" stroke-width=".8"><path d="M0 0 C9 -14 34 -52 20 -80 C6 -82 -10 -70 -12 -44 C-12 -26 -6 -10 0 0Z"/><path d="M0 0 C9 -14 34 -52 20 -80 C6 -82 -10 -70 -12 -44 C-12 -26 -6 -10 0 0Z" transform="rotate(120)"/><path d="M0 0 C9 -14 34 -52 20 -80 C6 -82 -10 -70 -12 -44 C-12 -26 -6 -10 0 0Z" transform="rotate(240)"/></g><circle r="13" fill="#4d555f"/><circle r="6" fill="#20252b"/></g>
<circle id="hpAirC" cx="115" cy="141.5" r="86" fill="url(#hpAir)" opacity="0"/>
<image href="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0NjkiIGhlaWdodD0iMzE4IiB2aWV3Qm94PSIwIDAgNDY5IDMxOCI+PHJlY3QgeD0iMiIgeT0iMiIgd2lkdGg9IjQ2NSIgaGVpZ2h0PSIzMTQiIHJ4PSIxMiIgZmlsbD0iIzFiMjQzMCIgc3Ryb2tlPSIjM2E1YTdhIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1kYXNoYXJyYXk9IjggNiIvPjx0ZXh0IHg9IjIzNC41IiB5PSIxNTkuMCIgZmlsbD0iIzdmYTZjOSIgZm9udC1mYW1pbHk9InNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMzkiIHRleHQtYW5jaG9yPSJtaWRkbGUiPlfDpHJtZXB1bXBlPC90ZXh0Pjx0ZXh0IHg9IjIzNC41IiB5PSIyMDUuMCIgZmlsbD0iIzVkN2E5NiIgZm9udC1mYW1pbHk9InNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMjYiIHRleHQtYW5jaG9yPSJtaWRkbGUiPmVpZ2VuZXMgRm90byBlaW5zZXR6ZW48L3RleHQ+PC9zdmc+" x="0" y="0" width="469" height="318" filter="url(#hpSh)"/>
<rect x="1" y="1" width="467" height="282" rx="3" fill="none" stroke="rgba(190,210,235,.18)"/>
</svg>
<div class="sg">
<div class="st" style="--c:#3fdc7a"><small>Kosten heute</small><b id="sWp">–</b></div>
<div class="st" style="--c:#7f8a99"><small>ohne PV</small><b id="sWpN">–</b></div>
<div class="st" style="--c:#5fd0ff"><small>Strom heute</small><b id="sKwh">–</b></div>
<div class="st" style="--c:#5fd0ff"><small>Strom jetzt</small><b id="sKw">–</b></div>
<div class="st" style="--c:#b18cff"><small>COP</small><b id="sCop">–</b></div>
<div class="st" style="--c:#3fdc7a"><small>Gespart heute</small><b id="sSave">–</b></div>
<div class="st w" style="--c:#3fdc7a"><small id="sSinceL">Gespart seit Abrechnung</small><b id="sSince" style="color:#7ff0a8">–</b><div class="cmp"><i id="cG" style="background:#ff7a3d"></i><i id="cW" style="background:#3fdc7a"></i></div><div class="lg"><span>Gas <span id="sG">–</span></span><span>WP <span id="sW">–</span></span></div></div>
<div class="st w" style="--c:#b18cff"><small>Amortisation · ${Math.round(c.wp_invest).toLocaleString('de-DE')}&nbsp;€ Invest</small><b id="sAmort" style="color:#d6c2ff">–</b></div>
</div>`;
$('sideR').innerHTML=`<div class="sh"><div><small>Flüssiggas · live</small><b>Gaszähler</b></div><span class="bad" id="gSt">ruht</span></div>
<div class="odo" id="odo">${'<div class="d"><span></span></div>'.repeat(5)}<span class="sep">,</span>${'<div class="d r"><span></span></div>'.repeat(3)}<span class="u">m³</span></div>
<div class="sg">
<div class="st w" style="--c:#ff7a3d"><small>Verbraucht heute</small><b id="gL">–</b></div>
<div class="st" style="--c:#ff7a3d"><small>Kosten heute</small><b id="gEur">–</b></div>
<div class="st" style="--c:#ffb347"><small>Gas jetzt</small><b id="gLh">–</b></div>
<div class="st" style="--c:#ffb347"><small>Heute in m³</small><b id="gM3">–</b></div>
<div class="st" style="--c:#ff7a3d"><small>Preis</small><b id="gPr">–</b></div>
<div class="st w" style="--c:#3fa9ff"><small>Tank</small><b id="gTank">–</b><div class="bar"><i id="gBar" style="width:0"></i></div></div>
<div class="st" style="--c:#3fa9ff"><small>Ca. 20%-Marke</small><b id="gTankProg">–</b></div>
</div>`;
const col=Array.from({length:11},(_,i)=>`<i style="display:block;font-style:normal;height:1.45em">${i%10}</i>`).join('');
this._odo=[...$('odo').querySelectorAll('.d span')];this._odo.forEach(e=>e.innerHTML=col);
const fit=()=>{const W=row.clientWidth,H=innerHeight;if(!W)return;const sm=Math.max(300,(H-250)*1.605),g=18;
 const wide=W>=1180;row.classList.toggle('wide',wide);if(wide){const sw=Math.max(232,Math.min(330,(W-sm-2*g)/2));row.style.setProperty('--sw',sw+'px');
 const st=$('stage');const rest=W-2*sw-2*g;st.style.maxWidth=Math.min(sm,rest)+'px';}else{$('stage').style.maxWidth='';}};
this._ro=new ResizeObserver(fit);this._ro.observe(row);addEventListener('resize',fit);fit();
this._burnSince=null;this._sideLast=0;}
_sideTick(now,dt,reduce){const h=this._hass,$=this.$;if(!h||!$('sideL'))return;const c=this._cfg,n=e=>this._n(e),on=e=>this._on(e);
const demo=this._demo!='live'?HZ_DEMO[this._demo]:null,br=demo?demo.br:(n(c.burner)||0),burn=br>0;
const wwm=demo?this._demo=='ww':(on(c.valve_ww)||on(c.dhw_charging));
const fr=(f=>{return f})(0);
if(burn&&this._burnSince==null)this._burnSince=Date.now();if(!burn)this._burnSince=null;
// Ventilator / Luft
this._fanA=(this._fanA||0)+(reduce?0:(burn?(.6+br/100*2.2):0.02)*.18);$('hpFan').setAttribute('transform',`translate(115 141.5) rotate(${(this._fanA*57.3)%360})`);
$('hpAirC').setAttribute('opacity',burn?(.45+Math.sin(dt*2)*.12).toFixed(3):'0');
if(now-this._sideLast<200)return;this._sideLast=now;
const st=e=>h.states[e],T=e=>{const x=st(e);return x?Date.parse(x.last_changed||x.last_updated||0)||0:0};
const kwhM3=(n(c.gas_hs)||28.106)*(n(c.gas_z)||.9892),m3l=n(c.m3_per_l)||.2535,price=n(c.gas_price)||kwhM3*.1376,elp=(n(c.el_price)||33.8)/100;
const flowS=demo?0:(n(c.gas_flow)||0);let m3h=burn?(flowS>0?flowS:br/100*c.boiler_kw/kwhM3):0;
const tot=n(c.gas_total),today=n(c.gas_today);
let extra=0;if(burn&&tot!=null){const t0=Math.max(T(c.gas_total),this._burnSince||0);extra=Math.min(.0099,Math.max(0,m3h*(Date.now()-t0)/3.6e6));}
const f=(v,d)=>v==null||isNaN(v)?'–':v.toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d});
const eur=v=>{if(v==null||isNaN(v))return '–';const s=f(v,3);return s.slice(0,-1)+'<em>'+s.slice(-1)+'</em><i>€</i>'};
// Odometer
if(tot!=null){const x=(tot+extra)*1000;this._odo.forEach((el,i)=>{const k=7-i,p=Math.pow(10,k);let d=Math.floor(x/p)%10,lower=x%p,fr=k==0?x-Math.floor(x):(lower>p-1?lower-(p-1):0);el.style.transform=`translateY(${-(d+fr)*100/11}%)`;});}
const tl=today!=null?today+extra:null;
$('gL').innerHTML=tl!=null?f(tl/m3l,3)+'<i>Liter</i>':'–';
$('gM3').innerHTML=tl!=null?f(tl,3)+'<i>m³</i>':'–';
$('gEur').innerHTML=tl!=null?eur(tl*price):'–';
$('gLh').innerHTML=burn?f(m3h/m3l,2)+'<i>L/h</i>':'0<i>L/h</i>';
$('gPr').innerHTML=f(price/ (1/m3l) ,2)+'<i>€/L</i>';
const tk=n(c.tank_l),tp=n(c.tank_pct);$('gTank').innerHTML=tk!=null?f(tk,0)+'<i>L</i> <i>·</i> '+f(tp,1)+'<i>%</i>':'–';$('gBar').style.width=Math.max(0,Math.min(100,(tp||0)/85*100))+'%';
const tprogS=st(c.tank_prog);$('gTankProg').textContent=tprogS&&tprogS.state&&tprogS.state.length===10?(()=>{const dd=tprogS.state.split('-');return 'ca. '+dd[2]+'.'+dd[1]+'.'+dd[0];})():'–';
const gs=$('gSt');gs.textContent=burn?(wwm?'Warmwasser':'Heizen')+' · '+Math.round(br)+' %':'ruht';gs.classList.toggle('on',burn);
// Wärmepumpe
const wpP=n(c.wp_cost_pv),wpN=n(c.wp_cost_nopv),bP=n(c.wp_base_pv),bN=n(c.wp_base_nopv);
const sc=today>0&&tl!=null?tl/today:1;const wpT=wpP!=null&&bP!=null?(wpP-bP)*sc:null,wpTN=wpN!=null&&bN!=null?(wpN-bN)*sc:null;
$('sWp').innerHTML=eur(wpT);$('sWpN').innerHTML=eur(wpTN);
$('sKwh').innerHTML=wpTN!=null?f(wpTN/elp,2)+'<i>kWh</i>':'–';
const cop=wwm?(n(c.wp_cop_ww)||2.8):(n(c.wp_cop)||3.2);
const kwEl=burn?br/100*c.boiler_kw*.93/cop:0;$('sKw').innerHTML=f(kwEl,2)+'<i>kW</i>';
$('sCop').innerHTML=f(cop,2)+'<i>'+(wwm?'WW':'Heizen')+'</i>';
const gToday=tl!=null?tl*price:null;$('sSave').innerHTML=gToday!=null&&wpT!=null?eur(gToday-wpT):'–';
const gc=n(c.gas_cost_total);if(gc!=null&&wpP!=null){const saved=gc-wpP;$('sSince').innerHTML=f(saved,2)+'<i>€</i>';$('sG').textContent=f(gc,2)+' €';$('sW').textContent=f(wpP,2)+' €';const tt=gc+wpP||1;$('cG').style.width=(gc/tt*100)+'%';$('cW').style.width=(wpP/tt*100)+'%';
 const sd={state:c.wp_start};const am=$('sAmort');if(sd&&sd.state){const d=new Date(sd.state.replace(' ','T'));if(!isNaN(d)){$('sSinceL').textContent=`Gespart seit ${d.getDate()}.${d.getMonth()+1}.`;
 const days=(Date.now()-d.getTime())/864e5;if(am&&days>3){if(saved>0){const yr=saved/days*365.25,years=(c.wp_invest||0)/yr;am.innerHTML=years<1?f(years*12,1)+'<i> Monate</i>':f(years,1)+'<i> Jahre</i>';}else am.innerHTML='noch keine Ersparnis';}else if(am)am.innerHTML='noch zu früh';}}else if(am)am.innerHTML='–';}
const hs=$('hpSt');hs.textContent=burn?'würde laufen':'Stand-by';hs.classList.toggle('cool',burn);
}
_loop(){
const $=this.$,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const f=now=>{this._raf=requestAnimationFrame(f);if(!this.isConnected)return;const dt=(now-this.t0)/1000;
this._fc=(this._fc||0)+1;for(const p of this.parts){const base=p.o+(reduce?0:dt*72*p.sp);p.tr.forEach((c,j)=>{const d=((base-j*5)%p.L+p.L)%p.L,pt=this.els[p.k].getPointAtLength(d);c.setAttribute('cx',pt.x);c.setAttribute('cy',pt.y);if(j==0&&p.cf&&(this._fc+p.n)%5==0){const cl=this.rcol(p.cf(pt.x,pt.y));p.tr.forEach(z=>z.setAttribute('fill',cl))}});}
if(this.level!=null){this.level+=(this.target-this.level)*(reduce?1:(this._slow?.0025:.02));const off=1-this.level,cl=v=>Math.max(0,Math.min(1,v)).toFixed(4);
$('g1').setAttribute('offset',cl(off-.2));$('g2').setAttribute('offset',cl(off-.07));$('g3').setAttribute('offset',cl(off+.02));$('g4').setAttribute('offset',cl(off+.16));
const yb=156*off;$('wBand').setAttribute('y',yb-11);let d1='',d2='';const ph=reduce?0:dt*2.2;
for(let x=0;x<=62;x+=4){d1+=(x?'L':'M')+x+' '+(yb+Math.sin(x/9+ph)*1.6).toFixed(2);d2+=(x?'L':'M')+x+' '+(yb-7+Math.sin(x/7-ph*1.3)*1.2).toFixed(2);}
$('wWave').setAttribute('d',d1);$('wWave2').setAttribute('d',d2);$('wPct').textContent=Math.round(this.level*100)+' %';$('wLit').textContent='≈ '+Math.round(this.level*120)+' L warm';}
if(!reduce&&this._circ)$('rotor').setAttribute('transform','rotate('+(-(dt*360)%360)+')');
if(!reduce&&this._tap)$('drop').setAttribute('cy',12+((dt*40)%14));this._sideTick(now,dt,reduce);};
this._raf=requestAnimationFrame(f);
}
}
if(!customElements.get('heizzentrale-card'))customElements.define('heizzentrale-card',HeizzentraleCard);
window.customCards=window.customCards||[];window.customCards.push({type:'heizzentrale-card',name:'Heizzentrale',description:'Animierte Heizungsvisualisierung (EMS-ESP)'});
