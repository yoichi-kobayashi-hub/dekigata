import { useState, useRef, useEffect, useLayoutEffect, useCallback, useMemo, Fragment } from "react";
import { createPortal } from "react-dom";

const OD_DCIP={75:93.0,100:118.0,150:169.0,200:220.0,250:271.6,300:322.8,400:425.6};
// v2.4.0 水道配水用ポリエチレン管（JWWA K 144）の外径。v2.3.0 までは塩ビ管の外径（89・114・165）が入っていた
const OD_HPPE={50:63.0,75:90.0,100:125.0,150:180.0,200:250.0};
const DIAS_DCIP=[75,100,150,200,250,300,400];
const DIAS_HPPE=[50,75,100,150,200];
const ROADS=[{key:"shidou",label:"市道",D:1000},{key:"kendou",label:"県道",D:1200}];
const SURFACES=[{key:"asphalt",label:"アスファルト"},{key:"gravel",label:"砕石"}];

function mkDCIP(road,surface,D){
  const Hs=300;const isG=surface==="gravel";
  if(road==="shidou"){const s=[
    {id:1,name:"掘削",inputs:["H","B"],tKey:null,prevRef:null,extra:[]},
    {id:2,name:"管布設",inputs:["D"],tKey:null,prevRef:null,extra:[]},
    {id:3,name:"砂埋戻し",inputs:["H","B"],tKey:"t1",tDef:100,prevRef:"D",extra:[]},
    {id:4,name:"発生土埋戻し①",inputs:["H","B"],tKey:"t2",tDef:200,prevRef:3,extra:[{key:"Hs",label:"埋設シート",design:Hs,minus:30,plus:30},{key:"Dm",label:"マーカーピン",design:700,minus:30,plus:30}]},
    {id:5,name:"発生土埋戻し②",inputs:["H","B"],tKey:"t3",tDef:200,prevRef:4,extra:[]},
    {id:6,name:"発生土埋戻し③",inputs:["H","B"],tKey:"t4",tDef:isG?200:160,prevRef:5,extra:[]},
    {id:7,name:"路盤砕石①",inputs:["H","B"],tKey:"t5",tDef:150,prevRef:6,extra:[]},
    {id:8,name:"路盤砕石②",inputs:["H","B"],tKey:"t6",tDef:150,prevRef:7,extra:[]},
  ];if(!isG)s.push({id:9,name:"舗装",inputs:["Ba","ta"],tKey:null,prevRef:null,extra:[]});return s;}
  const s=[
    {id:1,name:"掘削",inputs:["H","B"],tKey:null,prevRef:null,extra:[]},
    {id:2,name:"管布設",inputs:["D"],tKey:null,prevRef:null,extra:[]},
    {id:3,name:"砂埋戻し",inputs:["H","B"],tKey:"t1",tDef:100,prevRef:"D",extra:[]},
    {id:4,name:"発生土埋戻し①",inputs:["H","B"],tKey:"t2",tDef:200,prevRef:3,extra:[{key:"Hs",label:"埋設シート",design:Hs,minus:30,plus:30}]},
    {id:5,name:"発生土埋戻し②",inputs:["H","B"],tKey:"t3",tDef:200,prevRef:4,extra:[{key:"Dm",label:"マーカーピン",design:700,minus:30,plus:30}]},
    {id:6,name:"発生土埋戻し③",inputs:["H","B"],tKey:"t4",tDef:200,prevRef:5,extra:[]},
    {id:7,name:"発生土埋戻し④",inputs:["H","B"],tKey:"t5",tDef:isG?200:160,prevRef:6,extra:[]},
    {id:8,name:"路盤砕石①",inputs:["H","B"],tKey:"t6",tDef:150,prevRef:7,extra:[]},
    {id:9,name:"路盤砕石②",inputs:["H","B"],tKey:"t7",tDef:150,prevRef:8,extra:[]},
  ];if(!isG)s.push({id:10,name:"舗装",inputs:["Ba","ta"],tKey:null,prevRef:null,extra:[]});return s;
}
function mkHPPE(road,surface,D){
  const Hs=300;const isG=surface==="gravel";
  if(road==="shidou"){const s=[
    {id:1,name:"掘削",inputs:["H","B"],tKey:null,prevRef:null,extra:[]},
    {id:2,name:"基礎砂",inputs:["H","B"],tKey:"t0",tDef:100,prevRef:1,extra:[]},
    {id:3,name:"管布設",inputs:["D"],tKey:null,prevRef:null,extra:[]},
    {id:4,name:"砂埋戻し",inputs:["H","B"],tKey:"t1",tDef:100,prevRef:"D",extra:[]},
    {id:5,name:"発生土埋戻し①",inputs:["H","B"],tKey:"t2",tDef:200,prevRef:4,extra:[{key:"Hs",label:"埋設シート",design:Hs,minus:30,plus:30},{key:"Dm",label:"マーカーピン",design:700,minus:30,plus:30}]},
    {id:6,name:"発生土埋戻し②",inputs:["H","B"],tKey:"t3",tDef:200,prevRef:5,extra:[]},
    {id:7,name:"発生土埋戻し③",inputs:["H","B"],tKey:"t4",tDef:isG?200:160,prevRef:6,extra:[]},
    {id:8,name:"路盤砕石①",inputs:["H","B"],tKey:"t5",tDef:150,prevRef:7,extra:[]},
    {id:9,name:"路盤砕石②",inputs:["H","B"],tKey:"t6",tDef:150,prevRef:8,extra:[]},
  ];if(!isG)s.push({id:10,name:"舗装",inputs:["Ba","ta"],tKey:null,prevRef:null,extra:[]});return s;}
  const s=[
    {id:1,name:"掘削",inputs:["H","B"],tKey:null,prevRef:null,extra:[]},
    {id:2,name:"基礎砂",inputs:["H","B"],tKey:"t0",tDef:100,prevRef:1,extra:[]},
    {id:3,name:"管布設",inputs:["D"],tKey:null,prevRef:null,extra:[]},
    {id:4,name:"砂埋戻し",inputs:["H","B"],tKey:"t1",tDef:100,prevRef:"D",extra:[]},
    {id:5,name:"発生土埋戻し①",inputs:["H","B"],tKey:"t2",tDef:200,prevRef:4,extra:[{key:"Hs",label:"埋設シート",design:Hs,minus:30,plus:30}]},
    {id:6,name:"発生土埋戻し②",inputs:["H","B"],tKey:"t3",tDef:200,prevRef:5,extra:[{key:"Dm",label:"マーカーピン",design:700,minus:30,plus:30}]},
    {id:7,name:"発生土埋戻し③",inputs:["H","B"],tKey:"t4",tDef:200,prevRef:6,extra:[]},
    {id:8,name:"発生土埋戻し④",inputs:["H","B"],tKey:"t5",tDef:isG?200:160,prevRef:7,extra:[]},
    {id:9,name:"路盤砕石①",inputs:["H","B"],tKey:"t6",tDef:150,prevRef:8,extra:[]},
    {id:10,name:"路盤砕石②",inputs:["H","B"],tKey:"t7",tDef:150,prevRef:9,extra:[]},
  ];if(!isG)s.push({id:11,name:"舗装",inputs:["Ba","ta"],tKey:null,prevRef:null,extra:[]});return s;
}
function getSteps(p,r,sf,D){if(p==="SHIKIRI")return[{id:1,name:"弁筐設置",inputs:["A","H"],tKey:null,prevRef:null,extra:[]}];return p==="DCIP"?mkDCIP(r,sf,D):mkHPPE(r,sf,D);}
// テンプレ項目（"@工程名"=出来形工程の位置、それ以外=状況写真）と出来形工程を一本の流れにマージ
function mergeSteps(steps,items){
  const placed=new Set();const out=[];
  const placeUpTo=(k)=>{for(let i=0;i<=k;i++){if(!placed.has(i)){placed.add(i);out.push(steps[i]);}}};
  (items||[]).forEach(it=>{
    const s=String(it).trim();if(!s)return;
    if(s.startsWith("@")){
      const key=s.slice(1).replace(/[①②③④⑤⑥⑦⑧⑨]/g,"").trim();
      const k=steps.findIndex((st,i)=>!placed.has(i)&&(st.name.includes(key)||st.tKey===key));
      if(k>=0)placeUpTo(k);
    }else if(/^[#＃]/.test(s)){
      // 設定の行（#区画・#PDF …）は工程にしない（v2.2）
    }else{
      const pi=parseItem(s);if(!pi.name)return;
      if(pi.name===s&&!pi.cat&&!pi.spec)out.push({id:"p:"+s,name:s,photoOnly:true,inputs:[],tKey:null,prevRef:null,extra:[]});
      else{const id="p:"+pi.name;const ex=out.find(o=>o&&o.id===id);
        // 同じ名前の項目が2つあったら1つにまとめる（写真の入れ物が同じになるため）。数字の欄は足す
        if(ex){if(pi.spec){const cs=ex.spec||[];ex.spec=[...cs,...pi.spec.filter(f=>!cs.some(x=>x.k===f.k))];}}
        else out.push({id,name:pi.name,title:pi.title,cat:pi.cat,kind:pi.kind,...(pi.spec?{spec:pi.spec}:{}),...(pi.hint?{hint:pi.hint}:{}),...(pi.opt?{opt:true}:{}),photoOnly:true,inputs:[],tKey:null,prevRef:null,extra:[]});}
    }
  });
  for(let i=0;i<steps.length;i++){if(!placed.has(i)){placed.add(i);out.push(steps[i]);}}
  return out;
}
// ═══ 区画モード（v2.2）：テンプレ項目の書き方 ═══
// 「区分｜工種｜工程｛数字の欄 単位｝｛名前=固定の文字｝｛@共通の欄の名前｝」。区分・工種は省略できる。
// v2.2.1：｛@名前｝＝区画ごとに1回入れる欄（#共通 で決める）を黒板に自動で入れる。｛@時刻｝だけは撮った時刻
// #で始まる行は設定：「#区画」＝区画ごとに撮るモード（#箇所 でも可）、「#PDF 名前=区分,区分」＝PDFの出し分け
const KK_BRACE=/[｛{]([^｝}]*)[｝}]/g;
const KK_UNITS=["N·m","MPa","㎥","㎡","m3","m2","cm","mm","㎝","㎜","kg","％","%","℃"];
// v2.4.0：「｛品目 文字｝」＝文字の欄、「｛種類:A/B/…｝」＝選択肢＋自由に書ける欄、「｛管種 自動｝」＝工事の設定から自動、
//   「｛温度 ℃ 110以上｝」「｛差 mm ±5｝」＝範囲（外れたら画面で知らせる。黒板には入れない）、
//   「｛切管② m 任意｝」＝空でもよい欄（「まだ空」と言わない）、「〔…〕」＝目安（画面にだけ出る。〔△…〕は必要な時だけの項目）、「〈HPPE〉」「〈DCIP〉」＝その管種の工事だけ
const KK_FREE=/^(…|・・・|\.\.\.)$/;
function limOf(t){const x=String(t||"");let m=x.match(/^(-?\d+(?:\.\d+)?)以上$/);if(m)return{min:Number(m[1])};m=x.match(/^(-?\d+(?:\.\d+)?)以下$/);if(m)return{max:Number(m[1])};m=x.match(/^±(\d+(?:\.\d+)?)$/);if(m)return{min:-Number(m[1]),max:Number(m[1])};if(x==="最小切管長")return{fn:"kiri"};return null;}
// v2.8.1：リストの行はそのままで、出す名前だけを替える項目（行を書き替えると、撮った写真が別の項目の物になるため）
const ITEM_SHOW={
  "その他｜切管｜切口の加工状況（直角・面取り）":{t:"加工状況（切口の直角・面取り）"},
  "その他｜切管｜切断面の補修状況":{t:"端面補修塗料の塗布状況",h:"切った面を面取りしてから塗る。乾くまで約10分（寒い時は約30分）。固まってから接合"},
};
// v2.8.2：前からの工事のリストに入っている標準の行を、今の標準の行として読む（リストは書き替えない。自分で直した行は、書いたまま）
const ITEM_UP={
  "その他｜創意工夫・社会性｜実施状況｛内容 文字｝〔△書類を出す時〕":
    "その他｜創意工夫・社会性｜実施状況｛評価内容:施工/品質/安全衛生/その他/地域への貢献｝｛内容 文字｝〔△やった時に撮る。評価内容は、市に出す様式「創意工夫・社会性等に関する実施状況」と同じ分け方（創意工夫・社会性それぞれ7項目まで）〕",
};
function parseItem(raw){
  const r0=String(raw==null?"":raw).trim(),s=ITEM_UP[r0]||r0;const spec=[];let hint="",only="";
  const add=(f)=>{if(f.k&&!spec.some(x=>x.k===f.k))spec.push(f);};
  const s0=s.replace(/〔([^〕]*)〕/g,(m,x)=>{hint=x.trim();return"";}).replace(/〈([^〉]*)〉/g,(m,x)=>{only=x.trim();return"";});
  const opt=hint.startsWith("△");if(opt)hint=hint.slice(1).trim();
  const base=s0.replace(KK_BRACE,(m,inner)=>{const t=String(inner).replace(/＝/g,"=").replace(/：/g,":").trim();if(!t)return"";
    if(/^[@＠]/.test(t)){const rn=t.slice(1).trim();if(rn==="時刻")add({k:"時刻",t:"clock"});else if(rn)add({k:rn,t:"ref"});return"";}
    const eq=t.indexOf("=");
    if(eq>=0){add({k:t.slice(0,eq).trim()||"条件",t:"fix",v:t.slice(eq+1).trim()});return"";}
    const ci=t.indexOf(":");
    if(ci>0){const o=t.slice(ci+1).split(/[\/／]/).map(x=>x.trim()).filter(Boolean);const k=t.slice(0,ci).trim();
      add(o.some(x=>KK_FREE.test(x))?{k,t:"text",o:o.filter(x=>!KK_FREE.test(x))}:{k,t:"choice",o});return"";}
    const parts=t.split(/\s+/);
    if(parts.length>=2){const any=parts.length>=3&&parts[parts.length-1]==="任意";const p1=any?parts.slice(0,-1):parts;const lim=p1.length>=3?limOf(p1[p1.length-1]):null;const ps=lim?p1.slice(0,-1):p1;const k=ps.slice(0,-1).join(" "),u=ps[ps.length-1];const o=any?{opt:true}:{};
      add(u==="文字"?{k,t:"text",...o}:u==="自動"?{k,t:"auto"}:{k,t:"num",u,...(lim?{lim}:{}),...o});return"";}
    // 単位の前に空白が無い時（｛深さcm｝）は、まぎれの無い単位（cm・mm・MPa・% など）で終わっていれば分ける。m・度・分 などは分けない（埋設深度・水分 などが割れるため）→ 空白を入れて書く
    const u=KK_UNITS.find(x=>t.length>x.length&&t.endsWith(x)&&!/[A-Za-z0-9]$/.test(t.slice(0,-x.length)));
    add(u?{k:t.slice(0,-u.length),t:"num",u}:{k:t,t:"num",u:""});
    return"";}).trim();
  const segs=base.split(/[｜|]/).map(x=>x.trim());
  const show=ITEM_SHOW[base];const title=show?show.t:segs[segs.length-1]||base;if(show&&!hint)hint=show.h||"";
  return{raw:r0,name:base,cat:segs.length>=2?segs[0]:"",kind:segs.length>=3?segs.slice(1,-1).join("・"):"",title,spec:spec.length?spec:null,...(hint?{hint}:{}),...(opt?{opt:true}:{}),...(only?{only}:{})};
}
// 設定の行（#で始まる）の読み方。設定の行でなければ null
function kkLine(raw){
  const s=String(raw==null?"":raw).trim();if(!/^[#＃]/.test(s))return null;
  const body=s.slice(1).trim();
  const pm=body.match(/^(?:PDF|ＰＤＦ)[\s　]*(.*)$/i);
  if(pm){const r=pm[1].replace(/＝/g,"=");const eq=r.indexOf("=");
    if(eq>0){const name=r.slice(0,eq).trim();const cats=r.slice(eq+1).split(/[,、，]/).map(x=>x.trim()).filter(Boolean);if(name&&cats.length)return{type:"pdf",name,cats};}
    return{type:"unknown"};}
  // v2.2.1：「#共通 区分｛名前:選択肢/選択肢*｝｛名前 単位｝」＝区画ごとに1回入れる欄（* を付けた選択肢が最初の値）
  const cm=body.match(/^共通[\s　]*(.*)$/);
  if(cm){const pi=parseItem(cm[1]);const fields=[];
    (pi.spec||[]).forEach(f=>{
      if(f.t==="choice"){let def="";const o=[];(f.o||[]).forEach(x=>{const m=String(x).match(/^(.*?)[*＊]$/);const v=(m?m[1]:String(x)).trim();if(!v||o.includes(v))return;o.push(v);if(m&&!def)def=v;});if(o.length)fields.push({k:f.k,t:"choice",o,def});}
      else if(f.t==="num")fields.push({k:f.k,t:"num",u:f.u||""});
      else if(f.t==="text")fields.push({k:f.k,t:"text",...(f.o&&f.o.length?{o:f.o}:{})});});
    return fields.length?{type:"common",cat:pi.name||"",fields}:{type:"unknown"};}
  // v2.2.1：「#見開き 着手前=竣工後」＝PDFで、左ページに着手前・右ページに竣工後を並べる（同じ名前の項目が同じ段）
  const sm=body.match(/^見開き[\s　]*(.*)$/);
  if(sm){const r=sm[1].replace(/＝/g,"=");const eq=r.indexOf("=");const a=eq>0?r.slice(0,eq).trim():"",b=eq>0?r.slice(eq+1).trim():"";
    return(a&&b&&a!==b&&!b.includes("="))?{type:"pair",a,b}:{type:"unknown"};}
  const mm=body.match(/^(区画|箇所)/);
  if(mm)return{type:"mode",label:mm[1]};
  return{type:"unknown"};
}
function kkConfig(items){
  const out={on:false,label:"区画",pdf:[],pairs:[],common:[]};
  (items||[]).forEach(it=>{const k=kkLine(it);if(!k)return;
    if(k.type==="mode"){if(!out.on){out.on=true;out.label=k.label;}}
    else if(k.type==="pdf"){if(!out.pdf.some(p=>p.name===k.name))out.pdf.push({name:k.name,cats:k.cats});}
    else if(k.type==="pair"){if(!out.pairs.some(p=>p.a===k.a&&p.b===k.b))out.pairs.push({a:k.a,b:k.b});}
    else if(k.type==="common"){const fs=k.fields.filter(f=>!out.common.some(g=>g.fields.some(x=>x.k===f.k)));if(fs.length){const g0=out.common.find(g=>g.cat===k.cat);if(g0)g0.fields.push(...fs);else out.common.push({cat:k.cat,fields:fs});}}});
  return out;
}
// 外した区分（header.kkOff）。「なし」＝全部撮る。文字で持つ（空にしない＝復元の時に古い設定で上書きされない）
function kkOffList(v){if(Array.isArray(v))return v.map(String);return String(v==null?"":v).split(",").map(x=>x.trim()).filter(x=>x&&x!=="なし");}
// 写真の項目の数字の欄：テンプレに書いた欄が優先。区画モードの項目は名前からの決め打ち（PHOTO_FIELDS）を使わない
function stepSpec(step){if(!step)return null;if(step.spec)return step.spec;if(step.kk)return[];return photoSpec(step.name);}
function itemSpec(item){const pi=parseItem(item);return pi.spec?pi.spec:photoSpec(item);}
function itemName(item){const pi=parseItem(item);return pi.name||String(item==null?"":item);}
function stepShort(st){if(!st)return"";return st.kk?`${st.title||st.name}${st.cat?`（${st.cat}）`:""}`:st.name;}
function kkKindLabel(st){const c=(st&&st.cat)||"",k=(st&&st.kind)||"";if(!k)return c;if(!c)return k;if(k.includes(c)||c.includes(k))return k.length>=c.length?k:c;return`${c}・${k}`;}
function kkNextName(points,label){const lb=label||"区画";const used=new Set((points||[]).map(p=>String((p&&p.name)||"")));for(let i=0;i<26;i++){const n=`${lb}${String.fromCharCode(65+i)}`;if(!used.has(n))return n;}return`${lb}${(points||[]).length+1}`;}
// 黒板・PDF記入欄の中身（区画モード）。date・time＝その写真の日付と時刻（呼ぶ側で決める）
// v2.4.0：st.many＝1枚ごとに数字・文字が違う項目（切管・材料・安全など）。測点の代わりに分類（仕様書の見出し）を入れる。
//   o.kv＝その写真を撮った時の中身（あればそれを使う）、o.auto＝｛… 自動｝の値を返す関数
function kkPairs(st,pt,com,auto){const spec=stepSpec(st)||[];const m=(pt&&pt.measured)||{};
  return fieldPairs(spec,(k)=>m[`${st.id}_f_${k}`],(k)=>{const f=spec.find(x=>x.k===k);if(f&&f.t==="auto")return typeof auto==="function"?auto(k):"";return typeof com==="function"?com(k):"";}).filter(([,v])=>v!=="");}
function kkBoardLines(st,pt,header,label,date,time,com,o){
  const L=[];const h=header||{};const p=pt||{};const spec=stepSpec(st)||[];const op=o||{};
  if(h.projectName)L.push(["工事名",h.projectName]);
  if(st.many&&!(st.free&&!st.headName))L.push(["分類",st.headName||st.cat||""]);else L.push([label||"区画",p.name||""]);
  if(!st.free){L.push(["工種",st.many?(st.kind||st.cat||""):(kkKindLabel(st)||h.workKind||"")]);
  L.push(["工程",st.title||st.name]);}
  (Array.isArray(op.kv)?op.kv:kkPairs(st,p,com,op.auto)).forEach(([k,v])=>L.push([k,v]));
  L.push(["日付",date||""]);
  if(time&&spec.some(f=>f.t==="clock"))L.push(["時刻",time]);
  L.push(["会社","(有)信濃住宅設備"]);
  return L;
}
// 写真ごとの日付（区画モード）：撮った時に黒板へ入れた日付 → 無ければ撮影情報の日時 → 工程の日付 → 区画の日付
function kkPhotoDate(ph,st,pt){
  if(ph&&ph.date)return ph.date;
  if(ph&&ph.exif&&ph.exif.shotAt){const t=Date.parse(ph.exif.shotAt);if(!isNaN(t))return tsDate(t);}
  const fm=(ph&&typeof ph.data==="string")?ph.data.match(/\.(\d{13})\.[0-9a-z]{1,8}\.jpg(?:$|\?)/):null;if(fm)return tsDate(Number(fm[1]));
  const p=pt||{};return((p.dates||{})[st.id])||p.date||"";
}
// その項目を撮った日（区画モードのカードに出す。2日に分けて撮った時は「12/7・12/8」）
function kkShotDays(photos,st,pt){const out=[];(photos||[]).forEach(ph=>{const d=kkPhotoDate(ph,st,pt);const m=String(d).match(/^\d{4}-(\d{2})-(\d{2})$/);const t=m?`${Number(m[1])}/${Number(m[2])}`:d;if(t&&!out.includes(t))out.push(t);});return out.join("・");}
// 数字の欄のうち、まだ空のもの（区画モードの一言用）
// 区画ごとに1回入れる欄（#共通）の今の値を返す関数を作る（v2.2.1）。入れていなければ最初の値（* を付けた選択肢）。数字は単位つき。
// 値は pt.measured["k:名前"] に持つ（同期・照合・変更の記録は実測値と同じ扱い）。黒板・PDFの記入欄・画面で同じものを使う
function kkCommonGet(cfg,pt){const m=(pt&&pt.measured)||{};const idx={};((cfg&&cfg.common)||[]).forEach(g=>g.fields.forEach(f=>{if(!idx[f.k])idx[f.k]=f;}));
  return(name)=>{const f=idx[name];if(!f)return"";const raw=m["k:"+name];const v=(raw===undefined||raw===null)?"":String(raw).trim();
    if(f.t==="choice")return v||f.def||"";return v?`${v}${f.u||""}`:"";};}
// その項目が使う共通の欄のうち、まだ空のもの
function kkEmptyRefs(st,cfg,pt){const g=kkCommonGet(cfg,pt);return(stepSpec(st)||[]).filter(f=>f.t==="ref"&&!g(f.k)).map(f=>f.k);}
// 見開きの相手（#見開き a=b）：b区分（竣工後）の項目 → a区分（着手前）の同じ名前の項目
function kkPartners(steps,cfg){const out=new Map();((cfg&&cfg.pairs)||[]).forEach(pr=>{(steps||[]).filter(s=>(s.cat||"")===pr.b).forEach(sb=>{if(out.has(sb.id))return;const sa=(steps||[]).find(s=>(s.cat||"")===pr.a&&(s.title||s.name)===(sb.title||sb.name));if(sa)out.set(sb.id,sa);});});return out;}
function kkEmptyNums(st,measured){return(stepSpec(st)||[]).filter(f=>f.t==="num"&&!f.opt).filter(f=>{const v=(measured||{})[`${st.id}_f_${f.k}`];return v===undefined||v===null||String(v).trim()==="";}).map(f=>f.k);}
function htmlEsc(t){return String(t==null?"":t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
// 組み込みテンプレ（データベースに入れなくても使える）。項目は茅野市の資料から：
//  下水＝公共下水道施設築造工事申請の手引き（R8.4改訂）第7章 完了検査の工事写真の表
//  水道＝水道工事標準仕様書（R8.4改定）8.2 (3) 給水管工事施工中の写真・(6) 水圧試験ごとに撮影
//  本復旧＝建設課の占用工事完了届の注意書き（復旧の過程・乳剤散布を隅々まで）
//  取付管の埋設シート＝下水道課の指示（2026-10-15）。水圧試験の条件（1.0MPa・10分保持）は洋一の情報（仕様書9.1の本文は未確認）
//  v2.2.1（洋一 11/26）：現場俯瞰写真は着手前・竣工後を3枚ずつ（PDFは見開き）。既存管の管種（VU・PRP＝リブ管・CP＝陶管。市の手引きの書き方）・管径・取出し口径、
//   水道の本管・口径・分岐口径は、区画ごとに1回入れて黒板に自動で入れる。手引きに俯瞰写真の枚数・並べ方の決まりは無い（洋一の希望）
//  水圧試験の黒板の時刻＝仕様書 8.2 (6) イ「日時、水圧試験条件…も黒板に明記」（市発注工事向けの決まり）に合わせた
const BUILTIN_TPLS=[{id:"builtin-toridashi-chino",name:"上下水道取出し（茅野市）",sort_order:50,builtin:true,items:[
  "#区画",
  "#PDF 下水の完了届=着手前,舗装,下水,竣工後",
  "#PDF 給水の完了届=着手前,舗装,水道,竣工後",
  "#PDF 本復旧（建設課）=着手前,舗装,本復旧",
  "#見開き 着手前=竣工後",
  "#共通 下水｛既存管:VU/PRP/CP｝｛既存管径 mm｝｛取出し口径:φ150*/φ200/φ250｝",
  "#共通 水道｛本管:DIP/VP/PE｝｛本管口径 mm｝｛分岐口径:φ13/φ20*/φ25/φ30/φ40/φ50｝",
  "着手前｜現場俯瞰写真①",
  "着手前｜現場俯瞰写真②",
  "着手前｜現場俯瞰写真③",
  "舗装｜舗装工｜舗装切断状況",
  "舗装｜舗装工｜検測状況（舗装厚・切断幅）｛舗装厚 cm｝｛切断幅 cm｝",
  "下水｜土留工｜土留工設置状況",
  "下水｜本管穿孔｜既存管検測状況（本管の深さ・管径）｛土被り cm｝｛@既存管｝｛@既存管径｝",
  "下水｜本管穿孔｜穿孔状況｛@既存管｝｛@既存管径｝｛@取出し口径｝",
  "下水｜本管穿孔｜穿孔片｛@既存管｝｛@既存管径｝｛@取出し口径｝",
  "下水｜取付管埋設工｜支管取付状況｛@既存管｝｛@既存管径｝｛@取出し口径｝",
  "下水｜取付管埋設工｜基礎砂敷均し状況",
  "下水｜取付管埋設工｜配管状況",
  "下水｜取付管埋設工｜検測状況（深さ・勾配）｛土被り cm｝｛勾配 %｝",
  "下水｜公共桝設置工｜基礎砕石転圧状況",
  "下水｜公共桝設置工｜床板設置状況",
  "下水｜公共桝設置工｜検測状況（桝の深さ）｛桝の深さ cm｝",
  "下水｜公共桝設置工｜基礎砂敷均し状況",
  "下水｜公共桝設置工｜タフコン台設置状況",
  "下水｜公共桝設置工｜保護蓋設置状況",
  "水道｜使用材料｜使用材料",
  "水道｜給水管工事｜掘削状況",
  "水道｜サドル分岐設置｜分水サドル取付状況｛@本管｝｛@本管口径｝｛@分岐口径｝",
  "水道｜サドル分岐設置｜サドル水圧試験｛試験=1.0MPa・10分保持｝｛低下 MPa｝｛@時刻｝",
  "水道｜サドル分岐設置｜穿孔状況｛@本管｝｛@本管口径｝｛@分岐口径｝",
  "水道｜サドル分岐設置｜コア挿入状況｛@本管｝｛@本管口径｝｛@分岐口径｝",
  "水道｜サドル分岐設置｜分岐完了｛@本管｝｛@本管口径｝｛@分岐口径｝",
  "水道｜管布設｜配管状況",
  "水道｜管布設｜管下検測・土被りの検測（道路）｛土被り cm｝",
  "水道｜管布設｜埋設深度の検測（敷地内）｛土被り cm｝",
  "水道｜水圧試験｜水圧試験（配管完了後）｛試験=1.0MPa・10分保持｝｛低下 MPa｝｛@時刻｝",
  "下水｜取付管埋設工｜構造物離隔距離検測状況（給水管など）｛離隔 cm｝",
  "水道｜砂埋戻し｜砂埋戻し状況",
  "水道｜砂埋戻し｜厚さ・埋戻し幅検測｛砂の厚さ cm｝｛埋戻し幅 cm｝",
  "水道｜表示シート｜表示シート・マーカーピン（完了）",
  "下水｜舗装工｜埋設シート設置状況（取付管）",
  "水道｜止水栓・BOX設置｜甲止水栓・BOX設置状況・検測｛深さ cm｝",
  "舗装｜舗装工｜転圧状況（埋戻し・路盤）",
  "舗装｜舗装工｜乳剤散布状況（隅々まで）",
  "舗装｜舗装工｜仮復旧舗装状況",
  "舗装｜舗装工｜検測状況（仮復旧の舗装厚）｛舗装厚 cm｝",
  "竣工後｜現場俯瞰写真①",
  "竣工後｜現場俯瞰写真②",
  "竣工後｜現場俯瞰写真③",
  "本復旧｜本復旧｜舗装切断状況",
  "本復旧｜本復旧｜乳剤散布状況（隅々まで）",
  "本復旧｜本復旧｜舗装・転圧状況",
  "本復旧｜本復旧｜検測状況（舗装厚）・完成｛舗装厚 cm｝",
],
  // v2.2.0 のリスト（43項目）で撮った工事を、このリストに入れ替える時の付け替え。renamed＝[前の項目の名前, 今の項目の名前]、moved＝[項目の名前, その項目にあった数字の欄, 区画の条件の名前]
  renamed:[["着手前｜現場俯瞰写真","着手前｜現場俯瞰写真①"],["竣工後｜現場俯瞰写真","竣工後｜現場俯瞰写真①"]],
  moved:[["下水｜本管穿孔｜既存管検測状況（本管の深さ・管径）","管径","既存管径"]],
  upgradeNote:"区画ごとの条件（既存管・口径など）が黒板に自動で入り、現場俯瞰写真が①②③（着手前と竣工後の見開き）になります。",
}];
// ═══ 公共の工事の「測点のほかの写真」（v2.4.0）═══
// 出どころ：茅野市 水道工事標準仕様書（R8.4改定）8.2.1 整理の要領（写真の並びと見出し）・10.1.10 撮影箇所一覧表、9.1.3 水圧検査。
// 撮影リスト（checkItems）に「#写真 種類｜区分｜工種｜工程｛欄｝〔目安〕〈管種〉」の行で持つ（#で始まるので、古い版の画面では測点の工程にならない）。
// 撮った物は測点と同じ入れ物（points）に grp（種類）を付けて入れる → 同期・照合・復元・変更の記録がそのまま効く
const PUB_HEADS=["","着工前・竣工","配水管布設工（測点ごと）","管布設状況（随時）","給水管布設工（各戸ごと）","仮設工","出来形管理","品質管理","材料検査","安全管理","その他"];
// unit＝箇所の名前の頭。many＝箇所に分けず1枚ずつ。head＝仕様書 8.2.1-7 の見出しの番号。flow＝PDFで箇所ごとにページを変えない
const PUB_GRPS=[
  {n:"随時",t:"1枚ずつの写真（切管・材料・安全・仮設・残土など）",many:true},
  {n:"継手",t:"継手（管の接合部）",unit:"継手",head:3,flow:true},
  {n:"不断水",t:"不断水分岐",unit:"不断水",head:3},
  {n:"弁",t:"弁・弁筐（仕切弁・空気弁・排泥）",unit:"弁",head:3,flow:true},
  {n:"横断部",t:"横断部（河川・水路など）",unit:"横断部",head:2},
  {n:"給水管",t:"給水管（各戸）",unit:"給水",head:4},
  {n:"水圧試験",t:"水圧試験（本管）",unit:"水圧試験",head:7},
];
const PUB_MANY_NAME="1枚ずつの写真";
const PUB_NOTE={2:"先頭に付ける全体図（測点名入り）は、別に用意してください",7:"継手チェックシートは、別に付けてください"};
const PUB_CATHEAD={"切管":6,"異形管・連絡・マーカー":3,"品質・舗装温度":7,"材料検査":8,"安全管理":9,"仮設":5,"残土・廃棄物":10,"その他":10};
const PUB_SET={
"随時":[
  "切管｜切管｜切管検尺｛管種 自動｝｛管番号 文字｝｛種類:甲（受口あり）/乙（受口なし）｝｛切管長 mm 最小切管長｝｛元の管 文字 任意｝〔切管は1本ずつ全部。使う前に、スタッフの目盛が読めるように。「元の管」は、同じ1本から切った物に同じ印（A・Bなど）を入れる〕",
  "異形管・連絡・マーカー｜異形管｜配管状況（全体）｛管種 自動｝｛種類 文字｝｛場所 文字｝〔曲管などを使った所は全部。配管全体が分かるように〕",
  "異形管・連絡・マーカー｜メカニカル継手｜接合状況（トルク締付け）｛場所 文字｝｛トルク:60N·m/100N·m/…｝〔異種管継手・特殊押輪など、ボルトで締める継手ごと〕",
  "異形管・連絡・マーカー｜既設管連絡｜連絡状況（完了）｛場所 文字｝｛既設管 文字｝〔既設管につないだ所ごとに〕",
  "異形管・連絡・マーカー｜マーカーピン｜設置状況｛番号 文字｝｛深さ cm｝〔地表から70cm。施工計画書で「全箇所」にした工事は1本ずつ〕",
  "品質・舗装温度｜アスファルト合材｜温度測定（到着時）｛車両 文字｝｛温度 ℃｝〔運搬車1台ごと〕",
  "品質・舗装温度｜アスファルト合材｜温度測定（一次転圧時）｛車両 文字｝｛温度 ℃ 110以上｝〔運搬車1台ごと。110℃以上〕",
  "品質・舗装温度｜試験｜実施状況｛試験:締固め/現場密度/コンクリート/…｝｛場所 文字｝〔△監督員が必要と言った時・設計図書にある時〕",
  "材料検査｜材料検査｜実施状況｛品目 文字｝｛数量 文字｝｛立会者 文字｝〔品目ごとに1回。監督員の立会いで〕",
  "材料検査｜使用材料｜保管状況｛場所 文字｝〔保管場所ごとに1回〕",
  "材料検査｜使用材料｜形状寸法の確認｛品目 文字｝｛寸法 文字｝〔品目ごとに1回。使う前〕",
  "安全管理｜標識類｜設置状況｛種類:工事看板/通行止め/迂回路案内/予告看板/片側交互通行/徐行/…｝〔種類ごとに1回〕",
  "安全管理｜保安施設｜設置状況｛種類:バリケード/カラーコーン/回転灯/フェンス/…｝〔種類ごとに1回〕",
  "安全管理｜交通誘導員｜配置状況｛場所 文字｝〔作業中に1回〕",
  "安全管理｜安全教育・訓練｜実施状況｛内容 文字｝〔やるたびに1回（特記に「月1回」とある工事は毎月）〕",
  "安全管理｜過積載防止｜積載状況の確認｛車両 文字｝",
  "安全管理｜掲示板｜掲示状況（施工体系図・許可票など）〔1回〕",
  "仮設｜仮設｜設置状況｛種類:仮設トイレ/資材置場/電線防護/仮設管/汚濁防止フェンス/…｝〔1か所に1回〕",
  "残土・廃棄物｜残土｜運搬状況｛搬出先 文字｝",
  "残土・廃棄物｜残土｜処分状況｛搬出先 文字｝",
  "残土・廃棄物｜廃棄物｜運搬状況｛種類:As塊/濁水/撤去管/…｝｛処分先 文字｝",
  "残土・廃棄物｜廃棄物｜処分状況｛種類:As塊/濁水/撤去管/…｝｛処分先 文字｝",
  "その他｜使用機械｜機械の仕様・能力｛機械 文字｝〔機種ごとに1回。排出ガス対策型のステッカーも〕",
  "その他｜施工中｜施工中の全景｛場所 文字｝〔月に1回くらい（施工計画書の「施工中」）〕",
  "その他｜試掘｜試掘状況｛場所 文字｝｛埋設物 文字｝｛管種 文字｝｛管径 mm｝｛深さ cm｝｛幅 cm 任意｝〔場所・管種・管径を黒板に入れる〕",
  "その他｜既設管｜既設管の位置｛既設管 文字｝｛土被り cm｝",
  "その他｜他埋設管｜位置・離隔｛埋設物 文字｝｛離隔 cm 30以上｝〔離隔は原則30cm以上〕",
  "その他｜着工前の現状｜現状の記録｛種類:縁石・ブロック/家屋/架空線/井戸/…｝｛場所 文字｝〔前からの傷や割れが分かるように〕",
  "その他｜切管｜切断面の補修状況｛管番号 文字｝〈DCIP〉",
  "その他｜切管｜切口の加工状況（直角・面取り）｛管番号 文字｝〔数か所でよい〕〈HPPE〉",
  "その他｜防護コンクリート｜検測（幅・長さ・厚さ）｛場所 文字｝｛幅 mm｝｛長さ mm｝｛厚さ mm｝〔△打つ時だけ。型枠の時と、打った後〕",
  "その他｜現場の環境｜作業環境・環境対策｛内容 文字｝",
  "その他｜図面との不一致｜現地の状況｛場所 文字｝｛内容 文字｝〔△図面と現地が違った時〕",
  "その他｜創意工夫・社会性｜実施状況｛評価内容:施工/品質/安全衛生/その他/地域への貢献｝｛内容 文字｝〔△やった時に撮る。評価内容は、市に出す様式「創意工夫・社会性等に関する実施状況」と同じ分け方（創意工夫・社会性それぞれ7項目まで）〕",
  "その他｜事故・災害・補償｜状況｛内容 文字｝〔△起きた時だけ。前・直後・後〕",
],
"継手":[
  "#共通 ｛管番号 文字｝",
  "EF接合｜①クランプ固定・接続状況｛管種 自動｝｛@管番号｝〔前後の管番号が写るように、上から〕〈HPPE〉",
  "EF接合｜②インジケータの隆起｛管種 自動｝｛@管番号｝〈HPPE〉",
  "EF接合｜③接続完了（冷却）｛@管番号｝｛冷却時間 自動｝〈HPPE〉",
  "EF接合｜④溶剤浸透防護スリーブ設置｛管種 自動｝｛@管番号｝〈HPPE〉",
  "GX・NS接合｜①ライナの設置｛管種 自動｝｛@管番号｝〔△ライナを使う時〕〈DCIP〉",
  "GX・NS接合｜②白線｛管種 自動｝｛@管番号｝〔△ライナを使う時・異形管〕〈DCIP〉",
  "GX・NS接合｜③受口端面〜ゴム輪の間隔 b｛@管番号｝｛b mm｝〔チェックゲージの数値が読めるように〕〈DCIP〉",
  "GX・NS接合｜④受口端面〜白線の間隔 a｛@管番号｝｛a mm｝〔チェックゲージの数値が読めるように〕〈DCIP〉",
  "GX・NS接合｜⑤ポリエチレンスリーブ設置｛管種 自動｝｛@管番号｝〈DCIP〉",
  "フランジ接合｜メタルタッチの状況｛@管番号｝〔△メタルタッチが必要な時〕〈DCIP〉",
],
"不断水":[
  "#共通 ｛既設管:DIP/VP/鋼管/…｝｛既設管径 mm｝｛分岐口径 mm｝｛立会者 文字｝",
  "不断水分岐｜既設管の確認（管種・外径）｛@既設管｝｛@既設管径｝",
  "不断水分岐｜割T字管の取付状況（トルク締付け）｛@既設管｝｛@分岐口径｝",
  "不断水分岐｜水圧試験（穿孔前）｛試験圧 MPa｝｛保持 分｝｛@立会者｝｛@時刻｝〔監督員の立会い。ゲージが読めるように〕",
  "不断水分岐｜せん孔機の据付状況｛@分岐口径｝",
  "不断水分岐｜せん孔状況｛@既設管｝｛@既設管径｝｛@分岐口径｝",
  "不断水分岐｜せん孔片・切りくずの排出｛@分岐口径｝〔管の中に残っていないのが分かるように〕",
  "不断水分岐｜コア挿入状況｛@分岐口径｝〔△コアを入れる時〕",
  "不断水分岐｜分岐完了｛@分岐口径｝",
],
"弁":[
  "#共通 ｛種類:仕切弁/空気弁/排泥/止水栓/…｝｛口径 mm｝｛場所 文字｝",
  "弁・弁筐｜設置状況（管との接続）｛@種類｝｛@口径｝｛つなぎの管 m 任意｝",
  "弁・弁筐｜弁筐の組立状況｛@種類｝｛@口径｝",
  "弁・弁筐｜検測（弁芯のズレ・高さ）｛@種類｝｛弁芯のズレA mm 25以下｝｛高さの差H mm ±5｝〔A＝弁の芯と弁函の芯のずれ（25mm以内）。表函の口の縁から弁の頭までのすき間を、いちばん狭い所とその反対側で測って、差の半分。H＝路面と表函の高さの差（±5mm以内）。差がいちばん大きい所で、表函が高ければ＋、低ければ−〕",
  "弁・弁筐｜すり付け状況（完了）｛@種類｝｛@口径｝｛@場所｝〔まわりの風景も入れる〕",
],
"横断部":[
  "#共通 ｛場所 文字｝",
  "横断部｜掘削・床付け状況｛@場所｝",
  "横断部｜透水層（単粒砕石）｛@場所｝｛厚さ mm｝",
  "横断部｜シート敷設状況｛@場所｝",
  "横断部｜基礎砂｛@場所｝｛厚さ mm｝",
  "横断部｜管布設状況｛@場所｝",
  "横断部｜継手カバーの取付状況｛@場所｝",
  "横断部｜土被りの検測｛@場所｝｛土被り mm｝",
  "横断部｜保護砂｛@場所｝｛厚さ mm｝",
  "横断部｜発生土埋戻し・転圧｛@場所｝｛厚さ mm｝",
  "横断部｜防草シート敷設状況｛@場所｝",
  "横断部｜砕石仕上げ｛@場所｝｛厚さ mm｝",
  "横断部｜全景（完了）｛@場所｝〔河川側からも〕",
],
"給水管":[
  "#共通 ｛本管:HPPE/DIP/VP｝｛本管口径:φ50/φ75/φ100/φ150/φ200｝｛分岐口径:φ13/φ20*/φ25/φ30/φ40/φ50｝｛立会者 文字｝",
  "サドル分岐｜サドル取付状況｛@本管｝｛@本管口径｝｛@分岐口径｝",
  "サドル分岐｜サドル水圧試験｛試験=1.0MPa・10分保持｝｛低下 MPa｝｛@立会者｝｛@時刻｝〔穿孔する前に、1か所ごと〕",
  "サドル分岐｜穿孔状況｛@本管｝｛@本管口径｝｛@分岐口径｝〔切りくずを網で受けて、残っていないのも撮る〕",
  "サドル分岐｜コア挿入状況｛@本管｝｛@本管口径｝｛@分岐口径｝〔△本管が鋳鉄管の時〕",
  "サドル分岐｜分岐完了｛@本管｝｛@本管口径｝｛@分岐口径｝",
  "管布設｜配管状況｛@分岐口径｝｛掘削延長 m 任意｝",
  "管布設｜切管の検尺｛@分岐口径｝｛切管① m｝｛切管② m 任意｝｛切管③ m 任意｝〔給水管の長さ。「数量のまとめ」に入る〕",
  "管布設｜管下の検測｛管下 cm｝",
  "管布設｜土被りの検測｛土被り cm｝〔道路100cm・宅地80cm以上〕",
  "砂埋戻し｜砂埋戻し状況",
  "砂埋戻し｜厚さ・幅の検測｛砂の厚さ cm｝｛埋戻し幅 cm｝",
  "表示シート｜表示シート・マーカーピン（完了）｛マーカーピン 本｝",
  "止水栓｜止水栓・BOX設置状況｛@分岐口径｝",
  "止水栓｜止水栓・BOXの検測｛深さ cm｝",
  "水圧試験｜水圧試験（止水栓まで）｛試験:1.0MPa・10分/本管と同時/…｝｛試験後 MPa｝｛@立会者｝｛@時刻｝〔給水管だけの時は、1.0MPaをかけて10分後に0.9MPa以上で合格。本管と同時の時は、本管の試験と同じ〕",
],
"水圧試験":[
  "#共通 ｛区間 文字｝｛立会者 文字｝",
  "水圧試験｜自然圧の測定｛@区間｝｛自然圧 MPa｝｛@時刻｝〔試験の前に測る。竣工図にも書く〕",
  "水圧試験｜①0.75MPaに加圧（5分放置）｛@区間｝｛水圧 MPa｝｛@立会者｝｛@時刻｝〔監督員の立会い。ゲージが読めるように〕〈HPPE〉",
  "水圧試験｜②0.75MPaまで再加圧｛@区間｝｛水圧 MPa｝｛@立会者｝｛@時刻｝〈HPPE〉",
  "水圧試験｜③0.5MPaに減圧｛@区間｝｛水圧 MPa｝｛@立会者｝｛@時刻｝〔ここから1時間〕〈HPPE〉",
  "水圧試験｜④1時間後｛@区間｝｛水圧 MPa 0.4以上｝｛@立会者｝｛@時刻｝〔0.4MPa以上で合格〕〈HPPE〉",
  "水圧試験｜⑤24時間後｛@区間｝｛水圧 MPa 0.3以上｝｛@立会者｝｛@時刻｝〔△1時間後が0.4MPa未満の時だけ。0.3MPa以上で合格〕〈HPPE〉",
  "水圧試験｜①1.0MPaに加圧｛@区間｝｛水圧 MPa 1.0以上｝｛@立会者｝｛@時刻｝〔監督員の立会い。ゲージが読めるように〕〈DCIP〉",
  "水圧試験｜②10分後（1.0MPaを保持）｛@区間｝｛水圧 MPa 1.0以上｝｛@立会者｝｛@時刻｝〈DCIP〉",
  "水圧試験｜ゲージの0点復帰｛@区間｝〔検査のあと〕",
  "水圧試験｜漏水の確認（既設管との接続部など）｛@区間｝｛自然圧 MPa｝｛@立会者｝｛@時刻｝〔△試験の水圧をかけられない所。水を入れてから、自然圧で目視〕",
],
};
const PUB_LINES=PUB_GRPS.flatMap(g=>PUB_SET[g.n].map(x=>`#写真 ${g.n}｜${x}`));
const PUB_RE=/^[#＃]写真[\s　]+([^｜|]+)[｜|]([\s\S]+)$/;
function pubLine(raw){const m=String(raw==null?"":raw).trim().match(PUB_RE);return m?{g:m[1].trim(),item:m[2].trim()}:null;}
function pubMeta(n){return PUB_GRPS.find(g=>g.n===n)||{n,t:n,unit:n,head:10};}
// 撮影リスト → 種類ごとの項目（その管種の工事で使う物だけ）。lines＝区画モードと同じ書き方のリスト（画面・黒板・PDFは区画の部品をそのまま使う）
const pubDef=(x,pipe,dia)=>/^[#＃]共通/.test(x)?["本管","本管口径"].reduce((a,k)=>a.replace(new RegExp(`｛${k}:([^｝*]*)｝`),(m,o)=>{const v=k==="本管"?(pipe==="HPPE"?"HPPE":"DIP"):`φ${dia}`;return`｛${k}:${o.split("/").map(q=>q===v?q+"*":q).join("/")}｝`;}),x):x;
function pubGroups(items,pipeType,dia){
  const by=new Map();(items||[]).forEach(raw=>{const p=pubLine(raw);if(!p)return;if(!by.has(p.g))by.set(p.g,[]);by.get(p.g).push(p.item);});
  const kind=pipeType==="HPPE"?"HPPE":"DCIP";
  const names=[...PUB_GRPS.map(g=>g.n).filter(n=>by.has(n)),...[...by.keys()].filter(n=>!PUB_GRPS.some(g=>g.n===n))];
  return names.map(n=>{const items2=by.get(n).filter(x=>{const o=parseItem(x).only;return!o||o===kind;});return{...pubMeta(n),items:items2,lines:["#箇所",...items2.map(x=>pubDef(x,pipeType,dia))]};});
}
// ═══ 自由記入（v2.4.1）═══ リストに無い物・急に撮ることになった物を、いつでも撮れる所。リスト（checkItems）の行にはしない＝前からの工事でもそのまま使える。
// 写真の入れ物は FREE_ID：公共＝「1枚ずつの写真」の「その他」の先頭／区画・箇所（給水1 など）＝その区画・箇所の中。工種・内容・場所は写真ごとに kv で持つ
const FREE_ITEM="その他｜自由記入｛工種 文字 任意｝｛内容 文字｝｛場所 文字 任意｝｛@時刻｝〔リストに無い物は、ここで撮る。急ぐ時は先に撮って、あとから写真をタップして書いてもOK〕";
const FREE_STEP={...mergeSteps([],[FREE_ITEM])[0],kk:true,many:true,free:true,opt:true};
const FREE_ID=FREE_STEP.id;
const FREE_KINDS=["土工","管路工","給水管","舗装工","仮設工","安全管理"];
const freeVal=(ph,k)=>{const r=(Array.isArray(ph&&ph.kv)?ph.kv:[]).find(x=>x[0]===k);return r?String(r[1]).trim():"";};
const freeTitle=(ph)=>[freeVal(ph,"工種"),freeVal(ph,"内容")].filter(Boolean).join("　")||"その他";
const freePhotos=(pt)=>{const a=((pt&&pt.photos)||{})[FREE_ID];return Array.isArray(a)?a:[];};
function pubSteps(g){const l=mergeSteps([],(g&&g.lines)||[]).filter(x=>x.id!==FREE_ID).map(x=>({...x,kk:true,...(g.many?{many:true,headName:PUB_HEADS[PUB_CATHEAD[x.cat]||10]}:{})}));
  if(g.many){const i=l.findIndex(x=>x.cat==="その他");l.splice(i<0?l.length:i,0,{...FREE_STEP,headName:PUB_HEADS[10]});}return l;}
function pubGrpOfStep(items,step){for(const raw of (items||[])){const p=pubLine(raw);if(p&&"p:"+parseItem(p.item).name===String(step))return p.g;}return null;}
function pubNextName(points,g){
  // v2.6.0 記号（V-1 など）で付けている時は、その続き（V-2）
  {const u=String(g.unit||g.n),l=(points||[]).filter(p=>p&&p.grp===g.n).map(p=>String(p.name||"").trim());const m=(l[l.length-1]||"").match(/^(\D+)(\d+)$/);
    if(m&&!m[1].startsWith(u)){let k=0;l.forEach(n=>{const r=n.startsWith(m[1])?n.slice(m[1].length):"";if(/^\d+$/.test(r))k=Math.max(k,Number(r));});return m[1]+(k+1);}}
  let mx=0;const re=new RegExp("^"+String(g.unit||g.n).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\s*(\\d+)");(points||[]).forEach(p=>{const m=String((p&&p.name)||"").match(re);if(m)mx=Math.max(mx,Number(m[1]));});return`${g.unit||g.n}${mx+1}`;}
// ═══ 弁函設置工の検査記録表（v2.6.0）═══
// 仕様書 10.1.8：弁芯と弁函芯の差 A＝25mm 以内、設置高さ H＝GL±5mm。設置箇所の全て。市の参考様式に弁函の表は無いので、ほかの検査記録表と同じ体裁で1か所1行にする
// 検測の項目と、A・H の欄を探す（撮影リストの文字を直しても、欄の名前に「ズレ」「高さ」があれば動く）
function valveFields(steps){for(const st of(steps||[])){const l=(stepSpec(st)||[]).filter(f=>f.t==="num");const a=l.find(f=>/ズレ|ずれ|芯/.test(f.k)),h=l.find(f=>f!==a&&/高さ/.test(f.k));if(a&&h)return{st,a,h};}return null;}
// 1か所の分。com＝その箇所の条件（種類・口径・場所）を返す関数。日付は検測の写真を撮った日
function valveRow(pt,vf,com){const m=(pt&&pt.measured)||{};const g=(f)=>{const v=m[`${vf.st.id}_f_${f.k}`];return v===undefined||v===null||String(v).trim()===""||isNaN(Number(v))?null:Number(v);};
  const c=(k)=>typeof com==="function"?com(k):"";const mx=(f,d)=>f.lim&&f.lim.max!==undefined?f.lim.max:d;const a=g(vf.a),h=g(vf.h);const ph=(((pt&&pt.photos)||{})[vf.st.id]||[]).slice(-1)[0];
  const dn=String(c("口径")).replace(/[^0-9.]/g,"");
  return{name:(pt&&pt.name)||"",kind:c("種類")||"弁",dia:dn?`φ${dn}`:"",place:c("場所"),date:(a===null&&h===null)?"":ph?kkPhotoDate(ph,vf.st,pt):(((pt&&pt.dates)||{})[vf.st.id]||(pt&&pt.date)||""),
    a,h,la:mx(vf.a,25),lh:mx(vf.h,5),ja:a===null?"":Math.abs(a)<=mx(vf.a,25)?"○":"×",jh:h===null?"":Math.abs(h)<=mx(vf.h,5)?"○":"×"};}
// 種別の欄：仕切弁 φ75×6・φ100×1
const valveNo=(r)=>{const m=String(r.name||"").match(/^(.+?)[（(]([^（）()]+)[）)]$/);return m&&m[2]===r.kind?m[1].trim():String(r.name||"");};
function valveKinds(rows){const by=new Map();(rows||[]).forEach(r=>{const m=by.get(r.kind)||new Map();m.set(r.dia,(m.get(r.dia)||0)+1);by.set(r.kind,m);});
  return[...by].map(([k,m])=>`${k} ${[...m].sort((x,y)=>(Number(x[0].slice(1))||0)-(Number(y[0].slice(1))||0)).map(([d,n])=>`${d}×${n}`).join("・")}`).join("、");}
// 弁の出来形だけ（埋めたあとの工事に足す時）：条件・検測・すり付け。設置・組立の写真（埋める前）は入れない
const VALVE_LINES=PUB_LINES.filter(x=>{const p=pubLine(x);return!!p&&p.g==="弁"&&/^[#＃]共通|検測|すり付け/.test(p.item);});
const pubHidden=(pt)=>!!(pt&&pt.measured&&String(pt.measured["k:_off"]||"")==="1");
// ═══ 撮影ツリー（v2.8.0）═══
// 2026-12-28（案1）：大分類6つの下に、撮る物を枝で並べる。並べ方だけの話で、写真の入れ物（測点・箇所・1枚ずつ）と提出PDFの見出し（仕様書の順）は変えない。
// t：pre 着手前／comp 完成／pts 測点／deki 測点の検査記録表。g＝箇所の種類（s＝そのうち、この枝に並べる項目）。m＝1枚ずつの写真のうち、この枝に並べる項目
const TREE_CATS=[
  {id:"a",n:"着手前及び完成写真",ink:"#A83A00",bg:"#FFF1E6"},
  {id:"b",n:"施工状況写真",ink:"#0D56A6",bg:"#E7F1FC"},
  {id:"c",n:"品質管理写真",ink:"#66309B",bg:"#F3EBFB"},
  {id:"d",n:"出来形管理写真",ink:"#1E6B2B",bg:"#E8F5E9"},
  {id:"e",n:"安全管理写真",ink:"#7A5200",bg:"#FFF6D9"},
  {id:"f",n:"その他",ink:"#43545F",bg:"#EDF1F4"},
];
const kindIs=(...l)=>(x)=>l.includes(x.kind);
const valveDeki=(x)=>/検測|すり付/.test(x.title||x.name);
const TREE_BR=[
  {id:"pre",c:"a",n:"着手前（各測点）",t:"pre"},
  {id:"comp",c:"a",n:"完成（各測点）",t:"comp"},
  {id:"pts",c:"b",n:"各測点",t:"pts",tag:"出来形も自動"},
  {id:"kyusui",c:"b",n:"給水管",g:"給水管"},
  {id:"fudan",c:"b",n:"不断水分岐",g:"不断水"},
  {id:"ikei",c:"b",n:"異形管部の配管全景",m:kindIs("異形管")},
  {id:"renraku",c:"b",n:"連絡（既設管）",m:kindIs("既設管連絡")},
  {id:"pin",c:"b",n:"マーカー",m:kindIs("マーカーピン")},
  {id:"oudan",c:"b",n:"横断部（河川・水路）",g:"横断部"},
  {id:"ben",c:"b",n:"弁の設置",g:"弁",s:(x)=>!valveDeki(x)},
  {id:"kasetsu",c:"b",n:"仮設・施工中の全景",m:kindIs("仮設","施工中","図面との不一致")},
  {id:"tsugite",c:"c",n:"接合",g:"継手",m:kindIs("メカニカル継手")},
  {id:"kirikan",c:"c",n:"切管",m:kindIs("切管")},
  {id:"zairyo",c:"c",n:"使用材料",m:kindIs("材料検査","使用材料")},
  {id:"suiatsu",c:"c",n:"水圧試験（本管）",g:"水圧試験"},
  {id:"ondo",c:"c",n:"舗装温度",m:kindIs("アスファルト合材")},
  {id:"shiken",c:"c",n:"ほかの試験",m:kindIs("試験")},
  {id:"kiroku",c:"d",n:"測点の検査記録表",t:"deki",tag:"自動"},
  {id:"hyokan",c:"d",n:"表函（弁芯のズレ・高さ）",g:"弁",s:valveDeki},
  {id:"bougo",c:"d",n:"防護コンクリート",m:kindIs("防護コンクリート")},
  {id:"kanban",c:"e",n:"看板・標識",m:kindIs("標識類")},
  {id:"hoan",c:"e",n:"保安施設",m:kindIs("保安施設")},
  {id:"kyoiku",c:"e",n:"安全教育・訓練",m:kindIs("安全教育・訓練")},
  {id:"anzen",c:"e",n:"誘導員・掲示板・過積載",m:kindIs("交通誘導員","掲示板","過積載防止")},
  {id:"jiyu",c:"f",n:"自由記入（急ぎの時）",m:(x)=>!!x.free},
  {id:"kikai",c:"f",n:"使用機械",m:kindIs("使用機械")},
  {id:"zando",c:"f",n:"残土・廃棄物",m:kindIs("残土","廃棄物")},
  {id:"shikutsu",c:"f",n:"試掘・既設管・他埋設管",m:kindIs("試掘","既設管","他埋設管")},
  {id:"kufu",c:"f",n:"創意工夫・社会性",m:kindIs("創意工夫・社会性")},
  {id:"hoka",c:"f",n:"現状・環境・事故など",m:kindIs("着工前の現状","現場の環境","事故・災害・補償")},
];
const TREE_CATOF={"切管":"c","材料検査":"c","品質・舗装温度":"c","異形管・連絡・マーカー":"b","仮設":"b","安全管理":"e"};   // 自分で足した項目の行き先（ここに無い区分は「その他」）
// gs＝この工事で使う種類。返す枝：{id,c,n,t,tag,grp（箇所の種類）,steps（箇所の項目）,many（1枚ずつの項目）}。リストの項目は、必ずどれか1つの枝に入る
function treeBranches(gs,pipe){
  const l=gs||[],M=l.find(g=>g.many)||null;let left=M?pubSteps(M):[];const out=[];
  TREE_BR.forEach(b=>{
    if(b.t){out.push({...b,grp:null,steps:[],many:[]});return;}
    const g=b.g?l.find(x=>x.n===b.g)||null:null;const steps=g?pubSteps(g).filter(x=>!b.s||b.s(x)):[];const many=b.m?left.filter(b.m):[];
    if(many.length)left=left.filter(x=>!many.includes(x));
    if(steps.length||many.length)out.push({...b,grp:steps.length?g:null,steps,many});
  });
  l.filter(g=>!g.many&&!TREE_BR.some(b=>b.g===g.n)).forEach(g=>{const steps=pubSteps(g);if(steps.length)out.push({id:"g:"+g.n,c:"f",n:g.t,g:g.n,grp:g,steps,many:[]});});
  left.forEach(x=>{const k=x.kind||x.title||x.name,id=`k:${x.cat||""}/${k}`;let b=out.find(y=>y.id===id);if(!b){b={id,c:TREE_CATOF[x.cat]||"f",n:k,grp:null,steps:[],many:[]};out.push(b);}b.many.push(x);});
  const ts=out.find(b=>b.id==="tsugite");if(ts)ts.n=`接合（${[ts.grp?(pipe==="HPPE"?"EF継手":"GX・NS"):"",ts.many.length?"K形":""].filter(Boolean).join("・")}）`;
  return TREE_CATS.map(c=>({...c,br:out.filter(b=>b.c===c.id)})).filter(c=>c.br.length);
}
const stPhotos=(pt,st)=>{const a=((pt&&pt.photos)||{})[st.id];return Array.isArray(a)?a:[];};
// 写真だけの項目は写真、出来形の項目は数字と写真がそろって done
function stDone(pt,st){const ph=stPhotos(pt,st).length>0;if(st.photoOnly)return ph?"done":"none";const m=(pt&&pt.measured)||{};const filled=st.inputs.length>0&&st.inputs.every(f=>{const v=m[`${st.id}_${f}`];return v!==undefined&&v!=="";});return filled&&ph?"done":filled||ph?"partial":"none";}
const stWait=(pt,st)=>{const d=stDone(pt,st);return d!=="done"&&!(st.opt&&d==="none");};
// 次に撮る項目：from（さっき撮った項目。無ければ、写真のあるいちばん後ろの項目）より後ろの、まだの最初。後ろに無ければ、飛ばした物の最初
function nextStep(pt,l,from){let at=from?l.findIndex(x=>String(x.id)===String(from)):-1;if(at<0)l.forEach((x,i)=>{if(stPhotos(pt,x).length)at=i;});return l.slice(at+1).find(x=>stWait(pt,x))||l.find(x=>stWait(pt,x))||null;}
// 1つの測点・箇所の進み：n＝撮る物の数（必要な時だけの物は数えない）、d＝済んだ数
function progOf(pt,l){const a=l.filter(x=>!x.free),b=a.filter(x=>!x.opt),w=b.length?b:a;const d=w.filter(x=>stDone(pt,x)==="done").length;return{n:w.length,d,any:a.some(x=>stDone(pt,x)!=="none"),done:w.length>0&&d>=w.length};}
// 継手の表に並べられるか（毎回撮る項目が6つまで。自分で項目を増やして入り切らない時は、ほかの箇所と同じ並びにする）
const gridFit=(l)=>{const n=l.filter(x=>!x.opt&&!x.free).length;return n>0&&n<=6;};
// 継手の表の列の見出し（①クランプ固定・接続状況 → ①クランプ）
function gridHead(st){const m=String(st.title||st.name).match(/^([①-⑳]?)([\s\S]*)$/),r=m[2];const w=[["クランプ","クランプ"],["隆起","隆起"],["冷却","冷却"],["スリーブ","スリーブ"],["ゴム輪","間隔b"],["白線の間隔","間隔a"],["ライナ","ライナ"],["メタル","メタル"]].find(x=>r.includes(x[0]));return m[1]+(w?w[1]:r.replace(/[（(].*$/,"").slice(0,4));}
const IcCam=({c,s})=>(<svg width={s||20} height={s||20} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.1" strokeLinejoin="round" aria-hidden="true" style={{flexShrink:0}}><path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.6"/></svg>);
const IcOk=({c,s})=>(<svg width={s||20} height={s||20} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{flexShrink:0}}><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>);
const IcChev=({c,o,s})=>(<svg width={s||15} height={s||15} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{flexShrink:0}}><path d={o?"M5 9l7 7 7-7":"M9 5l7 7-7 7"}/></svg>);
const IcDir=({c,s})=>(<svg width={s||20} height={s||20} viewBox="0 0 24 24" fill={c} aria-hidden="true" style={{flexShrink:0}}><path d="M2 6.5A1.5 1.5 0 0 1 3.5 5H9l2 2.4h9.5A1.500 1.500 0 0 1 22 8.900V18.500A1.500 1.500 0 0 1 20.500 20h-17A1.500 1.500 0 0 1 2 18.500z"/></svg>);
// 測点の工程（仕様書 8.2.1-6(2) イの並び）。管種・道路・路面で変わる
function pubBase(pipe,road,surface){
  const hp=pipe==="HPPE",as=surface!=="gravel",kd=road==="kendou";const c="①②③④";const L=[];
  if(as)L.push("舗装切断","As剥ぎ取り","As積込・運搬","既存路盤厚");
  L.push("掘削状況","床均し","@掘削");
  if(hp)L.push("基礎砂敷均し転圧","@基礎砂");
  L.push(hp?"配管状況":"管布設状況","明示テープ","@管布設","占用位置（オフセット）｛離れ mm｝",hp?"溶剤浸透防護スリーブ":"ポリスリーブ","砂埋戻し転圧","@砂埋戻し");
  for(let i=0;i<(kd?4:3);i++){L.push(`発生土転圧${c[i]}`,`@発生土埋戻し${c[i]}`);if(i===0)L.push(kd?"表示シート":"表示シート・マーカー");if(kd&&i===1)L.push("マーカーピン");}
  L.push("砕石敷均し①","砕石転圧①","@路盤砕石①","砕石敷均し②","砕石転圧②","@路盤砕石②");
  if(as)L.push("乳剤散布","アスファルト合材敷均し転圧","@舗装");
  return L;
}
// 手で直していない測点の工程リストか（管種などを変えた時に、合う並びへ入れ替えてよいか）
const PUB_OLD_BASE=["舗装切断","As剥ぎ取り","As積込・運搬","既存路盤厚","掘削状況","@掘削","明示テープ","@管布設","ポリスリーブ","砂埋戻し転圧","@砂埋戻し","発生土転圧①","@発生土埋戻し①","表示シート・マーカー","発生土転圧②","@発生土埋戻し②","発生土転圧③","@発生土埋戻し③","砕石転圧①","@路盤砕石①","砕石転圧②","@路盤砕石②","乳剤散布","@舗装"];
function pubBaseKnown(items){const j=JSON.stringify(items||[]);if(j===JSON.stringify(PUB_OLD_BASE))return true;for(const p of["DCIP","HPPE"])for(const r of["shidou","kendou"])for(const f of["asphalt","gravel"])if(j===JSON.stringify(pubBase(p,r,f)))return true;return false;}
// 切管の長さの下限：HPPE＝仕様書 表3-7-5。鋳鉄管＝原則1m以上（3.4.9-6）
const HPPE_KIRI={50:183,75:205,100:260,150:300,200:354};
const HPPE_COOL={50:5,75:10,100:10,150:10,200:15};   // 冷却時間（分）仕様書 表3-7-2
function limText(lim,v,ctx){if(!lim)return null;const n=Number(v);const has=v!==undefined&&v!==null&&String(v).trim()!==""&&!isNaN(n);
  if(lim.fn==="kiri"){const hp=ctx&&ctx.pipeType==="HPPE";const mn=hp?HPPE_KIRI[ctx.dia]:1000;if(!mn)return null;
    const base=hp?`φ${ctx.dia} の切管は ${mn}mm 以上`:"切管は原則 1,000mm 以上（短い時は監督員の承諾）";return{base,bad:has&&n<mn?`${mn.toLocaleString("ja-JP")}mm より短い`:null};}
  const u=(ctx&&ctx.u)||"";const base=(lim.min!==undefined&&lim.max!==undefined)?`±${lim.max}${u} 以内`:lim.min!==undefined?`${lim.min}${u} 以上`:`${lim.max}${u} 以下`;
  const bad=!has?null:(lim.min!==undefined&&n<lim.min)?`${lim.min}${u} より小さい`:(lim.max!==undefined&&n>lim.max)?`${lim.max}${u} より大きい`:null;return{base,bad};}
// ═══ 黒板の控え bd（v2.5.0）═══
// 撮った時に黒板へ書いた中身を、写真の記録にも残す → あとから数字を直した時に「黒板と違う」と分かる。1枚ごとに数字が違う項目（切管など）は、写真が数字を持っているので要らない
// 残すのは、名前・管種・数字・日付だけ（工事名は、直すと全部の写真が「違う」になって数字の違いが埋もれるので比べない）
const BD_SKIP=["工事名","分類","工種","工程","時刻","会社"];
const bdOf=(lines,kk)=>(lines||[]).filter(([k])=>!BD_SKIP.includes(k)&&!(kk&&k==="日付")).map(([k,v])=>[String(k),String(v)]);
// 黒板の控えと、今の中身を比べて、違う行だけ [項目, 黒板, 今] で返す
function bdDiff(bd,now){const a=new Map(Array.isArray(bd)?bd:[]),b=new Map(now||[]);return[...new Set([...a.keys(),...b.keys()])].filter(k=>(a.get(k)||"")!==(b.get(k)||"")).map(k=>[k,a.get(k)||"",b.get(k)||""]);}
function bdText([k,a,b]){const ds=(x)=>{const m=String(x).match(/^設(?!計)(\S+) /);return m?m[1]:null;};const p=ds(a),q=ds(b);const cut=(x)=>x===""?"なし":/^設計/.test(x)?"実測なし":(p!==null&&q!==null&&p!==q)?x:String(x).replace(/^設(?!計)\S+ /,"");return`${k}：黒板「${cut(a)}」→ 今「${cut(b)}」`;}
// 前の版で撮った写真（控えが無い）：変更の記録から、その写真が入った時の数字を組み直す。写真と同じ保存に入った数字は、撮った時からあった物とみなす（＝違うと言い切れる物だけになる）
function ptAt(pt,rows,cid){const m={...((pt&&pt.measured)||{})},ds={...((pt&&pt.dates)||{})};let date=(pt&&pt.date)||"";const by=new Map();
  (rows||[]).forEach(r=>{if(r.pt!==pt.name)return;const k=`${r.area}|${r.fld||""}`;const e=by.get(k)||{r};if(r.cid<=cid)e.b=r;else if(!e.a)e.a=r;by.set(k,e);});
  by.forEach(({r,a,b})=>{const v=b?b.new_v:a?a.old_v:undefined;const put=(o)=>{if(v===null||v===undefined)delete o[r.fld];else o[r.fld]=v;};if(r.area==="pt.measured")put(m);else if(r.area==="pt.dates")put(ds);else if(r.area==="pt.date")date=v||"";});
  return{...pt,measured:m,dates:ds,date};}
// ═══ 空欄（v2.5.0）═══ 写真か数字のどちらかが入っている工程で、抜けている数字。todo＝まだ何も入っていない工程
const isBlank=(v)=>v===undefined||v===null||String(v).trim()==="";
function blanksOf(pt,steps,com){const m=(pt&&pt.measured)||{},ph=(pt&&pt.photos)||{};const blank=[],todo=[],refs=new Set();
  (steps||[]).forEach(st=>{const a=Array.isArray(ph[st.id])?ph[st.id]:[];const nm=st.photoOnly?(st.kk?(st.title||st.name):st.name):`${st.id}. ${st.name}`;
    if(st.many){a.forEach(x=>{const kv=new Map(Array.isArray(x&&x.kv)?x.kv:[]);const f=(stepSpec(st)||[]).filter(s=>["num","text","choice"].includes(s.t)&&!s.opt&&isBlank(kv.get(s.k))).map(s=>s.k);
      if(f.length)blank.push({sid:st.id,cat:st.cat||"",name:`${st.free?"自由記入":(st.kind&&!nm.includes(st.kind)?`${st.kind}：${nm}`:nm)}${kv.get("管番号")?`（管番号${kv.get("管番号")}）`:""}`,f});});return;}
    if(!st.photoOnly){const f=(st.inputs||[]).filter(k=>isBlank(m[`${st.id}_${k}`]));if(!a.length&&f.length===(st.inputs||[]).length){if(f.length)todo.push(nm);}else if(f.length)blank.push({sid:st.id,name:nm,f});else if(!a.length)todo.push(`${nm}の写真`);return;}
    if(!a.length){if(!st.opt&&!st.free)todo.push(nm);return;}
    const sp=stepSpec(st)||[];const f=sp.filter(s=>(st.kk?["num","text","choice"]:["num"]).includes(s.t)&&!s.opt&&isBlank(m[`${st.id}_f_${s.k}`])).map(s=>s.k);if(f.length)blank.push({sid:st.id,name:nm,f});
    if(com)sp.filter(s=>s.t==="ref"&&!com(s.k)).forEach(s=>{if(refs.has(s.k))return;refs.add(s.k);blank.push({sid:st.id,name:"条件",f:[s.k]});});});
  return{blank,todo};}
// ═══ 数量のまとめ（v2.4.0）═══
// 並びは市の数量計算書（切管調書・給水管布設替工）に合わせる。給水は施工情報システムに入れる欄が無いので、このアプリの数が元になる
const qNum=(v)=>{const t=String(v==null?"":v).normalize("NFKC").replace(/[^0-9.\-]/g,"");return t===""||isNaN(Number(t))?null:Number(t);};
const qNo=(v)=>String(v==null?"":v).normalize("NFKC").replace(/\s+/g,"").replace(/^(管番号|番号|No\.?)/i,"");
function pubTally(points,gs,steps){
  const all=(points||[]).filter(Boolean);const recs=(n)=>all.filter(p=>p.grp===n&&!pubHidden(p));const G=(n)=>(gs||[]).find(x=>x.n===n)||null;
  const kv=(ph,k)=>{const r=(Array.isArray(ph&&ph.kv)?ph.kv:[]).find(x=>x[0]===k);return r?String(r[1]):"";};
  const used=(p)=>Object.values(p.photos||{}).some(a=>Array.isArray(a)&&a.length>0)||Object.entries(p.measured||{}).some(([k,v])=>!k.startsWith("k:")&&String(v==null?"":v).trim()!=="");
  const sum=(a)=>a.reduce((x,y)=>x+(y||0),0);const phi=(v)=>{const n=qNum(v);return n===null?"":`φ${n}`;};
  const rows=[],cuts=[],houses=[],mats=[],pins=[],warn=[];let trucks=0;
  const add=(id,sec,t,v,u,d,chk,note)=>rows.push({id,sec,t,v,u,d:d||0,chk:!!chk,note:note||""});
  const many=(gs||[]).filter(g=>g.many);
  many.forEach(g=>recs(g.n).forEach(p=>g.steps.forEach(st=>{const a=(p.photos||{})[st.id]||[];const has=(k)=>(st.spec||[]).some(f=>f.k===k);
    if(has("切管長"))a.forEach(ph=>{const c={no:kv(ph,"管番号"),kind:kv(ph,"種類").replace(/[（(].*$/,""),mm:qNum(kv(ph,"切管長")),from:kv(ph,"元の管"),pipe:kv(ph,"管種"),date:ph.date||"",n:1};
      const o=qNo(c.no)?cuts.find(x=>qNo(x.no)===qNo(c.no)):null;   // 同じ管番号を撮り直した時は1本と数える
      if(!o)cuts.push(c);else{if(o.mm!==null&&c.mm!==null&&o.mm!==c.mm)o.two=`${o.mm}mm と ${c.mm}mm`;const pn=o.n;Object.keys(c).forEach(k=>{if(c[k]!==""&&c[k]!==null)o[k]=c[k];});o.n=pn+1;}});
    else if(/マーカーピン/.test((st.kind||"")+(st.title||"")))a.forEach(ph=>{const n=qNo(kv(ph,"番号"));if(!n||!pins.includes(n))pins.push(n||null);});
    else if(has("品目")&&has("数量"))a.forEach(ph=>mats.push({n:kv(ph,"品目"),q:kv(ph,"数量"),w:kv(ph,"立会者"),date:ph.date||""}));
    else if(has("温度")&&/到着/.test(st.title||""))trucks+=a.length;})));
  if(many.length){const ks=[...new Set(cuts.map(c=>c.kind).filter(Boolean))].sort().reverse();   // 甲→乙
    add("cut.n","本管","切管の本数",cuts.length,"本",0,true,ks.map(k=>{const l=cuts.filter(c=>c.kind===k);return`${k} ${l.length}本 ${(sum(l.map(c=>c.mm))/1000).toFixed(3)}m`;}).join("・")||"切断の口数と同じ");
    add("cut.m","本管","切管の長さの計",sum(cuts.map(c=>c.mm))/1000,"m",3,true);
    cuts.forEach(c=>{if(!qNo(c.no))warn.push(`切管（${c.mm===null?"長さなし":c.mm+"mm"}・${c.date}）の管番号が空です`);if(c.mm===null)warn.push(`切管 管番号${c.no||"なし"} の長さが空です`);if(!c.kind)warn.push(`切管 管番号${c.no||"なし"} の種類（甲・乙）が空です（甲・乙の内訳に入っていません）`);if(c.two)warn.push(`切管 管番号${c.no} の長さが2通りあります（${c.two}）。後の方で数えています`);});}
  add("jt","本管","継手",G("継手")?recs("継手").filter(used).length:null,"箇所",0,true,G("継手")?"写真のある箇所の数":"このアプリでは撮っていません");
  const cnt=(a)=>{const m=new Map();a.forEach(k=>m.set(k,(m.get(k)||0)+1));return[...m.entries()].sort((x,y)=>x[0]<y[0]?-1:1);};
  const g1=G("不断水");if(g1)cnt(recs("不断水").filter(used).map(p=>{const f=kkCommonGet(g1.cfg,p);return`不断水分岐 ${phi(f("既設管径"))}×${phi(f("分岐口径")).slice(1)}`;})).forEach(([k,n])=>add("fd"+k,"本管",k,n,"箇所",0,false));
  const g2=G("弁");if(g2)cnt(recs("弁").filter(used).map(p=>{const f=kkCommonGet(g2.cfg,p);return`${f("種類")||"弁"} ${phi(f("口径"))}`.trim();})).forEach(([k,n])=>add("bn"+k,"本管",k,n,"箇所",0,false,(()=>{const l=recs("弁").filter(used).filter(p=>{const f=kkCommonGet(g2.cfg,p);return`${f("種類")||"弁"} ${phi(f("口径"))}`.trim()===k;}).flatMap(p=>Object.keys(p.measured||{}).filter(x=>/_f_つなぎの管$/.test(x)).map(x=>qNum(p.measured[x]))).filter(v=>v!==null);return l.length?`つなぎの管 ${l.join("＋")}m`:"";})()));
  if(many.length)add("pin","本管","マーカーピン",pins.length,"本",0,false);
  // v2.5.0 弁・不断水：種類や口径が空のまま数えた物
  [["不断水",["既設管径","分岐口径"]],["弁",["種類","口径"]]].forEach(([n,ks])=>{const g=G(n);if(g)recs(n).filter(used).forEach(p=>{const f=kkCommonGet(g.cfg,p);const e=ks.filter(k=>!f(k));if(e.length)warn.push(`${p.name} の${e.join("・")}が空です`);});});
  const g3=G("給水管");if(g3)recs("給水管").filter(used).forEach(p=>{const f=kkCommonGet(g3.cfg,p);const m=p.measured||{};
    const F=(re,u)=>g3.steps.flatMap(st=>(st.spec||[]).filter(x=>x.t==="num"&&x.u===u&&re.test(x.k)).map(x=>qNum(m[`${st.id}_f_${x.k}`]))).filter(v=>v!==null);
    const ds=[...new Set(Object.values(p.photos||{}).flatMap(a=>(Array.isArray(a)?a:[]).map(x=>x&&x.date).filter(Boolean)))].sort();
    houses.push({name:p.name,main:f("本管"),mdia:phi(f("本管口径")),dia:phi(f("分岐口径")),c1:(()=>{const k=g3.steps.flatMap(st=>(st.spec||[]).filter(x=>x.t==="num"&&x.u==="m"&&/^切管/.test(x.k)).map(x=>`${st.id}_f_${x.k}`))[0];return!k||qNum(m[k])!==null;})(),cuts:F(/^切管/,"m"),dig:F(/^掘削延長/,"m"),pins:F(/マーカーピン/,"本"),date:ds[0]||""});});
  const sz=[...new Set(houses.map(h=>h.dia))].sort((a,b)=>qNum(b)-qNum(a));const S="給水管";
  sz.forEach(d=>{const hs=houses.filter(h=>h.dia===d);const no=hs.filter(h=>!h.cuts.length).map(h=>h.name);
    add("pp"+d,S,`ポリエチレン管 ${d}`,sum(hs.flatMap(h=>h.cuts)),"m",2,false,hs.map(h=>`${h.name} ${h.cuts.length?h.cuts.join("＋"):"—"}`).join("／"));
    if(no.length)warn.push(`給水管の長さ（切管①）が空です：${no.join("・")}`);});
  cnt(houses.map(h=>`${h.mdia}×${h.dia.slice(1)}`)).sort((x,y)=>Number(y[0].split("×")[1])-Number(x[0].split("×")[1])).forEach(([k,n])=>add("sd"+k,S,`サドル付分水栓 ${k}`,n,"基",0,false));
  sz.forEach(d=>add("st"+d,S,`止水栓 ${d}`,houses.filter(h=>h.dia===d).length,"箇所",0,false));
  [["φ25まで",(n)=>n<=25],["φ30から",(n)=>n>=30]].forEach(([k,f])=>{const n=houses.filter(h=>f(qNum(h.dia))).length;if(n)add("bx"+k,S,`止水栓BOX ${k}`,n,"組",0,false);});
  sz.forEach(d=>add("cp"+d,S,`管の切断 ${d}`,sum(houses.filter(h=>h.dia===d).map(h=>h.cuts.length)),"口",0,false));
  if(houses.some(h=>h.dig.length))sz.forEach(d=>add("dg"+d,S,`掘削延長 ${d}`,sum(houses.filter(h=>h.dia===d).flatMap(h=>h.dig)),"m",2,false));
  if(houses.length)add("kp",S,"マーカーピン",sum(houses.flatMap(h=>h.pins)),"本",0,false);
  // v2.5.0 空のまま数えた所（合計が黙って小さくなる所）を知らせる
  {const who=(t,f,x)=>{const a=houses.filter(f);if(a.length)warn.push(`${t}：${a.map(h=>h.name).join("・")}${x||""}`);};const out="（合計に入っていません）";
    who("給水管の長さは、切管①が空で②だけ入っています",h=>!h.c1&&h.cuts.length>0);who("給水管の本管の口径が空です",h=>!h.mdia);
    if(houses.some(h=>h.dig.length))who("掘削延長が空です",h=>!h.dig.length,out);if(houses.some(h=>h.pins.length))who("給水管のマーカーピンの本数が空です",h=>!h.pins.length,out);
    dupPairs(all).forEach(([a,b])=>warn.push(`「${a}」と「${b}」は、同じ箇所が2つに分かれています（二重に数えています）`));
    const idle=["不断水","弁","給水管"].filter(G).flatMap(n=>recs(n).filter(p=>!used(p)).map(p=>p.name));if(idle.length)warn.push(`まだ何も入っていない箇所：${idle.join("・")}（数に入っていません）`);}
  const main=all.filter(p=>!p.grp);const avg=(id,t,vals)=>{const v=vals.filter(x=>x!==null&&x>0);if(v.length)add(id,"測点の平均",t,sum(v)/v.length,"mm",0,false,`${v.length}測点の平均`);};
  avg("av.as","既設の舗装厚",main.map(p=>{const k=Object.keys(p.measured||{}).find(x=>/_f_As厚$/.test(x)&&qNum(p.measured[x])!==null);return k?qNum(p.measured[k]):null;}));
  const inp=(k)=>(steps||[]).filter(st=>(st.inputs||[]).includes(k));
  const b0=inp("B")[0],ba=inp("Ba").slice(-1)[0];if(b0)avg("av.b",`掘削幅（${b0.name}）`,main.map(p=>qNum((p.measured||{})[`${b0.id}_B`])));if(ba)avg("av.ba",`舗装幅（${ba.name}）`,main.map(p=>qNum((p.measured||{})[`${ba.id}_Ba`])));
  if(trucks)add("tr","舗装","合材の運搬車",trucks,"台",0,false,"到着時の温度の写真の数");
  return{rows,cuts,houses,mats,warn};
}
// 比べる：入れた数の桁に合わせる（市の計算書は端数を切り捨てた数も載るので、四捨五入・切り捨てのどちらかで合えば○）。a＝チェックシート、b＝数量表
function qtyCheck(r,a,b){
  const dec=(t)=>{const m=String(t).match(/\.(\d+)/);return m?m[1].length:0;};const A=r.chk?qNum(a):null,B=qNum(b);const out=[];let n=0,a1=null,b1=null;
  const same=(v,x,d)=>{const k=Math.pow(10,d);return Math.abs(Math.round(v*k+1e-7)/k-x)<1e-9||Math.abs(Math.floor(v*k+1e-7)/k-x)<1e-9;};
  const cmp=(v,name,x,d)=>{n++;if(same(v,x,d))return true;const k=Math.max(d,r.d||0);const df=x-v;out.push(`${name}が ${df>0?"＋":"−"}${Number(Math.abs(df).toFixed(k))}${r.u}`);return false;};
  if(r.v!==null){if(A!==null)a1=cmp(r.v,"チェックシート",A,dec(a));if(B!==null)b1=cmp(r.v,"数量表",B,dec(b));}else if(A!==null&&B!==null)a1=b1=cmp(A,"数量表",B,Math.min(dec(a),dec(b)));
  return n?{ok:out.length===0,msg:out.join("・"),a:a1,b:b1}:null;}   // a・b＝その欄が合っているか（空の欄は null）
// チェックシート・数量表の切管（管番号と長さの2列）を貼り付けて、検尺写真の数字と1本ずつ比べる
function cutCompare(cuts,text){
  const rows=[];String(text||"").split(/\r?\n/).forEach(ln=>{const tk=ln.normalize("NFKC").trim().split(/[\t,、\s]+/).filter(Boolean);if(tk.length<2)return;
    let m=null;for(let i=tk.length-1;i>0&&!m;i--)m=tk[i].match(/^(\d+(?:\.\d+)?)(mm|cm|m)?$/i);if(!m||!/\d/.test(tk[0]))return;
    const v=Number(m[1]),u=(m[2]||(v>=20?"mm":"m")).toLowerCase();rows.push({no:tk[0],mm:Math.round(v*(u==="mm"?1:u==="cm"?10:1000)*10)/10,tol:u==="m"&&(m[1].split(".")[1]||"").length<3?5:1});});
  const out=[];const seen=new Set();let ok=0;const f=(x)=>`${x.toLocaleString("ja-JP")}mm`;
  rows.forEach(r=>{const c=(cuts||[]).find(x=>qNo(x.no)!==""&&qNo(x.no)===qNo(r.no)&&!seen.has(x));if(!c){out.push(`管番号 ${r.no}（${f(r.mm)}）：このアプリに無い（検尺写真の撮り忘れ？）`);return;}
    seen.add(c);if(c.mm===null)out.push(`管番号 ${r.no}：アプリの長さが空`);else if(Math.abs(c.mm-r.mm)>r.tol)out.push(`管番号 ${r.no}：アプリ ${f(c.mm)}／貼り付けた方 ${f(r.mm)}`);else ok++;});
  if(rows.length)(cuts||[]).forEach(c=>{if(!seen.has(c))out.push(`管番号 ${c.no||"（空）"}（${c.mm===null?"長さなし":f(c.mm)}）：貼り付けた方に無い`);});
  return{n:rows.length,ok,out};}
function qtyCsv(T,h){const q=(v)=>{const t=String(v==null?"":v);return/[",\n]/.test(t)?`"${t.replace(/"/g,'""')}"`:t;};const L=[];const p=(...a)=>L.push(a.map(q).join(","));
  p("工事名",(h&&h.projectName)||"");p();p("区分","項目","単位","アプリ","チェックシート","数量表","比べた結果","メモ");
  T.rows.forEach(r=>{const a=(h||{})[`q:${r.id}:c`]||"",b=(h||{})[`q:${r.id}:t`]||"";const c=qtyCheck(r,a,b);p(r.sec,r.t,r.u,r.v===null?"":Number(r.v.toFixed(r.d)),r.chk?a:"",b,c?(c.ok?"○":c.msg):"",r.note);});
  p();p("切管（本管）");p("管番号","種類","長さ(m)","元の管","管種","撮影日");T.cuts.forEach(c=>p(c.no,c.kind,c.mm===null?"":c.mm/1000,c.from,c.pipe,c.date));
  p();p("給水管");p("箇所","本管","本管口径","分岐口径","切管1(m)","切管2(m)","切管3(m)","計(m)","掘削延長(m)","マーカーピン(本)","撮影日");
  T.houses.forEach(x=>p(x.name,x.main,x.mdia,x.dia,x.cuts[0],x.cuts[1],x.cuts[2],x.cuts.length?Number(x.cuts.reduce((a,b)=>a+b,0).toFixed(3)):"",x.dig[0],x.pins[0],x.date));
  p();p("材料検査");p("品目","数量","立会者","撮影日");T.mats.forEach(x=>p(x.n,x.q,x.w,x.date));
  if((T.warn||[]).length){p();p("空欄など、確かめる所");T.warn.forEach(w=>p(w));}
  return"\uFEFF"+L.join("\r\n")+"\r\n";}
// ═══ 着手前・竣工を各測点で（v2.7.0）═══
// 公共の工事は、撮る位置＝測点。写真に測点の番号（pu）を付けるので、測点の名前を直しても付いてくる（was＝撮った時の名前）。番号の無い写真（前の版で撮った物）は名前で合わせる
const ALB_DEF=["始点","中間点","終点"];
function albumView(points,photos,positions,pub,show){
  const pts=pub?(points||[]).filter(p=>p&&!p.grp&&nameKey(p)):[];
  const byU=new Map(),byN=new Map();pts.forEach(p=>{if(p.uid&&!byU.has(p.uid))byU.set(p.uid,p);if(!byN.has(nameKey(p)))byN.set(nameKey(p),p);});
  const l=(photos||[]).filter(Boolean).map(ph=>{const p=(ph.pu&&byU.get(ph.pu))||byN.get(String(ph.position||"").trim())||null;return{k:p?"u"+p.uid:"n"+String(ph.position||""),ph:p&&nameKey(p)!==ph.position?{...ph,position:nameKey(p),was:ph.position}:ph};});
  const has=new Set(l.filter(x=>x.k[0]==="n").map(x=>x.k.slice(1)));const names=new Set(pts.map(nameKey));
  // 測点がある時は、写真の無い「始点・中間点・終点」は出さない（show＝その画面で足した物は出す）。自分で足した位置と、写真のある位置は残す
  const own=(positions||[]).filter(x=>!names.has(String(x).trim())&&(!pts.length||!ALB_DEF.includes(x)||has.has(x)||(show||[]).includes(x)));
  const rest=pts.length?[...has].filter(x=>x&&!own.includes(x)):[];
  const rows=[...pts.map(p=>({name:nameKey(p),uid:p.uid,k:"u"+p.uid})),...[...own,...rest].map(n=>({name:n,uid:null,k:"n"+n}))].map(({k,...r})=>{const m=l.filter(x=>x.k===k).map(x=>x.ph);return{...r,pre:m.filter(ph=>ph.phase==="pre"),comp:m.filter(ph=>ph.phase==="comp")};});
  const N=(ph)=>rows.filter(r=>r.uid&&r[ph].length>0).length;
  return{rows,photos:l.map(x=>x.ph),positions:rows.map(r=>r.name),n:pts.length,pre:N("pre"),comp:N("comp")};
}
// ═══ 施工計画書の「写真管理」の表と、撮った数（v2.7.0）═══
// 表は header.plan に文字で持つ（1行1項目：工種⇥撮影項目⇥撮影頻度⇥撮影数⇥撮影地点⇥数える所）。文字なので、前の版の端末で保存しても残る。数える所が空＝言葉から自動で決める
const PLAN_K=["a","b","f","n","p","k"];
const planClean=(v)=>String(v==null?"":v).replace(/[\s\u3000]+/g," ").trim();
function planRows(t){return String(t||"").split("\n").map(x=>{const c=x.split("\t"),r={};PLAN_K.forEach((k,i)=>{r[k]=(c[i]||"").trim();});return r;}).filter(r=>r.a||r.b);}
function planText(rows){return(rows||[]).filter(r=>r&&(planClean(r.a)||planClean(r.b))).map(r=>PLAN_K.map(k=>planClean(r[k])).join("\t").replace(/\t+$/,"")).join("\n");}
const planNum=(v)=>{const m=String(v==null?"":v).normalize("NFKC").replace(/[,\s]/g,"").match(/^\d+(?:\.\d+)?/);return m&&Number(m[0])>0?String(Number(m[0])):"";};
// エクセルのコピー（タブ区切り。中で改行しているセルは "…" で囲まれて来る。結合したセルは左上にだけ字が入る）
function tsvCells(text){const s=String(text||"").replace(/\r\n?/g,"\n");
  const run=(quote)=>{const out=[];let row=[],c="",q=false;
    for(let i=0;i<s.length;i++){const ch=s[i];
      if(q){if(ch!=='"')c+=ch;else if(s[i+1]==='"'){c+='"';i++;}else q=false;}
      else if(quote&&ch==='"'&&c==="")q=true;
      else if(ch==="\t"){row.push(c);c="";}
      else if(ch==="\n"){row.push(c);out.push(row);row=[];c="";}
      else c+=ch;}
    row.push(c);out.push(row);return q?null:out;};
  return(run(true)||run(false)).map(r=>r.map(x=>planClean(x.replace(/[ \t]*\n[ \t]*/g,"").replace(/[\uFF65-\uFF9F]+/g,m=>m.normalize("NFKC")))));}
// 貼り付けた表を読む。見出し（工種・撮影項目…）の行で列の場所を決める。err："head"＝見出しが無い、"none"＝読める行が無い
function planParse(text){
  if(!String(text||"").trim())return{rows:[],err:""};
  const nz=(x)=>String(x||"").normalize("NFKC").replace(/\s+/g,"");const rows=[];let ix=null,last="",seen=false;
  for(const r of tsvCells(text)){
    const z=r.map(nz);const ia=z.indexOf("工種"),ib=z.indexOf("撮影項目");
    if(ia>=0&&ib>ia){const at=(re)=>z.findIndex((x,i)=>i!==ia&&i!==ib&&re.test(x));
      const h=[["a",ia],["b",ib],["q",at(/^(対象)?数量/)],["u",at(/^単位/)],["f",at(/頻度/)],["n",at(/^(撮影)?(枚|回)?数$/)],["p",at(/^(撮影)?(地点|箇所|場所)/)],["m",at(/^(備考|摘要|適用)/)]].filter(x=>x[1]>=0).sort((x,y)=>x[1]-y[1]);
      ix=h.map(([k,i],j)=>[k,i,j+1<h.length?h[j+1][1]:9999]);last="";seen=true;continue;}
    if(ia>=0)ix=null;   // 別の表（出来形管理・撮影要領の一覧表など）の見出し。次の「写真管理」の見出しまで読まない
    if(!ix)continue;
    const g={};ix.forEach(([k,i,e])=>{g[k]=r.slice(i,e).find(x=>x!=="")||"";});
    if((!g.a&&!g.b)||/^(合計|小計|計)$/.test(nz(g.a)))continue;
    const bare=!(g.q||g.u||g.f||g.n||g.p);
    if(bare&&(!g.a||!g.b)&&/撮影要領/.test(nz(g.a+g.b))){ix=null;continue;}   // 「撮影要領の一覧表」の題
    if(bare&&!g.b){last="";if(/^\(?\d+[).、]/.test(nz(g.a)))ix=null;continue;}   // 「出来形管理」などの区切りの行。「８．安全管理」「（６）…」なら次の章なので、そこで終わり
    if(nz(g.a).length>40)continue;   // 工種の欄に長い文がある行は、表の行ではない
    if(g.a)last=g.a;const r0={a:g.a||last,b:g.b,f:g.f,n:planNum(g.n),p:g.p,k:""};
    const two=g.a?nz(g.a).match(/^(着手前|着工前|施工前)\S{0,3}?(完成|竣工|しゅん工|完了)/):null;   // 「着手前・完成」と1行に書いてある時は、2行に分ける
    if(two)rows.push({...r0,a:two[1]},{...r0,a:two[2]});else rows.push(r0);
  }
  return{rows,err:!seen?"head":rows.length?"":"none"};
}
const PN=(x)=>String(x||"").normalize("NFKC").replace(/[\s・･,，、。｜|｛｝{}〔〕〈〉<>#@]+/g,"").toLowerCase();
const planSafe=(x)=>planClean(String(x||"").replace(/[｜|｛｝{}〔〕〈〉#＃@＠]/g," "));
// 計画書の1行を、アプリのどこで数えるか。ctx＝{main:測点の工程, pts:測点, alb, gs:[{n,many,steps,recs}], off:[外した種類]}
// t："al"着手前・完成／"pt"測点の工程／"g"箇所（全部の項目）／"k"箇所（一部の項目）／"lay"横断部の層／"m"1枚ずつ／"pin"マーカーピン／"off"別で撮る／"add"その種類（n）の項目を、この工事のリストにまだ入れていない。null＝アプリに項目が無い
function planAt(r,ctx){
  const gs=ctx.gs||[],off=ctx.off||[];const M=gs.find(g=>g.many)||null,ms=M?M.steps.filter(x=>!x.free):[];const nmOf=(x)=>`${x.cat||""}｜${x.kind||""}｜${x.title||x.name}`;
  const gone=(n)=>off.includes(n)?{t:"off",n}:PUB_GRPS.some(g=>g.n===n)?{t:"add",n}:null,none=M?null:gone("随時");
  const many=(re)=>{if(!M)return none;const st=ms.find(x=>re.test(nmOf(x)));return st?{t:"m",g:M,steps:[st]}:null;};
  const grp=(n)=>{const g=gs.find(x=>x.n===n);return g?{t:"g",g,steps:g.steps}:gone(n);};
  const part=(n,re)=>{const x=grp(n);if(!x||x.t!=="g")return x;const ss=x.g.steps.filter(st=>re.test(nmOf(st)));return ss.length?{t:"k",g:x.g,steps:ss}:x;};
  const main=(...res)=>{const ss=(ctx.main||[]).filter(x=>res.some(re=>re.test(x.name)));return ss.length?{t:"pt",steps:ss}:null;};
  const k=String(r.k||"");
  if(k==="off")return{t:"off",n:""};if(k==="al:pre"||k==="al:comp")return{t:"al",phase:k.slice(3)};
  if(k.startsWith("g:"))return grp(k.slice(2));if(k.startsWith("m:")){const st=ms.find(x=>String(x.id)===k.slice(2));return st?{t:"m",g:M,steps:[st]}:null;}
  if(k.startsWith("pt:")){const ss=(ctx.main||[]).filter(x=>x.name===k.slice(3));return ss.length?{t:"pt",steps:ss}:null;}
  const a=PN(r.a),b=PN(r.b),z=a+"/"+b,w=PN(r.f)+"/"+PN(r.p);
  {const st=ms.find(x=>x.kind&&PN(x.kind)===a&&PN(x.title||x.name)===(b||"状況"));if(st)return{t:"m",g:M,steps:[st]};}   // 同じ名前の項目がある（「アプリに足す」で足した物も）
  if(/^(着手前|着工前|施工前)/.test(a))return{t:"al",phase:"pre"};
  if(/^(完成|竣工|しゅん工|完了|施工後)/.test(a))return{t:"al",phase:"comp"};
  if(/(測点ごと|測点毎|本管工事)/.test(a))return main(/./);
  if(/不一致/.test(z))return many(/不一致/);
  if(/仮設/.test(z))return many(/^仮設｜/);
  if(/^施工(中|状況)/.test(a))return many(/｜施工中｜/);
  if(/(標識|看板)/.test(z)&&!/(シート|テープ|杭|ピン)/.test(z))return many(/標識類/);
  if(/保安施設/.test(z))return many(/保安施設/);
  if(/(誘導|整理)員/.test(z))return many(/誘導員/);
  if(/(訓練|教育)/.test(z))return many(/教育・訓練/);
  if(/過積載/.test(z))return many(/過積載/);
  if(/掲示/.test(z))return many(/掲示板/);
  if(/(切管|直管).*(寸法|検尺|長さ)|(寸法|検尺|長さ).*(切管|直管)/.test(z))return many(/切管検尺/);
  if(/(材料|資材)/.test(a)||/(材料|受入)検査|材料検収/.test(z))return/保管/.test(b)?many(/保管状況/):/(受入|寸法|形状)/.test(b)?many(/形状寸法/):many(/^材料検査｜材料検査｜/);
  if(/(使用|指定|建設)機械/.test(z))return many(/使用機械/);
  if(/試験?掘/.test(z))return many(/｜試掘｜/);
  if(/不断水/.test(z))return grp("不断水");
  if(/(横断|露出配管|伏越|伏せ越)/.test(z)){const x=grp("横断部");return x&&x.t==="g"&&/層/.test(z+w)?{...x,t:"lay",steps:x.g.steps.filter(st=>/(透水層|シート|基礎砂|保護砂|発生土|砕石仕上げ)/.test(st.title||st.name))}:x;}
  if(/^給水/.test(a)&&/(サドル|穿孔|布設)/.test(b))return grp("給水管");
  if(/(サドル|分水栓)/.test(z))return part("給水管",/^サドル分岐｜/);
  if(/(水圧試験|通水試験)/.test(z))return/(各戸|給水)/.test(z+w)?part("給水管",/水圧試験（止水栓/):grp("水圧試験");
  if(/(空気弁|排泥|仕切弁|制水弁|消火栓|弁筐|弁函|弁室)/.test(z))return/(検測|高さ|ズレ|すり付)/.test(b)?part("弁",/(検測|すり付)/):/(設置|接続)/.test(b)?part("弁",/設置状況/):grp("弁");
  if(/止水(ボックス|box)/.test(z))return part("給水管",/BOXの検測/);
  if(/止水栓/.test(z))return part("給水管",/止水栓・BOX設置/);
  if(/(穿孔|せん孔)/.test(z))return part("給水管",/^サドル分岐｜/);
  if(/(pep|給水)/.test(z))return/(土被|配管)/.test(z)?part("給水管",/(配管状況|土被り)/):grp("給水管");
  if(/(表示杭|標識杭|マーカ|ピン)/.test(z)&&!/(シート|テープ)/.test(z)){const x=many(/｜マーカーピン｜/);return x&&x.t==="m"?{...x,t:"pin"}:x;}
  if(/(耐震|補強|金具)/.test(z))return none;
  if(/(k形|メカ|特殊押輪|異種管)/.test(z)&&!/(gx|ns)/.test(z))return many(/メカニカル継手/);
  if(/既設管.*(連絡|接続|切替)|連絡工/.test(z))return many(/既設管連絡/);
  if(/異形管/.test(z))return many(/｜異形管｜/);
  if(/(継手|接合|融着)/.test(z))return grp("継手");
  if(/(管切断|切断面|切口|端面(補修|塗)|補修塗料)/.test(z)||(/切管/.test(z)&&/(加工|直角|面取|塗)/.test(z)))return many(/^その他｜切管｜/);
  if(/温度/.test(z)&&!/(路盤|舗装工)/.test(a))return many(/温度測定（到着/);
  if(/残土|(発生土|土砂).*(搬出|処分|運搬)/.test(z))return many(/｜残土｜運搬/);
  if(/(廃棄物|産廃|as塊|アスファルト塊|アスファルト殻)/.test(z))return many(/｜廃棄物｜運搬/);
  if(/他埋設/.test(z))return many(/他埋設管/);
  if(/既設管/.test(z))return many(/｜既設管｜/);
  if(/(井戸|架空線|家屋|現状)/.test(z))return many(/着工前の現状/);
  if(/(創意|高度技術|社会性)/.test(z))return many(/創意工夫/);
  if(/環境/.test(z))return many(/現場の環境/);
  if(/(被災|災害|事故|補償|被害)/.test(z))return many(/事故・災害/);
  if(/(締固め試験|密度|塩化物|空気量|水量|スランプ|圧縮強度)/.test(z))return many(/｜試験｜/);
  if(/防護コンクリ/.test(z))return many(/防護コンクリ/);
  if(/床(均|なら)/.test(z))return main(/^床均し/);
  if(/明示テープ/.test(z))return main(/^明示テープ/);
  if(/(表示|標識|埋設)(テープ|シート)/.test(z))return main(/^表示シート/);
  if(/(占用|オフセット)/.test(z))return main(/^占用位置/);
  if(/スリーブ/.test(z))return main(/スリーブ/);
  if(/(基礎砂|敷砂)/.test(z))return main(/^基礎砂/);
  if(/(保護砂|砂埋|砂巻|埋戻砂)/.test(z))return main(/^砂埋戻し$/);
  if(/(発生土|砕石埋)/.test(z))return main(/^発生土埋戻し/);
  if(/(舗装(こわし|切断|版|撤去)|as(切断|剥)|剥ぎ取り)/.test(z))return main(/^舗装切断/,/^As剥ぎ取り/);
  if(/舗装/.test(a))return main(/^舗装$/,...(/路盤/.test(b)?[/^路盤砕石/]:[]),...(/乳剤/.test(b)?[/^乳剤/]:[]));
  if(/路盤/.test(z))return main(/^路盤砕石/);
  if(/掘削/.test(z))return main(/^掘削$/,...(/検測/.test(a)?[]:[/^掘削状況/]));
  if(/(土被|管布設|配管|布設工)/.test(z))return main(/^管布設$/);
  return none;
}
// 計画の数・撮った数・まだの所。goal＝比べる数（計画書の数。空の時、測点ごとの物は測点の数）。mid＝途中の箇所の数
function planTally(rows,ctx){
  const cnt=(p,st)=>{const l=((p&&p.photos)||{})[st.id];return Array.isArray(l)?l.length:0;};
  const out=(rows||[]).map(r=>{const at=planAt(r,ctx);const n=Number(planNum(r.n))||null;const o={...r,at,n,goal:n,got:null,mid:0,miss:[],ok:null,pts:null};
    if(!at||at.t==="off"||at.t==="add")return{...o,goal:null};
    const each=(list,ss)=>{o.got=0;list.forEach(p=>{const c=ss.filter(st=>cnt(p,st)>0).length;if(ss.length&&c===ss.length)o.got++;else{if(c)o.mid++;const st=ss.find(x=>!cnt(p,x));o.miss.push({t:p.name,part:c>0,uid:p.uid,sid:st?String(st.id):""});}});};
    if(at.t==="al"){const l=ctx.alb?ctx.alb.rows:[],dn=(x)=>x[at.phase].length>0;o.pts=ctx.alb?ctx.alb.n:0;
      // 測点でない位置（自分で足した「終点」など）は、測点の数が計画より少ない分だけ数える（まだの測点があるのに、そろった事にならないように）
      o.got=l.filter(x=>x.uid&&dn(x)).length+Math.min(l.filter(x=>!x.uid&&dn(x)).length,Math.max(0,(n||0)-o.pts));o.miss=l.filter(x=>x.uid&&!dn(x)).map(x=>({t:x.name,uid:x.uid,sid:""}));}
    else if(at.t==="pt"){each(ctx.pts||[],at.steps);o.pts=(ctx.pts||[]).length;}
    else if(at.t==="g"||at.t==="k"){const need=at.steps.filter(x=>!x.opt&&!x.free);each(at.g.recs||[],need.length?need:at.steps);if(o.goal===null)o.goal=(at.g.recs||[]).length||null;}
    else if(at.t==="lay"){const l=at.steps.map(st=>[st,(at.g.recs||[]).some(p=>cnt(p,st)>0)]);o.got=l.filter(x=>x[1]).length;const p=(at.g.recs||[])[0];o.miss=l.filter(x=>!x[1]).map(([st])=>({t:st.title||st.name,uid:p?p.uid:null,sid:String(st.id)}));if(o.goal===null)o.goal=l.length;}
    else{o.got=(at.g.recs||[]).reduce((s,p)=>s+cnt(p,at.steps[0]),0);
      if(at.t==="pin")(ctx.gs||[]).filter(g=>g.n==="給水管").forEach(g=>g.recs.forEach(p=>g.steps.forEach(st=>(stepSpec(st)||[]).forEach(f=>{if(/マーカーピン/.test(f.k)&&cnt(p,st)>0)o.got+=qNum((p.measured||{})[`${st.id}_f_${f.k}`])||0;}))));}
    if(o.goal===null&&o.pts!==null)o.goal=o.pts||null;
    o.ok=o.goal===null?null:o.got>=o.goal;return o;});
  // 同じ項目で数える行が2つ以上ある時（安全訓練と新規入場者教育など）は、上の行から順に割り当てる（1枚で2行がそろった事にならないように）
  const by=new Map();out.forEach(x=>{if(x.at&&(x.at.t==="m"||x.at.t==="pin"))by.set(x.at.steps[0].id,[...(by.get(x.at.steps[0].id)||[]),x]);});
  by.forEach(l=>{const g=l.filter(x=>x.goal!==null);if(g.length<2)return;let rem=g[0].got;g.forEach((x,i)=>{x.got=i===g.length-1?rem:Math.min(rem,x.goal);rem-=x.got;x.ok=x.got>=x.goal;});});
  return out;
}
// テンプレのリストに入れ替える時、名前を変えた項目の写真・日付・数字を今の項目へ移し、区画の条件に移した数字を写す（v2.2.1）。
// 消すものは無い（移すだけ）。前の名前の項目が今のリストにもある時・移す先がリストに無い時は触らない。条件に値が入っている時は上書きしない
function kkMigrate(points,tpl){
  const rn=(tpl&&tpl.renamed)||[],mv=(tpl&&tpl.moved)||[];if(!rn.length&&!mv.length)return points;
  const items=(tpl&&Array.isArray(tpl.items))?tpl.items:[];const ids=new Set(mergeSteps([],items).map(x=>String(x.id)));
  const declared=new Set();kkConfig(items).common.forEach(g=>g.fields.forEach(f=>declared.add(f.k)));
  const empty=(v)=>v===undefined||v===null||String(v).trim()==="";
  let any=false;
  const out=(points||[]).map(pt=>{if(!pt)return pt;const ph={...(pt.photos||{})},ms={...(pt.measured||{})},ds={...(pt.dates||{})};let ch=false;
    rn.forEach(([a,b])=>{const oa="p:"+a,nb="p:"+b;if(ids.has(oa)||!ids.has(nb))return;
      if(Array.isArray(ph[oa])&&ph[oa].length){const cur=Array.isArray(ph[nb])?ph[nb]:[];const have=new Set(cur.map(x=>x&&x.id).filter(Boolean));let all=[...ph[oa].filter(x=>x&&!(x.id&&have.has(x.id))),...cur];
        const tk=(x)=>(x&&x.date&&x.time)?`${x.date} ${x.time}`:"";   // 撮った順（見開きは最後の1枚を使う）。日付・時刻の無い写真が混じる時は並べ替えない
        if(cur.length&&all.length>1&&all.every(x=>tk(x)))all=all.map((x,i)=>[x,i]).sort((p,q)=>tk(p[0])<tk(q[0])?-1:tk(p[0])>tk(q[0])?1:p[1]-q[1]).map(p=>p[0]);
        ph[nb]=all;delete ph[oa];ch=true;}
      if(ds[oa]!==undefined){if(empty(ds[nb]))ds[nb]=ds[oa];delete ds[oa];ch=true;}
      Object.keys(ms).forEach(k=>{if(!k.startsWith(oa+"_f_"))return;const nk=nb+k.slice(oa.length);if(empty(ms[nk]))ms[nk]=ms[k];delete ms[k];ch=true;});});
    mv.forEach(([item,field,com])=>{if(!declared.has(com))return;const v=ms[`p:${item}_f_${field}`];if(empty(v)||!empty(ms["k:"+com]))return;ms["k:"+com]=v;ch=true;});
    if(!ch)return pt;any=true;return{...pt,photos:ph,measured:ms,dates:ds};});
  return any?out:points;
}
function getDefaults(steps){const d={};steps.forEach(s=>{if(s.tKey&&s.tDef)d[s.tKey]=s.tDef;});if(steps.some(s=>s.inputs?.includes("ta")))d.ta=40;return d;}
function getOD(p,d){return(p==="DCIP"?OD_DCIP:p==="HPPE"?OD_HPPE:{})[d]||0;}
function getDias(p){return p==="DCIP"?DIAS_DCIP:p==="HPPE"?DIAS_HPPE:[];}
function calcH0(p,D,d){const od=getOD(p,d);return p==="HPPE"?D+od+100:D+od;}
const FM={H:{label:"深さ",minus:30,plus:30},B:{label:"幅",minus:50,plus:null},Ba:{label:"舗装幅",minus:25,plus:null},D:{label:"埋設深",minus:30,plus:30},D2:{label:"埋設深②",minus:30,plus:30},ta:{label:"舗装厚",minus:7,plus:null},t0:{label:"基礎砂",minus:30,plus:30},t1:{label:"保護砂",minus:30,plus:30},t2:{label:"発生土",minus:30,plus:30},t3:{label:"発生土",minus:30,plus:30},t4:{label:"発生土",minus:30,plus:30},t5:{label:"路盤",minus:30,plus:30},t6:{label:"路盤",minus:30,plus:30},t7:{label:"路盤",minus:30,plus:30},A:{label:"弁芯距離",minus:null,plus:25},Hs:{label:"シート",minus:30,plus:30},Dm:{label:"マーカー",minus:30,plus:30}};
const APP_VERSION="2.8.2";
const PL={DCIP:"DCIP(GX)",HPPE:"HPPE",SHIKIRI:"仕切弁筐"};
// キーワード判定（URLの ?ky=shinano でも解除。一度解除した端末は記憶）
function kwOk(v){const t=String(v||"").trim();return t.toLowerCase()==="shinano"||t==="信濃";}
function initialLocked(){try{const q=new URLSearchParams(window.location.search);for(const [k,v] of q.entries()){if(["ky","key"].includes(k.toLowerCase())&&kwOk(v)){try{localStorage.setItem("dekigata_unlocked","1");}catch(e){}return false;}}if(localStorage.getItem("dekigata_unlocked")==="1")return false;}catch(e){}return true;}
function nextPointName(points){const nums=(points||[]).map(p=>{const m=String(p&&p.name||"").match(/^No\.?\s*(\d+)/i);return m?Number(m[1]):null;}).filter(n=>n!==null);return `No.${nums.length?Math.max(...nums)+1:0}`;}
function pipeText(pipeType,dia,pipe2){if(!pipe2)return`${PL[pipeType]} φ${dia}`;const t2=pipe2.pipeType||pipeType;if(t2===pipeType&&Number(pipe2.diameter)===Number(dia))return`${PL[pipeType]} φ${dia}×2条`;return`${PL[pipeType]}φ${dia}+${PL[t2]}φ${pipe2.diameter}`;}
const DIM_LABELS=["深さ","幅","厚さ","延長","高さ","径"];
const ZONE_A=["t1","t2","t3","t4"],ZONE_B=["t5","t6","t7"];
// 状況写真の記入項目（項目名の部分一致で決定。該当なし=null→汎用チップ、fields空=📷のみ）
const MACHINE_OPTS=["0.1㎥","0.14㎥","0.2㎥","0.25㎥"];
const PHOTO_FIELDS=[
  {match:"剥ぎ取り",fields:[]},
  {match:"掘削状況",fields:[{k:"機械",t:"choice",o:MACHINE_OPTS}]},
  {match:"路盤厚",fields:[{k:"As厚",t:"num",u:"mm"},{k:"路盤厚",t:"num",u:"mm"},{k:"合計",t:"sum",of:["As厚","路盤厚"],u:"mm"}]},
  {match:"管布設",fields:[{k:"管径",t:"auto"},{k:"トルク",t:"choice",o:["60N·m","100N·m","直管"]}]},
  {match:"発生土転圧",fields:[{k:"層",t:"choice",o:["①","②","③"]}]},
  {match:"砕石転圧",fields:[{k:"層",t:"choice",o:["①","②"]}]},
  {match:"舗装切断",fields:[]},{match:"積込",fields:[]},{match:"床均し",fields:[]},{match:"明示テープ",fields:[]},
  {match:"ポリスリーブ",fields:[]},{match:"砂埋戻し転圧",fields:[]},{match:"乳剤",fields:[]},{match:"舗装完了",fields:[]},{match:"表示シート",fields:[]},
];
function photoSpec(name){const n=String(name||"");if(/転圧/.test(n)&&/[①②③④⑤]/.test(n))return[];const hit=PHOTO_FIELDS.find(p=>n.includes(p.match));return hit?hit.fields:null;}
// キャンバス用の文字折り返し（日本語は1文字単位）。maxLinesを超えたら末尾を…に
function wrapCanvas(ctx,text,maxW,maxLines){
  const chars=Array.from(String(text||""));const out=[];let buf="";let i=0;
  for(;i<chars.length;i++){const ch=chars[i];
    if(buf&&ctx.measureText(buf+ch).width>maxW){out.push(buf);buf="";if(out.length===maxLines)break;}
    buf+=ch;}
  if(out.length<maxLines){if(buf||!out.length)out.push(buf);}
  else if(i<chars.length){let last=out[maxLines-1];while(last.length&&ctx.measureText(last+"…").width>maxW)last=last.slice(0,-1);out[maxLines-1]=last+"…";}
  return out;
}
// v2.4.1 自由に書いた内容：最後の行に1〜2文字だけ残る時は、前の行から少し送る
function tailLine(vl){const n=vl.length;if(n<2)return vl;const a=vl[n-2],b=vl[n-1];if(b.length>2||a.length<7||b.includes("…"))return vl;const k=4-b.length,o=[...vl];o[n-2]=a.slice(0,-k);o[n-1]=a.slice(-k)+b;return o;}
// 工事名向け: 「年度」「地区」「工事」などの切れ目で、なるべく左右均等に2行へ
function breakLines(ctx,text,maxW,maxLines){
  const t=String(text||"");
  if(ctx.measureText(t).width<=maxW)return[t];
  if(maxLines>=2){
    const toks=["年度","地区","工区","工事","線"];const cands=new Set();
    toks.forEach(k=>{let i=t.indexOf(k);while(i>=0){cands.add(i+k.length);i=t.indexOf(k,i+1);}});
    let best=null;
    [...cands].filter(c=>c>0&&c<t.length).forEach(c=>{const a=t.slice(0,c),b=t.slice(c);if(ctx.measureText(a).width<=maxW&&ctx.measureText(b).width<=maxW){const sc=Math.abs(a.length-b.length);if(!best||sc<best.sc)best={sc,lines:[a,b]};}});
    if(best)return best.lines;
  }
  return wrapCanvas(ctx,t,maxW,maxLines);
}
function sumField(f,get){const vs=(f.of||[]).map(k=>get(k));if(!vs.length||!vs.every(v=>v!==undefined&&v!==null&&String(v).trim()!==""&&!isNaN(Number(v))))return null;return Math.round(vs.reduce((a,v)=>a+Number(v),0)*10)/10;}
function fieldPairs(spec,get,autoVal){return (spec||[]).map(f=>{if(f.t==="fix")return f.v?[f.k,f.v]:null;if(f.t==="ref"){const rv=autoVal?autoVal(f.k):"";return rv?[f.k,rv]:null;}if(f.t==="auto")return[f.k,autoVal(f.k)];if(f.t==="sum"){const sm=sumField(f,get);return sm===null?null:[f.k,`${sm}${f.u||""}`];}const v=get(f.k);return(v!==undefined&&v!==null&&String(v).trim()!=="")?[f.k,`${v}${f.u||""}`]:null;}).filter(Boolean);}
// 測点の実測D①（主管）。埋戻し以降の設計H起点に使う（未入力ならnull→設計D起点）
function measuredD(steps,measured){const ps=steps.find(s=>s.inputs.includes("D"));if(!ps||!measured)return null;const v=measured[`${ps.id}_D`];if(v===undefined||v===""||isNaN(Number(v)))return null;return Number(v);}
// t自動計算: 前工程H（最初は実測D）− 今工程H
function calcTm(step,steps,meas){if(!step||!step.tKey||step.prevRef===null||step.prevRef===undefined||!meas)return null;let pv;if(step.prevRef==="D"){const ds=steps.find(s=>s.inputs.includes("D"));pv=ds?meas[`${ds.id}_D`]:null;}else pv=meas[`${step.prevRef}_H`];const ch=meas[`${step.id}_H`];if(pv===undefined||pv===null||pv===""||ch===undefined||ch===null||ch==="")return null;return Number(pv)-Number(ch);}
// Hs/Dm 自動計算: シート・ピンは発生土①天端 → Dm=そのH, Hs=実測D①−H
function autoExtra(ex,step,steps,meas){if(!ex||!step||!meas)return null;const h=meas[`${step.id}_H`];if(h===undefined||h===""||isNaN(Number(h)))return null;if(ex.key==="Dm")return Math.round(Number(h));if(ex.key==="Hs"){const dm=measuredD(steps,meas);if(dm===null)return null;return Math.round(dm-Number(h));}const v=meas[`${step.id}_${ex.key}`];return(v===undefined||v==="")?null:Number(v);}
// 設計H（全画面・黒板・PDF共通）
//  掘削=H0／基礎砂=H0−t0
//  砂（管のすぐ上の層）=実測D①(未入力なら設計D)−t1
//  発生土①から上=設計Dから測った標準のH（v2.1.8〜：土被りのズレは発生土①の厚さで吸収 → シート・ピンはいつもの深さ）
//  路盤砕石=地表基準：舗装厚ta＋その上に残る路盤厚（最終の路盤＝舗装厚）
//  発生土の最終層=舗装厚＋路盤全厚（砕石ゾーンへの引き渡し）
function isRobanStep(s){return !!(s&&s.tKey&&String(s.name||"").includes("路盤"));}
function surfaceRefKind(step,steps){if(!step||!step.tKey)return null;const robans=steps.filter(isRobanStep);if(!robans.length)return null;const ri=robans.findIndex(x=>x.id===step.id);if(ri>=0)return ri===robans.length-1?"ta":"ta+roban";const fills=steps.filter(x=>x.tKey&&x.tKey!=="t0"&&!isRobanStep(x));if(fills.length&&fills[fills.length-1].id===step.id)return "handoff";return null;}
function designHFor(step,steps,design,H0,D,measured,surfaceType){
  if(!step)return null;
  if(step.id===1)return H0;
  const bs=steps.find(x=>x.tKey==="t0");if(bs&&step.id===bs.id)return H0-(Number(design.t0)||0);
  const taD=surfaceType==="gravel"?0:(Number(design.ta)||40);
  const robans=steps.filter(isRobanStep);
  const kind=surfaceRefKind(step,steps);
  if(kind==="ta"||kind==="ta+roban"){const ri=robans.findIndex(x=>x.id===step.id);return Math.round(taD+robans.slice(ri+1).reduce((acc,x)=>acc+(Number(design[x.tKey])||0),0));}
  if(kind==="handoff")return Math.round(taD+robans.reduce((acc,x)=>acc+(Number(design[x.tKey])||0),0));
  const dm=measuredD(steps,measured);
  const sand=sandStepOf(steps);
  const sandTop=sand?(dm!==null?dm:D)-(Number(design[sand.tKey])||0):null;
  if(sand&&step.id===sand.id)return Math.round(sandTop);
  let h=D;let ap=false;
  for(const x of steps){if(x.inputs.includes("D")){ap=true;continue;}if(!ap)continue;if(typeof x.id==="number"&&typeof step.id==="number"&&x.id>step.id)break;if(x.tKey&&x.tKey!=="t0"&&design[x.tKey])h-=Number(design[x.tKey]);}
  // 一応：土被りがかなり浅くて砂の天端が標準のHより浅くなる時は、厚さがマイナスにならないよう砂の天端に合わせる
  if(sandTop!==null&&h>sandTop)h=sandTop;
  return Math.round(h);
}
// 砂（管のすぐ上の層＝実測Dから測る層）
function sandStepOf(steps){return (steps||[]).find(x=>x&&x.prevRef==="D"&&x.tKey)||null;}
// 土被りのズレを吸収する層（砂の次の層＝発生土①）
function absorbStepOf(steps){const sd=sandStepOf(steps);if(!sd)return null;return (steps||[]).find(x=>x&&x.tKey&&x.prevRef===sd.id&&!isRobanStep(x))||null;}
function judge(e,f,m){const meta=m||FM[f];if(!meta||e===null||isNaN(e))return null;if(meta.minus!==null&&e<-meta.minus)return"×";if(meta.plus!==null&&e>meta.plus)return"×";return"○";}
// ═══ 狙いH（v2.1.8）═══
// 層ごとに「ここに仕上げれば全部○」になるHの範囲を出す。満たす条件：
//  H（設計H±30）／厚さt（前の層の実測H、砂は実測D①からの厚さ±30）／シートHs（実測D①−H＝300±30）／ピンDm（H＝700±30）／
//  最後の路盤は舗装厚の下限（舗装厚≒最後の路盤のH）
// 前から：実測済みの層はその値から、まだの層は前の層の範囲から順に計算する
// 後ろから：次の層に余裕（WIN_NARROW）が残るように、手前の層の狙いを絞る（砂を厚くしすぎて発生土①が窮屈になる、などを先に防ぐ）
const WIN_NARROW=20; // 狙いの幅がこれ未満なら「余裕が少ない」
function planWindows(steps,design,H0,D,measured,surfaceType){
  const meas=measured||{};
  const num=(v)=>(v===undefined||v===null||v===""||isNaN(Number(v)))?null:Number(v);
  const dM=measuredD(steps,meas);
  const taD=surfaceType==="gravel"?0:(Number(design.ta)||40);
  const robans=steps.filter(isRobanStep);const lastRoban=robans.length?robans[robans.length-1]:null;
  const chain=steps.filter(s=>s&&!s.photoOnly&&s.inputs&&s.inputs.includes("H"));
  const info={};
  // その層だけで決まる条件（H・ピン・シート・舗装厚）
  for(const s of chain){
    const dH=designHFor(s,steps,design,H0,D,meas,surfaceType);
    if(dH===null||dH===undefined||isNaN(dH))continue;
    let lo=dH-FM.H.minus,hi=dH+FM.H.plus;const why=["H"];
    for(const ex of (s.extra||[])){
      if(ex.key==="Dm"){lo=Math.max(lo,ex.design-ex.minus);hi=Math.min(hi,ex.design+ex.plus);why.push("Dm");}
      else if(ex.key==="Hs"&&dM!==null){lo=Math.max(lo,dM-ex.design-ex.plus);hi=Math.min(hi,dM-ex.design+ex.minus);why.push("Hs");}
    }
    if(lastRoban&&s.id===lastRoban.id&&taD>0&&FM.ta.minus!==null){lo=Math.max(lo,taD-FM.ta.minus);why.push("ta");}
    const tRaw=s.tKey?design[s.tKey]:undefined;
    const tD=(s.tKey&&s.prevRef!==null&&s.prevRef!==undefined&&tRaw!==undefined&&tRaw!==null&&tRaw!==""&&!isNaN(Number(tRaw)))?Number(tRaw):null;
    info[s.id]={dH:Math.round(dH),B:{lo,hi},why,tD,fm:(s.tKey&&FM[s.tKey])||{minus:30,plus:30},m:num(meas[`${s.id}_H`])};
  }
  // 前から（厚さtは前の層の実測、まだなら前の層の範囲から）
  const F={};
  for(const s of chain){const I=info[s.id];if(!I)continue;
    let {lo,hi}=I.B;
    if(I.tD!==null){
      let P=null;
      if(s.prevRef==="D"){if(dM!==null)P={lo:dM,hi:dM};}
      else{const pi=info[s.prevRef];if(pi)P=pi.m!==null?{lo:pi.m,hi:pi.m}:((F[s.prevRef]&&F[s.prevRef].lo<=F[s.prevRef].hi)?F[s.prevRef]:pi.B);}
      if(P){if(I.fm.plus!==null)lo=Math.max(lo,P.lo-I.tD-I.fm.plus);if(I.fm.minus!==null)hi=Math.min(hi,P.hi-I.tD+I.fm.minus);if(!I.why.includes("t"))I.why.push("t");}
    }
    F[s.id]={lo,hi};
  }
  // 後ろから（次の層が○になる余地を margin mm 以上残す）
  const back=(margin)=>{
    const G={};
    for(let i=chain.length-1;i>=0;i--){const s=chain[i];const I=info[s.id];if(!I)continue;
      let {lo,hi}=F[s.id];
      const n=chain.find(x=>x.prevRef===s.id&&info[x.id]&&info[x.id].tD!==null);
      if(n&&I.m===null){const N=info[n.id];
        if(N.m!==null){if(N.fm.minus!==null)lo=Math.max(lo,N.m+N.tD-N.fm.minus);if(N.fm.plus!==null)hi=Math.min(hi,N.m+N.tD+N.fm.plus);}
        else{const A=G[n.id];if(A&&A.lo<=A.hi){const mm=Math.min(margin,A.hi-A.lo);
          if(N.fm.minus!==null)lo=Math.max(lo,A.lo+mm+N.tD-N.fm.minus);if(N.fm.plus!==null)hi=Math.min(hi,A.hi-mm+N.tD+N.fm.plus);}}
      }
      G[s.id]={lo,hi};
    }
    return G;
  };
  const G0=back(0),G1=back(WIN_NARROW);
  const out={};
  for(const s of chain){const I=info[s.id];if(!I)continue;
    const f=F[s.id],g0=G0[s.id],g1=G1[s.id];
    const okF=Math.ceil(g0.lo)<=Math.floor(g0.hi);
    const comfy=Math.ceil(g1.lo)<=Math.floor(g1.hi);
    const pick=comfy?g1:g0;const lo=Math.ceil(pick.lo),hi=Math.floor(pick.hi);
    const room=okF?Math.floor(g0.hi)-Math.ceil(g0.lo):-1;
    out[s.id]={lo,hi,ok:okF,tight:okF&&(!comfy||room<WIN_NARROW),room,dH:I.dH,why:I.why,measured:I.m,
      ahead:okF&&(lo>Math.ceil(f.lo)||hi<Math.floor(f.hi)),own:{lo:Math.ceil(f.lo),hi:Math.floor(f.hi)}};
  }
  return out;
}
// 「あとで×になりそう」：実測を入れた層（D・H）ごとに、その後のまだ入れていない層を見て
//  範囲が無い（どう仕上げても×）→ng／範囲が狭い（WIN_NARROW未満）→warn
//  最後の路盤は、Hが○でも舗装厚の下限に届かない時（このままだと舗装で×）→ng
function laterRisks(steps,win,measured,design,surfaceType){
  const meas=measured||{};const out={};
  const has=(k)=>meas[k]!==undefined&&meas[k]!==null&&meas[k]!==""&&!isNaN(Number(meas[k]));
  const taD=surfaceType==="gravel"?0:(Number(design&&design.ta)||40);
  const robans=steps.filter(isRobanStep);const lastRoban=robans.length?robans[robans.length-1]:null;
  const pave=steps.find(s=>s&&!s.photoOnly&&s.inputs&&s.inputs.includes("ta"));
  let cause=null;
  const put=(r)=>{if(cause===null)return;const o=out[cause];if(!o||(o.kind==="warn"&&r.kind==="ng"))out[cause]=r;};
  for(const s of steps){
    if(!s||s.photoOnly||!s.inputs)continue;
    if(s.inputs.includes("D")){if(has(`${s.id}_D`))cause=s.id;continue;}
    if(!s.inputs.includes("H"))continue;
    if(has(`${s.id}_H`)){
      cause=s.id;
      if(lastRoban&&s.id===lastRoban.id&&taD>0&&pave&&(!has(`${pave.id}_ta`)||sameNum(meas[`${pave.id}_ta`],meas[`${s.id}_H`]))&&FM.ta.minus!==null){
        const h=Number(meas[`${s.id}_H`]);const need=taD-FM.ta.minus;
        if(h<need)put({kind:"ng",target:pave.id,pave:true,need,h:Math.round(h*10)/10});
      }
      continue;
    }
    const w=win[s.id];if(!w||cause===null)continue;
    if(!w.ok)put({kind:"ng",target:s.id,lo:w.lo,hi:w.hi});
    else if(w.tight)put({kind:"warn",target:s.id,lo:w.lo,hi:w.hi});
  }
  return out;
}
const WHY_LABEL={H:"H",t:"厚さ",Hs:"シート",Dm:"ピン",ta:"舗装厚"};
// ═══ 舗装厚＝路盤②の仕上げ検測（v2.1.9）═══
// 舗装の厚さは後から測れないので、最後の路盤の仕上げ検測（地表から路盤天端までのH）を舗装厚にする。
// 舗装厚が空か、路盤②のHと同じ値の間は、路盤②のHを直すと舗装厚もついてくる（端で測れた時などに上書きした値は動かさない）
function paveLink(steps){const robans=(steps||[]).filter(isRobanStep);const roban=robans.length?robans[robans.length-1]:null;const pave=(steps||[]).find(s=>s&&!s.photoOnly&&s.inputs&&s.inputs.includes("ta"));return roban&&pave?{roban,pave,hKey:`${roban.id}_H`,taKey:`${pave.id}_ta`}:null;}
function sameNum(a,b){if(a===undefined||a===null||a===""||b===undefined||b===null||b==="")return false;const x=Number(a),y=Number(b);return !isNaN(x)&&!isNaN(y)&&x===y;}
function applyMeasure(measured,key,value,steps){
  const base=measured||{};const m={...base,[key]:value};
  const pl=paveLink(steps);
  if(pl&&key===pl.hKey){const ta=base[pl.taKey];if(ta===undefined||ta===null||ta===""||sameNum(ta,base[pl.hKey]))m[pl.taKey]=value;}
  return m;
}
function today(){const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;}
function nowTime(){return new Date().toLocaleTimeString("ja-JP",{hour:"2-digit",minute:"2-digit"});}

// ═══════════════════════════════════════
// PDF出力（印刷ベース）
// ═══════════════════════════════════════
// v2.2.7 写真を別の項目へ移す時（日付を直す時も）に、元写真（黒板なし）へ黒板を描き直す。
//   描き方は撮影の時（onPhotoTaken の工程の黒板）と同じ。下の3つのかたまりは onPhotoTaken からそのまま写したもの（変える時は両方）
function redrawStepBoard(img,lines,autoW,al){
  const canvas=document.createElement("canvas");
  canvas.width=img.naturalWidth||img.width;canvas.height=img.naturalHeight||img.height;
  const ctx=canvas.getContext("2d");
  ctx.drawImage(img,0,0,canvas.width,canvas.height);
  const cw=canvas.width,chh=canvas.height;
  const FF=`"Hiragino Sans","MS Gothic",sans-serif`;
  const u=Math.min(cw,chh);
  const bbW=Math.round(Math.min(cw*0.45,Math.max(cw*0.32,u*0.43)));
  const bbX=Math.round(cw*0.02);
  const pad=Math.round(bbW*0.04);
  const minBbH=Math.round(u*0.30),maxBbH=Math.round(chh*0.5);
  const fitLayout=(mk)=>{let k=1,L=mk(k);for(let it=0;it<6&&L.h>maxBbH;it++){k*=Math.max(0.6,(maxBbH/L.h)*0.98);L=mk(k);}return L;};
  const kvLayout=(k,lines,autoW)=>{
    const labelFs=Math.round(u*0.0195*k),valueFs=Math.round(u*0.0235*k),lineH=Math.round(u*0.03*k);
    let labelW=Math.round(bbW*0.22);
    if(autoW){ctx.font=`bold ${labelFs}px ${FF}`;const mw=Math.max(0,...lines.map(([lk])=>ctx.measureText(String(lk)).width));labelW=Math.round(Math.min(bbW*0.36,Math.max(bbW*0.22,mw+pad*0.8)));}
    const valX=bbX+pad+labelW;const maxW=bbX+bbW-pad-valX;
    ctx.font=`bold ${valueFs}px ${FF}`;
    const kin=(vl)=>{if(!autoW||vl.length<2)return vl;const o=[...vl];let done=false;const cut=()=>{const all=o[0]+o[1];let best=null;for(let c=2;c<=all.length-3;c++){const ch=all[c],pv=all[c-1];let a=null,b=null;if(ch===" "||ch==="　"){a=all.slice(0,c);b=all.slice(c+1);}else if(/[（(「『【〔]/.test(ch)||/[・、／\/]/.test(pv)){a=all.slice(0,c);b=all.slice(c);}if(a===null)continue;a=a.trim();b=b.trim();if(a.length<2||b.length<3||ctx.measureText(a).width>maxW||ctx.measureText(b).width>maxW)continue;const sc=Math.abs(a.length-b.length);if(!best||sc<best.sc)best={sc,a,b};}if(best){o[0]=best.a;o[1]=best.b;done=true;}};if(o.length===2&&o[1].trim().length<=2&&o[0].length>=6)cut();for(let i=1;i<o.length;i++){if(/^[）」』】〕)\]、。・]/.test(o[i])&&o[i].length<=3&&o[i-1].length>1){o[i]=o[i-1].slice(-1)+o[i];o[i-1]=o[i-1].slice(0,-1);}else if(/[（「『【〔(\[]$/.test(o[i-1])&&o[i-1].length>1){const cand=o[i-1].slice(-1)+o[i];if(ctx.measureText(cand).width<=maxW){o[i]=cand;o[i-1]=o[i-1].slice(0,-1);}}}if(!done&&o.length===2&&o[0].length>=6&&!/^[（(「『【〔\s]/.test(o[1])&&!/([・、／\/\s]|年度|地区|工区|工事|線)$/.test(o[0]))cut();if(o.length===2){const t0=o[0].replace(/\s+$/,""),t1=o[1].replace(/^\s+/,"");if(t0&&t1){o[0]=t0;o[1]=t1;}}return o;};const rows=lines.map(([kk,v])=>({k:kk,vl:(autoW&&kk==="内容"?tailLine:(x)=>x)(kin(breakLines(ctx,String(v),maxW,autoW?(kk==="工事名"?3:kk==="内容"?5:2):(kk==="工事名"||kk==="工程"||kk==="管種"||kk==="工種")?2:1)))}));
    const n=rows.reduce((acc,r)=>acc+r.vl.length,0);
    return{h:pad*2+n*lineH,draw:(top)=>{
      let ty=top+pad+Math.round(lineH*0.78);
      rows.forEach(r=>{
        ctx.font=`bold ${labelFs}px ${FF}`;ctx.fillText(r.k,bbX+pad,ty);
        ctx.font=`bold ${valueFs}px ${FF}`;
        r.vl.forEach((ln,i)=>{ctx.fillText(ln,valX,ty);ty+=(i<r.vl.length-1)?Math.round(lineH*0.88):lineH;});
      });
    }};
  };
  // v2.7.0 着手前・完成の黒板（表＋中央の大きい文字）。撮影の時（tableLayout・albumCenter）と同じ描き方。al＝{rows,phase,name}
  const albLayout=(k)=>{
    const rowH=Math.round(u*0.039*k),labelW=Math.round(bbW*0.24),fsL=Math.round(u*0.0165*k),fsV=Math.round(u*0.018*k);
    const valX=bbX+3+labelW+Math.round(pad*0.6);const maxW=bbX+bbW-3-Math.round(pad*0.6)-valX;
    ctx.font=`bold ${fsV}px ${FF}`;
    const rows=al.rows.map(([lab,v])=>{const vl=breakLines(ctx,v,maxW,2);return{lab,vl,h:vl.length>1?Math.round(rowH*1.65):rowH};});
    const rowsH=rows.reduce((acc,r)=>acc+r.h,0);const bigFs=Math.round(u*0.0405*k),cH=bigFs*2.5;
    return{h:3+rowsH+pad*2+cH,draw:(top,H)=>{
      ctx.strokeStyle="#f5f5dc";ctx.lineWidth=Math.max(1.5,bbW*0.004);let ry=top+3;
      rows.forEach(r=>{
        ctx.strokeRect(bbX+3,ry,labelW,r.h);ctx.strokeRect(bbX+3+labelW,ry,bbW-6-labelW,r.h);
        ctx.font=`bold ${fsL}px ${FF}`;ctx.fillText(r.lab,bbX+3+Math.round(labelW*0.08),ry+r.h/2+fsL*0.36);
        if(r.vl.length>1){const f2=Math.round(fsV*0.92);ctx.font=`bold ${f2}px ${FF}`;const gap=f2*1.15;const y0=ry+r.h/2-gap/2+f2*0.36;r.vl.forEach((ln,i)=>ctx.fillText(ln,valX,y0+gap*i));}
        else{ctx.font=`bold ${fsV}px ${FF}`;ctx.fillText(r.vl[0]||"",valX,ry+r.h/2+fsV*0.36);}
        ry+=r.h;});
      const y=ry+Math.max(pad,((top+H-ry)-cH)/2);ctx.textAlign="center";ctx.font=`bold ${bigFs}px ${FF}`;
      ctx.fillText(al.phase==="pre"?"着手前":"完成",bbX+bbW/2,y+bigFs);ctx.fillText(String(al.name||""),bbX+bbW/2,y+bigFs*2.25);ctx.textAlign="left";
    }};
  };
  const L=fitLayout(k=>al?albLayout(k):kvLayout(k,lines,autoW));
  const bbH=Math.max(minBbH,Math.min(maxBbH,Math.round(L.h)));
  const bbY=chh-bbH-Math.round(chh*0.02);
  ctx.fillStyle="#0a4d2e";ctx.fillRect(bbX,bbY,bbW,bbH);
  ctx.strokeStyle="#f5f5dc";ctx.lineWidth=Math.max(2,bbW*0.006);
  ctx.strokeRect(bbX+3,bbY+3,bbW-6,bbH-6);
  ctx.fillStyle="#f5f5dc";
  L.draw(bbY,bbH);
  return canvas.toDataURL("image/jpeg",0.85);
}
// v2.2.7 写真を撮った日（公共）：撮影情報の日時 → 写真ファイル名の時刻。分からなければ null
function photoDay(ph){if(!ph)return null;if(ph.exif&&ph.exif.shotAt){const t=Date.parse(ph.exif.shotAt);if(!isNaN(t))return tsDate(t);}const fm=(typeof ph.data==="string")?ph.data.match(/\.(\d{13})\.[0-9a-z]{1,8}\.jpg(?:$|\?)/):null;if(fm)return tsDate(Number(fm[1]));return null;}
function generatePDF({header,pipeType,roadType,surfaceType,design,points,steps:allSteps,dia,od,D,H0,pipe2,od2,D2,mode,kk,cover,chief}){
  mode=mode||"dekigata";
  const steps=allSteps;
  const sheetSteps=mode==="status"?allSteps:allSteps.filter(st=>!st.photoOnly);
  const tItems=[...new Set(["t1","t2","t3","t4","t5","t6",...(kk?[]:allSteps.filter(x=>!x.photoOnly&&x.tKey).map(x=>x.tKey))])].sort();   // v2.4.0
  const pave=!(surfaceType==="gravel"&&!kk);   // 砕石路面は舗装の行（Ba・ta）を出さない
  const allItems=["B",...(pave?["Ba"]:[]),"H",...tItems,...(pave?["ta"]:[]),"D",...(pipe2?["D2"]:[]),"Hs","Dm"];
  // v2.4.0 豆図の層（上から）。県道（D=1200）は発生土が4層・路盤が t6・t7。市道は今までと同じ
  const kd=roadType==="kendou";
  const zuLayers=(nR,nE)=>{const t=(k,d)=>Number(design[k])||d;const L=[...(pave?[{k:"ta",t:40,n:"AS"}]:[])];
    if(kd)L.push({k:"t7",t:t("t7",150),n:nR},{k:"t6",t:t("t6",150),n:nR},{k:"t5",t:t("t5",pave?160:200),n:nE},{k:"t4",t:t("t4",200),n:nE});
    else L.push({k:"t6",t:t("t6",150),n:nR},{k:"t5",t:t("t5",150),n:nR},{k:"t4",t:t("t4",pave?160:200),n:nE});
    L.push({k:"t3",t:t("t3",200),n:nE},{k:"t2",t:t("t2",200),n:nE},{k:"t1",t:t("t1",100),n:"保護砂"},{k:"pipe",t:od,n:""});
    if(pipeType==="HPPE")L.push({k:"t0",t:t("t0",100),n:"基礎砂"});return L;};
  const lbl=(it)=>pipe2&&it==="D"?"D①":it==="D2"?"D②":it;
  const road=ROADS.find(r=>r.key===roadType);
  const designVals={};
  allItems.forEach(it=>{
    if(it==="H")designVals[it]=H0;else if(it==="D")designVals[it]=D;else if(it==="D2")designVals[it]=D2;
    else if(it==="B")designVals[it]=design.B?Number(design.B):null;
    else if(it==="Ba")designVals[it]=design.Ba?Number(design.Ba):null;
    else if(it==="ta")designVals[it]=Number(design.ta)||40;
    else if(it==="Hs")designVals[it]=300;else if(it==="Dm")designVals[it]=700;
    else designVals[it]=design[it]?Number(design[it]):null;
  });
  const judgeItem=(it,mv)=>{if(mv===null||designVals[it]===null)return"";const err=mv-designVals[it];const meta=FM[it];if(!meta)return"";if(meta.minus!==null&&err<-meta.minus)return"×";if(meta.plus!==null&&err>meta.plus)return"×";return"○";};
  const dateFor=(pt,it)=>{const ds=pt.dates||{};let st=null;if(it==="Hs"||it==="Dm")st=steps.find(s=>s.extra&&s.extra.some(e=>e.key===it));else{st=steps.find(s=>s.tKey===it)||steps.find(s=>s.inputs.includes(it));}return(st&&ds[st.id])||pt.date||"";};
  const getMeasured=(pt,it)=>{const ts=steps.find(s=>s.tKey===it);if(ts){const tv=calcTm(ts,steps,pt.measured);return tv!==null?Math.round(tv):null;}for(const s of steps){if((s.inputs||[]).includes(it)){const v=pt.measured[`${s.id}_${it}`];return isBlank(v)?null:Number(v);}for(const ex of s.extra){if(ex.key===it){return autoExtra(ex,s,steps,pt.measured);}}}return null;};   // v2.5.0 B・H はその工程（掘削）の数字だけ。空なら空欄のまま（前は次の層の数字が入っていた）

  const css=`*{margin:0;padding:0;box-sizing:border-box}
html,body{margin:0;padding:0}
body{font-family:"Hiragino Sans","MS Gothic",sans-serif;font-size:12px;color:#000;line-height:1.3}
@media print{@page{size:A4 portrait;margin:6mm}body{margin:0}
svg{display:block}
.mid-l svg{height:auto !important;max-height:97mm !important}
.step-photo img{width:100% !important;height:100% !important;object-fit:contain !important}
.page,.step-page{transform:scale(0.97);transform-origin:top left;width:103.1%}}
.page{page-break-after:always;width:100%;display:flex;flex-direction:column;height:270mm;overflow:hidden}
table{border-collapse:collapse;width:100%}
td,th{border:0.5px solid #333;padding:3px 5px;font-size:12px;vertical-align:middle}
.lbl{background:#f5f5f0;text-align:center;font-weight:bold;font-size:11px;color:#333}
.title{font-size:20px;font-weight:bold;text-align:center;letter-spacing:6px;padding:4px 0 6px}
.seal{text-align:center;font-size:9px;color:#666;width:48px}
.seal-box{height:28px}
.mid{display:grid;grid-template-columns:58% 42%;border:0.5px solid #333;height:105mm}
.mid-l{border-right:0.5px solid #333;padding:3mm;text-align:center;display:flex;flex-direction:column;align-items:stretch;justify-content:stretch;overflow:hidden}
.mid-l svg{width:100%;height:100%;display:block;flex:1;max-height:100mm}
.mid-r{padding:6px;font-size:11px;overflow:hidden}
.mid-r table td{font-size:11px;padding:3px 5px}
.chk{border:0.5px solid #333;padding:5px 8px;font-size:11px;color:#333;margin-top:-0.5px}
.dt{flex:1;overflow:hidden}
.dt td,.dt th{font-size:12px;text-align:center;padding:4px 3px;height:auto}
.dt th{background:#f5f5f0;font-size:11px;padding:4px 3px}
.dt .no{font-weight:bold;background:#fafaf5;font-size:13px}
.dt .itm{text-align:left;padding-left:8px;color:#333;font-weight:bold;font-size:13px}
.dt .sep{border-left:1.5px solid #000}
.ok{color:#006633;font-weight:bold;font-size:15px}
.ng{color:#cc0000;font-weight:bold;font-size:15px}
.note{font-size:10px;color:#666;padding:2px 0}
.step-page{page-break-after:always;display:flex;flex-direction:column;height:270mm;overflow:hidden}
.step-hdr{font-size:14px;font-weight:bold;margin-bottom:3mm;display:flex;justify-content:space-between;padding-bottom:2mm;border-bottom:1px solid #333;flex-shrink:0}
.step-card{border:0.5px solid #333;margin-bottom:2mm;padding:2.5mm;display:grid;grid-template-columns:1.8fr 1fr;grid-template-rows:1fr auto;gap:2.5mm;flex:1;overflow:hidden;min-height:0}
.step-photo{grid-row:1/3;border:1px solid #ccc;display:flex;align-items:center;justify-content:center;font-size:12px;color:#999;background:#fafafa;overflow:hidden;position:relative}
.step-photo img{width:100%;height:100%;object-fit:contain;object-position:center;display:block;background:#fff}
.step-mz{border:0.5px solid #ddd;padding:3px;display:flex;align-items:stretch;justify-content:stretch;background:#fafafa;overflow:hidden}
.step-mz svg{width:100%;height:100%;display:block;flex:1}
.step-info{font-size:12px;display:flex;flex-direction:column;overflow:hidden}
.step-card.st{grid-template-columns:1.6fr 1fr;grid-template-rows:1fr}
.step-card.st.mr{grid-template-columns:1fr 1.6fr}
.step-card.st.mr .step-photo{grid-column:2}
.step-card.st.mr .bb{grid-column:1;grid-row:1}
.kk-cover{align-items:center}
.kk-ct{font-size:34px;font-weight:bold;letter-spacing:12px;margin-top:58mm}
.kk-cs{font-size:16px;margin-top:6mm}
.kk-ctb{width:150mm;margin-top:30mm}
.kk-ctb td{font-size:14px;padding:9px 12px}
.kk-ctb td.lbl{width:36mm;font-size:13px}
.kk-cc{margin-top:auto;margin-bottom:14mm;font-size:15px}
.kk-blank{align-items:center;justify-content:flex-end}
.kk-blank-note{font-size:10px;color:#bbb;margin-bottom:4mm}
.bb{border:1px solid #333;padding:4px 6px;font-size:12px;display:flex;flex-direction:column;gap:0;overflow:hidden;background:#fff}
.bb .bt{font-weight:bold;font-size:13px;border-bottom:1px solid #333;padding-bottom:2px;margin-bottom:3px}
.bb .br{display:grid;grid-template-columns:52px 1fr;border-bottom:0.4px solid #ccc;padding:2px 0;font-size:12px;line-height:1.3}
.bb .br .k{color:#555}.bb .br .v{font-weight:bold}
.step-info table td{font-size:11px;padding:2px 4px}
.step-info table th{font-size:10px;padding:2px 4px}
.step-title{font-weight:bold;font-size:12px;margin-bottom:2mm;padding-bottom:1mm;border-bottom:1px solid #ddd}
.ftr{font-size:10px;color:#666;display:flex;justify-content:space-between;margin-top:2mm;padding-top:2mm;border-top:0.5px solid #ccc;flex-shrink:0}
/* v2.2.3 区画の工事写真：紙の下まで使って写真を大きく。A4の刷れる高さは285mm（余白6mm）。ページの箱がそれを越えると次の紙にあふれて見開きがずれるので283mm。0.97倍の縮小はここでは掛けない */
/* v2.2.6 公共の写真のページ（出来形管理写真・施工状況写真）も同じく紙の下まで使う（.pubdoc） */
.kkdoc .step-page,.pubdoc .step-page{height:283mm;transform:none;width:100%;padding-right:0.5mm}
.kkdoc .step-hdr,.pubdoc .step-hdr{margin-bottom:1.5mm;padding-bottom:1mm}
.kkdoc .step-card,.pubdoc .step-card{margin-bottom:1.5mm;padding:1.5mm;gap:2mm}
.kkdoc .step-card.st{grid-template-columns:1.75fr 1fr}
.kkdoc .step-card.st.mr{grid-template-columns:1fr 1.75fr}
.kkdoc .ftr,.pubdoc .ftr{margin-top:0;padding-top:1mm}
.kk-fill{flex:1;min-height:0;margin-bottom:1.5mm;padding:1.5mm;border:0.5px solid transparent}
/* v2.2.9 検査記録表。この紙は表の行の高さが端末の字体で変わる（ヒラギノは高く、MSゴシックは低い）。高い字体だと一番下のDmの行と会社名が切れるので、行の高さを決めておく */
.page table{line-height:1.25}
.page .mid{height:92mm}
/* v2.2.9 検査記録表を1測点1枚にした時（その測点の写真の表紙） */
.page.rec1{height:283mm;transform:none;width:100%;padding-right:0.5mm}
.rec1 .mid-r th{white-space:nowrap}
.rec1-h{position:relative}
.rec1-h .title{font-size:24px;padding:6px 0 12px}
.rec1-pt{position:absolute;right:0;top:0;border:1.5px solid #000;padding:3px 14px;font-size:22px;font-weight:bold;line-height:1.3}
.rec1-pt span{font-size:12px;margin-right:10px;vertical-align:2px}
.rec1 .seal{width:64px}
.rec1 .seal-box{height:44px}
.rec1 .mid{height:82mm}
.rec1 .dt td,.rec1 .dt th{font-size:14px;padding:4px}
.rec1 .dt .no{font-size:16px}
.rec1 .dt .itm{font-size:15px;padding-left:16px}
.rec1 .dt .ok,.rec1 .dt .ng{font-size:16px}
/* v2.3.0 判定＝自社検証（○）と担当者確認（空の枠）。主任技術者の欄に名前と印 */
.dt th.sub{font-size:9px;padding:2px 1px}
.rec1 .dt th.sub{font-size:12px;padding:3px 2px}
.chief{display:flex;align-items:center;justify-content:space-between;gap:3px;height:9.5mm}
.chief b{font-weight:normal;font-size:11px;white-space:nowrap}
.chief img{width:9mm;height:9mm;object-fit:contain;display:block;flex-shrink:0}
.chief i{font-style:normal;font-size:10px;color:#999;padding-right:4px}
.rec1 .chief{height:10.5mm;padding:0 4px}
.rec1 .chief b{font-size:15px}
.rec1 .chief img{width:10mm;height:10mm}`;
  const valveCss=kk&&kk.valve?`
.page.vrec{height:283mm;transform:none;width:100%;padding-right:0.5mm}
.vrec .mid{height:60mm}
.vrec .mid-l{padding:2mm}
.vrec .mid-l svg{max-height:53mm !important}
.vrec .mid-r th{white-space:nowrap}
.vrec .mid-r .note{font-size:10.5px;color:#333;line-height:1.45;padding:1px 0 1px 1em;text-indent:-1em}
.vrec .vt{flex:none}
.vrec .vt td{height:var(--rh);padding:1px 4px;font-size:14px;line-height:1.2}
.vrec .vt th{font-size:12px;padding:3px 2px;line-height:1.3}
.vrec .vt th small{display:block;font-weight:normal;font-size:10.5px;color:#333}
.vrec .vt .nm{font-weight:bold;font-size:16px;background:#fafaf5}
.vrec .vt .pl{text-align:left;font-size:12px}
.vrec .vt .ph{font-size:12.5px}
.vrec .vt .dt1{font-size:12px;white-space:nowrap}
.vrec .vt .sep2{border-left:1.5px solid #000}`:"";   // v2.6.0 弁函設置工の検査記録表（1か所1行）

  let html=`<html><head><meta charset="utf-8"><title>${kk&&kk.file?htmlEsc(kk.file):kk&&kk.book?htmlEsc(`工事写真_${String(kk.book.no).padStart(2,"0")}${kk.book.title}_${header.projectName||""}`):kk?htmlEsc(`工事写真_${header.projectName||""}${(kk.only!==undefined&&kk.only!==null&&points[kk.only])?`_${points[kk.only].name}`:""}${kk.title?`_${kk.title}`:""}`):`出来形_${header.projectName||""}`}</title><style>${css}${valveCss}</style></head><body>`;

  // v2.2.9 表紙を付ける時の出来形PDF：検査記録表を1測点1枚にして、その測点の写真の表紙にする。表紙を付けない時は、2測点ずつの検査記録表を先にまとめて出す
  const recOne=mode==="dekigata"&&!kk&&!!cover;
  // v2.3.0 主任技術者：名前と印（印はこの端末に入れてある画像。無ければ「印」の字だけ）。名前が無ければ今まで通り空欄
  const chiefCell=(chief&&chief.name)?`<div class="chief"><b>${htmlEsc(chief.name)}</b>${chief.seal?`<img src="${htmlEsc(chief.seal)}" alt="印"/>`:"<i>印</i>"}</div>`:"";
  // v2.3.0 検査記録表の表：判定を 自社検証（○×は自動）と 担当者確認（空の枠）に分ける
  const recW=recOne?[13,12,12,11,17,12,23]:[6.5,6.5,6.5,6,11,5.5,8];
  const recTh=(sep)=>["測点","設計","検測","誤差","日付"].map((t,i)=>`<th rowspan="2"${sep&&!i?' class="sep"':""} style="width:${recW[i]}%">${t}</th>`).join("")+`<th colspan="2">判定</th>`;
  const recSub=`<th class="sub" style="width:${recW[5]}%">自社検証</th><th class="sub" style="width:${recW[6]}%">担当者確認</th>`;
  const recPage=(ptL,ptR,no,total)=>{
    let html=recOne?`<div class="page rec1"><div class="rec1-h"><div class="title">検 査 記 録 表</div><div class="rec1-pt"><span>測点</span>${htmlEsc(ptL.name||"")}</div></div>`:`<div class="page"><div class="title">検 査 記 録 表</div>`;
    html+=`<table><tr><td class="lbl" style="width:60px">工 事 名</td><td colspan="4">${header.projectName||""}</td>`;
    html+=`<td class="seal">総括監督員<div class="seal-box"></div></td><td class="seal">主任監督員<div class="seal-box"></div></td><td class="seal">監督員<div class="seal-box"></div></td></tr>`;
    html+=`<tr><td class="lbl">工事箇所</td><td colspan="7">${header.location||""}</td></tr>`;
    html+=`<tr><td class="lbl">工　　種</td><td colspan="7">配管工</td></tr>`;
    html+=`<tr><td class="lbl">種　　別</td><td colspan="4">${pipeText(pipeType,dia,pipe2)}</td><td class="lbl" style="font-size:${recOne?10:6}px">主任技術者</td><td colspan="2">${chiefCell}</td></tr></table>`;

    // SVG豆図生成
    const ls=zuLayers("路盤(RC40-0)","発生土埋戻");
    const totalT=ls.reduce((s,l)=>s+l.t,0);
    const svgW=260,svgH=280,mzW=160,mzH=210,mzX=50,mzY=20;
    let mzSvg=`<svg viewBox="0 0 ${svgW} ${svgH}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">`;
    mzSvg+=`<rect x="${mzX}" y="${mzY}" width="${mzW}" height="${mzH}" fill="none" stroke="#333" stroke-width="0.8"/>`;
    let yy=mzY,pipeY=0,pipeLh=0,bt23=0,pinY=0;
    ls.forEach(l=>{
      const lh=mzH*(l.t/totalT);
      mzSvg+=`<rect x="${mzX}" y="${yy}" width="${mzW}" height="${lh}" fill="none" stroke="#bbb" stroke-width="0.3"/>`;
      if(l.k==="pipe"){pipeY=yy;pipeLh=lh;}
      else if(lh>6){mzSvg+=`<text x="${mzX+mzW/2}" y="${yy+lh/2+3}" text-anchor="middle" fill="#333" font-size="11" font-family="sans-serif">${l.n}</text>`;mzSvg+=`<text x="${mzX+5}" y="${yy+lh/2+3}" fill="#888" font-size="10" font-weight="bold" font-family="sans-serif">${l.k}</text>`;}
      if(l.k==="t3")bt23=yy+lh;if(l.k===(kd?"t4":"t3"))pinY=yy+lh;
      yy+=lh;
    });
    const pr=pipeLh/2,pcx=mzX+mzW/2,pcy=pipeY+pipeLh/2;
    let shL=pcx-pr,shR=pcx+pr;
    if(pipe2&&od2){
      const r2=pr*(od2/od);const gap=pr*0.3;const tw=pr*2+gap+r2*2;
      const cx1=pcx-tw/2+pr;const cx2=cx1+pr+gap+r2;const cy2=pipeY+pipeLh-r2;
      mzSvg+=`<circle cx="${cx1}" cy="${pcy}" r="${pr}" fill="none" stroke="#333" stroke-width="0.8"/>`;
      mzSvg+=`<text x="${cx1}" y="${pcy+3}" text-anchor="middle" fill="#555" font-size="8" font-weight="bold" font-family="sans-serif">φ${dia}</text>`;
      mzSvg+=`<circle cx="${cx2}" cy="${cy2}" r="${r2}" fill="none" stroke="#333" stroke-width="0.8"/>`;
      mzSvg+=`<text x="${cx2}" y="${cy2+3}" text-anchor="middle" fill="#555" font-size="8" font-weight="bold" font-family="sans-serif">φ${pipe2.diameter}</text>`;
      shL=cx1-pr;shR=cx2+r2;
    }else{
      mzSvg+=`<circle cx="${pcx}" cy="${pcy}" r="${pr}" fill="none" stroke="#333" stroke-width="0.8"/>`;
      mzSvg+=`<text x="${od<130?pcx+pr+4:pcx}" y="${pcy+(od<130?4:3)}" text-anchor="${od<130?"start":"middle"}" fill="#555" font-size="11" font-weight="bold" font-family="sans-serif">φ${dia}</text>`;
    }
    mzSvg+=`<line x1="${shL}" y1="${bt23}" x2="${shR}" y2="${bt23}" stroke="#1565C0" stroke-width="1.2"/>`;
    let zp=`M ${shL} ${bt23+1}`;
    for(let zi=0;zi<Math.floor((shR-shL)/3);zi++){const zx=shL+zi*3;zp+=` L ${zx+1.5} ${bt23+3} L ${zx+3} ${bt23+1}`;}
    mzSvg+=`<path d="${zp}" fill="none" stroke="#1565C0" stroke-width="0.4"/>`;
    mzSvg+=`<line x1="${pcx}" y1="${pinY-9}" x2="${pcx}" y2="${pinY+7}" stroke="#1565C0" stroke-width="1.2"/>`;
    mzSvg+=`<line x1="${pcx-4}" y1="${pinY-9}" x2="${pcx+4}" y2="${pinY-9}" stroke="#1565C0" stroke-width="1.5"/>`;
    mzSvg+=`<text x="${pcx}" y="${mzY-6}" text-anchor="middle" fill="#333" font-size="14" font-weight="bold" font-family="sans-serif">Ba</text>`;
    mzSvg+=`<text x="${pcx}" y="${mzY+mzH+14}" text-anchor="middle" fill="#333" font-size="14" font-weight="bold" font-family="sans-serif">B</text>`;
    const rx1=mzX+mzW+6,rx2=rx1+18,rx3=rx2+18,hsY=mzY+mzH*(700/totalT);
    const dm=(x,y1,y2,lb,c)=>{mzSvg+=`<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${c}" stroke-width="0.5"/>`;mzSvg+=`<line x1="${x-3}" y1="${y1}" x2="${x+3}" y2="${y1}" stroke="${c}" stroke-width="0.5"/>`;mzSvg+=`<line x1="${x-3}" y1="${y2}" x2="${x+3}" y2="${y2}" stroke="${c}" stroke-width="0.5"/>`;mzSvg+=`<text x="${x+2}" y="${(y1+y2)/2+4}" text-anchor="middle" fill="${c}" font-size="12" font-weight="bold" font-family="sans-serif">${lb}</text>`;};
    dm(rx1,pipeY,kd?bt23:hsY,"Hs","#E65100");
    dm(rx2,mzY,hsY,"Dm","#1565C0");
    dm(rx3,mzY,pipeY,"D","#333");
    dm(rx3+18,mzY,mzY+mzH,"H","#000");
    const lx=mzX-10;
    const dmL=(y1,y2,lb)=>{mzSvg+=`<line x1="${lx}" y1="${y1}" x2="${lx}" y2="${y2}" stroke="#555" stroke-width="0.4"/>`;mzSvg+=`<line x1="${lx-3}" y1="${y1}" x2="${lx+3}" y2="${y1}" stroke="#555" stroke-width="0.4"/>`;mzSvg+=`<line x1="${lx-3}" y1="${y2}" x2="${lx+3}" y2="${y2}" stroke="#555" stroke-width="0.4"/>`;mzSvg+=`<text x="${lx-3}" y="${(y1+y2)/2+4}" text-anchor="end" fill="#555" font-size="11" font-weight="bold" font-family="sans-serif">${lb}</text>`;};
    const taT=pave?40:0,soilT=D-taT-300;   // 市道＝660、県道＝860
    const taH=mzH*(taT/totalT);
    if(pave)dmL(mzY,mzY+taH,"40");
    const gH=mzH*(300/totalT);
    dmL(mzY+taH,mzY+taH+gH,"300");
    const sH=mzH*(soilT/totalT);
    dmL(mzY+taH+gH,mzY+taH+gH+sH,String(soilT));
    mzSvg+=`</svg>`;
    html+=`<div class="mid"><div class="mid-l"><div style="font-size:${recOne?11:7}px;color:#666;margin-bottom:2px">検測位置図</div>${mzSvg}</div>`;

    html+=`<div class="mid-r"><div style="font-weight:bold;text-align:center;margin-bottom:2px">管理基準</div>`;
    html+=`<table><tr><th>項目</th><th style="width:25px">-mm</th><th style="width:25px">+mm</th></tr>`;
    html+=`<tr><td>床付幅B</td><td>-50</td><td></td></tr><tr><td>舗装幅Ba</td><td>-25</td><td></td></tr>`;
    html+=`<tr><td>掘削深H</td><td>-30</td><td>30</td></tr><tr><td>埋戻厚tn</td><td>-30</td><td>30</td></tr>`;
    html+=`<tr><td>舗装厚ta</td><td>-7</td><td></td></tr><tr><td>埋設深D${pipe2?"①②":""}</td><td>-30</td><td>30</td></tr>`;
    html+=`<tr><td>Hs※1</td><td>-30</td><td>30</td></tr><tr><td>Dm※2</td><td>-30</td><td>30</td></tr></table>`;
    html+=`<div class="note">※1 埋設シート位置 管上0.3m</div><div class="note">※2 マーカー位置 DP=0.70m</div></div></div>`;

    html+=`<div class="chk">検測区分（いずれかに○）・段階確認　・出来形管理（段階確認以外）　・その他（　　　）</div>`;

    html+=`<table class="dt"><tr>${recTh(false)}${recOne?"":recTh(true)}</tr><tr>${recSub}${recOne?"":recSub}</tr>`;
    html+=`<tr><td class="no">${ptL.name}</td><td colspan="6"></td>`;
    if(!recOne)html+=ptR?`<td class="no sep">${ptR.name}</td><td colspan="6"></td>`:`<td class="sep" colspan="7"></td>`;
    html+=`</tr>`;
    allItems.forEach(it=>{
      const dv=designVals[it];if(dv===null)return;
      const mL=getMeasured(ptL,it);const eL=mL!==null?mL-dv:null;const jL=mL!==null?judgeItem(it,mL):"";
      html+=`<tr><td class="itm">${lbl(it)}</td><td>${dv}</td><td>${mL!==null?mL:""}</td><td>${eL!==null?(eL>0?"+":"")+eL:""}</td><td>${dateFor(ptL,it)}</td><td class="${jL==="○"?"ok":jL==="×"?"ng":""}">${jL}</td><td class="ck"></td>`;
      if(ptR){const mR=getMeasured(ptR,it);const eR=mR!==null?mR-dv:null;const jR=mR!==null?judgeItem(it,mR):"";
        html+=`<td class="itm sep">${lbl(it)}</td><td>${dv}</td><td>${mR!==null?mR:""}</td><td>${eR!==null?(eR>0?"+":"")+eR:""}</td><td>${dateFor(ptR,it)}</td><td class="${jR==="○"?"ok":jR==="×"?"ng":""}">${jR}</td><td class="ck"></td>`;
      }else if(!recOne)html+=`<td class="sep" colspan="7"></td>`;
      html+=`</tr>`;
    });
    html+=`</table><div class="ftr"><span>有限会社信濃住宅設備</span><span>${no} / ${total}</span></div></div>`;
    return html;
  };
  // v2.6.0 弁函設置工の検査記録表。1枚目は図と管理基準つきで13か所まで、2枚目からは20か所ずつ
  const valvePages=(rows)=>{const n=rows.length;const pg=[rows.slice(0,13)];for(let i=13;i<n;i+=20)pg.push(rows.slice(i,i+20));
    const la=n?rows[0].la:25,lh=n?rows[0].lh:5;const sg=(v)=>v===null?"":v>0?`+${v}`:v<0?`−${Math.abs(v)}`:"0";const jd=(j)=>`<td class="${j==="○"?"ok":j==="×"?"ng":""}">${j}</td>`;
    const F='font-family="sans-serif"',tx=(x,y,t,o)=>`<text x="${x}" y="${y}" ${F} font-size="${(o&&o.s)||11}" text-anchor="${(o&&o.a)||"middle"}" fill="${(o&&o.c)||"#333"}"${o&&o.b?' font-weight="bold"':""}>${t}</text>`;
    const ln=(x1,y1,x2,y2,c,w,d)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c||"#333"}" stroke-width="${w||0.8}"${d?` stroke-dasharray="${d}"`:""}/>`;
    const ar=(x,y,dx,dy,c)=>`<path d="M ${x} ${y} L ${x-dx*7-dy*2.6} ${y-dy*7-dx*2.6} L ${x-dx*7+dy*2.6} ${y-dy*7+dx*2.6} Z" fill="${c}"/>`;
    const A="#1565C0",H="#C2410C",cx=104,cy=112,vx=136;
    let g=`<svg viewBox="0 0 440 236" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">`;
    // 左：上から見た所（弁函の芯と、弁の頭の芯のずれ A）
    g+=tx(cx,16,"上から見た所（ふたを開けて）",{b:1})+`<circle cx="${cx}" cy="${cy}" r="70" fill="#fff" stroke="#333" stroke-width="1.4"/><circle cx="${cx}" cy="${cy}" r="61" fill="none" stroke="#999" stroke-width="0.6"/>`;
    g+=`<rect x="${vx-17}" y="${cy-17}" width="34" height="34" fill="#eee" stroke="#000" stroke-width="1.2"/>`+ln(vx-17,cy-17,vx+17,cy+17,"#000",0.6)+ln(vx-17,cy+17,vx+17,cy-17,"#000",0.6);
    g+=ln(cx-82,cy,cx+82,cy,"#666",0.7,"9 3 2 3")+ln(cx,cy-80,cx,206,"#666",0.7,"9 3 2 3")+ln(vx,cy-28,vx,206,A,0.7,"9 3 2 3");
    g+=ln(cx-22,200,cx,200,A,1)+ln(vx,200,vx+22,200,A,1)+ln(cx,200,vx,200,A,1)+ar(cx,200,1,0,A)+ar(vx,200,-1,0,A)+tx((cx+vx)/2,195,"A",{s:15,b:1,c:A});
    g+=tx(cx-5,220,"弁函の芯",{a:"end"})+tx(vx+5,220,"弁の芯",{a:"start",c:A});
    // 右：横から見た所（路面と表函の高さの差 H）
    const gy=106,ty=90,L=286,R=384;
    g+=tx(335,16,"横から見た所",{b:1});
    for(let x=222;x<L-8;x+=9)g+=ln(x+7,gy,x,gy+8,"#999",0.6);for(let x=R+4;x<402;x+=9)g+=ln(x+7,gy,x,gy+8,"#999",0.6);
    g+=ln(220,gy,L,gy,"#000",1.4)+ln(R,gy,430,gy,"#000",1.4);
    g+=`<path d="M ${L} ${ty} h 10 v 14 h 7 v 52 h 13 v 44 M ${L} ${ty} v 66 h -12 v 8 h 42" fill="none" stroke="#333" stroke-width="1.2"/><path d="M ${R} ${ty} h -10 v 14 h -7 v 52 h -13 v 44 M ${R} ${ty} v 66 h 12 v 8 h -42" fill="none" stroke="#333" stroke-width="1.2"/>`;
    g+=`<rect x="${L+10}" y="${ty}" width="${R-L-20}" height="11" fill="#ddd" stroke="#333" stroke-width="1"/>`+tx((L+R)/2,ty-8,"表函（ふた）");
    g+=ln(R+2,ty,430,ty,H,0.7)+ln(416,60,416,ty,H,1)+ln(416,gy,416,136,H,1)+ar(416,ty,0,1,H)+ar(416,gy,0,-1,H)+tx(423,78,"H",{s:15,b:1,c:H,a:"start"});
    g+=tx(220,gy-7,"路面（GL）",{a:"start"})+`</svg>`;
    const kinds=valveKinds(rows);let out="";const rh=(k,i)=>Math.max(9.4,Math.min(12,Math.floor((i?190:130)/Math.max(1,k)*10)/10));
    pg.forEach((part,i)=>{
      out+=`<div class="page rec1 vrec"><div class="rec1-h"><div class="title">検 査 記 録 表</div><div class="rec1-pt"><span>弁函</span>${n}か所</div></div>`;
      out+=`<table><tr><td class="lbl" style="width:60px">工 事 名</td><td colspan="4">${htmlEsc(header.projectName||"")}</td><td class="seal">総括監督員<div class="seal-box"></div></td><td class="seal">主任監督員<div class="seal-box"></div></td><td class="seal">監督員<div class="seal-box"></div></td></tr>`;
      out+=`<tr><td class="lbl">工事箇所</td><td colspan="7">${htmlEsc(header.location||"")}</td></tr><tr><td class="lbl">工　　種</td><td colspan="7">配管工</td></tr>`;
      out+=`<tr><td class="lbl">種　　別</td><td colspan="4">弁函設置工（${htmlEsc(kinds)}）</td><td class="lbl" style="font-size:10px">主任技術者</td><td colspan="2">${chiefCell}</td></tr></table>`;
      if(!i){out+=`<div class="mid"><div class="mid-l"><div style="font-size:11px;color:#666;margin-bottom:2px">検測位置図</div>${g}</div><div class="mid-r"><div style="font-weight:bold;text-align:center;margin-bottom:2px">管理基準</div>`;
        out+=`<table><tr><th>項目</th><th style="width:34px">-mm</th><th style="width:34px">+mm</th></tr><tr><td>弁芯と弁函芯の差 A</td><td></td><td>${la}</td></tr><tr><td>設置高さ H（GL）</td><td>-${lh}</td><td>${lh}</td></tr></table>`;
        out+=`<div class="note" style="margin-top:4px">※ 設置箇所の全てを測る</div><div class="note">※ A は、表函の口の縁から弁の頭までのすき間を、いちばん狭い所とその反対側で測った差の半分</div><div class="note">※ H は、路面との差がいちばん大きい所。高い時＋、低い時－</div><div class="note">※ 設計は A＝0、H＝GL±0。検測の値がそのまま誤差になる</div><div class="note">※ 表函の高さをネジで調節しない（上70mm・下30mmの調節ができること）</div></div></div>`;
        out+=`<div class="chk">検測区分（いずれかに○）・段階確認　・出来形管理（段階確認以外）　・その他（　　　）</div>`;}
      out+=`<table class="dt vt" style="--rh:${rh(part.length,i)}mm${i?";margin-top:3mm":""}"><tr><th rowspan="2" style="width:8%">記号</th><th rowspan="2" style="width:12%">種類・口径</th><th rowspan="2" style="width:20%">場所</th><th rowspan="2" style="width:11%">日付</th>`;
      out+=`<th colspan="2" class="sep2">弁芯と弁函芯の差 A<small>設計 0　${la}mm以内</small></th><th colspan="2" class="sep2">設置高さ H<small>設計 GL±0　±${lh}mm以内</small></th><th rowspan="2" class="sep2" style="width:17%">担当者確認</th></tr>`;
      out+=`<tr><th class="sub sep2" style="width:9%">検測 mm</th><th class="sub" style="width:7%">自社<br/>検証</th><th class="sub sep2" style="width:9%">検測 mm</th><th class="sub" style="width:7%">自社<br/>検証</th></tr>`;
      part.forEach(r=>{out+=`<tr data-v="${htmlEsc(r.name)}"><td class="nm">${htmlEsc(valveNo(r))}</td><td class="ph"${r.kind.length>6?' style="font-size:10px"':""}>${htmlEsc(r.kind)}${r.kind.length>6?" ":"<br/>"}${htmlEsc(r.dia)}</td><td class="pl"${r.place.length>22?` style="font-size:${r.place.length>28?9:10}px"`:""}>${htmlEsc(r.place)}</td><td class="dt1">${htmlEsc(r.date)}</td><td class="sep2">${r.a===null?"":r.a}</td>${jd(r.ja)}<td class="sep2">${sg(r.h)}</td>${jd(r.jh)}<td class="sep2"></td></tr>`;});
      out+=`</table><div class="ftr" style="margin-top:auto"><span>有限会社信濃住宅設備</span><span>${i+1} / ${pg.length}</span></div></div>`;});
    return out;};
  const coverPages=(mode==="status"||recOne)?0:Math.ceil(points.length/2);
  for(let p=0;p<coverPages;p++)html+=recPage(points[p*2],points[p*2+1]||null,p+1,coverPages);

  // 工程別豆図生成
  const mkStepMz=(step,pt)=>{
    const ls=zuLayers("路盤","発生土");
    const tot=ls.reduce((s,l)=>s+l.t,0);
    const filled={};
    const stepIdx=steps.indexOf(step);
    for(let si=0;si<=stepIdx&&si<steps.length;si++){
      const s2=steps[si];
      if(s2.tKey)filled[s2.tKey]=true;
      if(s2.inputs.includes("D"))filled["pipe"]=true;
    }
    const hiKeys={};
    if(step.tKey)hiKeys[step.tKey]=true;
    if(step.inputs.includes("D"))hiKeys["pipe"]=true;
    if(step.id===1)hiKeys["_excav"]=true;
    const W=200,H=180,mx=24,my=12,mw=120,mh=150;
    let s=`<svg viewBox="0 0 ${W} ${H}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" style="display:block">`;
    if(hiKeys["_excav"])s+=`<rect x="${mx-1}" y="${my-1}" width="${mw+2}" height="${mh+2}" fill="rgba(29,158,117,0.08)" stroke="#1D9E75" stroke-width="1" stroke-dasharray="3 2"/>`;
    s+=`<rect x="${mx}" y="${my}" width="${mw}" height="${mh}" fill="none" stroke="#333" stroke-width="0.6"/>`;
    let y=my,pipeY=0,pipeLh=0,bt23=0,pinY=0;
    const lyMap={};
    ls.forEach(l=>{
      const lh=mh*(l.t/tot);
      lyMap[l.k]={top:y,bot:y+lh,h:lh};
      const isHi=hiKeys[l.k];const isFill=filled[l.k];
      const fill=isHi?"#1565C0":isFill?"#E3F2FD":"none";
      s+=`<rect x="${mx}" y="${y}" width="${mw}" height="${lh}" fill="${fill}" stroke="#bbb" stroke-width="0.3"/>`;
      if(l.k==="pipe"){pipeY=y;pipeLh=lh;}
      else if(lh>4){
        const tc=isHi?"#fff":"#666";
        s+=`<text x="${mx+mw/2}" y="${y+lh/2+2}" text-anchor="middle" fill="${tc}" font-size="9" font-family="sans-serif">${l.n}</text>`;
        s+=`<text x="${mx+2}" y="${y+lh/2+2}" fill="${isHi?'#fff':'#999'}" font-size="9" font-family="sans-serif">${l.k}</text>`;
      }
      if(l.k==="t3")bt23=y+lh;if(l.k===(kd?"t4":"t3"))pinY=y+lh;
      y+=lh;
    });
    const pr=pipeLh/2,pcx=mx+mw/2,pcy=pipeY+pipeLh/2;
    const isHiP=hiKeys["pipe"];
    const pFill=isHiP?'#1565C0':filled["pipe"]?'#E3F2FD':'none';const pTxt=isHiP?'#fff':'#555';
    let shL=pcx-pr,shR=pcx+pr;
    if(pipe2&&od2){
      const r2=pr*(od2/od);const gap=pr*0.3;const tw=pr*2+gap+r2*2;
      const cx1=pcx-tw/2+pr;const cx2=cx1+pr+gap+r2;const cy2=pipeY+pipeLh-r2;
      s+=`<circle cx="${cx1}" cy="${pcy}" r="${pr}" fill="${pFill}" stroke="#333" stroke-width="0.6"/>`;
      s+=`<text x="${cx1}" y="${pcy+2}" text-anchor="middle" fill="${pTxt}" font-size="6" font-family="sans-serif">φ${dia}</text>`;
      s+=`<circle cx="${cx2}" cy="${cy2}" r="${r2}" fill="${pFill}" stroke="#333" stroke-width="0.6"/>`;
      s+=`<text x="${cx2}" y="${cy2+2}" text-anchor="middle" fill="${pTxt}" font-size="6" font-family="sans-serif">φ${pipe2.diameter}</text>`;
      shL=cx1-pr;shR=cx2+r2;
    }else{
      s+=`<circle cx="${pcx}" cy="${pcy}" r="${pr}" fill="${pFill}" stroke="#333" stroke-width="0.6"/>`;
      s+=`<text x="${od<130?pcx+pr+3:pcx}" y="${pcy+(od<130?3:2)}" text-anchor="${od<130?"start":"middle"}" fill="${pTxt}" font-size="9" font-family="sans-serif">φ${dia}</text>`;
    }
    const blue="#1565C0";
    s+=`<line x1="${shL}" y1="${bt23}" x2="${shR}" y2="${bt23}" stroke="${blue}" stroke-width="1"/>`;
    let zp=`M ${shL} ${bt23+0.8}`;
    for(let zi=0;zi<Math.floor((shR-shL)/2.5);zi++){const zx=shL+zi*2.5;zp+=` L ${zx+1.25} ${bt23+2.5} L ${zx+2.5} ${bt23+0.8}`;}
    s+=`<path d="${zp}" fill="none" stroke="${blue}" stroke-width="0.3"/>`;
    s+=`<line x1="${pcx}" y1="${pinY-7}" x2="${pcx}" y2="${pinY+5}" stroke="${blue}" stroke-width="1"/>`;
    s+=`<line x1="${pcx-3}" y1="${pinY-7}" x2="${pcx+3}" y2="${pinY-7}" stroke="${blue}" stroke-width="1.2"/>`;
    // H寸法（左外、現工程の深さまで）
    const calcH=(sid)=>{if(sid===1)return tot;const bs=steps.find(s=>s.tKey==="t0");if(bs&&sid===bs.id)return tot-(Number(design.t0)||0);let h=D;let a=false;for(const x of steps){if(x.inputs.includes("D")){a=true;continue;}if(!a)continue;if(x.id>sid)break;if(x.tKey&&x.tKey!=="t0"&&design[x.tKey])h-=Number(design[x.tKey]);}return h;};
    const hVal=calcH(step.id);
    if(hVal>0){
      const hBot=my+mh*(hVal/tot);const hx=mx-5;
      s+=`<line x1="${hx}" y1="${my}" x2="${hx}" y2="${hBot}" stroke="#333" stroke-width="0.6"/>`;
      s+=`<path d="M${hx-2} ${my+3}L${hx} ${my}L${hx+2} ${my+3}" fill="none" stroke="#333" stroke-width="0.6"/>`;
      s+=`<path d="M${hx-2} ${hBot-3}L${hx} ${hBot}L${hx+2} ${hBot-3}" fill="none" stroke="#333" stroke-width="0.6"/>`;
      s+=`<text x="${hx-2}" y="${(my+hBot)/2+2}" text-anchor="end" fill="#333" font-size="13" font-weight="bold" font-family="sans-serif">H</text>`;
    }
    // t寸法（左外、現工程の層）
    if(step.tKey&&step.tKey!=="ta"){
      const tl=lyMap[step.tKey];
      if(tl){
        const tx=mx-16;
        s+=`<line x1="${tx}" y1="${tl.top}" x2="${tx}" y2="${tl.bot}" stroke="#C62828" stroke-width="0.6"/>`;
        s+=`<path d="M${tx-2} ${tl.top+3}L${tx} ${tl.top}L${tx+2} ${tl.top+3}" fill="none" stroke="#C62828" stroke-width="0.6"/>`;
        s+=`<path d="M${tx-2} ${tl.bot-3}L${tx} ${tl.bot}L${tx+2} ${tl.bot-3}" fill="none" stroke="#C62828" stroke-width="0.6"/>`;
        s+=`<text x="${tx-2}" y="${(tl.top+tl.bot)/2+2}" text-anchor="end" fill="#C62828" font-size="11" font-weight="bold" font-family="sans-serif">${step.tKey}</text>`;
      }
    }
    // ta左右（舗装工程）
    if(step.tKey==="ta"){
      const tl=lyMap["ta"];
      if(tl){
        const txL=mx+mw*0.25,txR=mx+mw*0.75;
        [[txL,"ta(左)"],[txR,"ta(右)"]].forEach(([tx,lb])=>{
          s+=`<line x1="${tx}" y1="${tl.top}" x2="${tx}" y2="${tl.bot}" stroke="#E65100" stroke-width="0.6"/>`;
          s+=`<text x="${tx}" y="${tl.top-2}" text-anchor="middle" fill="#E65100" font-size="9" font-weight="bold" font-family="sans-serif">${lb}</text>`;
        });
      }
    }
    // extra (Hs/Dm) 表示
    step.extra.forEach(ex=>{
      const hsY=(kd&&ex.key==="Hs")?bt23:my+mh*(700/tot);
      if(ex.key==="Hs"){
        const ex1=mx+mw+3;
        s+=`<line x1="${ex1}" y1="${pipeY}" x2="${ex1}" y2="${hsY}" stroke="#E65100" stroke-width="0.6"/>`;
        s+=`<text x="${ex1+1}" y="${(pipeY+hsY)/2+2}" fill="#E65100" font-size="11" font-weight="bold" font-family="sans-serif">Hs</text>`;
      }
      if(ex.key==="Dm"){
        const ex2=mx+mw+15;
        s+=`<line x1="${ex2}" y1="${my}" x2="${ex2}" y2="${hsY}" stroke="${blue}" stroke-width="0.6"/>`;
        s+=`<text x="${ex2+1}" y="${(my+hsY)/2+2}" fill="${blue}" font-size="11" font-weight="bold" font-family="sans-serif">Dm</text>`;
      }
    });
    s+=`<text x="${pcx}" y="${my-3}" text-anchor="middle" fill="#666" font-size="10" font-family="sans-serif">Ba</text>`;
    s+=`<text x="${pcx}" y="${my+mh+8}" text-anchor="middle" fill="#666" font-size="10" font-family="sans-serif">B</text>`;
    s+=`</svg>`;
    return s;
  };

  const designHOf=(step,pt)=>designHFor(step,steps,design,H0,D,pt.measured,surfaceType);
  const boardLines=(step,pt)=>{
    const L=[];
    L.push(["工事名",header.projectName||""]);L.push(["分類",mode==="status"?"施工状況":(step.photoOnly?"施工状況":"出来形管理")]);L.push(["測点",pt.name||""]);
    L.push(["工程",step.photoOnly?step.name:`${step.id}.${step.name}`]);
    L.push(["管種",pipeText(pipeType,dia,pipe2)]);
    if(step.photoOnly){const spec=stepSpec(step);if(spec){fieldPairs(spec,(k)=>pt.measured[`${step.id}_f_${k}`],(k)=>k==="管径"?(pipe2?`φ${dia}+φ${pipe2.diameter}`:`φ${dia}`):"").forEach(([k,v])=>L.push([k,v]));}}
    else{
      const mv=(f)=>{const v=pt.measured[`${step.id}_${f}`];return(v===undefined||v==="")?null:Number(v);};
      const dl=(lbl,dsg,f)=>{const m=mv(f);if(m!==null&&dsg!==null&&dsg!==""){const j=judge(m-Number(dsg),f)||"";L.push([lbl,`設${dsg} 実${m} ${j}`]);}else L.push([lbl,`設計${dsg!==null&&dsg!==""?dsg:"—"}`]);};
      if(step.inputs.includes("H"))dl("H",designHOf(step,pt),"H");
      if(step.inputs.includes("B")&&mv("B")!==null)dl("B",design.B||"","B");
      if(step.inputs.includes("D"))dl(pipe2?"D①":"D",D,"D");
      if(step.inputs.includes("D2"))dl("D②",D2,"D2");
      if(step.inputs.includes("D")&&pt.measured[`${step.id}_f_トルク`]){const tv=pt.measured[`${step.id}_f_トルク`];L.push(tv==="直管"?["継手","直管(トルク無)"]:["トルク",tv]);}
      if(step.inputs.includes("Ba"))dl("Ba",design.Ba||"","Ba");
      if(step.inputs.includes("ta"))dl("ta",Number(design.ta)||40,"ta");
      if(step.tKey&&design[step.tKey]){const tD=Number(design[step.tKey]);const tM=calcTm(step,steps,pt.measured);if(tM!==null){const j=judge(tM-tD,step.tKey)||"";L.push([step.tKey,`設${tD} 実${Math.round(tM)} ${j}`]);}else L.push([step.tKey,`設計${tD}`]);}
      (step.extra||[]).forEach(ex=>{const m=autoExtra(ex,step,steps,pt.measured);if(m!==null){const j=judge(m-ex.design,ex.key,ex)||"";L.push([ex.key,`設${ex.design} 実${m} ${j}`]);}});
    }
    L.push(["日付",((pt.dates||{})[step.id])||pt.date||""]);
    L.push(["会社","(有)信濃住宅設備"]);
    return L;
  };
  const perPage=3;
  if(kk&&kk.secs){
    // v2.4.0 公共の「測点のほかの写真」：仕様書 8.2.1-7 の見出しごとに1冊。表紙（1ページ目）→ 写真を1枚ずつ、黒板の中身を記入欄へ。
    //   箇所（給水管・水圧試験など）はページを変えて始める。継手・弁（flow）と1枚ずつの写真は詰めて並べる
    const ttl=`（${kk.book.no}）${kk.book.title}`;const tt=(s)=>s.title||s.name;const ds=[];let body="";
    const cardOf=(sec,c)=>{const {st,pt,p}=c;const d=p?kkPhotoDate(p,st,pt):"";if(d)ds.push(d);
      let h=`<div class="step-card st"><div class="step-photo">${p?`<img src="${htmlEsc(p.data)}" alt=""/>`:`<span>写真未撮影（${htmlEsc(sec.many?kkKindLabel(st):pt.name)} ${htmlEsc(tt(st))}）</span>`}</div>`;
      h+=`<div class="bb"><div class="bt">${st.free?htmlEsc((sec.many?"":pt.name+"　")+freeTitle(p)):`${htmlEsc(sec.many?kkKindLabel(st):pt.name)}　${htmlEsc(tt(st))}`}</div>`;
      kkBoardLines(st,pt,header,sec.label,d,p?(p.time||""):"",sec.com?sec.com(pt):null,{auto:kk.auto,...(st.many?{kv:(p&&Array.isArray(p.kv))?p.kv:[]}:{})}).forEach(([k,v])=>{h+=`<div class="br"><span class="k">${htmlEsc(k)}</span><span class="v">${htmlEsc(v)}</span></div>`;});
      return h+`</div></div>`;};
    kk.secs.forEach(sec=>{const runs=[];
      (sec.points||[]).forEach(pt=>{const cards=[];sec.steps.forEach(st=>{const ph=((pt.photos||{})[st.id])||[];if(ph.length)ph.forEach(p=>cards.push({st,pt,p}));else if(!kk.onlyShot&&!st.many&&!st.opt)cards.push({st,pt,p:null});});
        if(!cards.length)return;if(sec.flow&&runs.length)runs[0].push(...cards);else runs.push(cards);});
      runs.forEach(cards=>{for(let c0=0;c0<cards.length;c0+=perPage){const part=cards.slice(c0,c0+perPage);
        const nm=[...new Set(part.map(c=>sec.many?(c.st.cat||""):c.pt.name))].filter(x=>x&&x!==kk.book.title).join("・");
        body+=`<div class="step-page"><div class="step-hdr"><span>${htmlEsc(ttl)}${nm?` — ${htmlEsc(nm)}`:""}</span><span style="font-size:10px;color:#888">${htmlEsc(header.projectName||"")}</span></div>`;
        part.forEach(c=>{body+=cardOf(sec,c);});
        body+=`${`<div class="kk-fill"></div>`.repeat(perPage-part.length)}<div class="ftr"><span>有限会社信濃住宅設備</span></div></div>`;}});});
    ds.sort();const period=ds.length?(ds[0]===ds[ds.length-1]?ds[0]:`${ds[0]} 〜 ${ds[ds.length-1]}`):"";
    if(kk.valve)html+=`<div class="kkdoc">${valvePages(kk.valve.rows)}${body}</div>`;   // v2.6.0 弁函設置工：検査記録表が表紙。その後ろに検測とすり付けの写真
    else{html+=`<div class="kkdoc"><div class="step-page kk-cover book-cover"><div class="kk-ct">工 事 写 真</div><div class="bk-h" style="font-size:24px;font-weight:bold;margin-top:12mm">${htmlEsc(ttl)}</div>`;
    html+=`<table class="kk-ctb"><tr><td class="lbl">工 事 名</td><td>${htmlEsc(header.projectName||"")}</td></tr><tr><td class="lbl">工事箇所</td><td>${htmlEsc(header.location||"")}</td></tr><tr><td class="lbl">管　　種</td><td>${htmlEsc(pipeText(pipeType,dia,pipe2))}</td></tr><tr><td class="lbl">撮 影 日</td><td>${htmlEsc(period)}</td></tr></table>`;
    html+=`<div class="kk-cc">有限会社信濃住宅設備</div></div>${body}</div>`;}
  }else if(kk){
    // 区画モード：撮った写真を1枚ずつ、黒板の内容を記入欄へ。区分で絞る（下水の完了届用など）
    // v2.2.1：「#見開き 着手前=竣工後」がある時は、区画ごとに 表紙 → 左ページ＝着手前・右ページ＝竣工後（同じ名前の項目を同じ段に）→ ほかの写真。
    //   両面で刷ると向かい合うように、表紙は必ず奇数ページに置く（前の区画が奇数ページで終わった時は白紙を1枚はさむ）。
    //   見開きに入るのは各項目の最後に撮った1枚。それ以外の写真は、ほかの写真と同じ並びで後ろに入る（PDFから落とさない）。
    //   見開きの無いリスト（v2.2.0 で作った工事など）は、今までと同じ出方
    const catOk=(st)=>!kk.cats||kk.cats.includes(st.cat||"");
    const act=sheetSteps.filter(catOk);
    const tt=(s)=>s.title||s.name;
    const prs=(kk.pairs||[]).filter(pr=>act.some(s=>(s.cat||"")===pr.a)&&act.some(s=>(s.cat||"")===pr.b));
    const sub=htmlEsc(kk.title||header.workKind||"");
    const ftr=`<div class="ftr"><span>有限会社信濃住宅設備</span></div>`;
    const cardHtml=(st,pt,p,head,mirror)=>{
      const pho=`<div class="step-photo">${p?`<img src="${htmlEsc(p.data)}" alt=""/>`:`<span>写真未撮影（${htmlEsc(pt.name)} ${htmlEsc(tt(st))}）</span>`}</div>`;
      let bb=`<div class="bb"><div class="bt">${head}</div>`;
      kkBoardLines(st,pt,header,kk.label,p?kkPhotoDate(p,st,pt):"",p?(p.time||""):"",kk.com?kk.com(pt):null,st.free?{kv:(p&&Array.isArray(p.kv))?p.kv:[]}:undefined).forEach(([k,v])=>{bb+=`<div class="br"><span class="k">${htmlEsc(k)}</span><span class="v">${htmlEsc(v)}</span></div>`;});
      bb+=`</div>`;
      return`<div class="step-card st${mirror?" mr":""}">${mirror?bb+pho:pho+bb}</div>`;};
    let pageNo=0;html+=`<div class="kkdoc">`;
    const fill=(n)=>`<div class="kk-fill"></div>`.repeat(Math.max(0,perPage-n));   // 3枚に満たないページ：空の段で埋めて、写真の大きさをそろえる
    const pts=(kk.only===undefined||kk.only===null)?points:points.filter((_,i)=>i===kk.only);
    pts.forEach(pt=>{
      const phs=(st)=>((pt.photos||{})[st.id])||[];
      const rows=[];const paired=new Set();const inSpread=new Map();
      prs.forEach(pr=>{act.filter(s=>(s.cat||"")===pr.a).forEach(sa=>{if(paired.has(sa.id))return;
        const sb=act.find(s=>(s.cat||"")===pr.b&&tt(s)===tt(sa)&&!paired.has(s.id));if(!sb)return;
        paired.add(sa.id);paired.add(sb.id);
        const la=phs(sa),lb=phs(sb);const pa=la.length?la[la.length-1]:null,pb=lb.length?lb[lb.length-1]:null;
        if(!pa&&!pb&&kk.onlyShot)return;
        if(pa)inSpread.set(sa.id,pa);if(pb)inSpread.set(sb.id,pb);
        rows.push({pr,sa,sb,pa,pb});});});
      const cards=[];
      act.forEach(st=>{const ph=phs(st);
        if(paired.has(st.id)){const keep=inSpread.get(st.id);ph.forEach(p=>{if(p!==keep)cards.push({st,p});});return;}
        if(ph.length)ph.forEach(p=>cards.push({st,p}));else if(!kk.onlyShot)cards.push({st,p:null});});
      phs(FREE_STEP).forEach(p=>{if(!kk.cats||kk.cats.includes(freeVal(p,"工種")))cards.push({st:FREE_STEP,p});});   // v2.4.1
      if(!rows.length&&!cards.length)return;
      if(rows.length){
        if(pageNo%2===1){html+=`<div class="step-page kk-blank"><div class="kk-blank-note">（白紙：次の見開きを左右にそろえるためのページ）</div></div>`;pageNo++;}
        const ds=[];const addD=(st,p)=>{if(p){const d=kkPhotoDate(p,st,pt);if(d)ds.push(d);}};
        rows.forEach(r=>{addD(r.sa,r.pa);addD(r.sb,r.pb);});cards.forEach(c=>addD(c.st,c.p));ds.sort();
        const period=ds.length?(ds[0]===ds[ds.length-1]?ds[0]:`${ds[0]} 〜 ${ds[ds.length-1]}`):"";
        html+=`<div class="step-page kk-cover"><div class="kk-ct">工 事 写 真</div>${kk.title&&kk.title!=="全部"?`<div class="kk-cs">（${htmlEsc(kk.title)}）</div>`:""}`;
        html+=`<table class="kk-ctb"><tr><td class="lbl">工 事 名</td><td>${htmlEsc(header.projectName||"")}</td></tr><tr><td class="lbl">工事箇所</td><td>${htmlEsc(header.location||"")}</td></tr><tr><td class="lbl">${htmlEsc(kk.label||"区画")}</td><td>${htmlEsc(pt.name||"")}</td></tr><tr><td class="lbl">撮 影 日</td><td>${htmlEsc(period)}</td></tr></table>`;
        html+=`<div class="kk-cc">有限会社信濃住宅設備</div></div>`;pageNo++;
        for(let r0=0;r0<rows.length;r0+=perPage){const part=rows.slice(r0,r0+perPage);
          html+=`<div class="step-page"><div class="step-hdr"><span>${htmlEsc(pt.name)} — ${htmlEsc(part[0].pr.a)}</span><span style="font-size:10px;color:#888">${sub}</span></div>`;
          part.forEach(r=>{html+=cardHtml(r.sa,pt,r.pa,`${htmlEsc(r.sa.cat||"")}　${htmlEsc(tt(r.sa))}`,false);});
          html+=`${fill(part.length)}${ftr}</div>`;pageNo++;
          html+=`<div class="step-page"><div class="step-hdr"><span>${htmlEsc(pt.name)} — ${htmlEsc(part[0].pr.b)}</span><span style="font-size:10px;color:#888">${sub}</span></div>`;
          part.forEach(r=>{html+=cardHtml(r.sb,pt,r.pb,`${htmlEsc(r.sb.cat||"")}　${htmlEsc(tt(r.sb))}`,true);});
          html+=`${fill(part.length)}${ftr}</div>`;pageNo++;}
      }
      for(let c0=0;c0<cards.length;c0+=perPage){
        html+=`<div class="step-page"><div class="step-hdr"><span>${htmlEsc(pt.name)} — 工事写真</span><span style="font-size:10px;color:#888">${sub}</span></div>`;
        for(let i=0;i<perPage&&c0+i<cards.length;i++){const {st,p}=cards[c0+i];html+=cardHtml(st,pt,p,`${c0+i+1}/${cards.length}　${htmlEsc(st.free?freeTitle(p):tt(st))}`,false);}
        html+=`${fill(Math.min(perPage,cards.length-c0))}${ftr}</div>`;pageNo++;
      }
    });
    html+=`</div>`;
  }else{
  html+=`<div class="pubdoc">`;
  // v2.2.8 測点ごとの表紙（両面印刷用）。表紙は必ず表（奇数ページ）に来るように、前の測点が表のページで終わった時は白紙を1枚はさむ
  let pubPage=coverPages;   // ここまでのページ数（表紙を付けない出来形PDFは、先にまとめて出す検査記録表のページ。ほかは0）
  points.forEach((pt,ptIdx)=>{
    if(cover){
      if(pubPage%2===1){html+=`<div class="step-page kk-blank"><div class="kk-blank-note">（白紙：両面で刷った時に、次の測点の表紙が表に来るためのページ）</div></div>`;pubPage++;}
      if(recOne)html+=recPage(pt,null,ptIdx+1,points.length);   // v2.2.9 出来形PDF：その測点の検査記録表が表紙
      else{
      const ds=[];sheetSteps.forEach(st=>{const a=(pt.photos&&pt.photos[st.id])||[];if(a.length){const d=((pt.dates||{})[st.id])||pt.date||"";if(d)ds.push(d);}});ds.sort();
      const period=ds.length?(ds[0]===ds[ds.length-1]?ds[0]:`${ds[0]} 〜 ${ds[ds.length-1]}`):"";
      html+=`<div class="step-page kk-cover pub-cover"><div class="kk-ct">施 工 状 況 写 真</div>`;
      html+=`<table class="kk-ctb"><tr><td class="lbl">工 事 名</td><td>${htmlEsc(header.projectName||"")}</td></tr><tr><td class="lbl">工事箇所</td><td>${htmlEsc(header.location||"")}</td></tr><tr><td class="lbl">測　　点</td><td>${htmlEsc(pt.name||"")}</td></tr><tr><td class="lbl">管　　種</td><td>${htmlEsc(pipeText(pipeType,dia,pipe2))}</td></tr><tr><td class="lbl">撮 影 日</td><td>${htmlEsc(period)}</td></tr></table>`;
      html+=`<div class="kk-cc">有限会社信濃住宅設備</div></div>`;}
      pubPage++;
    }
    for(let sIdx=0;sIdx<sheetSteps.length;sIdx+=perPage){
      html+=`<div class="step-page"><div class="step-hdr"><span>${pt.name} — ${mode==="status"?"施工状況写真":"出来形管理写真"}</span><span style="font-size:10px;color:#888">${pipeText(pipeType,dia,pipe2)} ${road.label}　${pt.date||""}</span></div>`;
      for(let i=0;i<perPage&&sIdx+i<sheetSteps.length;i++){
        const step=sheetSteps[sIdx+i];
        const stepPhotos=(pt.photos&&pt.photos[step.id])||[];
        const photoContent=stepPhotos.length>0
          ?`<img src="${stepPhotos[0].data}" alt="${pt.name} ${step.name}"/>`
          :`<span>写真未撮影（${pt.name} ${step.name}）</span>`;
        if(mode==="status"){
          const L=boardLines(step,pt);
          html+=`<div class="step-card st"><div class="step-photo">${photoContent}</div><div class="bb"><div class="bt">${sIdx+i+1}/${sheetSteps.length}　${step.photoOnly?step.name:`${step.id}. ${step.name}`}</div>`;
          L.forEach(([k,v])=>{html+=`<div class="br"><span class="k">${k}</span><span class="v">${v}</span></div>`;});
          html+=`</div></div>`;
          continue;
        }
        if(step.photoOnly){
          html+=`<div class="step-card"><div class="step-photo">${photoContent}</div><div class="step-mz">${mkStepMz(step,pt)}</div><div class="step-info">`;
          html+=`<div class="step-title">${step.name}</div>`;
          html+=`<div style="font-size:11px;color:#666">施工状況</div>`;
          {const spec=stepSpec(step);if(spec&&spec.length){const av=(k)=>k==="管径"?(pipe2?`φ${dia}+φ${pipe2.diameter}`:`φ${dia}`):"";const prs=fieldPairs(spec,(k)=>pt.measured[`${step.id}_f_${k}`],av);if(prs.length)html+=`<div style="font-size:11px;margin-top:3px">${prs.map(([k,v])=>`${k}：<b>${v}</b>`).join("　")}</div>`;}}
          html+=`<div style="font-size:10px;color:#888;margin-top:auto">${((pt.dates||{})[step.id])||pt.date||""}</div>`;
          html+=`</div></div>`;
          continue;
        }
        html+=`<div class="step-card"><div class="step-photo">${photoContent}</div><div class="step-mz">${mkStepMz(step,pt)}</div><div class="step-info">`;
        html+=`<div class="step-title">${step.id}. ${step.name}<span style="font-size:10px;color:#888;font-weight:normal;margin-left:6px">${((pt.dates||{})[step.id])||pt.date||""}</span></div>`;
        html+=`<table><tr><th>項目</th><th>設計</th><th>実測</th><th>判定</th></tr>`;
        step.inputs.forEach(f=>{
          let dVal=null;
          if(f==="H"){dVal=designHOf(step,pt);}
          else if(f==="B")dVal=design.B?Number(design.B):null;
          else if(f==="Ba")dVal=design.Ba?Number(design.Ba):null;
          else if(f==="D")dVal=D;
          else if(f==="D2")dVal=D2;
          else if(f==="ta")dVal=Number(design.ta)||40;
          const key=`${step.id}_${f}`;const mv=pt.measured[key]??"";
          const err=dVal!==null&&mv!==""?Number(mv)-dVal:null;
          const j=err!==null?judge(err,f):null;
          html+=`<tr><td>${lbl(f)}</td><td>${dVal!==null?dVal:""}</td><td>${mv}</td><td class="${j==="○"?"ok":j==="×"?"ng":""}">${j||""}</td></tr>`;
        });
        if(step.tKey){
          const tD=design[step.tKey]?Number(design[step.tKey]):null;
          const tM=calcTm(step,steps,pt.measured);
          const tj=(tM!==null&&tD!==null)?judge(tM-tD,step.tKey):null;
          html+=`<tr><td>${step.tKey}</td><td>${tD||""}</td><td>${tM!==null?Math.round(tM):""}</td><td class="${tj==="○"?"ok":tj==="×"?"ng":""}">${tj||""}</td></tr>`;
        }
        if(step.inputs.includes("D")&&pt.measured[`${step.id}_f_トルク`]){const tv=pt.measured[`${step.id}_f_トルク`];html+=tv==="直管"?`<tr><td>継手</td><td colspan="3">直管（トルク管理なし）</td></tr>`:`<tr><td>トルク</td><td colspan="3">${tv}</td></tr>`;}
        step.extra.forEach(ex=>{
          const av=autoExtra(ex,step,steps,pt.measured);const mv=av!==null?av:"";
          const err=av!==null?av-ex.design:null;const j=err!==null?judge(err,ex.key,ex):null;
          html+=`<tr><td>${ex.key}<span style="font-size:8px;color:#888">(自動)</span></td><td>${ex.design}</td><td>${mv}</td><td class="${j==="○"?"ok":j==="×"?"ng":""}">${j||""}</td></tr>`;
        });
        html+=`</table></div></div>`;
      }
      // 3枚に満たない最後のページ：空の段で埋めて、写真の大きさをそろえる（v2.2.6）
      html+=`${`<div class="kk-fill"></div>`.repeat(Math.max(0,perPage-Math.min(perPage,sheetSteps.length-sIdx)))}<div class="ftr"><span>有限会社信濃住宅設備</span></div></div>`;pubPage++;
    }
  });
  html+=`</div>`;}

  html+=`</body></html>`;
  const w=window.open("","_blank");
  w.document.write(html);w.document.close();
  const doPrint=()=>{try{w.print();}catch(e){}};
  setTimeout(()=>{
    const imgs=w.document.images;
    let pending=imgs.length;
    if(pending===0){doPrint();return;}
    let done=0;let printed=false;
    const check=()=>{done++;if(done>=pending&&!printed){printed=true;doPrint();}};
    for(const im of imgs){if(im.complete)check();else{im.onload=check;im.onerror=check;}}
    setTimeout(()=>{if(!printed){printed=true;doPrint();}},6000);
  },300);
}

// ═══════════════════════════════════════
// 写真台帳PDF（蔵衛門スタイル：着手前及び完成）
// ═══════════════════════════════════════
function generateAlbumPDF({header,albumPhotos,albumPositions}){
  const posIdx=(p)=>{const i=albumPositions.indexOf(p);return i<0?999:i;};
  const sortFn=(a,b)=>posIdx(a.position)-posIdx(b.position)||(a.time||"").localeCompare(b.time||"");
  const pre=albumPhotos.filter(p=>p.phase==="pre").sort(sortFn);
  const comp=albumPhotos.filter(p=>p.phase==="comp").sort(sortFn);
  const css=`*{margin:0;padding:0;box-sizing:border-box}
html,body{margin:0;padding:0}
body{font-family:"Hiragino Sans","MS Gothic",sans-serif;font-size:12px;color:#000;line-height:1.4}
@media print{@page{size:A4 portrait;margin:8mm}body{margin:0}
.al-cover{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
.al-cover{page-break-after:always;height:272mm;background:#5b87c5;border:2mm solid #4a76b4;display:flex;flex-direction:column;align-items:center;padding:14mm;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.al-title{color:#f7ecbe;font-size:46px;font-weight:bold;letter-spacing:12px;margin-top:38mm}
.al-cover-photo{margin-top:auto;margin-bottom:14mm;width:78%}
.al-cover-photo img{width:100%;display:block}
.al-page{page-break-after:always;height:272mm;display:flex;flex-direction:column;padding-top:10mm;position:relative}
.al-pgnum{position:absolute;top:0;right:2mm;font-size:15px}
.al-block{display:grid;gap:5mm;flex:1;min-height:0;margin-bottom:5mm;align-items:start}
.al-block.pl{grid-template-columns:57% 1fr}
.al-block.pr{grid-template-columns:1fr 57%}
.al-photo{display:flex;align-items:flex-start;height:100%}
.al-photo img{width:100%;max-height:80mm;object-fit:contain;display:block;background:#fff}
.al-txt{font-size:12px;padding-top:0.5mm}
.al-field{border-bottom:0.4px solid #888;padding:1px 0 2px;min-height:16px}
.al-gap{height:8px}
.al-line{border-bottom:0.4px solid #aaa;height:15px}`;
  let html=`<html><head><meta charset="utf-8"><title>写真台帳_${header.projectName||""}</title><style>${css}</style></head><body>`;
  const coverPhoto=pre[0]||comp[0];
  html+=`<div class="al-cover"><div class="al-title">着手前及び完成</div>${coverPhoto?`<div class="al-cover-photo"><img src="${coverPhoto.data}"/></div>`:""}</div>`;
  const batches=[];
  if(pre.length&&comp.length){
    // v2.4.0 仕様書 8.2.1-6(1)「左に着手前、右に竣工とし、同一箇所で比較対照」：位置ごとに組にして、片方の枚数が少ない所は空けておく
    const rows=[];[...new Set([...pre,...comp].sort((a,b)=>posIdx(a.position)-posIdx(b.position)).map(p=>p.position))].forEach(pos=>{const a=pre.filter(p=>p.position===pos),b=comp.filter(p=>p.position===pos);
      for(let i=0;i<Math.max(a.length,b.length);i++)rows.push([a[i]||{phase:"pre",position:pos},b[i]||{phase:"comp",position:pos}]);});
    for(let i=0;i<rows.length;i+=3){const part=rows.slice(i,i+3);batches.push(part.map(r=>r[0]),part.map(r=>r[1]));}
  }else{const one=pre.length?pre:comp;for(let i=0;i<one.length;i+=3)batches.push(one.slice(i,i+3));}
  let pgNum=0;
  batches.forEach(batch=>{
    pgNum++;
    const photoLeft=pgNum%2===1;
    html+=`<div class="al-page"><div class="al-pgnum">${pgNum}</div>`;
    batch.forEach(ph=>{
      const phaseLabel=ph.phase==="pre"?"着手前":"完成";
      const txt=`<div class="al-txt">
        <div class="al-field">分　類：着手前及び完成</div>
        <div class="al-field">工　種：</div>
        <div class="al-field">場　所：${header.location||""}</div>
        <div class="al-gap"></div>
        <div class="al-field">${phaseLabel}</div>
        <div class="al-field">${ph.position}</div>
        ${'<div class="al-line"></div>'.repeat(11)}
      </div>`;
      const pho=ph.data?`<div class="al-photo"><img src="${ph.data}"/></div>`:`<div class="al-photo" style="color:#999">（写真なし）</div>`;
      html+=`<div class="al-block ${photoLeft?"pl":"pr"}">${photoLeft?pho+txt:txt+pho}</div>`;
    });
    html+=`</div>`;
  });
  html+=`</body></html>`;
  const w=window.open("","_blank");
  w.document.write(html);w.document.close();
  const doPrint=()=>{try{w.print();}catch(e){}};
  setTimeout(()=>{
    const imgs=w.document.images;
    let pending=imgs.length;
    if(pending===0){doPrint();return;}
    let done=0;let printed=false;
    const check=()=>{done++;if(done>=pending&&!printed){printed=true;doPrint();}};
    for(const im of imgs){if(im.complete)check();else{im.onload=check;im.onerror=check;}}
    setTimeout(()=>{if(!printed){printed=true;doPrint();}},6000);
  },300);
}

// ═══════════════════════════════════════
// メインApp
// ═══════════════════════════════════════
// Supabase 同期レイヤー
// ═══════════════════════════════════════
const SB_URL="https://xsptsrlbrherfqgayvna.supabase.co";
const SB_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhzcHRzcmxicmhlcmZxZ2F5dm5hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU1NTgyNTMsImV4cCI6MjA5MTEzNDI1M30.Os6Uy6qlTgpq-vBpcI8X_g_L2olrmUhinpTcGfZWgY8";
const sbHeaders={"apikey":SB_KEY,"Authorization":`Bearer ${SB_KEY}`,"Content-Type":"application/json"};
const genUUID=()=>(typeof crypto!=="undefined"&&crypto.randomUUID)?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==='x'?r:(r&0x3|0x8)).toString(16);});
async function sbFetchProjects(){
  const res=await fetch(`${SB_URL}/rest/v1/dekigata_projects?select=*&order=updated_at.desc`,{headers:sbHeaders});
  if(!res.ok)throw new Error("fetch failed");
  return res.json();
}
async function sbUpsertProject(id,name,data){
  const res=await fetch(`${SB_URL}/rest/v1/dekigata_projects?on_conflict=id`,{
    method:"POST",
    headers:{...sbHeaders,"Prefer":"resolution=merge-duplicates"},
    body:JSON.stringify({id,name,data,updated_at:new Date().toISOString()})
  });
  return res.ok;
}
async function sbFetchProject(id){
  const res=await fetch(`${SB_URL}/rest/v1/dekigata_projects?id=eq.${id}&select=*`,{headers:sbHeaders});
  if(!res.ok)throw new Error("fetch failed");
  const rows=await res.json();return rows[0]||null;
}
// 条件付き更新: 読み込んだ時点のupdated_atと一致する時だけ書く（他端末が書いていたら書かない）
async function sbConditionalUpdate(id,name,data,baseUpdatedAt){
  const res=await fetch(`${SB_URL}/rest/v1/dekigata_projects?id=eq.${id}&updated_at=eq.${encodeURIComponent(baseUpdatedAt)}&select=id,updated_at`,{
    method:"PATCH",headers:{...sbHeaders,"Prefer":"return=representation"},
    body:JSON.stringify({name,data:{...data,_meta:deviceMeta()},updated_at:new Date().toISOString()})});
  if(!res.ok)throw new Error("patch failed");
  const rows=await res.json();
  return rows.length>0?{ok:true,row:rows[0]}:{conflict:true};
}
async function sbInsertProject(id,name,data){
  const res=await fetch(`${SB_URL}/rest/v1/dekigata_projects?select=id,updated_at`,{
    method:"POST",headers:{...sbHeaders,"Prefer":"return=representation"},
    body:JSON.stringify({id,name,data:{...data,_meta:deviceMeta()},updated_at:new Date().toISOString()})});
  if(res.status===409)return{conflict:true};
  if(!res.ok)throw new Error("insert failed");
  const rows=await res.json();if(!rows||rows.length===0)return{deleted:true};return{ok:true,row:rows[0]};
}
// ═══ 箇所の番号 uid（v2.5.0）═══
// 測点・区画・箇所は、名前ではなく番号（uid）で見分ける → 片方の端末で名前を直しても二重にならない・同じ名前の別の家の中身が混ざらない。
//  番号の付け方：前からある物と、測点・区画・「1枚ずつの写真」は名前から決める（どの端末で付けても同じになる）。箇所（給水1 など）を新しく足した時は、その場で新しい番号を振る。
//  同じ番号の物が2つある時は、後ろに印を付けて分ける：#2＝番号が無くて名前が同じだった物、~2＝番号まで同じだった物・前の名前のままの写し（前の版の端末が、名前を直す前の写しを保存した時にできる）
//  一度付いた番号は、名前を直しても変えない。前の版の端末も、知らない欄はそのまま持ち回るので番号は消えない
const nameKey=(p)=>String((p&&p.name)||"").trim();
const verLt=(a,b)=>{const f=(x)=>String(x||"0").split(".").map(n=>Number(n)||0),A=f(a),B=f(b);for(let i=0;i<3;i++){const d=(A[i]||0)-(B[i]||0);if(d)return d<0;}return false;};
// 番号の付いた工事を、番号を知らない前の版の端末が保存していたら、その端末の名前（前の版は名前で照合するので、箇所が二重になることがある → 画面で知らせる）
const oldSaver=(d)=>{const m=d&&d._meta;return m&&m.v&&verLt(m.v,"2.5.0")&&(d.points||[]).some(p=>p&&p.uid)?{id:m.deviceId||"",t:`${m.device||"別の端末"}（v${m.v}）`}:null;};
const uidByName=(p)=>(p&&p.grp==="随時")?"m:随時":"n:"+String((p&&p.name)||"");
const newUid=()=>"r:"+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
function withUids(points){const l=points||[];const has=new Set(l.map(p=>p&&p.uid).filter(Boolean)),seen=new Set();let ch=false;
  const out=l.map(p=>{if(!p)return p;const had=!!p.uid;let u=had?p.uid:uidByName(p);
    if(seen.has(u)||(!had&&has.has(u))){const b=u+(had||(has.has(u)&&nameKey(l.find(x=>x&&x.uid===u))!==nameKey(p))?"~":"#");let k=2;while(seen.has(b+k)||has.has(b+k))k++;u=b+k;}
    seen.add(u);if(u===p.uid)return p;ch=true;return{...p,uid:u};});
  return ch?out:l;}
// 足す時の新しい箱。測点・区画は名前から決まる番号（2台で同じ「No.7」を足しても1つ）、箇所は毎回新しい番号（2台で同じ「給水3」を足しても別の物）
function newPoint(list,o){const p={name:o.name,...(o.grp?{grp:o.grp}:{}),date:"",measured:{},photos:{},dates:{}};const u=uidByName(p);
  return{...p,uid:((p.grp&&p.grp!=="随時")||(list||[]).some(x=>x&&x.uid===u))?newUid():u};}
const idxByUid=(list,i,u)=>{const l=list||[];if(l[i]&&(!u||l[i].uid===u))return i;return u?l.findIndex(p=>p&&p.uid===u):-1;};
const ptByName=(l,n)=>(l||[]).find(p=>p&&p.name===n)||(l||[]).find(p=>p&&p.uid==="n:"+n)||null;
const freeName=(nm,used)=>{if(!used.has(nm))return nm;let k=2;while(used.has(`${nm}（${k}）`))k++;return`${nm}（${k}）`;};
// 同じ名前が2つある時は、あとから足した方に（2）を付ける（番号は変えない）。名前は、前の版の端末とデータベースの見張りが見分けに使うので、重ならないようにしておく
function uniqNames(points){const l=points||[];const by=new Map();l.forEach(p=>{const n=nameKey(p);if(n)by.set(n,[...(by.get(n)||[]),p]);});if([...by.values()].every(a=>a.length<2))return l;
  const used=new Set(by.keys()),to=new Map();
  by.forEach((a,n)=>{if(a.length<2)return;[...a].sort((x,y)=>String(x.uid)<String(y.uid)?-1:1).slice(1).forEach(p=>{const nm=freeName(n,used);used.add(nm);to.set(p,nm);});});
  return l.map(p=>to.has(p)?{...p,name:to.get(p)}:p);}
// 同じ箇所が2つに分かれている組 [名前,名前]：番号まで同じだった（~2）、または同じ写真が両方に入っている
function dupPairs(points){const l=(points||[]).filter(p=>p&&p.grp&&!pubHidden(p)),by=new Map(),out=[];const add=(a,b)=>{if(a!==b&&!out.some(x=>x.includes(a)&&x.includes(b)))out.push([a,b]);};
  l.forEach(p=>Object.values(p.photos||{}).forEach(a=>(Array.isArray(a)?a:[]).forEach(x=>{const k=x&&(x.id||photoUrlOf(x));if(!k)return;if(by.has(k))add(by.get(k),p);else by.set(k,p);})));
  l.forEach(p=>{const m=/^(.+)~\d+$/.exec(p.uid||"");const q=m&&l.find(x=>x.uid===m[1]);if(q)add(q,p);});
  return out.map(x=>x.map(p=>p.name));}
// （2）を付けた物の一覧（知らせに使う）
function renamedBy(before,after){const m=new Map((before||[]).filter(Boolean).map(p=>[p.uid,nameKey(p)]));return(after||[]).filter(p=>p&&/（\d+）$/.test(nameKey(p))&&m.has(p.uid)&&m.get(p.uid)!==nameKey(p)&&nameKey(p).startsWith(m.get(p.uid)+"（")).map(p=>[m.get(p.uid),nameKey(p)]);}
// 3wayマージ: 自分がbase（読んだ時点）から変えた項目だけをcloudに重ねる。写真は両方残す
function mergeProjectData(local,cloud,base){
  const b=base||{};const l=local||{};const c=cloud||{};
  const same=(a,bb)=>JSON.stringify(a===undefined?null:a)===JSON.stringify(bb===undefined?null:bb);
  const pick=(lv,cv,bv)=>same(lv,bv)?cv:lv;
  const mergeObj=(lo,co,bo)=>{lo=lo||{};co=co||{};bo=bo||{};const out={...co};new Set([...Object.keys(lo),...Object.keys(bo)]).forEach(k=>{if(!same(lo[k],bo[k])){if(lo[k]===undefined)delete out[k];else out[k]=lo[k];}});return out;};
  // 同じ写真の判定は id か URL のどちらかが一致すればOK（二重登録しない）
  // 同じ写真が両方にある時は、片方にしか無い「元写真(raw)・撮影情報(exif)」を引き継ぐ（元写真の送信待ちが消えないように）
  const unionPhotos=(la,ca)=>{la=Array.isArray(la)?la:[];ca=Array.isArray(ca)?ca:[];const seenId=new Map(),seenUrl=new Map();const out=[];[...ca,...la].forEach(ph=>{if(!ph)return;const id=ph.id||null;const url=(typeof ph.data==="string"&&!ph.data.startsWith("data:"))?ph.data:null;if(!id&&!ph.data)return;
    const hit=(id&&seenId.has(id))?seenId.get(id):(url&&seenUrl.has(url))?seenUrl.get(url):-1;
    if(hit>=0){const k=out[hit];const fill={};if(!k.raw&&ph.raw)fill.raw=ph.raw;else if(typeof k.raw==="string"&&k.raw.startsWith("idb:")&&typeof ph.raw==="string"&&/^https?:/.test(ph.raw))fill.raw=ph.raw;if(!k.exif&&ph.exif)fill.exif=ph.exif;if(!k.bd&&ph.bd)fill.bd=ph.bd;if(!k.pu&&ph.pu)fill.pu=ph.pu;if(Object.keys(fill).length)out[hit]={...k,...fill};return;}
    if(!id&&!url&&out.some(x=>x&&x.data===ph.data))return;const i=out.length;if(id)seenId.set(id,i);if(url)seenUrl.set(url,i);out.push(ph);});return out;};
  const mergePhotoMap=(lm,cm)=>{lm=lm||{};cm=cm||{};const out={...cm};Object.keys(lm).forEach(k=>{out[k]=unionPhotos(lm[k],cm[k]);});return out;};
  const mergePoint=(lp,cp,bp)=>{if(!cp)return lp;if(!lp)return cp;const bb=bp||{};return{...cp,uid:lp.uid,name:pick(lp.name,cp.name,bb.name),date:pick(lp.date,cp.date,bb.date),measured:mergeObj(lp.measured,cp.measured,bb.measured),dates:mergeObj(lp.dates,cp.dates,bb.dates),photos:mergePhotoMap(lp.photos,cp.photos)};};
  // v2.5.0 名前でなく番号（uid）で照合する。名前が重なったら、あとから足した方に（2）を付ける
  const lps=withUids((l.points||[]).filter(Boolean)),cps=withUids((c.points||[]).filter(Boolean)),bps=withUids((b.points||[]).filter(Boolean));
  const byUid=(arr)=>new Map(arr.map(pt=>[pt.uid,pt]));
  const cm=byUid(cps),bm=byUid(bps),lm=byUid(lps);
  const outPoints=lps.map(lp=>mergePoint(lp,cm.get(lp.uid),bm.get(lp.uid)));
  // 測点を消すボタンは無い → この端末で測点数が減っていたら事故。クラウド側の測点は消さずに残す
  const lostLocally=lps.length<bps.length;
  cps.forEach(cp=>{if(!lm.has(cp.uid)&&(!bm.has(cp.uid)||lostLocally))outPoints.push(cp);});
  return stripTrashed({
    pipeType:pick(l.pipeType,c.pipeType,b.pipeType),roadType:pick(l.roadType,c.roadType,b.roadType),surfaceType:pick(l.surfaceType,c.surfaceType,b.surfaceType),
    header:mergeObj(l.header,c.header,b.header),design:mergeObj(l.design,c.design,b.design),points:uniqNames(outPoints),
    albumPhotos:unionPhotos(l.albumPhotos,c.albumPhotos),albumPositions:pick(l.albumPositions,c.albumPositions,b.albumPositions),
    checkItems:pick(l.checkItems,c.checkItems,b.checkItems),checkPhotos:mergePhotoMap(l.checkPhotos,c.checkPhotos),
    checkNotes:mergeObj(l.checkNotes,c.checkNotes,b.checkNotes),checkDims:mergeObj(l.checkDims,c.checkDims,b.checkDims),
    // ゴミ箱は全端末ぶんを合わせる（消した写真はどの端末からも戻ってこない。戻した写真は戻る）
    photoTrash:unionTrash(l.photoTrash,c.photoTrash),
  });
}
// 開いている測点（区画）の画面の写しに、他の端末の変更を取り込む（v2.2.0）。mine=画面の写し、theirs=統合後の測点、base=統合前の測点。
// 自分が base から変えた数字・足した写真は残し、それ以外は theirs に合わせる。ゴミ箱に入った写真は戻さない。別の物（番号が違う）の時は何もしない
function rebasePoint(mine,theirs,base,trash){
  if(!mine||!theirs||!base)return mine;
  if(mine.uid&&theirs.uid&&base.uid?(mine.uid!==base.uid||theirs.uid!==base.uid):(mine.name!==base.name||theirs.name!==base.name))return mine;
  // 自分は何も変えていない → 統合後の測点をそのまま写す（表記の違いだけで保存し直さないように）
  try{if(JSON.stringify(mine)===JSON.stringify(base))return JSON.parse(JSON.stringify(theirs));}catch(e){return mine;}
  try{const m=mergeProjectData({points:[mine],photoTrash:trash},{points:[theirs],photoTrash:trash},{points:[base]});return(m&&m.points&&m.points[0])||mine;}catch(e){return mine;}
}
// 起動時・工事切替時の最初の画面: 設定済みなら入力画面（公共=現場入力、簡易=撮影チェックリスト）、未設定なら工事情報
function landingFor(n){const h=(n&&n.header)||{};if(!String(h.projectName||"").trim())return"setup";if(h.projectType==="simple")return((n.checkItems||[]).length?"check":"setup");return((n.points||[]).length?"list":"setup");}
// 測点にデータ（写真・実測値）があるか
function hasPtData(pt){if(!pt)return false;if(Object.values(pt.photos||{}).some(a=>Array.isArray(a)&&a.length>0))return true;return Object.values(pt.measured||{}).some(v=>v!==undefined&&v!==null&&String(v).trim()!=="");}
// 保存ガード: 最後に同期した版より測点が減っていたら、消えた測点を戻してから保存（測点を消すボタンは無い＝減るのは事故）
function guardLostPoints(local,base){
  const lps=(local&&local.points)||[];const bps=withUids((base&&base.points)||[]);
  if(!bps.length||lps.length>=bps.length)return null;
  const have=new Set(withUids(lps).map(p=>p&&p.uid));
  const add=bps.filter(bp=>bp&&bp.name&&!have.has(bp.uid));
  if(!add.length)return null;
  return{data:{...local,points:[...lps,...add]},restored:add.length};
}
// 救出: この端末に残っている測点が、クラウドから消えていたら戻す（2026/9/25 20:59 の件）
//  ・クラウドに無い測点（写真・実測あり／または測点数そのものが減っている）→ 戻す
//  ・クラウドの同名測点が空っぽで、この端末にはデータあり → この端末の方で置き換え
//  ・他の端末で名前を変えただけの測点は戻さない（v2.5.0〜 番号（uid）で分かる。番号の無い古い記録は、写真が全部クラウド側にある時）
//  ・測点以外（工事情報・設計値など）はクラウド（新しい方）のまま
function rescueMerge(local,cloud){
  const L=local||{},C=cloud||{};
  const lps=withUids(L.points||[]).filter(p=>p&&p.name),cps=withUids((C.points||[]).filter(Boolean));
  if(!lps.length)return null;
  const cBy=new Map(cps.map(p=>[p.uid,p]));
  const keys=new Set();cps.forEach(p=>Object.values(p.photos||{}).forEach(a=>(Array.isArray(a)?a:[]).forEach(ph=>{if(!ph)return;if(ph.id)keys.add("i:"+ph.id);if(typeof ph.data==="string"&&!ph.data.startsWith("data:"))keys.add("d:"+ph.data);})));
  const photosOf=(p)=>{const r=[];Object.values(p.photos||{}).forEach(a=>(Array.isArray(a)?a:[]).forEach(ph=>{if(ph)r.push(ph);}));return r;};
  const movedAway=(p)=>{const ph=photosOf(p);return ph.length>0&&ph.every(x=>(x.id&&keys.has("i:"+x.id))||(typeof x.data==="string"&&keys.has("d:"+x.data)));};
  const drop=cps.length<lps.length;
  let restored=0;const out=[];const placed=new Set();
  lps.forEach(lp=>{
    const cp=cBy.get(lp.uid);
    if(cp&&!placed.has(cp)){placed.add(cp);if(!hasPtData(cp)&&hasPtData(lp)){out.push({...cp,...lp,name:cp.name});restored++;}else out.push(cp);return;}
    if(movedAway(lp))return;
    if(hasPtData(lp)||drop){out.push(lp);restored++;}
  });
  cps.forEach(cp=>{if(!placed.has(cp))out.push(cp);});
  if(!restored)return null;
  return{data:{...C,points:uniqNames(out)},restored};
}
// ═══════════════════════════════════════
// 復元の仕組み（v2.1.6）: 端末の控え／写真のゴミ箱／倉庫の写真との照合／クラウドの履歴
// ═══════════════════════════════════════
// 写真ファイル名に「どの測点・工程の写真か」を読める形で入れる（倉庫の写真だけからでも組み直せる）
function b64u(s){try{const b=new TextEncoder().encode(String(s??""));let bin="";b.forEach(x=>{bin+=String.fromCharCode(x);});return btoa(bin).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");}catch(e){return"";}}
function unb64u(s){try{const t=String(s||"").replace(/-/g,"+").replace(/_/g,"/");const bin=atob(t+(t.length%4?"=".repeat(4-t.length%4):""));const b=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)b[i]=bin.charCodeAt(i);return new TextDecoder().decode(b);}catch(e){return null;}}
function photoFileName(c){const ts=Date.now(),r=Math.random().toString(36).slice(2,6);
  if(c.kind==="ck")return`ck.${b64u(c.item)}.${ts}.${r}.jpg`;
  if(c.kind==="al")return`al.${b64u(c.phase)}.${b64u(c.position)}.${ts}.${r}.jpg`;
  return`pt.${b64u(c.point)}.${b64u(c.step)}.${ts}.${r}.jpg`;}
// 倉庫のファイル名 → {kind, point, step, item, phase, position, ts}。新しい名前も昔の名前（ハッシュ入り）も読む
function parsePhotoName(file,known){
  const k=known||{};const f=String(file||"");
  const parts=f.split(".");
  if(parts.length>=5&&parts[parts.length-1]==="jpg"&&/^\d{13}$/.test(parts[parts.length-3])&&["pt","ck","al"].includes(parts[0])){
    const ts=Number(parts[parts.length-3]);const mid=parts.slice(1,parts.length-3).map(unb64u);
    if(mid.some(x=>x===null))return null;
    if(parts[0]==="pt"&&mid.length===2)return{kind:"pt",point:mid[0],step:mid[1],ts};
    if(parts[0]==="ck"&&mid.length===1)return{kind:"ck",item:mid[0],ts};
    if(parts[0]==="al"&&mid.length===2)return{kind:"al",phase:mid[0],position:mid[1],ts};
    return null;
  }
  const m=f.match(/^(.+)_(\d{13})_([0-9a-z]{1,8})\.jpg$/);if(!m)return null;
  const head=m[1],ts=Number(m[2]);
  const findKey=(key,cands)=>{for(const c of (cands||[])){if(safeKey(String(c))===key)return String(c);}return null;};
  if(head.startsWith("check_")){const key=head.slice(6);const item=findKey(key,k.items);return{kind:"ck",item:item||null,rawKey:key,ts};}
  if(head.startsWith("album_")){const key=head.slice(6);return{kind:"al",phase:key==="pre"||key==="comp"?key:null,position:null,rawKey:key,ts};}
  const cut=head.lastIndexOf("_");if(cut<=0)return null;
  const pk=head.slice(0,cut),sk=head.slice(cut+1);
  const point=findKey(pk,k.points)||((/^[A-Za-z0-9._-]{1,40}$/.test(pk)&&!/^k[0-9a-z]{4,8}$/.test(pk))?pk:null);
  const step=findKey(sk,k.steps);
  return{kind:"pt",point,step,rawStep:step?null:sk,ts};
}
const isB64=(ph)=>!!ph&&typeof ph.data==="string"&&ph.data.startsWith("data:");
const photoUrlOf=(ph)=>(ph&&typeof ph.data==="string"&&/^https?:/.test(ph.data))?ph.data:null;
const samePhoto=(a,b)=>!!a&&!!b&&((a.id&&b.id&&a.id===b.id)||(!!photoUrlOf(a)&&photoUrlOf(a)===photoUrlOf(b)));
// ゴミ箱（消した写真はここへ。最後の操作が「消した」なら非表示、「戻した」なら表示）
const trashKeyOf=(t)=>(t&&(t.id||(t.data&&!String(t.data).startsWith("data:")?t.data:null)))||null;
const trashActive=(t)=>!!t&&(t.deletedAt||"")>(t.restoredAt||"");
function unionTrash(a,b){const m=new Map();[...(Array.isArray(a)?a:[]),...(Array.isArray(b)?b:[])].forEach(t=>{const k=trashKeyOf(t);if(!k)return;const p=m.get(k);const tv=(x)=>[x.deletedAt||"",x.restoredAt||""].sort().pop();if(!p||tv(t)>tv(p)||(tv(t)===tv(p)&&!isB64(t)&&isB64(p)))m.set(k,t);});return[...m.values()];}
function trashedKeys(trash){const s=new Set();(Array.isArray(trash)?trash:[]).forEach(t=>{if(!trashActive(t))return;if(t.id)s.add("i:"+t.id);const u=t.data&&!String(t.data).startsWith("data:")?t.data:null;if(u)s.add("d:"+u);});return s;}
const isTrashed=(ph,tk)=>!!ph&&tk.size>0&&((ph.id&&tk.has("i:"+ph.id))||(photoUrlOf(ph)&&tk.has("d:"+photoUrlOf(ph))));
// ゴミ箱に入っている写真は、どの端末から来ても表示しない（削除が全端末に伝わる）
function stripTrashed(d){const tk=trashedKeys(d.photoTrash);if(!tk.size)return d;const keep=(arr)=>(Array.isArray(arr)?arr:[]).filter(ph=>!isTrashed(ph,tk));
  const points=(d.points||[]).map(pt=>{if(!pt||!pt.photos)return pt;let ch=false;const ph={};Object.keys(pt.photos).forEach(k=>{const a=keep(pt.photos[k]);if(a.length!==(pt.photos[k]||[]).length)ch=true;ph[k]=a;});return ch?{...pt,photos:ph}:pt;});
  const checkPhotos={};Object.keys(d.checkPhotos||{}).forEach(k=>{checkPhotos[k]=keep(d.checkPhotos[k]);});
  return{...d,points,checkPhotos,albumPhotos:keep(d.albumPhotos)};}
// 写真を元の場所（測点・工程／チェック項目／台帳）へ足す。すでにある写真は足さない
function placePhotos(data,entries){
  const D=JSON.parse(JSON.stringify(data||{}));D.points=withUids(D.points||[]);D.checkPhotos=D.checkPhotos||{};D.albumPhotos=D.albumPhotos||[];D.checkItems=D.checkItems||[];D.albumPositions=(D.albumPositions&&D.albumPositions.length)?D.albumPositions:["始点","中間点","終点"];
  let added=0,newPoints=0;const skipped=[];
  (entries||[]).forEach(e=>{
    const ph={id:e.id||hashStr(e.data),data:e.data,time:e.time||"",...(Array.isArray(e.kv)?{kv:e.kv}:{}),...(e.note?{note:e.note}:{}),...(e.restored?{restored:e.restored}:{}),...(e.raw?{raw:e.raw}:{}),...(e.exif?{exif:e.exif}:{}),...(Array.isArray(e.bd)?{bd:e.bd}:{})};
    if(!ph.data){skipped.push(e);return;}
    if(e.kind==="ck"){if(!e.item){skipped.push(e);return;}if(!D.checkItems.includes(e.item))D.checkItems.push(e.item);const a=D.checkPhotos[e.item]=D.checkPhotos[e.item]||[];if(a.some(x=>samePhoto(x,ph)))return;a.push(ph);added++;return;}
    if(e.kind==="al"){const pos=e.position||"位置不明";if(!D.albumPositions.includes(pos)&&!(e.pu&&D.points.some(p=>p&&p.uid===e.pu)))D.albumPositions.push(pos);if(D.albumPhotos.some(x=>samePhoto(x,ph)))return;D.albumPhotos.push({...ph,phase:e.phase||"pre",position:pos,...(e.pu?{pu:e.pu}:{})});added++;return;}
    if(!e.point||e.step===null||e.step===undefined||e.step===""){skipped.push(e);return;}
    // v2.5.0 番号（puid）で探す。無ければ名前、その次に「前にその名前だった物」。箇所として振った番号（r:）がある時は、名前が同じでも別の物には入れない
    let pt=e.puid?D.points.find(p=>p&&p.uid===e.puid):null;
    if(!pt&&!String(e.puid||"").startsWith("r:"))pt=D.points.find(p=>p&&p.name===e.point)||D.points.find(p=>p&&p.uid==="n:"+e.point);
    if(!pt){const g=e.grp||pubGrpOfStep(D.checkItems,e.step);const b={name:e.point,...(g?{grp:g}:{})};let u=e.puid||uidByName(b);if(D.points.some(p=>p&&p.uid===u))u=newUid();
      pt={...b,date:e.date||"",measured:{},photos:{},dates:{},uid:u};D.points.push(pt);newPoints++;}
    pt.photos=pt.photos||{};pt.dates=pt.dates||{};const sk=String(e.step);
    const a=pt.photos[sk]=pt.photos[sk]||[];if(a.some(x=>samePhoto(x,ph)))return;a.push(ph);added++;
    if(e.date&&!pt.dates[sk])pt.dates[sk]=e.date;if(e.date&&!pt.date)pt.date=e.date;
  });
  // 新しく作った測点は No.番号順に並べ直す（既存の並びは崩さない）
  if(newPoints>0){const num=(p)=>{const m=String(p&&p.name||"").match(/^No\.?\s*(\d+)/i);return m?Number(m[1]):Infinity;};const mp=D.points.filter(p=>!(p&&p.grp));const allNum=mp.every(p=>num(p)!==Infinity);if(allNum)D.points=[...mp.sort((a,b)=>num(a)-num(b)),...D.points.filter(p=>p&&p.grp)];}
  D.points=uniqNames(D.points);
  return{data:D,added,newPoints,skipped};
}
// 過去の版・バックアップから「足りない分だけ」戻す（今の入力は上書きしない）
function additiveRestore(cur,old){
  const C=JSON.parse(JSON.stringify(cur||{}));const O=old||{};const tk=trashedKeys(unionTrash(C.photoTrash,O.photoTrash));
  C.points=withUids(C.points||[]);C.checkPhotos=C.checkPhotos||{};C.albumPhotos=C.albumPhotos||[];C.checkItems=C.checkItems||[];
  let addP=0,addPh=0,addV=0;const empty=(v)=>v===undefined||v===null||String(v).trim()==="";
  // v2.5.0 番号（uid）で照合。番号の無い古い版の時だけ、名前でも探す
  const byName=new Map(C.points.filter(p=>p&&p.name).map(p=>[p.name,p])),byUid=new Map(C.points.filter(Boolean).map(p=>[p.uid,p]));const hadUid=(O.points||[]).map(p=>!!(p&&p.uid));
  withUids(O.points||[]).forEach((op,oi)=>{if(!op||!op.name)return;let cp=byUid.get(op.uid)||(hadUid[oi]?null:byName.get(op.name));
    if(!cp){cp={name:op.name,...(op.grp?{grp:op.grp}:{}),date:op.date||"",measured:{},photos:{},dates:{},uid:op.uid};C.points.push(cp);byName.set(op.name,cp);byUid.set(op.uid,cp);addP++;}
    cp.photos=cp.photos||{};cp.measured=cp.measured||{};cp.dates=cp.dates||{};
    Object.entries(op.photos||{}).forEach(([k,arr])=>(Array.isArray(arr)?arr:[]).forEach(ph=>{if(!ph||isB64(ph)||isTrashed(ph,tk))return;const l=cp.photos[k]=cp.photos[k]||[];if(!l.some(x=>samePhoto(x,ph))){l.push(ph);addPh++;}}));
    Object.entries(op.measured||{}).forEach(([k,v])=>{if(!empty(v)&&empty(cp.measured[k])){cp.measured[k]=v;addV++;}});
    Object.entries(op.dates||{}).forEach(([k,v])=>{if(v&&!cp.dates[k])cp.dates[k]=v;});
    if(!cp.date&&op.date)cp.date=op.date;});
  Object.entries(O.checkPhotos||{}).forEach(([k,arr])=>(Array.isArray(arr)?arr:[]).forEach(ph=>{if(!ph||isB64(ph)||isTrashed(ph,tk))return;const l=C.checkPhotos[k]=C.checkPhotos[k]||[];if(!l.some(x=>samePhoto(x,ph))){l.push(ph);addPh++;if(!C.checkItems.includes(k))C.checkItems.push(k);}}));
  (O.albumPhotos||[]).forEach(ph=>{if(!ph||isB64(ph)||isTrashed(ph,tk))return;if(!C.albumPhotos.some(x=>samePhoto(x,ph))){C.albumPhotos.push(ph);addPh++;}});
  ["checkNotes","checkDims"].forEach(f=>{const src=O[f]||{};C[f]=C[f]||{};Object.keys(src).forEach(k=>{if(C[f][k]===undefined){C[f][k]=src[k];addV++;}});});
  ["header","design"].forEach(f=>{const src=O[f]||{};C[f]=C[f]||{};Object.keys(src).forEach(k=>{if(empty(C[f][k])&&!empty(src[k])){C[f][k]=src[k];addV++;}});});
  if((!C.checkItems||!C.checkItems.length)&&(O.checkItems||[]).length){C.checkItems=O.checkItems;addV++;}
  C.photoTrash=unionTrash(C.photoTrash,O.photoTrash);C.points=uniqNames(C.points);
  return{data:C,addP,addPh,addV};
}
// ═══════════════════════════════════════
// 変更の記録（v2.1.7）: 保存のたびに「何が・何から・何へ」を1件ずつ残す（端末＋倉庫）。1件ずつ元に戻せる
// ═══════════════════════════════════════
// キーの順番に左右されない比較
function stab(v){if(typeof v==="string"&&v.length>200&&v.startsWith("data:"))return JSON.stringify("data:"+v.length+":"+v.slice(-24));if(Array.isArray(v))return"["+v.map(stab).join(",")+"]";if(v&&typeof v==="object")return"{"+Object.keys(v).filter(k=>v[k]!==undefined).sort().map(k=>JSON.stringify(k)+":"+stab(v[k])).join(",")+"}";return JSON.stringify(v===undefined?null:v);}
const jsEq=(a,b)=>stab(a)===stab(b);
// 端末内の未送信写真（base64）は記録に入れない
function slimV(v){if(v===undefined)return null;if(typeof v==="string")return v.startsWith("data:")?"(未送信の写真)":v;if(Array.isArray(v))return v.map(slimV);if(v&&typeof v==="object"){const o={};Object.keys(v).forEach(k=>{if(v[k]!==undefined)o[k]=slimV(v[k]);});return o;}return v;}
const pkeyOf=(ph)=>(ph&&typeof ph==="object")?(ph.id||ph.data||null):JSON.stringify(ph);
const isPendRef=(v)=>typeof v==="string"&&(v.startsWith("data:")||v.startsWith("idb:"));
// 送信待ち→URLへの置き換えは「変更」に数えない
function photoSame(a,b){const strip=(p)=>{const o={...(p||{})};["data","raw"].forEach(k=>{if(o[k]===undefined||o[k]===null||isPendRef(o[k]))delete o[k];});return o;};const A=strip(a),B=strip(b);["data","raw"].forEach(k=>{if((A[k]===undefined)!==(B[k]===undefined)){delete A[k];delete B[k];}});return jsEq(A,B);}
function diffData(A,B){
  const a=A||{},b=B||{};const out=[];const add=(r)=>out.push(r);
  const isObj=(x)=>x&&typeof x==="object"&&!Array.isArray(x);
  ["pipeType","roadType","surfaceType"].forEach(k=>{if(!jsEq(a[k],b[k]))add({area:"type",pt:null,fld:k,kind:"set",old:slimV(a[k]),new:slimV(b[k])});});
  const dObj=(area,pt,x,y)=>{x=isObj(x)?x:{};y=isObj(y)?y:{};new Set([...Object.keys(x),...Object.keys(y)]).forEach(k=>{if(jsEq(x[k],y[k]))return;add({area,pt,fld:k,kind:(x[k]===undefined)?"add":(y[k]===undefined)?"del":"set",old:slimV(x[k]),new:slimV(y[k])});});};
  const dPh=(area,pt,fld,x,y)=>{x=Array.isArray(x)?x:[];y=Array.isArray(y)?y:[];const yk=new Map(y.map(p=>[pkeyOf(p),p]));const xk=new Map(x.map(p=>[pkeyOf(p),p]));
    x.forEach(p=>{const k=pkeyOf(p);if(!yk.has(k))add({area,pt,fld,kind:"del",old:slimV(p),new:null});else if(!photoSame(p,yk.get(k)))add({area,pt,fld,kind:"set",old:slimV(p),new:slimV(yk.get(k))});});
    y.forEach(p=>{if(!xk.has(pkeyOf(p)))add({area,pt,fld,kind:"add",old:null,new:slimV(p)});});};
  ["header","design","checkNotes","checkDims"].forEach(k=>dObj(k,null,a[k],b[k]));
  ["checkItems","albumPositions"].forEach(k=>{if(!jsEq(a[k],b[k]))add({area:k,pt:null,fld:null,kind:"set",old:slimV(a[k]),new:slimV(b[k])});});
  const ca=isObj(a.checkPhotos)?a.checkPhotos:{},cb=isObj(b.checkPhotos)?b.checkPhotos:{};new Set([...Object.keys(ca),...Object.keys(cb)]).forEach(k=>dPh("checkPhotos",null,k,ca[k],cb[k]));
  dPh("albumPhotos",null,null,a.albumPhotos,b.albumPhotos);
  const byN=(arr)=>{const m=new Map();(Array.isArray(arr)?arr:[]).forEach(p=>{if(isObj(p)&&p.name&&!m.has(p.name))m.set(p.name,p);});return m;};
  const pa=byN(a.points),pb=byN(b.points);
  [...new Set([...pa.keys(),...pb.keys()])].forEach(n=>{const x=pa.get(n),y=pb.get(n);if(x===y||jsEq(x,y))return;
    if(!x){add({area:"point",pt:n,fld:null,kind:"add",old:null,new:slimV(y)});return;}
    if(!y){add({area:"point",pt:n,fld:null,kind:"del",old:slimV(x),new:null});return;}
    if(!jsEq(x.date,y.date))add({area:"pt.date",pt:n,fld:null,kind:"set",old:slimV(x.date),new:slimV(y.date)});
    dObj("pt.measured",n,x.measured,y.measured);dObj("pt.dates",n,x.dates,y.dates);
    const xp=isObj(x.photos)?x.photos:{},yp=isObj(y.photos)?y.photos:{};new Set([...Object.keys(xp),...Object.keys(yp)]).forEach(k=>dPh("pt.photos",n,k,xp[k],yp[k]));
    new Set([...Object.keys(x),...Object.keys(y)]).forEach(k=>{if(["name","date","measured","dates","photos","uid"].includes(k))return;if(!jsEq(x[k],y[k]))add({area:"pt.other",pt:n,fld:k,kind:"set",old:slimV(x[k]),new:slimV(y[k])});});});
  const known=["_meta","points","header","design","checkNotes","checkDims","checkItems","albumPositions","checkPhotos","albumPhotos","photoTrash","pipeType","roadType","surfaceType"];
  new Set([...Object.keys(a),...Object.keys(b)]).forEach(k=>{if(known.includes(k))return;if(!jsEq(a[k],b[k]))add({area:"other",pt:null,fld:k,kind:"set",old:slimV(a[k]),new:slimV(b[k])});});
  return out;
}
// 端末ごとの通し番号（記録のキー＝端末ID:番号。同じ記録が端末と倉庫の両方にあっても1件に数える）
function nextLogSeq(){try{const n=Number(localStorage.getItem("dekigata_log_seq")||0)+1;localStorage.setItem("dekigata_log_seq",String(n));return n;}catch(e){return Date.now()*1000+Math.floor(Math.random()*1000);}}
// 表示用：打ちかけの途中経過（1→11→115→1150 のように、10秒以内に同じ項目へ書き足しただけ）は1件にまとめる。
// 消した・書き換えた途中の値（1150→115 など）は、戻せるように必ず別の1件で残す
function buildChangeList(recs,showAll){
  const valueAreas=new Set(["type","header","design","checkNotes","checkDims","pt.measured","pt.dates","pt.date","pt.other","other","checkItems","albumPositions"]);
  const asc=[...recs].sort((x,y)=>String(x.at).localeCompare(String(y.at))||((x.seq||0)-(y.seq||0)));
  const merged=[];
  asc.forEach(r=>{
    const prev=merged[merged.length-1];
    const isEdit=(x)=>!x.via||x.via==="edit";
    const typing=!!prev&&isEdit(prev)&&isEdit(r)&&valueAreas.has(r.area)&&prev.area===r.area&&prev.dev===r.dev&&(prev.pt||"")===(r.pt||"")&&(prev.fld||"")===(r.fld||"")
      &&typeof prev.new==="string"&&typeof r.new==="string"&&r.new.length>prev.new.length&&r.new.startsWith(prev.new)&&jsEq(r.old,prev.new)
      &&Date.parse(r.at)-Date.parse(prev.atLast||prev.at)<=10000;
    if(typing){prev.new=r.new;prev.atLast=r.at;prev.keys.push(r.key);return;}
    merged.push({...r,keys:[r.key]});});
  // 測点名の変更（同じ保存で「消えた名前」と「増えた名前」が1つずつ）
  const groups=new Map();merged.forEach(r=>{if(r.area==="point"){const g=`${r.dev}|${r.at}`;if(!groups.has(g))groups.set(g,[]);groups.get(g).push(r);}});
  groups.forEach(g=>{const dels=g.filter(r=>r.kind==="del"),adds=g.filter(r=>r.kind==="add");if(dels.length===1&&adds.length===1){dels[0].renameTo=adds[0].pt;adds[0].hidden=true;}});
  const out=merged.filter(r=>!r.hidden&&!(r.area==="pt.other"&&r.fld==="uid")&&!(r.old===null&&r.new===null)&&!(jsEq(r.old,r.new)));
  const shown=showAll?out:out.filter(r=>r.kind==="del"||r.kind==="set"||r.renameTo);
  return shown.reverse();
}
// ── 倉庫（Storage）にJSONを置く：変更の記録・過去の版。倉庫は消せない設定なので、上書き・削除されない ──
async function sbUploadJson(path,obj,keepalive){try{const body=JSON.stringify(obj);const res=await fetch(`${SB_URL}/storage/v1/object/dekigata-photos/${path}`,{method:"POST",headers:{"apikey":SB_KEY,"Authorization":`Bearer ${SB_KEY}`,"Content-Type":"application/json"},body,keepalive:!!keepalive&&body.length<60000});return res.ok;}catch(e){return false;}}
async function sbListFolder(prefix){const out=[];for(let off=0;off<10000;off+=1000){const res=await fetch(`${SB_URL}/storage/v1/object/list/dekigata-photos`,{method:"POST",headers:sbHeaders,body:JSON.stringify({prefix,limit:1000,offset:off,sortBy:{column:"name",order:"asc"}})});if(!res.ok)throw new Error("list failed");const rows=await res.json();(rows||[]).forEach(r=>{if(r&&r.name&&r.id!==null)out.push(r);});if(!rows||rows.length<1000)break;}return out;}
async function sbGetJson(path){const res=await fetch(`${SB_URL}/storage/v1/object/public/dekigata-photos/${path}`);if(!res.ok)throw new Error("get failed");return res.json();}
// データベース側の記録（入っていれば使う。無ければ空）
async function sbFetchDbChanges(pid){try{const r=await fetch(`${SB_URL}/rest/v1/dekigata_changes?id=eq.${pid}&select=cid,at,area,pt,fld,kind,old_v,new_v,by_device,app_v&order=cid.desc&limit=1000`,{headers:sbHeaders});if(!r.ok)return[];const rows=await r.json();return(Array.isArray(rows)?rows:[]).map(x=>({key:"db:"+x.cid,seq:x.cid,at:x.at,dev:x.by_device||"",v:x.app_v||"",via:"",area:x.area,pt:x.pt,fld:x.fld,kind:x.kind,old:x.old_v===undefined?null:x.old_v,new:x.new_v===undefined?null:x.new_v,src:"db"}));}catch(e){return[];}}
// v2.5.0 前の版で撮った写真の黒板を調べるための記録（数字・日付の変更と、写真が入った順）。1,000行ずつ、最後まで読む
async function sbFetchRows(q){const out=[];for(let off=0;off<50000;off+=1000){const r=await fetch(`${SB_URL}/rest/v1/${q}&limit=1000&offset=${off}`,{headers:sbHeaders});if(!r.ok)throw new Error("rows failed");const rows=await r.json();if(!Array.isArray(rows))throw new Error("rows bad");rows.forEach(x=>out.push(x));if(rows.length<1000)break;}return out;}
async function sbFetchBoardLog(pid){const q=(a)=>`dekigata_changes?id=eq.${pid}&area=in.(${a.map(x=>`%22${x}%22`).join(",")})&order=cid.asc`;
  const vals=await sbFetchRows(`${q(["pt.measured","pt.dates","pt.date"])}&select=cid,area,pt,fld,old_v,new_v`);const adds=await sbFetchRows(`${q(["pt.photos"])}&kind=eq.add&select=cid,pt,phid:new_v->>id`);
  return{vals,adds:new Map(adds.filter(x=>x.phid).map(x=>[x.phid,x]))};}
// 削除した工事：データベースの仕組みがあればそれで戻す。無ければ中身を読んで「新しい工事として」戻す
function countPhotosIn(d){d=d||{};let n=0;(d.points||[]).forEach(pt=>Object.values((pt&&pt.photos)||{}).forEach(a=>{n+=(Array.isArray(a)?a.length:0);}));Object.values(d.checkPhotos||{}).forEach(a=>{n+=(Array.isArray(a)?a.length:0);});n+=Array.isArray(d.albumPhotos)?d.albumPhotos.length:0;return n;}
async function sbListDeleted(){
  try{const r=await fetch(`${SB_URL}/rest/v1/rpc/dekigata_list_deleted`,{method:"POST",headers:sbHeaders,body:"{}"});if(r.ok){const rows=await r.json();if(Array.isArray(rows))return{rpc:true,rows};}}catch(e){}
  const r2=await fetch(`${SB_URL}/rest/v1/dekigata_deleted?select=id,name,deleted_at,data&order=deleted_at.desc&limit=50`,{headers:sbHeaders});if(!r2.ok)throw new Error("deleted list failed");const rows=await r2.json();
  return{rpc:false,rows:(Array.isArray(rows)?rows:[]).map(x=>({id:x.id,name:x.name,deleted_at:x.deleted_at,n_points:((x.data&&x.data.points)||[]).length,n_photos:countPhotosIn(x.data),data:x.data}))};}
async function sbRestoreDeletedRpc(id){try{const r=await fetch(`${SB_URL}/rest/v1/rpc/dekigata_restore_deleted`,{method:"POST",headers:sbHeaders,body:JSON.stringify({p_id:id})});if(!r.ok)return null;return await r.json();}catch(e){return null;}}
// ── 撮影情報（EXIF）を読む：日時・機種・位置（入っていれば） ──
function readExif(buf){try{const v=new DataView(buf);if(v.byteLength<4||v.getUint16(0)!==0xFFD8)return null;let o=2;
  while(o+4<=v.byteLength){const mk=v.getUint16(o);if((mk&0xFF00)!==0xFF00)break;const sz=v.getUint16(o+2);
    if(mk===0xFFE1&&o+10<=v.byteLength&&v.getUint32(o+4)===0x45786966)return parseTiff(v,o+10);
    if(mk===0xFFDA)break;o+=2+sz;}
  return null;}catch(e){return null;}}
function parseTiff(v,t){const le=v.getUint16(t)===0x4949;const u16=(p)=>v.getUint16(p,le),u32=(p)=>v.getUint32(p,le);if(u16(t+2)!==42)return null;
  const str=(p,n)=>{let s="";for(let i=0;i<n&&p+i<v.byteLength;i++){const c=v.getUint8(p+i);if(!c)break;s+=String.fromCharCode(c);}return s.trim();};
  const sizes={1:1,2:1,3:2,4:4,5:8,7:1,9:4,10:8};
  const readIfd=(off)=>{const out={};if(!off||t+off+2>v.byteLength)return out;const n=u16(t+off);for(let i=0;i<n;i++){const e=t+off+2+i*12;if(e+12>v.byteLength)break;const tag=u16(e),type=u16(e+2),cnt=u32(e+4);const sz=(sizes[type]||1)*cnt;const vp=sz>4?t+u32(e+8):e+8;if(vp+Math.min(sz,8)>v.byteLength)continue;
    if(type===2)out[tag]=str(vp,cnt);else if(type===3)out[tag]=u16(vp);else if(type===4)out[tag]=u32(vp);else if(type===5){const a=[];for(let j=0;j<cnt&&vp+j*8+8<=v.byteLength;j++){const nn=u32(vp+j*8),dd=u32(vp+j*8+4);a.push(dd?nn/dd:0);}out[tag]=cnt===1?a[0]:a;}}return out;};
  const i0=readIfd(u32(t+4));const ex=i0[0x8769]?readIfd(i0[0x8769]):{};const gp=i0[0x8825]?readIfd(i0[0x8825]):{};
  const r={};if(i0[0x010F])r.make=i0[0x010F];if(i0[0x0110])r.model=i0[0x0110];
  const dt=ex[0x9003]||i0[0x0132];if(dt)r.dt=dt;if(ex[0x9011])r.tz=ex[0x9011];
  const dms=(a)=>Array.isArray(a)&&a.length===3?a[0]+a[1]/60+a[2]/3600:null;const la=dms(gp[2]),lo=dms(gp[4]);
  if(la!==null&&lo!==null&&(la||lo)){r.lat=Math.round((gp[1]==="S"?-la:la)*1e6)/1e6;r.lon=Math.round((gp[3]==="W"?-lo:lo)*1e6)/1e6;}
  return Object.keys(r).length?r:null;}
const rawTries=new Map();
// 入力済みの「出来形」（工程番号で保存される実測値・写真）があるか → 種別を変えると工程がずれるのでロック
function hasDekigataData(pts){return(pts||[]).some(pt=>pt&&(Object.entries(pt.measured||{}).some(([k,v])=>/^\d+_/.test(k)&&v!==undefined&&v!==null&&String(v).trim()!=="")||Object.entries(pt.photos||{}).some(([k,a])=>/^\d+$/.test(k)&&Array.isArray(a)&&a.length>0)));}
// ── 端末の控え（IndexedDB）: 撮った写真は、クラウドに届いたと確認できるまで端末に別保存 ──
// v2.1.7: 同じ箱に「変更の記録(changes)」と「過去の版(snaps)」も入れる。開けない時は4秒で諦める（保存は止めない）
const JDB="dekigata_journal",JSTORE="shots",JCHG="changes",JSNAP="snaps",JBASE="bases";let jdbP=null;const journalIds=new Set();
function jdb(){if(!jdbP){jdbP=new Promise((res,rej)=>{try{if(typeof indexedDB==="undefined")return rej(new Error("no idb"));
  const to=setTimeout(()=>rej(new Error("idb timeout")),4000);
  const r=indexedDB.open(JDB,2);
  r.onupgradeneeded=()=>{const db=r.result;
    if(!db.objectStoreNames.contains(JSTORE)){const s=db.createObjectStore(JSTORE,{keyPath:"id"});s.createIndex("projectId","projectId");}
    if(!db.objectStoreNames.contains(JCHG)){const s=db.createObjectStore(JCHG,{keyPath:"key"});s.createIndex("projectId","projectId");}
    if(!db.objectStoreNames.contains(JSNAP)){const s=db.createObjectStore(JSNAP,{keyPath:"sid",autoIncrement:true});s.createIndex("projectId","projectId");}
    if(!db.objectStoreNames.contains(JBASE))db.createObjectStore(JBASE,{keyPath:"pid"});};
  r.onsuccess=()=>{clearTimeout(to);const db=r.result;db.onversionchange=()=>{try{db.close();}catch(e){}jdbP=null;};res(db);};
  r.onerror=()=>{clearTimeout(to);rej(r.error);};
}catch(e){rej(e);}}).catch(e=>{jdbP=null;throw e;});}return jdbP;}
async function jTxS(store,mode,fn){const db=await jdb();return new Promise((res,rej)=>{const tx=db.transaction(store,mode);const st=tx.objectStore(store);let out;try{out=fn(st);}catch(e){rej(e);return;}tx.oncomplete=()=>res(out&&out.result!==undefined?out.result:out);tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error);});}
async function jTx(mode,fn){return jTxS(JSTORE,mode,fn);}
async function jChgPut(rows){if(!rows||!rows.length)return true;try{await jTxS(JCHG,"readwrite",st=>{rows.forEach(r=>st.put(r));return null;});return true;}catch(e){return false;}}
async function jChgAll(pid){try{const r=await jTxS(JCHG,"readonly",st=>st.index("projectId").getAll(pid));return Array.isArray(r)?r:[];}catch(e){return[];}}
async function jChgMarkUp(keys){try{await jTxS(JCHG,"readwrite",st=>{keys.forEach(k=>{const g=st.get(k);g.onsuccess=()=>{if(g.result)st.put({...g.result,up:1});};});return null;});return true;}catch(e){return false;}}
async function jChgPrune(pid,keep){try{const all=await jChgAll(pid);if(all.length<=keep)return;const del=all.filter(r=>r.up).sort((a,b)=>(a.seq||0)-(b.seq||0)).slice(0,all.length-keep).map(r=>r.key);if(del.length)await jTxS(JCHG,"readwrite",st=>{del.forEach(k=>st.delete(k));return null;});}catch(e){}}
async function jSnapPut(rec){try{await jTxS(JSNAP,"readwrite",st=>st.add(rec));return true;}catch(e){return false;}}
async function jSnapAll(pid){try{const r=await jTxS(JSNAP,"readonly",st=>st.index("projectId").getAll(pid));return Array.isArray(r)?r:[];}catch(e){return[];}}
// 同期の「元」（最後にクラウドと合わせた版）。未送信のまま閉じても、次に開いた時に正しく3者照合できるように残す
async function jBasePut(pid,updatedAt,data){if(!pid||!updatedAt)return false;try{await jTxS(JBASE,"readwrite",st=>st.put({pid,updatedAt,data:data||{}}));return true;}catch(e){return false;}}
async function jBaseGet(pid){try{const r=await jTxS(JBASE,"readonly",st=>st.get(pid));return r||null;}catch(e){return null;}}
async function jSnapPrune(pid,keep){try{const all=await jSnapAll(pid);if(all.length<=keep)return;const del=all.sort((a,b)=>a.sid-b.sid).slice(0,all.length-keep).map(r=>r.sid);await jTxS(JSNAP,"readwrite",st=>{del.forEach(k=>st.delete(k));return null;});}catch(e){}}
async function jPut(rec){try{await jTx("readwrite",st=>st.put(rec));if(rec&&rec.id)journalIds.add(rec.id);return true;}catch(e){return false;}}
async function jAll(projectId){try{const r=await jTx("readonly",st=>projectId?st.index("projectId").getAll(projectId):st.getAll());const arr=Array.isArray(r)?r:[];arr.forEach(e=>{if(e&&e.id&&(e.data||e.url))journalIds.add(e.id);});return arr;}catch(e){return[];}}
async function jPatch(id,patch){try{await jTx("readwrite",st=>{const g=st.get(id);g.onsuccess=()=>{if(g.result)st.put({...g.result,...patch});};return null;});return true;}catch(e){return false;}}
async function jDel(ids){try{await jTx("readwrite",st=>{(ids||[]).forEach(id=>st.delete(id));return null;});return true;}catch(e){return false;}}
// ── この端末の名前（履歴に「どの端末が書いたか」を残す） ──
function deviceId(){try{let v=localStorage.getItem("dekigata_device_id");if(!v){v=genUUID().slice(0,8);localStorage.setItem("dekigata_device_id",v);}return v;}catch(e){return"x";}}
function uaKind(ua){ua=String(ua||(typeof navigator!=="undefined"?navigator.userAgent:""));if(/iPhone/.test(ua))return"iPhone";if(/iPad/.test(ua)||(/Macintosh/.test(ua)&&typeof navigator!=="undefined"&&navigator.maxTouchPoints>1))return"iPad";if(/Macintosh/.test(ua))return"Mac/iPad";if(/Android/.test(ua))return"Android";if(/Windows/.test(ua))return"PC";return"端末";}
function deviceLabel(){try{const v=localStorage.getItem("dekigata_device_label");if(v&&v.trim())return v.trim();}catch(e){}return`${uaKind()}-${deviceId().slice(0,4)}`;}
// v2.3.0 主任技術者の印（認印）の画像。★この端末の localStorage だけに置く。工事のデータ・クラウド・書き出し・記録・プログラムには入れない（GitHub もアプリのURLも外から見えるため）
const SEAL_KEY="dekigata_seals";
const sealKey=(n)=>String(n||"").replace(/[\s\u3000]+/g,"");   // 「信濃太郎」と「信濃 太郎」は同じ人
function loadSeals(){try{const o=JSON.parse(localStorage.getItem(SEAL_KEY)||"{}")||{};const r={};for(const k in o){const v=o[k];if(v&&typeof v.img==="string"&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(v.img))r[k]={name:String(v.name||k),img:v.img};}return r;}catch(e){return{};}}
function saveSeals(o){try{localStorage.setItem(SEAL_KEY,JSON.stringify(o));return true;}catch(e){return false;}}
// 選んだ画像 → 印だけの小さいPNG（360×360）。背景が透明の画像はそのまま余白だけ落とす。白い紙に押した印の写真は、赤い所だけを残して背景を透明にする。印が見つからなければ null
async function fileToSeal(file){
  const url=URL.createObjectURL(file);
  try{
    const im=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=url;});
    const iw=im&&(im.naturalWidth||im.width),ih=im&&(im.naturalHeight||im.height);if(!iw||!ih)return null;
    const k=Math.min(1,1600/Math.max(iw,ih)),w=Math.max(1,Math.round(iw*k)),h=Math.max(1,Math.round(ih*k));
    const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");x.drawImage(im,0,0,w,h);
    const d=x.getImageData(0,0,w,h),p=d.data;let clear=0;for(let i=3;i<p.length;i+=4)if(p[i]<200)clear++;
    if(clear<w*h*0.02){   // 透明な所が無い＝紙の写真：赤みの強さを濃さにして、色は朱色1色にそろえる
      for(let i=0;i<p.length;i+=4){const red=p[i]-Math.max(p[i+1],p[i+2]);p[i]=215;p[i+1]=45;p[i+2]=45;p[i+3]=Math.max(0,Math.min(255,Math.round((red-25)*2.6)));}
      x.putImageData(d,0,0);
    }
    // 印のある範囲（薄い点やゴミに引っぱられないように、列・行ごとの濃さの合計で見る）
    const cols=new Float64Array(w),rows=new Float64Array(h);let sum=0;
    for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){const a=p[(yy*w+xx)*4+3];if(a>60){cols[xx]+=a;rows[yy]+=a;sum+=a;}}
    if(sum<255*60)return null;
    const edge=(arr)=>{const lim=sum*0.0005;let a=0,b=arr.length-1;while(a<b&&arr[a]<lim)a++;while(b>a&&arr[b]<lim)b--;return[a,b];};
    const[x0,x1]=edge(cols),[y0,y1]=edge(rows);const bw=x1-x0+1,bh=y1-y0+1;if(bw<20||bh<20)return null;
    const side=Math.max(bw,bh)*1.04,N=360,o=document.createElement("canvas");o.width=N;o.height=N;
    const z=N/side;o.getContext("2d").drawImage(c,x0,y0,bw,bh,(N-bw*z)/2,(N-bh*z)/2,bw*z,bh*z);
    return o.toDataURL("image/png");
  }catch(e){return null;}finally{URL.revokeObjectURL(url);}
}
// 向きを直す（90°ずつ）
async function turnSeal(img){const im=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=img;});if(!im)return null;const N=im.width,o=document.createElement("canvas");o.width=N;o.height=N;const x=o.getContext("2d");x.translate(N,0);x.rotate(Math.PI/2);x.drawImage(im,0,0);return o.toDataURL("image/png");}
function deviceMeta(){return{device:deviceLabel(),deviceId:deviceId(),v:APP_VERSION,at:new Date().toISOString()};}
// ── 端末への保存（容量オーバーでも、写真を控えに逃がして保存を続ける） ──
let storageWarnSetter=null;let localWriteFull=false;
function writeLocalProjects(list){
  try{localStorage.setItem("dekigata_projects",JSON.stringify(list));localWriteFull=false;return true;}catch(e){localWriteFull=true;}
  try{const slim=(list||[]).map(p=>{const sw=(ph)=>isB64(ph)&&ph.id&&journalIds.has(ph.id)?{...ph,data:"idb:"+ph.id}:ph;return{...p,points:(p.points||[]).map(pt=>pt&&pt.photos?{...pt,photos:Object.fromEntries(Object.entries(pt.photos).map(([k,a])=>[k,(a||[]).map(sw)]))}:pt),checkPhotos:Object.fromEntries(Object.entries(p.checkPhotos||{}).map(([k,a])=>[k,(a||[]).map(sw)])),albumPhotos:(p.albumPhotos||[]).map(sw),photoTrash:(p.photoTrash||[]).map(sw)};});
    localStorage.setItem("dekigata_projects",JSON.stringify(slim));}catch(e){if(storageWarnSetter)storageWarnSetter(true);return false;}
  if(storageWarnSetter)storageWarnSetter(true);return true;
}
async function sbListPhotos(projectId){
  const out=[];for(let off=0;off<5000;off+=1000){const res=await fetch(`${SB_URL}/storage/v1/object/list/dekigata-photos`,{method:"POST",headers:sbHeaders,body:JSON.stringify({prefix:projectId,limit:1000,offset:off,sortBy:{column:"name",order:"asc"}})});if(!res.ok)throw new Error("list failed");const rows=await res.json();(rows||[]).forEach(r=>{if(r&&r.name&&r.id!==null)out.push(r);});if(!rows||rows.length<1000)break;}
  return out;
}
async function sbFetchHistory(projectId){const res=await fetch(`${SB_URL}/rest/v1/dekigata_history?id=eq.${projectId}&select=hid,archived_at,updated_at,reason,n_points,n_photos,new_n_points,new_n_photos,by_device,by_ua&order=archived_at.desc&limit=200`,{headers:sbHeaders});if(!res.ok)throw new Error("history failed");return res.json();}
async function sbFetchHistoryData(hid){const res=await fetch(`${SB_URL}/rest/v1/dekigata_history?hid=eq.${hid}&select=data`,{headers:sbHeaders});if(!res.ok)throw new Error("history failed");const rows=await res.json();return rows[0]?rows[0].data:null;}
function fmtJst(iso){try{return new Date(iso).toLocaleString("ja-JP",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"});}catch(e){return String(iso||"");}}
function tsDate(ts){const d=new Date(ts);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;}
function tsTime(ts){return new Date(ts).toLocaleTimeString("ja-JP",{hour:"2-digit",minute:"2-digit"});}
async function sbFetchDeleted(){const res=await fetch(`${SB_URL}/rest/v1/dekigata_deleted?select=id`,{headers:sbHeaders});if(!res.ok)throw new Error("deleted fetch failed");const rows=await res.json();return new Set(rows.map(r=>r.id));}
function getPendingDel(){try{return JSON.parse(localStorage.getItem("dekigata_pending_del")||"[]");}catch(e){return[];}}
function setPendingDel(a){try{localStorage.setItem("dekigata_pending_del",JSON.stringify(a||[]));}catch(e){}}
async function flushPendingDeletes(){const pend=getPendingDel();if(!pend.length)return;const left=[];for(const id of pend){try{const ok=await sbDeleteProject(id);if(!ok)left.push(id);}catch(e){left.push(id);}}setPendingDel(left);}
// 名前も測点も写真もない工事はクラウドに送らない（空の工事が量産されないように）
function isEmptyProject(d){d=d||{};if(d.header&&String(d.header.projectName||"").trim())return false;if((d.points||[]).length)return false;if((d.albumPhotos||[]).length)return false;if(Object.values(d.checkPhotos||{}).some(a=>(a||[]).length))return false;return true;}
async function sbDeleteProject(id){
  const res=await fetch(`${SB_URL}/rest/v1/dekigata_projects?id=eq.${id}`,{method:"DELETE",headers:sbHeaders});
  return res.ok;
}
// Storageのキーは英数字と . _ - のみ。日本語や記号はハッシュに置換
function countBase64(d){let n=0;const isB=(ph)=>ph&&typeof ph.data==="string"&&(ph.data.startsWith("data:")||ph.data.startsWith("idb:"));(d.points||[]).forEach(pt=>Object.values(pt.photos||{}).forEach(arr=>(arr||[]).forEach(ph=>{if(isB(ph))n++;})));(d.albumPhotos||[]).forEach(ph=>{if(isB(ph))n++;});Object.values(d.checkPhotos||{}).forEach(arr=>(arr||[]).forEach(ph=>{if(isB(ph))n++;}));return n;}
// 元写真（黒板なし）の送信待ち。黒板入りの写真が送れていれば「未送信」表示には数えないが、同期は続ける
function countRawPending(d){d=d||{};let n=0;const isP=(ph)=>ph&&typeof ph.raw==="string"&&ph.raw.startsWith("idb:");(d.points||[]).forEach(pt=>Object.values((pt&&pt.photos)||{}).forEach(arr=>(arr||[]).forEach(ph=>{if(isP(ph))n++;})));(d.albumPhotos||[]).forEach(ph=>{if(isP(ph))n++;});Object.values(d.checkPhotos||{}).forEach(arr=>(arr||[]).forEach(ph=>{if(isP(ph))n++;}));(d.photoTrash||[]).forEach(ph=>{if(isP(ph))n++;});return n;}
// 全体を見るハッシュ（過去の版が「変わったか」の判定用。hashStrは先頭だけを見るので使わない）
function fullHash(t){t=String(t||"");let h=2166136261;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619);}return(h>>>0).toString(36)+":"+t.length;}
function hashStr(t){t=String(t||"");const samp=t.slice(0,4000)+"|"+t.length;let h=0;for(let i=0;i<samp.length;i++){h=(h*31+samp.charCodeAt(i))|0;}return "h"+(h>>>0).toString(36);}
function safeKey(str){const t=String(str||"");if(/^[A-Za-z0-9._-]{1,40}$/.test(t))return t;let h=0;for(let i=0;i<t.length;i++){h=(h*31+t.charCodeAt(i))|0;}return "k"+(h>>>0).toString(36);}
async function sbUploadPhoto(path,blob){
  const res=await fetch(`${SB_URL}/storage/v1/object/dekigata-photos/${path}`,{
    method:"POST",
    headers:{"apikey":SB_KEY,"Authorization":`Bearer ${SB_KEY}`,"Content-Type":"image/jpeg"},
    body:blob
  });
  if(!res.ok)throw new Error("upload failed");
  return `${SB_URL}/storage/v1/object/public/dekigata-photos/${path}`;
}
async function sbFetchTemplates(){
  const res=await fetch(`${SB_URL}/rest/v1/dekigata_templates?select=*&order=sort_order.asc`,{headers:sbHeaders});
  if(!res.ok)throw new Error("tpl fetch failed");
  return res.json();
}
async function sbSaveTemplate(name,items){
  const res=await fetch(`${SB_URL}/rest/v1/dekigata_templates`,{method:"POST",headers:sbHeaders,body:JSON.stringify({name,items,sort_order:99})});
  return res.ok;
}

// ═══════════════════════════════════════
export default function App(){
  const[locked,setLocked]=useState(initialLocked);
  const[keyword,setKeyword]=useState("");
  const[kwError,setKwError]=useState(false);
  const[screen,setScreen]=useState("setup");
  const[pipeType,setPipeType]=useState("DCIP");
  const[roadType,setRoadType]=useState("shidou");
  const[surfaceType,setSurfaceType]=useState("asphalt");
  const[header,setHeader]=useState({projectName:"",location:"",diameter:150});
  const[design,setDesign]=useState({});
  const[points,setPoints]=useState([]);
  const[cur,setCur]=useState({name:"",date:"",measured:{},photos:{}});
  const[editIdx,setEditIdx]=useState(null);
  const[toast,setToast]=useState("");
  const[bulkCount,setBulkCount]=useState(1);
  const[inited,setInited]=useState(false);
  const[viewPhoto,setViewPhoto]=useState(null);
  const[phAct,setPhAct]=useState(null);const[phMoveOpen,setPhMoveOpen]=useState(false);const[phBusy,setPhBusy]=useState("");const[oldBd,setOldBd]=useState({});const[outChk,setOutChk]=useState(null);   // v2.2.7 写真の操作（1枚目にする・別の項目へ移す）
  const[camStep,setCamStep]=useState(null);
  const fileRef=useRef(null);
  const[photoStep,setPhotoStep]=useState(null);
  const[pendingShot,setPendingShot]=useState(null);
  const[previewZoom,setPreviewZoom]=useState(false);
  const[vp,setVp]=useState(()=>({w:window.innerWidth,h:window.innerHeight}));
  useEffect(()=>{const on=()=>setVp({w:window.innerWidth,h:window.innerHeight});const onOri=()=>{on();setTimeout(on,350);};window.addEventListener("resize",on);window.addEventListener("orientationchange",onOri);return()=>{window.removeEventListener("resize",on);window.removeEventListener("orientationchange",onOri);};},[]);
  const[albumTarget,setAlbumTarget]=useState(null);
  const[albumPhotos,setAlbumPhotos]=useState([]);
  const[albumPositions,setAlbumPositions]=useState(["始点","中間点","終点"]);
  const[newPosName,setNewPosName]=useState("");
  const[checkTarget,setCheckTarget]=useState(null);
  const[checkItems,setCheckItems]=useState([]);
  const[checkPhotos,setCheckPhotos]=useState({});
  const[templates,setTemplates]=useState([]);
  const[tplLoaded,setTplLoaded]=useState(false);
  const[newItemName,setNewItemName]=useState("");
  const[checkNotes,setCheckNotes]=useState({});
  const[unsynced,setUnsynced]=useState(0);
  const[rescueInfo,setRescueInfo]=useState("");
  const[newVer,setNewVer]=useState(false);
  const[fontScale,setFontScale]=useState(()=>{try{const v=localStorage.getItem("dekigata_zoom");return v?Number(v):1.15;}catch(e){return 1.15;}});
  const setZoom=(z)=>{setFontScale(z);try{localStorage.setItem("dekigata_zoom",String(z));}catch(e){}};
  const[checkDims,setCheckDims]=useState({});const[kkWithBlank,setKkWithBlank]=useState(false);const[kkPdfPt,setKkPdfPt]=useState(null);const[seals,setSeals]=useState(loadSeals);const[chiefOpen,setChiefOpen]=useState(false);const[kkTab,setKkTab]=useState(null);const[shotAct,setShotAct]=useState(null);const[pubOffOpen,setPubOffOpen]=useState(false);const[planIn,setPlanIn]=useState("");const[planOpen,setPlanOpen]=useState(false);const[planEd,setPlanEd]=useState(false);const[planNew,setPlanNew]=useState({});const[albAdd,setAlbAdd]=useState([]);const[ckG,setCkG]=useState(null);const[newItemCat,setNewItemCat]=useState("");const[manyVals,setManyVals]=useState({});const[freeOpen,setFreeOpen]=useState(false);   // 区画の画面で選んでいる区分のタブ（null＝すべて）
  const[treeOld,setTreeOld]=useState(()=>{try{return localStorage.getItem("dekigata_list_ui")==="old";}catch(e){return false;}});const[treeSt,setTreeSt]=useState({open:{b:true},todo:false});const[brId,setBrId]=useState(null);const[gridOn,setGridOn]=useState(false);const[gridAll,setGridAll]=useState(false);const[lastShots,setLastShots]=useState([]);const gridAdv=useRef(null),gridBack=useRef(null);   // v2.8.0 撮影ツリー：前の形で見る・開き具合・開いている枝・継手の表・さっき撮った所
  const[photoTrash,setPhotoTrash]=useState([]);
  const[storageWarn,setStorageWarn]=useState(false);storageWarnSetter=setStorageWarn;
  const[restoreOpen,setRestoreOpen]=useState(false);
  const[rc,setRc]=useState({});
  const[devLabel,setDevLabel]=useState(()=>deviceLabel());
  const[projects,setProjects]=useState([]);
  const[currentProjId,setCurrentProjId]=useState(null);
  const[loaded,setLoaded]=useState(false);
  const[showProjList,setShowProjList]=useState(false);
  const[delMode,setDelMode]=useState(false);const[delSel,setDelSel]=useState([]);
  const[syncStatus,setSyncStatus]=useState("init");
  const syncTimer=useRef(null);
  const projToData=(p)=>{const{id,updatedAt,...rest}=p;return rest;};
  const snapRef=useRef({updatedAt:null,data:null});
  // 未送信の工事を開いた時、元にした版（端末の控え）を読み終わるまでの待ち。読み終わる前に他の端末の版と照合しないため（v2.2.0）
  const baseWaitRef=useRef(null);
  // いま開いている画面と測点の番号（通信の待ちのあとで「今」を読むため）
  const editRef=useRef({screen:"",editIdx:null,uid:null});
  const dirtyRef=useRef(false);
  const lastAppliedRef=useRef(null);
  const stateRef=useRef({});
  const normData=(d)=>{d=d||{};return stripTrashed({pipeType:d.pipeType||"DCIP",roadType:d.roadType||"shidou",surfaceType:d.surfaceType||"asphalt",header:d.header||{projectName:"",location:"",diameter:150},design:d.design||{},points:withUids(d.points||[]),albumPhotos:d.albumPhotos||[],albumPositions:(d.albumPositions&&d.albumPositions.length)?d.albumPositions:["始点","中間点","終点"],checkItems:d.checkItems||[],checkPhotos:d.checkPhotos||{},checkNotes:d.checkNotes||{},checkDims:d.checkDims||{},photoTrash:Array.isArray(d.photoTrash)?d.photoTrash:[]});};
  // 変更の記録: 前回記録した時点の状態（工事IDつき）からの差分を、端末の箱(IndexedDB)に1件ずつ残す
  const logBaseRef=useRef(null);
  const queueLog=(pid,recs,via)=>{if(!pid||!recs||!recs.length)return;const at=new Date().toISOString();const dev=deviceLabel(),did=deviceId();
    const rows=recs.map(r=>{const seq=nextLogSeq();return{...r,key:`${did}:${seq}`,seq,projectId:pid,at,dev,did,v:APP_VERSION,via:via||"edit",up:0};});jChgPut(rows);};
  const flushLog=()=>{const pid=currentProjIdRef.current;const cur=stateRef.current;const base=logBaseRef.current;if(!pid)return;
    if(!base||base.pid!==pid){logBaseRef.current={pid,data:cur};return;}if(base.data===cur)return;
    let recs=[];try{recs=diffData(base.data,cur);}catch(e){recs=[];}logBaseRef.current={pid,data:cur};if(recs.length)queueLog(pid,recs,"edit");};
  const flushLogRef=useRef(null);flushLogRef.current=flushLog;
  // 新しい版のアプリが出ていたら知らせる（端末に古い版が残らないように）
  const verAtRef=useRef(0);const verCheckRef=useRef(null);
  verCheckRef.current=async(force)=>{if(!force&&Date.now()-verAtRef.current<10*60e3)return;verAtRef.current=Date.now();
    try{const cur=[...document.querySelectorAll("script[src]")].map(s=>s.getAttribute("src")||"").find(s=>/\/assets\/index-[^/]+\.js/.test(s));if(!cur)return;
      const res=await fetch(`/?v=${Date.now()}`,{cache:"no-store"});if(!res.ok)return;const html=await res.text();const m=html.match(/\/assets\/index-[^"'\s>]+\.js/);if(m&&!cur.includes(m[0]))setNewVer(true);}catch(e){}};
  // via を付けた時は「この端末の操作（復元など）」として記録する。付けない時は他端末・読み込み（記録しない）
  const applyData=(d,via)=>{
    flushLog();
    const n=normData(d);
    if(via){try{const recs=diffData(stateRef.current,n);if(recs.length)queueLog(currentProjIdRef.current,recs,via);}catch(e){}}
    setPipeType(n.pipeType);setRoadType(n.roadType);setSurfaceType(n.surfaceType);
    setHeader(n.header);setDesign(n.design);setPoints(n.points);
    setAlbumPhotos(n.albumPhotos);setAlbumPositions(n.albumPositions);
    setCheckItems(n.checkItems);setCheckPhotos(n.checkPhotos);setCheckNotes(n.checkNotes);setCheckDims(n.checkDims);setPhotoTrash(n.photoTrash);
    lastAppliedRef.current=JSON.stringify(n);stateRef.current=n;
    logBaseRef.current={pid:currentProjIdRef.current,data:n};
    return n;
  };
  const sayRenamed=(a,b,m)=>{const r=new Map([...renamedBy(withUids((a&&a.points)||[]),m.points),...renamedBy(withUids((b&&b.points)||[]),m.points)].map(x=>[x[1],x[0]]));
    if(r.size)setRescueInfo(`2台で同じ名前の物を足していたので、あとの方の名前を ${[...r].map(([n,o])=>`「${o}」→「${n}」`).join("、")} にしました（中身は別々に残っています）`);};
  const resetSync=()=>{snapRef.current={updatedAt:null,data:null};lastAppliedRef.current=null;dirtyRef.current=false;baseWaitRef.current=null;};
  // 測点（区画）の入力画面は points の写し（cur）を編集している。他の端末の変更を統合した時は、その写しにも取り込む。
  // これをしないと、次の入力で古い写しが測点をまるごと上書きして、他の端末が入れた数字が消える（v2.2.0）
  const rebaseCur=(before,after)=>{const e=editRef.current;if(!e||e.screen!=="entry"||e.editIdx===null||e.editIdx===undefined)return;
    // v2.5.0 並びが変わっていても、番号（uid）で同じ物を追いかける
    const bl=(before&&before.points)||[],nl=(after&&after.points)||[];const bi=idxByUid(bl,e.editIdx,e.uid),ni=idxByUid(nl,e.editIdx,e.uid);if(bi<0||ni<0)return;
    if(ni!==e.editIdx){editRef.current={...e,editIdx:ni};setEditIdx(ni);}
    const bp=bl[bi],np=nl[ni];const trash=after.photoTrash;setCur(c=>(c&&c.uid===np.uid)?rebasePoint(c,np,bp,trash):c);};
  // 未送信（localDirty）の時は「どのクラウド版を元に書き換えたか（baseAt）」も残す → 次に開いた時、他の端末の変更を消さずに3者照合できる
  const mirrorLocal=(id,d,updatedAt,dirty,baseAtArg)=>{const snapAt=(currentProjIdRef.current===id&&snapRef.current&&snapRef.current.updatedAt)||null;
    setProjects(prev=>{const idx=prev.findIndex(p=>p.id===id);const old=idx>=0?prev[idx]:null;const{baseAt:_ba,...dd}=d||{};
      const rec={id,...dd,updatedAt:updatedAt||new Date().toISOString(),localDirty:!!dirty};
      if(dirty){const b=baseAtArg||snapAt||(old&&old.baseAt)||null;if(b)rec.baseAt=b;}
      let next;if(idx<0)next=[...prev,rec];else{next=[...prev];next[idx]=rec;}writeLocalProjects(next);return next;});};
  // 同期の元（クラウドの版）を決める時は必ずここを通す：その工事を開いている時だけ snapRef に入れ、端末の箱にも残す
  const[oldDev,setOldDev]=useState(null);const seeOld=(pid,d)=>{const o=oldSaver(d);if(o&&o.id!==deviceId())setOldDev({pid,t:o.t});};
  const setSnap=(pid,updatedAt,data)=>{seeOld(pid,data);if(currentProjIdRef.current===pid)snapRef.current={updatedAt,data};if(updatedAt)jBasePut(pid,updatedAt,data);};

  // 起動時: Supabase優先で読み込み、オフライン時はlocalStorage
  useEffect(()=>{
    (async()=>{
      let cloudOk=false;let cloudProjects=[];let deleted=new Set();
      try{await flushPendingDeletes();}catch(e){}
      try{
        const rows=await sbFetchProjects();
        cloudProjects=rows.map(r=>({id:r.id,...(r.data||{}),updatedAt:r.updated_at}));
        cloudOk=true;
      }catch(e){console.warn("cloud fetch failed",e);}
      try{deleted=await sbFetchDeleted();}catch(e){}
      getPendingDel().forEach(id=>deleted.add(id));
      let local=[];
      try{const raw=localStorage.getItem("dekigata_projects");if(raw)local=JSON.parse(raw);}catch(e){}
      local=(local||[]).filter(lp=>lp&&!deleted.has(lp.id));
      let rescuedN=0;
      if(cloudOk){
        cloudProjects=cloudProjects.filter(c=>!deleted.has(c.id));
        for(const lp of local){
          const ci=cloudProjects.findIndex(c=>c.id===lp.id);
          // 圏外で編集済み(localDirty)はローカル版を優先（開いた時にクラウドとマージ保存される）
          if(ci>=0&&lp.localDirty){cloudProjects[ci]={...lp};continue;}
          // 同期済みの端末でも、クラウドから消えた測点がこの端末に残っていれば救出（上書きで消さない）
          if(ci>=0){const rs=rescueMerge(lp,cloudProjects[ci]);if(rs){cloudProjects[ci]={...rs.data,id:lp.id,updatedAt:cloudProjects[ci].updatedAt,localDirty:true};rescuedN+=rs.restored;}continue;}
          // クラウドに無い工事：未送信（圏外で作成・編集）だけ送る。
          // 送信済みなのにクラウドに無い＝他の端末で削除された → 復活させない（2026/9/23 22:53 の件）
          const legacy=String(lp.id).startsWith("p_");
          if(!lp.localDirty&&!legacy)continue;
          const nid=legacy?genUUID():lp.id;
          const proj={...lp,id:nid,localDirty:true};
          cloudProjects.push(proj);
          const{localDirty:_ld,...pd0}=proj;const pd=projToData(pd0);
          if(!isEmptyProject(pd))sbInsertProject(nid,(proj.header&&proj.header.projectName)||"",pd).then(r=>{if(r&&r.deleted){setProjects(prev=>{const next=prev.filter(p=>p.id!==nid);writeLocalProjects(next);return next;});}}).catch(()=>{});
        }
        setProjects(cloudProjects);
        setSyncStatus("synced");
        writeLocalProjects(cloudProjects);
        if(rescuedN>0)setRescueInfo(`この端末に残っていたデータから ${rescuedN}測点 を戻しました（自動でクラウドに保存します）`);
      }else{
        setProjects(local);
        setSyncStatus("offline");
      }
      const cid=localStorage.getItem("dekigata_currentId");
      if(cid&&!deleted.has(cid))setCurrentProjId(cid);
      setLoaded(true);
    })();
  },[]);

  const currentProjIdRef=useRef(null);currentProjIdRef.current=currentProjId;
  // 端末の控え（IndexedDB）と突き合わせ: 画面・端末保存から消えた写真があれば元の場所へ戻す
  const hydrateRef=useRef(null);
  hydrateRef.current=async(pid)=>{
    if(!pid)return;
    const entries=await jAll(pid);
    const now=Date.now();
    const old=entries.filter(e=>e.syncedAt&&now-e.syncedAt>14*86400e3).map(e=>e.id);if(old.length)jDel(old);
    // 黒板入りはクラウドで確認済み（本体を外した）＋元写真も無い（送り済み・最初から無い）控えは「済」にする
    const fin=entries.filter(e=>!e.syncedAt&&e.url&&!e.data&&!e.plain);fin.forEach(e=>jPatch(e.id,{syncedAt:now}));const finIds=new Set(fin.map(e=>e.id));
    const pending=entries.filter(e=>!e.syncedAt&&!finIds.has(e.id));
    pending.forEach(e=>journalPendingRef.current.add(e.id));
    if(!pending.length||currentProjIdRef.current!==pid)return;
    const byId=new Map(pending.map(e=>[e.id,e]));
    const D=JSON.parse(JSON.stringify(stateRef.current||{}));let filled=0;
    const fill=(ph)=>{let out=ph;if(ph&&typeof ph.data==="string"&&ph.data.startsWith("idb:")){const e=byId.get(ph.data.slice(4));const v=e&&(e.url||e.data);if(v){filled++;out={...out,data:v};}}
      // 元写真（黒板なし）の送信待ちの印が消えていたら付け直す
      const e2=out&&out.id?byId.get(out.id):null;if(e2&&(e2.rawUrl||e2.plain)){const want=e2.rawUrl||("idb:"+e2.id);if(!out.raw||(typeof out.raw==="string"&&out.raw.startsWith("idb:")&&e2.rawUrl)){if(out.raw!==want){filled++;out={...out,raw:want};}}}
      return out;};
    D.points=(D.points||[]).map(pt=>pt&&pt.photos?{...pt,photos:Object.fromEntries(Object.entries(pt.photos).map(([k,a])=>[k,(a||[]).map(fill)]))}:pt);
    D.checkPhotos=Object.fromEntries(Object.entries(D.checkPhotos||{}).map(([k,a])=>[k,(a||[]).map(fill)]));
    D.albumPhotos=(D.albumPhotos||[]).map(fill);D.photoTrash=(D.photoTrash||[]).map(fill);
    const present=new Set();const col=(ph)=>{if(ph&&ph.id)present.add(ph.id);};
    (D.points||[]).forEach(pt=>Object.values((pt&&pt.photos)||{}).forEach(a=>(a||[]).forEach(col)));Object.values(D.checkPhotos||{}).forEach(a=>(a||[]).forEach(col));(D.albumPhotos||[]).forEach(col);(D.photoTrash||[]).forEach(col);
    const missing=pending.filter(e=>!present.has(e.id)&&(e.url||e.data)).map(e=>({...e,data:e.url||e.data,raw:e.rawUrl||(e.plain?"idb:"+e.id:undefined)}));
    const r=placePhotos(D,missing);
    if(!filled&&!r.added)return;
    if(currentProjIdRef.current!==pid)return;
    const n=applyData(r.data,"journal");
    dirtyRef.current=true;mirrorLocal(pid,n,null,true);
    if(r.added)setRescueInfo(`この端末の控えから写真 ${r.added}枚 を元の場所に戻しました（自動でクラウドに保存します）`);
    setTimeout(()=>{if(syncSaveRef.current)syncSaveRef.current();},300);
  };
  // 現在のプロジェクトが変わったら復元
  useEffect(()=>{
    if(!loaded||!currentProjId)return;
    const pj=projects.find(p=>p.id===currentProjId);
    if(pj){
      const{localDirty,...rest}=pj;const d=projToData(rest);
      const n=applyData(d);baseWaitRef.current=null;
      if(localDirty){
        // 未送信のまま閉じた工事：元にしたクラウドの版（baseAt）が分かれば、それを元に3者照合して保存する（他の端末の変更を消さない）
        const bAt=pj.baseAt||null;const pid0=currentProjId;
        snapRef.current={updatedAt:bAt,data:null};dirtyRef.current=true;
        baseWaitRef.current=!bAt?null:Promise.race([jBaseGet(pid0).then(b=>{if(b&&b.updatedAt===bAt&&currentProjIdRef.current===pid0&&snapRef.current.updatedAt===bAt&&!snapRef.current.data)snapRef.current={updatedAt:bAt,data:b.data||{}};}).catch(()=>{}),new Promise(res=>setTimeout(res,5000))]);
        setTimeout(()=>{if(syncSaveRef.current)syncSaveRef.current();},1500);}
      else{seeOld(currentProjId,pj);setSnap(currentProjId,pj.updatedAt||null,n);dirtyRef.current=false;}
      const nb=countBase64(n);setUnsynced(nb);
      if(nb>0||countRawPending(n)>0){dirtyRef.current=true;setTimeout(()=>{if(syncSaveRef.current)syncSaveRef.current();},1500);}
      setInited(true);
      // 設定済みの工事は、いきなり入力画面から（工事情報→設計値を毎回通らない）
      setScreen(landingFor(n));setKkPdfPt(null);setKkTab(null);
      const pid=currentProjId;setTimeout(()=>{if(hydrateRef.current)hydrateRef.current(pid);},200);
      // 前回送り切れなかった変更の記録を倉庫へ
      setTimeout(()=>{if(uploadLogsRef.current&&currentProjIdRef.current===pid)uploadLogsRef.current(true,false);},4000);
    }
  // eslint-disable-next-line
  },[currentProjId,loaded]);

  // 現在の状態を常にrefに（保存処理が最新値を読むため）
  stateRef.current={pipeType,roadType,surfaceType,header,design,points,albumPhotos,albumPositions,checkItems,checkPhotos,checkNotes,checkDims,photoTrash};
  editRef.current={screen,editIdx,uid:(cur&&cur.uid)||null};

  // クラウド保存: 条件付き更新 → 衝突したら取得→3wayマージ→再試行（他端末の入力を消さない）
  const savingRef=useRef(false);const rerunRef=useRef(false);
  const syncSave=async()=>{
    const id=currentProjId;if(!id)return;
    if(savingRef.current){rerunRef.current=true;return;}
    savingRef.current=true;
    try{await syncSaveCore(id);}finally{savingRef.current=false;if(rerunRef.current){rerunRef.current=false;setTimeout(()=>{if(syncSaveRef.current)syncSaveRef.current();},300);}}
  };
  // 端末内の写真（base64／控え"idb:"）を倉庫へ送る。ファイル名に測点・工程を入れる（倉庫だけでも組み直せる）
  // mode: "photos"=黒板入りの写真だけ（保存の前） / "raw"=元写真だけ（保存が済んでから、別に送る）
  const flushBase64=async(id,local,mode)=>{
    const doRaw=mode==="raw";
    let changed=false;let remain=0;const repl=new Map();
    const up=async(dataUrl,fname)=>{try{const blob=await(await fetch(dataUrl)).blob();return await sbUploadPhoto(`${id}/${fname}`,blob);}catch(e){return null;}};
    let jmap=null,jok=true;const jget=async(jid)=>{if(!jmap){try{const arr=await jTx("readonly",st=>st.index("projectId").getAll(id));jmap=new Map((Array.isArray(arr)?arr:[]).map(e=>[e.id,e]));}catch(e){jok=false;jmap=new Map();}}return jmap.get(jid);};
    const send=async(ph,ctx)=>{
      if(!ph||typeof ph.data!=="string")return;
      const key=ph.data;
      if(key.startsWith("idb:")){const e=await jget(key.slice(4));
        if(e&&e.url){ph.data=e.url;repl.set(key,e.url);changed=true;return;}
        if(e&&typeof e.data==="string"&&e.data.startsWith("data:")){const u=await up(e.data,photoFileName(ctx));if(u){ph.data=u;repl.set(key,u);changed=true;jPatch(e.id,{url:u});}else remain++;return;}
        remain++;return;}
      if(!key.startsWith("data:"))return;
      if(!ph.id)ph.id=hashStr(key);
      {const e=await jget(ph.id);if(e&&e.url){ph.data=e.url;repl.set(key,e.url);changed=true;return;}} // 送り済み（URLが控えにある）なら送り直さない
      const u=await up(key,photoFileName(ctx));
      if(u){ph.data=u;repl.set(key,u);changed=true;jPatch(ph.id,{url:u});}else remain++;
    };
    if(!doRaw){
    for(const pt of (local.points||[])){for(const k of Object.keys(pt.photos||{})){for(const ph of (pt.photos[k]||[]))await send(ph,{kind:"pt",point:pt.name,step:k});}}
    for(const ph of (local.albumPhotos||[]))await send(ph,{kind:"al",phase:ph.phase,position:ph.position});
    for(const k of Object.keys(local.checkPhotos||{})){for(const ph of (local.checkPhotos[k]||[]))await send(ph,{kind:"ck",item:k});}
    for(const t of (local.photoTrash||[]))await send(t,t.kind==="ck"?{kind:"ck",item:t.item}:t.kind==="al"?{kind:"al",phase:t.phase,position:t.position}:{kind:"pt",point:t.point,step:t.step});
    }
    // 元写真（黒板なし）は、黒板入りの写真の保存が済んでから別に送る（電波が弱い時も、大事な方の保存を待たせない）
    const rawRepl=new Map();let rawRemain=0;
    if(doRaw){
    const sendRaw=async(ph)=>{
      if(!ph||typeof ph.raw!=="string"||!ph.raw.startsWith("idb:"))return;
      const u=photoUrlOf(ph);if(!u){rawRemain++;return;}
      const e=await jget(ph.raw.slice(4));
      if(e&&e.rawUrl){ph.raw=e.rawUrl;rawRepl.set(ph.id,e.rawUrl);changed=true;return;}
      if(e&&typeof e.plain==="string"&&e.plain.startsWith("data:")){const base=u.split("/").pop().split("?")[0].replace(/\.jpg$/i,"");const r=await up(e.plain,`raw/${base}.${Math.random().toString(36).slice(2,6)}.jpg`);
        if(r){ph.raw=r;rawRepl.set(ph.id,r);changed=true;jPatch(e.id,{rawUrl:r,plain:null});}else rawRemain++;return;}
      // 控えは読めたのに元写真が無い → 待つのをやめる（黒板入りの写真は無事）。控え自体が3回読めない時も同じ
      if(!jok){const n=(rawTries.get(ph.id)||0)+1;rawTries.set(ph.id,n);if(n<3){rawRemain++;return;}}
      delete ph.raw;rawRepl.set(ph.id,null);changed=true;};
    for(const pt of (local.points||[])){for(const k of Object.keys(pt.photos||{})){for(const ph of (pt.photos[k]||[]))await sendRaw(ph);}}
    for(const ph of (local.albumPhotos||[]))await sendRaw(ph);
    for(const k of Object.keys(local.checkPhotos||{})){for(const ph of (local.checkPhotos[k]||[]))await sendRaw(ph);}
    for(const t of (local.photoTrash||[]))await sendRaw(t);
    }
    return{changed,remain,repl,rawRepl,rawRemain};
  };
  // URLへの置き換えを「今の状態」にだけ当てる（保存中に撮った写真・入力を上書きで消さない）
  const fixPh=(x,repl,rawRepl)=>{let y=x;if(y&&typeof y.data==="string"&&repl&&repl.has(y.data))y={...y,data:repl.get(y.data)};
    if(y&&y.id&&rawRepl&&rawRepl.has(y.id)&&typeof y.raw==="string"&&y.raw.startsWith("idb:")){const r=rawRepl.get(y.id);y={...y};if(r)y.raw=r;else delete y.raw;}return y;};
  const replPhotos=(arr,repl,rawRepl)=>{if(!Array.isArray(arr))return arr;let ch=false;const out=arr.map(x=>{const y=fixPh(x,repl,rawRepl);if(y!==x)ch=true;return y;});return ch?out:arr;};
  const replPhotoMap=(m,repl,rawRepl)=>{if(!m)return m;let ch=false;const out={};Object.keys(m).forEach(k=>{const a=replPhotos(m[k],repl,rawRepl);if(a!==m[k])ch=true;out[k]=a;});return ch?out:m;};
  const replPoints=(pts,repl,rawRepl)=>{if(!Array.isArray(pts))return pts;let ch=false;const out=pts.map(pt=>{if(!pt||!pt.photos)return pt;const ph=replPhotoMap(pt.photos,repl,rawRepl);if(ph===pt.photos)return pt;ch=true;return{...pt,photos:ph};});return ch?out:pts;};
  const replData=(d,repl,rawRepl)=>({...d,points:replPoints(d.points,repl,rawRepl),checkPhotos:replPhotoMap(d.checkPhotos,repl,rawRepl),albumPhotos:replPhotos(d.albumPhotos,repl,rawRepl),photoTrash:replPhotos(d.photoTrash,repl,rawRepl)});
  const applyRepl=(repl,rawRepl)=>{if((!repl||!repl.size)&&(!rawRepl||!rawRepl.size))return;
    setPoints(p=>replPoints(p,repl,rawRepl));setCheckPhotos(m=>replPhotoMap(m,repl,rawRepl));setAlbumPhotos(a=>replPhotos(a,repl,rawRepl));setPhotoTrash(t=>replPhotos(t,repl,rawRepl));
    setCur(p=>{if(!p||!p.photos)return p;const ph=replPhotoMap(p.photos,repl,rawRepl);return ph===p.photos?p:{...p,photos:ph};});};
  // クラウドへ送る中身: 倉庫にまだ無い写真（base64・控え）は入れない（DBが重くならない。次の送信で入る）。元写真の送信待ちの印も入れない
  const forCloud=(d)=>{const ok=(ph)=>!(ph&&typeof ph.data==="string"&&(ph.data.startsWith("data:")||ph.data.startsWith("idb:")));const cl=(ph)=>{if(ph&&typeof ph.raw==="string"&&ph.raw.startsWith("idb:")){const{raw,...rest}=ph;return rest;}return ph;};const keep=(a)=>Array.isArray(a)?a.filter(ok).map(cl):a;
    return{...d,points:(d.points||[]).map(pt=>pt&&pt.photos?{...pt,photos:Object.fromEntries(Object.entries(pt.photos).map(([k,a])=>[k,keep(a)]))}:pt),checkPhotos:Object.fromEntries(Object.entries(d.checkPhotos||{}).map(([k,a])=>[k,keep(a)])),albumPhotos:keep(d.albumPhotos||[]),photoTrash:keep(d.photoTrash||[])};};
  // 端末の控え: クラウドに届いた写真は、控えから写真本体を外す（2週間後に記録ごと消す）
  const journalPendingRef=useRef(new Set());
  // 黒板入りが届いたら控えの写真本体を外す。元写真（黒板なし）も届いたら「済」（2週間後に記録ごと消す）
  // 元写真は、記録に倉庫のURLが入ったのを見てから外す（印が一時的に消えていても、まだ送っていない元写真を消さない）
  const markJournalSynced=(d)=>{const pend=journalPendingRef.current;if(!pend.size)return;const done=[],half=[];const chk=(ph)=>{if(ph&&ph.id&&pend.has(ph.id)&&photoUrlOf(ph)){if(typeof ph.raw==="string"&&/^https?:/.test(ph.raw))done.push(ph.id);else half.push(ph.id);}};
    (d.points||[]).forEach(pt=>Object.values((pt&&pt.photos)||{}).forEach(a=>(a||[]).forEach(chk)));Object.values(d.checkPhotos||{}).forEach(a=>(a||[]).forEach(chk));(d.albumPhotos||[]).forEach(chk);(d.photoTrash||[]).forEach(chk);
    done.forEach(id=>{pend.delete(id);jPatch(id,{syncedAt:Date.now(),data:null,plain:null});});half.forEach(id=>{jPatch(id,{data:null});});};
  const syncSaveCore=async(id)=>{
    // 途中で別の工事に切り替わったら、そのあとは「その工事の端末保存」以外にさわらない（別の工事に中身が混ざらないように）
    const still=()=>currentProjIdRef.current===id;
    try{
      if(!still())return;
      if(baseWaitRef.current){await baseWaitRef.current;if(!still())return;}
      // 未送信(base64)写真を先にStorageへ → DBには URL だけを入れる
      const work=JSON.parse(JSON.stringify(stateRef.current));
      const fl=await flushBase64(id,work,"photos");
      if(!still())return; // 送れた写真のURLは端末の控えに残る → 次にその工事を開いた時に入る
      // 送れた写真はURLに置き換え（今の状態に当てるだけ。保存中に撮った写真は消さない）
      const anyRepl=fl.repl.size>0||fl.rawRepl.size>0;
      let local=anyRepl?replData(stateRef.current,fl.repl,fl.rawRepl):stateRef.current;
      if(anyRepl){applyRepl(fl.repl,fl.rawRepl);lastAppliedRef.current=JSON.stringify(local);}
      setUnsynced(countBase64(local));
      let snap=snapRef.current;
      // 保存ガード: 測点が減った状態は絶対にクラウドへ送らない（消えた測点を戻してから送る）
      const g=guardLostPoints(local,snap.data);
      if(g){local=g.data;applyData(local,"guard");stateRef.current=local;setRescueInfo(`消えかけた ${g.restored}測点 を元に戻しました`);}
      if(!snap.updatedAt&&isEmptyProject(local)){setSyncStatus("synced");return;}
      const saved=(row,payload)=>{const cur=still();const pendPh=countBase64(local)>0;const pend=pendPh||countRawPending(local)>0;
        if(cur){snapRef.current={updatedAt:row.updated_at,data:payload};dirtyRef.current=pend;lastAppliedRef.current=JSON.stringify(normData(local));}
        jBasePut(id,row.updated_at,payload);
        // 元写真（黒板なし）だけが送信待ちの時は「未送信」にしない（次に開いた時、古い版で他の端末の変更を上書きしないように）
        mirrorLocal(id,local,row.updated_at,pendPh,row.updated_at);markJournalSynced(local);
        if(cur){setSyncStatus(pendPh?"offline":"synced");if(afterSaveRef.current)afterSaveRef.current(id,payload);}};
      for(let attempt=0;attempt<3;attempt++){
        const name=(local.header&&local.header.projectName)||"";
        const payload=forCloud(local);
        if(JSON.stringify(payload).length>2500000){setSyncStatus("offline");setToast("データが大きすぎて送れません（写真以外を確認）");setTimeout(()=>setToast(""),3000);return;}
        let r;
        if(snap.updatedAt)r=await sbConditionalUpdate(id,name,payload,snap.updatedAt);
        else r=await sbInsertProject(id,name,payload);
        if(r.ok){saved(r.row,payload);return;}
        if(r.deleted){if(still())handleRemoteDeleted();return;}
        if(!still())return;
        // 衝突: クラウドの最新を取ってマージ
        const cloudRow=await sbFetchProject(id);
        if(!still())return;
        if(!cloudRow){const ins=await sbInsertProject(id,name,payload);if(ins.ok){saved(ins.row,payload);return;}if(ins.deleted){if(still())handleRemoteDeleted();return;}if(!still())return;continue;}
        const merged=mergeProjectData(local,cloudRow.data||{},snap.data||{});
        rebaseCur(local,applyData(merged));sayRenamed(local,cloudRow.data,merged);
        setSnap(id,cloudRow.updated_at,cloudRow.data||{});
        local=merged;snap=snapRef.current;stateRef.current=merged;
        setToast("他端末の更新と統合しました");setTimeout(()=>setToast(""),3000);
      }
      if(still())setSyncStatus("offline");
    }catch(e){console.warn("sync err",e);if(still())setSyncStatus("offline");}
  };
  const syncSaveRef=useRef(null);syncSaveRef.current=syncSave;

  // ── 変更の記録を倉庫へ（3分に1回まで。画面を閉じる時は必ず。送れなかった分は端末の箱に残り、次に送る） ──
  const logUpRef=useRef({at:0,busy:false});
  const uploadLogs=async(force,keepalive)=>{
    const pid=currentProjIdRef.current;if(!pid)return;const st=logUpRef.current;if(st.busy)return;if(!force&&Date.now()-st.at<180000)return;
    st.busy=true;
    try{const all=await jChgAll(pid);const pend=all.filter(r=>!r.up).sort((a,b)=>(a.seq||0)-(b.seq||0));
      for(let i=0;i<pend.length;i+=150){const part=pend.slice(i,i+150);
        const body={app:"dekigata",kind:"log",v:APP_VERSION,device:deviceLabel(),deviceId:deviceId(),projectId:pid,at:new Date().toISOString(),rows:part.map(({up,projectId,...r})=>r)};
        const ok=await sbUploadJson(`${pid}/log/${Date.now()}_${deviceId()}_${Math.random().toString(36).slice(2,6)}.json`,body,keepalive);
        if(!ok)break;await jChgMarkUp(part.map(r=>r.key));}
      st.at=Date.now();jChgPrune(pid,3000);
    }catch(e){}finally{st.busy=false;}};
  const uploadLogsRef=useRef(null);uploadLogsRef.current=uploadLogs;
  // ── 過去の版：この端末に10分おき（変わった時だけ・最新60件）、倉庫に3時間おき ──
  const snapMemRef=useRef({});
  const snapLocal=(pid,data)=>{if(!pid||!data)return;const sig=fullHash(JSON.stringify(data));const m=snapMemRef.current[pid]||{};if(m.sig===sig||(m.at&&Date.now()-m.at<600000))return;
    snapMemRef.current[pid]={at:Date.now(),sig};jSnapPut({projectId:pid,at:new Date().toISOString(),dev:deviceLabel(),v:APP_VERSION,np:(data.points||[]).length,nph:countPhotosIn(data),data}).then(()=>jSnapPrune(pid,60));};
  const snapCloud=async(pid,data)=>{if(!pid||!data)return;const k=`dekigata_snapc_${pid}`;let m={};try{m=JSON.parse(localStorage.getItem(k)||"{}")||{};}catch(e){}
    const sig=fullHash(JSON.stringify(data));if(m.sig===sig||(m.at&&Date.now()-m.at<3*3600e3))return;
    const ok=await sbUploadJson(`${pid}/snap/${Date.now()}_${deviceId()}_${b64u(deviceLabel()).slice(0,60)}.json`,{app:"dekigata",kind:"snap",v:APP_VERSION,device:deviceLabel(),deviceId:deviceId(),projectId:pid,at:new Date().toISOString(),np:(data.points||[]).length,nph:countPhotosIn(data),data},false);
    if(ok){try{localStorage.setItem(k,JSON.stringify({at:Date.now(),sig}));}catch(e){}}};
  // ── 元写真（黒板なし）は保存が済んでから別に送る。送れたら自動保存でクラウドにURLが入る ──
  const rawBusyRef=useRef(false);
  const uploadRaws=async()=>{const id=currentProjIdRef.current;if(!id||rawBusyRef.current)return;if(!countRawPending(stateRef.current))return;rawBusyRef.current=true;
    try{const work=JSON.parse(JSON.stringify(stateRef.current));const fl=await flushBase64(id,work,"raw");
      if(fl.rawRepl.size&&currentProjIdRef.current===id)applyRepl(null,fl.rawRepl);
    }catch(e){}finally{rawBusyRef.current=false;}};
  const uploadRawsRef=useRef(null);uploadRawsRef.current=uploadRaws;
  const afterSaveRef=useRef(null);
  afterSaveRef.current=(pid,payload)=>{snapLocal(pid,payload);snapCloud(pid,payload).catch(()=>{});uploadLogs(false,false);setTimeout(()=>{if(uploadRawsRef.current)uploadRawsRef.current();},300);};

  // 自動保存: 状態変化 → ローカル即時 + 2秒後にクラウド（条件付き）
  useEffect(()=>{
    if(!loaded||!inited||!currentProjId)return;
    if(lastAppliedRef.current!==null&&JSON.stringify(stateRef.current)===lastAppliedRef.current)return;
    dirtyRef.current=true;
    mirrorLocal(currentProjId,stateRef.current,null,true);
    setSyncStatus("syncing");
    if(syncTimer.current)clearTimeout(syncTimer.current);
    syncTimer.current=setTimeout(()=>{flushLog();try{snapLocal(currentProjIdRef.current,forCloud(stateRef.current));}catch(e){}if(syncSaveRef.current)syncSaveRef.current();},2000);
  // eslint-disable-next-line
  },[header,design,points,albumPhotos,albumPositions,checkItems,checkPhotos,checkNotes,checkDims,photoTrash,pipeType,roadType,surfaceType,loaded,inited,currentProjId]);

  // 前面復帰・一覧に戻った時・回線復帰: クラウドの最新を取り込む（未保存があればマージ）
  const refreshRef=useRef(null);
  refreshRef.current=async()=>{
    if(!loaded||!currentProjId||screen==="entry")return;
    const pid=currentProjId;const still=()=>currentProjIdRef.current===pid;
    try{
      const snapAt0=snapRef.current.updatedAt;
      const row=await sbFetchProject(pid);
      if(!still())return; // 読んでいる間に別の工事に切り替わった → 何もしない
      // 読んでいる間に、この端末が保存・統合して「元の版」が変わった → この返事は自分の保存より前の古い版かもしれないので使わない（次の読み直し・次の保存で取り込む）（v2.2.0）
      if(snapRef.current.updatedAt!==snapAt0)return;
      if(!row){
        let del=new Set();try{del=await sbFetchDeleted();}catch(e){}
        if(!still())return;
        if(del.has(pid)){handleRemoteDeleted();return;}
        if(dirtyRef.current&&syncSaveRef.current)syncSaveRef.current();
        return;
      }
      if(dirtyRef.current&&baseWaitRef.current){await baseWaitRef.current;if(!still())return;if(snapRef.current.updatedAt!==snapAt0)return;}
      if(row.updated_at===snapRef.current.updatedAt){if(dirtyRef.current&&syncSaveRef.current)syncSaveRef.current();return;}
      if(dirtyRef.current){
        const before=stateRef.current;const merged=mergeProjectData(before,row.data||{},snapRef.current.data||{});
        rebaseCur(before,applyData(merged));sayRenamed(before,row.data,merged);
        setSnap(pid,row.updated_at,row.data||{});
        if(syncSaveRef.current)syncSaveRef.current();
      }else{
        // 他の端末の版で測点が消えていたら、取り込まずにこの端末のデータで戻す
        const rs=rescueMerge(stateRef.current,row.data||{});
        if(rs){
          applyData(rs.data,"rescue");
          setSnap(pid,row.updated_at,row.data||{});
          dirtyRef.current=true;mirrorLocal(pid,rs.data,row.updated_at,true);
          setRescueInfo(`他の端末で消えた ${rs.restored}測点 を、この端末のデータから戻しました`);
          if(syncSaveRef.current)syncSaveRef.current();
          return;
        }
        {const before=stateRef.current;rebaseCur(before,applyData(row.data||{}));}
        setSnap(pid,row.updated_at,row.data||{});
        mirrorLocal(pid,row.data||{},row.updated_at,false);
        setSyncStatus("synced");setToast("他端末の更新を取り込みました");setTimeout(()=>setToast(""),2500);
        const nb2=countBase64(row.data||{});setUnsynced(nb2);if(nb2>0){dirtyRef.current=true;setTimeout(()=>{if(syncSaveRef.current)syncSaveRef.current();},1000);}
      }
    }catch(e){}
  };
  // 一覧をクラウドと突き合わせ（他端末で作った工事が出る／削除された工事が消える）
  const reconcileRef=useRef(null);
  reconcileRef.current=async()=>{
    if(!loaded)return;
    try{
      await flushPendingDeletes();
      const rows=await sbFetchProjects();
      let deleted=new Set();try{deleted=await sbFetchDeleted();}catch(e){}
      getPendingDel().forEach(id=>deleted.add(id));
      const cloud=rows.filter(r=>!deleted.has(r.id)).map(r=>({id:r.id,...(r.data||{}),updatedAt:r.updated_at}));
      const cloudIds=new Set(cloud.map(c=>c.id));
      setProjects(prev=>{
        const prevMap=new Map(prev.map(p=>[p.id,p]));
        const out=cloud.map(c=>{const lp=prevMap.get(c.id);if(lp&&(lp.localDirty||lp.id===currentProjId))return lp;if(lp){const rs=rescueMerge(lp,c);if(rs)return{...rs.data,id:c.id,updatedAt:c.updatedAt,localDirty:true};}return c;});
        prev.forEach(lp=>{if(cloudIds.has(lp.id)||deleted.has(lp.id))return;if(lp.localDirty||lp.id===currentProjId)out.push(lp);});
        writeLocalProjects(out);
        return out;
      });
      if(currentProjId&&deleted.has(currentProjId)&&currentProjIdRef.current===currentProjId)handleRemoteDeleted();
    }catch(e){}
  };
  useEffect(()=>{if(showProjList){setDelMode(false);setDelSel([]);if(reconcileRef.current)reconcileRef.current();}},[showProjList]);
  useEffect(()=>{
    // 画面を離れる時は、変更の記録を必ず書き出して倉庫へ送る（送り切れなくても端末の箱に残る）
    const onHide=()=>{try{if(flushLogRef.current)flushLogRef.current();}catch(e){}if(uploadLogsRef.current)uploadLogsRef.current(true,document.visibilityState==="hidden");};
    const onVis=()=>{if(document.visibilityState==="visible"){if(refreshRef.current)refreshRef.current();if(reconcileRef.current)reconcileRef.current();if(verCheckRef.current)verCheckRef.current(false);}else onHide();};
    const onOnline=()=>{if(dirtyRef.current&&syncSaveRef.current)syncSaveRef.current();else if(refreshRef.current)refreshRef.current();};
    document.addEventListener("visibilitychange",onVis);window.addEventListener("focus",onVis);window.addEventListener("online",onOnline);window.addEventListener("pagehide",onHide);
    return()=>{document.removeEventListener("visibilitychange",onVis);window.removeEventListener("focus",onVis);window.removeEventListener("online",onOnline);window.removeEventListener("pagehide",onHide);};
  },[]);
  useEffect(()=>{if(screen==="list"){if(refreshRef.current)refreshRef.current();if(reconcileRef.current)reconcileRef.current();}},[screen]);
  // 版の確認：開いて5秒後と30分ごと
  useEffect(()=>{const t=setTimeout(()=>{if(verCheckRef.current)verCheckRef.current(true);},5000);const iv=setInterval(()=>{if(verCheckRef.current)verCheckRef.current(false);},30*60e3);return()=>{clearTimeout(t);clearInterval(iv);};},[]);

  // 初期プロジェクト作成 or 既存ロード
  useEffect(()=>{
    if(!loaded)return;
    if(currentProjId&&projects.find(p=>p.id===currentProjId))return;
    if(projects.length>0){
      // 最新のプロジェクトを自動選択
      const latest=[...projects].sort((a,b)=>(b.updatedAt||"").localeCompare(a.updatedAt||""))[0];
      setCurrentProjId(latest.id);
      localStorage.setItem("dekigata_currentId",latest.id);
    }else{
      // 新規作成
      const id=genUUID();
      setCurrentProjId(id);
      localStorage.setItem("dekigata_currentId",id);
    }
  // eslint-disable-next-line
  },[loaded]);

  // チェックリスト画面に入ったらテンプレをSupabaseから取得
  useEffect(()=>{
    if((screen!=="check"&&screen!=="setup"&&screen!=="list")||tplLoaded)return;
    (async()=>{
      try{const rows=await sbFetchTemplates();setTemplates(rows||[]);}catch(e){console.warn("tpl fetch failed",e);}
      setTplLoaded(true);
    })();
  },[screen,tplLoaded]);

  const newProject=()=>{
    flushLog();
    resetSync();
    const id=genUUID();
    setCurrentProjId(id);localStorage.setItem("dekigata_currentId",id);
    setPipeType("DCIP");setRoadType("shidou");setSurfaceType("asphalt");
    setHeader({projectName:"",location:"",diameter:150,projectType:""});
    setDesign({});setPoints([]);setAlbumPhotos([]);setAlbumPositions(["始点","中間点","終点"]);setCheckItems([]);setCheckPhotos({});setCheckNotes({});setCheckDims({});setPhotoTrash([]);setInited(false);
    setScreen("setup");setShowProjList(false);
    setToast("新規プロジェクト作成");setTimeout(()=>setToast(""),2000);
  };
  const switchProject=(id)=>{
    flushLog();
    resetSync();
    setCurrentProjId(id);localStorage.setItem("dekigata_currentId",id);
    setShowProjList(false);setScreen("setup");
    setToast("プロジェクト切替");setTimeout(()=>setToast(""),2000);
  };
  const startBlankState=()=>{setHeader({projectName:"",location:"",diameter:150,projectType:""});setDesign({});setPoints([]);setAlbumPhotos([]);setAlbumPositions(["始点","中間点","終点"]);setCheckItems([]);setCheckPhotos({});setCheckNotes({});setCheckDims({});setPhotoTrash([]);setInited(false);};
  const switchAwayFrom=(removedIds)=>{
    flushLog();
    if(syncTimer.current)clearTimeout(syncTimer.current);
    const remaining=projects.filter(p=>!removedIds.has(p.id));
    resetSync();startBlankState();
    if(remaining.length>0){const latest=[...remaining].sort((a,b)=>(b.updatedAt||"").localeCompare(a.updatedAt||""))[0];setCurrentProjId(latest.id);try{localStorage.setItem("dekigata_currentId",latest.id);}catch(e){}}
    else{const nid=genUUID();setCurrentProjId(nid);try{localStorage.setItem("dekigata_currentId",nid);}catch(e){}}
    setScreen("setup");
  };
  // 開いていた工事が他の端末で削除されていた時
  const handleRemoteDeleted=()=>{
    const id=currentProjId;if(!id)return;
    try{if(dirtyRef.current){const o=JSON.parse(localStorage.getItem("dekigata_orphans")||"[]");o.unshift({id,savedAt:new Date().toISOString(),data:stateRef.current});localStorage.setItem("dekigata_orphans",JSON.stringify(o.slice(0,5)));}}catch(e){}
    setProjects(prev=>{const next=prev.filter(p=>p.id!==id);writeLocalProjects(next);return next;});
    switchAwayFrom(new Set([id]));
    setToast("この工事は他の端末で削除されました");setTimeout(()=>setToast(""),3500);
  };
  const deleteProjects=async(ids)=>{
    const idset=new Set(ids);const fail=[];
    for(const id of ids){let ok=false;try{ok=await sbDeleteProject(id);}catch(e){}if(!ok)fail.push(id);}
    if(fail.length){const a=getPendingDel();fail.forEach(id=>{if(!a.includes(id))a.push(id);});setPendingDel(a);}
    setProjects(prev=>{const next=prev.filter(p=>!idset.has(p.id));writeLocalProjects(next);return next;});
    if(idset.has(currentProjId))switchAwayFrom(idset);
    return{n:ids.length,pend:fail.length};
  };
  const deleteProject=async(id)=>{
    const pj=projects.find(p=>p.id===id);
    if(!confirm(`「${(pj&&pj.header&&pj.header.projectName)||"(名称未設定)"}」を削除しますか?\n全端末から消えます。`))return;
    const r=await deleteProjects([id]);
    setToast(r.pend?"削除しました（電波が戻ったらクラウドからも消します）":"削除しました");setTimeout(()=>setToast(""),2500);
  };
  const bulkDelete=async()=>{
    if(!delSel.length)return;
    if(!confirm(`チェックした${delSel.length}件を削除しますか?\n全端末から消えます。`))return;
    const r=await deleteProjects(delSel);
    setDelSel([]);setDelMode(false);
    setToast(`${r.n}件削除しました${r.pend?`（${r.pend}件は電波復帰後にクラウドから削除）`:""}`);setTimeout(()=>setToast(""),3000);
  };

  const road=ROADS.find(r=>r.key===roadType);
  const D=road.D;const dia=header.diameter;const od=getOD(pipeType,dia);
  const pipe2=(header.pipe2&&header.pipe2.diameter)?header.pipe2:null;
  const od2=pipe2?getOD(pipe2.pipeType||pipeType,Number(pipe2.diameter)):0;
  const H0=pipeType==="SHIKIRI"?0:(pipe2?D+Math.max(od,od2)+(pipeType==="HPPE"?100:0):calcH0(pipeType,D,dia));
  const D2=pipe2?H0-(pipeType==="HPPE"?100:0)-od2:null;
  // v2.4.0 公共の工事の「測点のほかの写真」。箇所（継手・給水管など）を開いている間は、その種類の項目だけの区画の工事と同じ画面・黒板になる（isKukaku が立つ）
  const isPub=header.projectType===undefined||header.projectType==="public";
  const pubGs=isPub?pubGroups(checkItems,pipeType,dia):[];
  const pubOff=kkOffList(header.pubOff);
  const pubOn=pubGs.filter(g=>!pubOff.includes(g.n));
  // v2.8.0 撮影ツリーの枝（pubOn は、ここに並べた物から決まる）
  // eslint-disable-next-line
  const treeCats=useMemo(()=>isPub?treeBranches(pubOn,pipeType):[],[isPub,checkItems,pipeType,dia,header.pubOff]);
  const treeBr=(id)=>{if(id)for(const c of treeCats){const b=c.br.find(x=>x.id===id);if(b)return{...b,cat:c};}return null;};
  const curG=(screen==="entry"&&cur&&cur.grp)?(pubGs.find(g=>g.n===cur.grp)||{...pubMeta(cur.grp),items:[],lines:["#箇所"]}):null;
  const curMany=!!(curG&&curG.many);
  const mainPts=(points||[]).filter(p=>!(p&&p.grp));
  const isKukaku=header.projectType==="kukaku"||!!curG;
  const steps0=isKukaku?[]:getSteps(pipeType,roadType,surfaceType,D);
  const steps=pipe2?steps0.map(st=>st.inputs.includes("D")?{...st,inputs:[...st.inputs,"D2"]}:st):steps0;
  const fl=(f)=>pipe2&&f==="D"?"D①":f==="D2"?"D②":f;
  const hasAnchors=(checkItems||[]).some(i=>String(i).trim().startsWith("@"));
  const treeOn=isPub&&!treeOld&&(hasAnchors||pubGs.length>0);   // 公共の工事の一覧は撮影ツリー（前の一覧の形にも戻せる。この端末だけ）
  const kkCfg=kkConfig(curG?curG.lines:checkItems);
  const kkOff=curG?[]:kkOffList(header.kkOff);
  const kkAll=curG?pubSteps(curG):isKukaku?(()=>{const seen=new Map();mergeSteps([],checkItems).forEach(x=>{if(x.id===FREE_ID)return;const e=seen.get(x.id);if(!e)seen.set(x.id,{...x,kk:true});else if(x.spec){const cs=e.spec||[];e.spec=[...cs,...x.spec.filter(f=>!cs.some(y=>y.k===f.k))];}});return[...seen.values()];})():[];
  const kkCats=[];kkAll.forEach(s=>{const c=s.cat||"";if(c&&!kkCats.includes(c))kkCats.push(c);});
  const mergedSteps=isKukaku?kkAll.filter(s=>!kkOff.includes(s.cat||"")):(hasAnchors?mergeSteps(steps,checkItems):steps);
  // v2.2.1：区画ごとに1回入れる欄（#共通。使っている項目がある欄だけ出す）と、見開きの相手（#見開き）
  const kkRefNames=new Set();if(isKukaku)mergedSteps.forEach(s=>(s.spec||[]).forEach(f=>{if(f.t==="ref")kkRefNames.add(f.k);}));
  const kkComGroups=isKukaku?kkCfg.common.filter(g=>!kkOff.includes(g.cat||"")).map(g=>({cat:g.cat,fields:g.fields.filter(f=>kkRefNames.has(f.k))})).filter(g=>g.fields.length>0):[];
  const kkPartnerOf=isKukaku?kkPartners(mergedSteps,kkCfg):new Map();
  const kkPairedIds=new Set();kkPartnerOf.forEach((sa,bid)=>{kkPairedIds.add(bid);kkPairedIds.add(sa.id);});
  const setKkCom=(k,v)=>setCur(p=>({...p,measured:{...p.measured,["k:"+k]:v}}));
  // 区画の工事なのに撮影リストが区画用でなくなっている（古い版のアプリで開いて書き換わった時など）→ 1タップで戻せるようにする
  const kkBroken=isKukaku&&!kkCfg.on;
  const kkTplNow=kkBroken?([...(templates||[]).filter(t=>kkConfig(Array.isArray(t.items)?t.items:[]).on),...BUILTIN_TPLS].find(t=>t.name===header.workKind)||null):null;
  // 中身が区画用のまま（「#区画」の行だけ消えた）なら、その行だけ戻す＝外した項目・並べ替えを残す。別のリストに入れ替わっていたら、テンプレに戻す
  const kkKeep=kkBroken&&(checkItems||[]).some(x=>!kkLine(x)&&/[｜|]/.test(String(x)))&&!(checkItems||[]).some(x=>String(x).trim().startsWith("@"));
  const kkRepair=()=>{if(kkKeep){const lb=kkTplNow?kkConfig(kkTplNow.items).label:"区画";setCheckItems(p=>[`#${lb}`,...(p||[])]);}else if(kkTplNow){setPoints(p=>kkMigrate(p,kkTplNow));setCheckItems([...new Set(kkTplNow.items)]);}else return;setToast("撮影リストを戻しました");setTimeout(()=>setToast(""),2500);};
  const kkFixBox=kkBroken?(<div style={{...S.c,background:"#FFEBEE",border:"2px solid #C62828"}}>
    <div style={{fontSize:14,fontWeight:700,color:"#B71C1C",marginBottom:4}}>⚠ 撮影リストが、{header.workKind||"区画ごと"}のリストではなくなっています</div>
    <div style={{fontSize:12,color:"#555",marginBottom:8,lineHeight:1.5}}>古い版のアプリでこの工事を開いて、リストが書き換わった可能性があります。写真・数字は消えていません。全部の端末で「🔄 最新版に更新」をしてから使ってください。</div>
    {kkKeep?<button style={S.pri} onClick={kkRepair}>「#区画」の行を戻す（項目はそのまま）</button>:kkTplNow?<button style={S.pri} onClick={kkRepair}>「{kkTplNow.name}」のリストに戻す</button>:<div style={{fontSize:12,color:"#B71C1C",fontWeight:700}}>工事情報の画面で、工種を選び直してください</div>}
  </div>):null;
  // v2.2.1：項目が使っている欄（｛@名前｝）が、リストの「#共通」に無い時（古い版の画面で設定の行を消された等）。テンプレにあれば1タップで戻せるようにする
  const kkDeclared=new Set();kkCfg.common.forEach(g=>g.fields.forEach(f=>kkDeclared.add(f.k)));
  const kkLostRefs=(isKukaku&&!kkBroken)?[...kkRefNames].filter(k=>!kkDeclared.has(k)):[];
  const kkTplOf=kkLostRefs.length?([...(templates||[]).filter(t=>kkConfig(Array.isArray(t.items)?t.items:[]).on),...BUILTIN_TPLS].find(t=>t.name===header.workKind)||null):null;
  // 戻す行：消えた欄を持つ「#共通」（テンプレにあるもの）。それがある時だけ、見開きの行（リストに1つも無ければ）も一緒に戻す
  const kkLostLines=(()=>{if(!kkTplOf)return[];const tl=[...new Set(kkTplOf.items)].filter(x=>kkLine(x)&&!(checkItems||[]).includes(x));
    const com=tl.filter(x=>{const k=kkLine(x);return k.type==="common"&&k.fields.some(f=>kkLostRefs.includes(f.k));});if(!com.length)return[];
    return tl.filter(x=>com.includes(x)||(kkLine(x).type==="pair"&&kkCfg.pairs.length===0));})();
  // テンプレで1つ前にある設定の行のすぐ後ろへ入れる（＝テンプレと同じ並びに戻る）。見つからなければ設定の行の最後
  const kkAddLines=()=>{if(!kkLostLines.length||!kkTplOf)return;const tl=[...new Set(kkTplOf.items)];
    setCheckItems(p=>{const q=[...(p||[])];
      kkLostLines.forEach(x=>{if(q.includes(x))return;let at=-1;
        for(let j=tl.indexOf(x)-1;j>=0&&at<0;j--){if(kkLine(tl[j])){const qi=q.indexOf(tl[j]);if(qi>=0)at=qi+1;}}
        if(at<0){at=0;q.forEach((y,i)=>{if(kkLine(y))at=i+1;});}
        q.splice(at,0,x);});
      return q;});
    setToast("設定の行を戻しました");setTimeout(()=>setToast(""),2500);};
  const kkLostBox=kkLostRefs.length>0?(<div style={{...S.c,background:"#FFEBEE",border:"2px solid #C62828"}}>
    <div style={{fontSize:14,fontWeight:700,color:"#B71C1C",marginBottom:4}}>⚠ 撮影リストに「#共通」の行がありません（{kkLostRefs.join("・")}）</div>
    <div style={{fontSize:12,color:"#555",marginBottom:8,lineHeight:1.5}}>項目が黒板に入れる欄（｛@名前｝）の設定です。古い版のアプリの画面で消した可能性があります。入れた値・写真は消えていません。このままだと、この欄が黒板に入りません。</div>
    {kkLostLines.length>0?<>
      <div style={{fontSize:11,color:"#555",marginBottom:8,fontFamily:"monospace",wordBreak:"break-all",lineHeight:1.5}}>{kkLostLines.map((x,i)=><div key={i}>＋ {x}</div>)}</div>
      <button style={S.pri} onClick={kkAddLines}>設定の行を戻す（項目はそのまま）</button>
    </>:<div style={{fontSize:12,color:"#B71C1C",fontWeight:700}}>撮影リストの画面で、「#共通 …」の行を足すか、項目の｛@名前｝を直してください。</div>}
  </div>):null;
  // v2.2.1：前の版の組み込みリストのままの工事（テンプレで名前を変えた項目の、前の名前が残っている）→ 新しいリストに替える案内。
  // 替えるのは一覧・工事情報の画面だけ（区画を開いている間は、その区画の写しを編集しているので替えない）
  const kkTplSame=(isKukaku&&!kkBroken)?([...(templates||[]).filter(t=>kkConfig(Array.isArray(t.items)?t.items:[]).on),...BUILTIN_TPLS].find(t=>t.name===header.workKind)||null):null;
  const kkRn=(kkTplSame&&Array.isArray(kkTplSame.renamed))?kkTplSame.renamed:[];
  const kkListIds=kkRn.length?new Set(mergeSteps([],checkItems||[]).map(x=>String(x.id))):null;
  const kkOldList=!!kkListIds&&kkRn.some(([a,b])=>kkListIds.has("p:"+a)&&!kkListIds.has("p:"+b));
  // 新しいリストなのに、前の名前の項目に写真が残っている（リストを替えたあとで、古い版のままの端末が撮って保存した時など）→ 今の項目へ移す案内
  const kkStray=(kkListIds&&!kkOldList)?kkRn.reduce((n,[a,b])=>(kkListIds.has("p:"+a)||!kkListIds.has("p:"+b))?n:n+(points||[]).reduce((m,pt)=>{const arr=pt&&pt.photos&&pt.photos["p:"+a];return m+(Array.isArray(arr)?arr.length:0);},0),0):0;
  const kkMoveStray=()=>{if(!kkStray)return;setPoints(p=>kkMigrate(p,kkTplSame));setToast("写真を今の項目に移しました");setTimeout(()=>setToast(""),2500);};
  const kkStrayBox=(withBtn)=>kkStray>0?(<div style={{...S.c,background:"#FFF8E1",border:"2px solid #F9A825"}}>
    <div style={{fontSize:14,fontWeight:700,color:"#E65100",marginBottom:4}}>前の項目の名前で撮った写真が {kkStray} 枚あります</div>
    <div style={{fontSize:12,color:"#555",marginBottom:withBtn?8:0,lineHeight:1.5}}>古い版のままの端末で撮った写真です（その端末は、アプリを最新版に更新してください）。このままだと「リスト外」になり、工事写真PDFに出ません。{withBtn?"写真は消えていません。":"一覧に戻ると、今の項目に移せます。"}</div>
    {withBtn&&<button style={S.pri} onClick={kkMoveStray}>今の項目に移す</button>}
  </div>):null;
  const kkUpgrade=()=>{if(!kkOldList)return;const ti=[...new Set(kkTplSame.items)];const n=mergeSteps([],ti).length;
    if(!window.confirm(`撮影リストを新しい版（${n}項目）に替えますか？\n\n${kkTplSame.upgradeNote||""}\n\n外した項目・足した項目・並べ替えは、最初の状態に戻ります。\n写真・数字は消えません（前の項目の写真は、新しい項目に移ります）。`))return;
    setPoints(p=>kkMigrate(p,kkTplSame));setCheckItems(ti);setToast("撮影リストを新しくしました");setTimeout(()=>setToast(""),2500);};
  const kkOldBox=(withBtn)=>kkOldList?(<div style={{...S.c,background:"#E3F2FD",border:"2px solid #1565C0"}}>
    <div style={{fontSize:14,fontWeight:700,color:"#0D47A1",marginBottom:4}}>この工事の撮影リストは、前の版のままです</div>
    <div style={{fontSize:12,color:"#555",marginBottom:withBtn?8:0,lineHeight:1.5}}>新しいリストにすると、{kkTplSame.upgradeNote||"新しい項目が使えます。"}{withBtn?"写真・数字は消えません。":"一覧に戻ると替えられます。撮り始める前に替えてください。"}</div>
    {withBtn&&<button style={S.pri} onClick={kkUpgrade}>新しいリストに替える</button>}
  </div>):null;
  const tSum=steps.reduce((s,st)=>s+(st.tKey&&design[st.tKey]?Number(design[st.tKey]):0),0)+(design.ta?Number(design.ta):0);

  // 種別を変えた時は設計厚を初期値に（B・Baは残す）。測点・写真には一切さわらない（9/25 の事故の原因だった）
  const applyTypeDefaults=(p,r,sf)=>{const st=getSteps(p,r,sf,ROADS.find(x=>x.key===r).D);setDesign(d=>({...getDefaults(st),B:d.B||"",Ba:d.Ba||""}));};
  if(!inited&&loaded&&currentProjId&&!projects.find(p=>p.id===currentProjId)){applyTypeDefaults("DCIP","shidou","asphalt");setInited(true);}
  // 出来形の入力（工程番号で保存される実測値・写真）がある工事は種別を変えさせない（数字・写真が別の工程にずれるため）
  const typeLocked=hasDekigataData(points);
  const typeChangeOk=()=>{
    if(typeLocked){window.alert("出来形の入力（実測値・出来形の写真）がある工事は、管種・道路・路面を変えられません。\n\n変えると、入力済みの数字や写真が別の工程にずれてしまうためです。\n種別が違っていた時は、新しい工事を作って入れ直してください。");return false;}
    if(!(points||[]).some(hasPtData))return true;return window.confirm("この工事には入力済みの測点があります。\n\n変更しても測点・写真は消えません。\n各層の設計厚は新しい種別の初期値になります。\n\n変更しますか？");};

  const calcDesignH=(sid,measured)=>designHFor(steps.find(s=>s.id===sid),steps,design,H0,D,measured||cur.measured,surfaceType);
  const dv=(f,sid,m)=>{if(f==="H")return calcDesignH(sid,m);if(f==="B")return design.B?Number(design.B):null;if(f==="Ba")return design.Ba?Number(design.Ba):null;if(f==="D")return D;if(f==="D2")return D2;if(f==="ta")return Number(design.ta)||40;return design[f]?Number(design[f]):null;};
  const calcT=(step,meas)=>calcTm(step,steps,meas);
  const prevLbl=(step)=>{if(!step.prevRef)return"";if(step.prevRef==="D"){const ds=steps.find(s=>s.inputs.includes("D"));return`D(${ds?.id})−H(${step.id})`;}return`H(${step.prevRef})−H(${step.id})`;};

  // 同じボタンをもう一度押しても何も起きない。入力済みの測点がある時は確認してから
  // v2.4.0 手で直していない工程リストは、管種・道路・路面に合う並び（仕様書どおり）へ入れ替える。測点に写真や数字がある時・手で直したリストは触らない
  const swapBase=(p,r,sf)=>{if(p==="SHIKIRI"||mainPts.some(hasPtData))return;const now=(checkItems||[]).filter(x=>!pubLine(x));if(!pubBaseKnown(now))return;const nx=pubBase(p,r,sf);if(JSON.stringify(nx)===JSON.stringify(now))return;setCheckItems(q=>[...nx,...(q||[]).filter(pubLine)]);};
  const selPipe=(k)=>{if(k===pipeType)return;if(!typeChangeOk())return;setPipeType(k);swapBase(k,roadType,surfaceType);const ds=getDias(k);if(ds.length&&!ds.includes(header.diameter))setHeader(h=>({...h,diameter:ds[0]}));applyTypeDefaults(k,roadType,surfaceType);};
  const selRoad=(k)=>{if(k===roadType)return;if(!typeChangeOk())return;setRoadType(k);swapBase(pipeType,k,surfaceType);applyTypeDefaults(pipeType,k,surfaceType);};
  const selSurface=(k)=>{if(k===surfaceType)return;if(!typeChangeOk())return;setSurfaceType(k);swapBase(pipeType,roadType,k);applyTypeDefaults(pipeType,roadType,k);};
  const bulkCreate=()=>{const pts=[];for(let i=0;i<bulkCount;i++)pts.push(newPoint(pts,{name:`No.${i}`}));setPoints(p=>(p||[]).some(x=>!(x&&x.grp))?p:[...pts,...(p||[])]);};
  const rescueBanner=(<>{rescueInfo?(<div onClick={()=>setRescueInfo("")} style={{background:"#E8F5E9",border:"2px solid #2E7D32",borderRadius:10,padding:"10px 12px",margin:"0 4px 10px",fontSize:14,fontWeight:700,color:"#1B5E20",cursor:"pointer"}}>✅ {rescueInfo}<div style={{fontSize:11,fontWeight:500,color:"#555",marginTop:2}}>（タップで閉じる）</div></div>):null}
    {storageWarn&&<div style={{background:"#FFEBEE",border:"1.5px solid #C62828",borderRadius:10,padding:"8px 12px",margin:"0 4px 10px",fontSize:13,fontWeight:700,color:"#B71C1C"}}>⚠ この端末の保存領域がいっぱいです。撮った写真は端末の控えに保存済み。電波のある所で開いて同期してください</div>}
    {newVer&&<div onClick={()=>{try{flushLog();}catch(e){}window.location.reload();}} style={{background:"#FFF3E0",border:"2px solid #E65100",borderRadius:10,padding:"10px 12px",margin:"0 4px 10px",fontSize:14,fontWeight:700,color:"#BF360C",cursor:"pointer"}}>🔄 アプリの新しい版があります（今 v{APP_VERSION}）。ここを押すと更新します<div style={{fontSize:11,fontWeight:500,color:"#555",marginTop:2}}>入力・写真は消えません</div></div>}</>);

  // ═══ 🛟 復元センター ═══
  const commitData=(d,msg)=>{const n=applyData(d,"restore");dirtyRef.current=true;mirrorLocal(currentProjId,n,null,true);if(msg)setRescueInfo(msg);setTimeout(()=>{if(syncSaveRef.current)syncSaveRef.current();},300);};
  const stepLabel=(sid)=>{const s=mergedSteps.find(x=>String(x.id)===String(sid))||steps.find(x=>String(x.id)===String(sid));return s?(s.photoOnly?s.name:`${s.id}.${s.name}`):/^p:/.test(String(sid))?String(sid).slice(2):`工程${sid}`;};
  const whereLabel=(o)=>o.kind==="ck"?`チェック「${o.item||"?"}」`:o.kind==="al"?`台帳 ${o.phase==="comp"?"完成":"着手前"}・${o.position||"位置不明"}`:`${o.point||"?"}・${stepLabel(o.step)}`;
  const openRestore=()=>{setShowProjList(false);setRc({});setRestoreOpen(true);};
  const rcScanStorage=async()=>{
    const pid=currentProjId;if(!pid)return;
    setRc(r=>({...r,scanLoading:true,scanErr:null}));
    try{
      // 削除から「新しい工事として」戻した工事は、元の工事の写真の場所も調べる
      const origin=((stateRef.current&&stateRef.current.header)||{}).originId;
      const files=(await sbListPhotos(pid)).map(f=>({...f,_pfx:pid}));
      if(origin&&origin!==pid){try{(await sbListPhotos(origin)).forEach(f=>files.push({...f,_pfx:origin}));}catch(e){}}
      const d=stateRef.current;const linked=new Set();const col=(ph)=>{const u=photoUrlOf(ph);if(u)linked.add(u);};
      (d.points||[]).forEach(pt=>Object.values((pt&&pt.photos)||{}).forEach(a=>(a||[]).forEach(col)));Object.values(d.checkPhotos||{}).forEach(a=>(a||[]).forEach(col));(d.albumPhotos||[]).forEach(col);(d.photoTrash||[]).forEach(col);
      const known={points:(d.points||[]).map(p=>p&&p.name).filter(Boolean),steps:[...new Set([...mergedSteps,...steps,...pubGs.flatMap(g=>pubSteps(g)),FREE_STEP].map(s=>String(s.id)))],items:d.checkItems||[]};
      const urlOf=(f)=>`${SB_URL}/storage/v1/object/public/dekigata-photos/${f._pfx}/${f.name}`;
      const place=(p)=>p.kind==="ck"?`ck|${p.item}`:p.kind==="al"?`al|${p.phase}|${p.position||""}`:`pt|${p.point}|${p.step}`;
      const parsed=files.map(f=>({name:f.name,url:urlOf(f),size:(f.metadata&&f.metadata.size)||0,p:parsePhotoName(f.name,known)}));
      const seen=new Set();parsed.filter(x=>linked.has(x.url)&&x.p).forEach(x=>{if(x.size)seen.add(place(x.p)+"|"+x.size);});
      const orphans=[],dups=[],unknown=[];
      parsed.filter(x=>!linked.has(x.url)).sort((a,b)=>((a.p&&a.p.ts)||0)-((b.p&&b.p.ts)||0)).forEach(x=>{
        const p=x.p;if(!p||(p.kind==="pt"&&(!p.point||!p.step))||(p.kind==="ck"&&!p.item)){unknown.push(x);return;}
        const k=place(p)+"|"+x.size;if(x.size&&seen.has(k)){dups.push(x);return;}seen.add(k);orphans.push(x);});
      // 初めからチェックを入れるのは「今その場所に写真が無い」所の、いちばん新しい1枚だけ（テスト写真などを誤って取り込まない）
      const slotHas=(p)=>{if(p.kind==="ck")return((d.checkPhotos||{})[p.item]||[]).length>0;if(p.kind==="al")return(d.albumPhotos||[]).some(x=>x&&(x.phase||"pre")===(p.phase||"pre")&&(x.position||"")===(p.position||""));const pt=(d.points||[]).find(q=>q&&q.name===p.point);return !!pt&&((pt.photos||{})[String(p.step)]||[]).length>0;};
      const latest=new Map();orphans.forEach(o=>{const k=place(o.p);const pv=latest.get(k);if(!pv||((o.p.ts||0)>(pv.p.ts||0)))latest.set(k,o);});
      setRc(r=>({...r,scanLoading:false,scanned:true,total:files.length,orphans,dups,unknown,sel:Object.fromEntries(orphans.map(o=>[o.url,!slotHas(o.p)&&latest.get(place(o.p))===o]))}));
    }catch(e){setRc(r=>({...r,scanLoading:false,scanErr:"倉庫を読めませんでした（電波を確認してもう一度）"}));}
  };
  const rcImportOrphans=()=>{
    const pick=(rc.orphans||[]).filter(o=>rc.sel&&rc.sel[o.url]);if(!pick.length)return;
    const entries=pick.map(o=>({kind:o.p.kind,point:o.p.point,step:o.p.step,item:o.p.item,phase:o.p.phase,position:o.p.position,data:o.url,id:hashStr(o.url),time:tsTime(o.p.ts),date:tsDate(o.p.ts),restored:"storage"}));
    const r=placePhotos(stateRef.current,entries);
    if(!r.added){setToast("取り込む写真はありませんでした");setTimeout(()=>setToast(""),2500);return;}
    commitData(r.data,`倉庫の写真 ${r.added}枚 を元の測点・工程に戻しました${r.newPoints?`（測点${r.newPoints}つ追加）`:""}`);
    setRc(r0=>({...r0,orphans:(r0.orphans||[]).filter(o=>!(r0.sel&&r0.sel[o.url])),sel:{}}));
  };
  // ── ② 過去の版（クラウドの履歴・倉庫の控え・この端末の控え）をまとめて新しい順に ──
  const rcLoadHistory=async()=>{const pid=currentProjId;setRc(r=>({...r,histLoading:true,histErr:null}));
    const out=[];let err=null;
    try{const rows=await sbFetchHistory(pid);(rows||[]).forEach(h=>out.push({key:"h"+h.hid,src:"cloud",at:h.archived_at,h}));}catch(e){err="クラウドの履歴を読めませんでした（電波を確認）";}
    try{const files=await sbListFolder(`${pid}/snap`);files.forEach(f=>{const m=String(f.name).match(/^(\d{13})_([^_]+)_?([^.]*)\.json$/);const dev=m&&m[3]?(unb64u(m[3])||""):"";out.push({key:"s"+f.name,src:"storage",at:m?new Date(Number(m[1])).toISOString():(f.created_at||""),path:`${pid}/snap/${f.name}`,dev});});}catch(e){}
    try{(await jSnapAll(pid)).forEach(s=>out.push({key:"l"+s.sid,src:"device",at:s.at,dev:s.dev,np:s.np,nph:s.nph,data:s.data}));}catch(e){}
    out.sort((a,b)=>String(b.at).localeCompare(String(a.at)));
    setRc(r=>({...r,histLoading:false,histErr:out.length?null:err,history:out,histN:40}));};
  const rcRestoreVersion=async(v)=>{
    let old=null,label="";
    try{if(v.src==="cloud"){old=await sbFetchHistoryData(v.h.hid);label=`${fmtJst(v.at)} の版`;}
      else if(v.src==="storage"){const j=await sbGetJson(v.path);old=j&&j.data;label=`${fmtJst(v.at)} の版（倉庫）`;}
      else{old=v.data;label=`${fmtJst(v.at)} の版（この端末）`;}}catch(e){}
    if(!old){setToast("この版を読めませんでした");setTimeout(()=>setToast(""),2500);return;}
    const r=additiveRestore(stateRef.current,old);
    if(!r.addP&&!r.addPh&&!r.addV){setToast("この版から戻せる分はありませんでした（今の方がそろっています）");setTimeout(()=>setToast(""),3000);return;}
    if(!window.confirm(`${label}から\n測点 ${r.addP}・写真 ${r.addPh}枚・入力値 ${r.addV}件 を足します。\n（今の入力は上書きしません）`))return;
    commitData(r.data,`${label}から 測点${r.addP}・写真${r.addPh}枚・入力値${r.addV}件 を戻しました`);
  };
  const rcRestoreTrash=(t)=>{
    const now=new Date().toISOString();const d=JSON.parse(JSON.stringify(stateRef.current));
    d.photoTrash=(d.photoTrash||[]).map(x=>trashKeyOf(x)===trashKeyOf(t)?{...x,restoredAt:now}:x);
    const r=placePhotos(d,[{kind:t.kind,point:t.point,puid:t.puid,bd:t.bd,step:t.step,item:t.item,phase:t.phase,position:t.position,pu:t.pu,data:t.data,id:t.id,time:t.time,note:t.note,kv:t.kv,raw:t.raw,exif:t.exif}]);
    commitData(r.data,`ゴミ箱から写真を戻しました（${whereLabel(t)}）`);
  };
  // ── ① 変更の記録（1件ずつ戻す）：この端末の箱＋倉庫（全端末ぶん）＋データベース（入っていれば） ──
  const rcLoadChanges=async()=>{const pid=currentProjId;if(!pid)return;setRc(r=>({...r,chgLoading:true,chgErr:null}));
    try{flushLog();await new Promise(res=>setTimeout(res,200));
      const local=(await jChgAll(pid)).map(r=>({...r,src:"device"}));
      const cloud=[];let cloudErr=false;
      try{const files=await sbListFolder(`${pid}/log`);const names=files.map(f=>f.name).sort().slice(-100);
        const got=await Promise.all(names.map(n=>sbGetJson(`${pid}/log/${n}`).catch(()=>null)));
        got.forEach(j=>{if(j&&Array.isArray(j.rows))j.rows.forEach(r=>{if(r&&r.key)cloud.push({...r,src:"storage",dev:r.dev||j.device||""});});});}catch(e){cloudErr=true;}
      const db=await sbFetchDbChanges(pid);
      const byKey=new Map();[...cloud,...local].forEach(r=>byKey.set(r.key,r));
      const all=[...byKey.values()];
      if(db.length){const sig=(r)=>`${r.area}|${r.pt||""}|${r.fld||""}|${r.kind}|${stab(r.old)}|${stab(r.new)}`;const have=new Map();all.forEach(r=>{const s=sig(r);if(!have.has(s))have.set(s,[]);have.get(s).push(Date.parse(r.at));});
        db.forEach(r=>{const ts=have.get(sig(r))||[];if(!ts.some(t=>Math.abs(t-Date.parse(r.at))<180000))all.push(r);});}
      setRc(r=>({...r,chgLoading:false,changes:all,chgCloudErr:cloudErr,chgN:60}));
    }catch(e){setRc(r=>({...r,chgLoading:false,chgErr:"記録を読めませんでした"}));}};
  const typeValLabel={DCIP:"DCIP(GX)",HPPE:"HPPE",SHIKIRI:"仕切弁筐",shidou:"市道",kendou:"県道",asphalt:"アスファルト",gravel:"砕石",public:"公共工事",simple:"簡易",kukaku:"区画ごと"};
  const fmtVal=(v,area)=>{if(v===null||v===undefined||v==="")return"（空）";if((area==="type"||area==="header")&&typeof v==="string"&&typeValLabel[v])return typeValLabel[v];
    if(typeof v==="string")return v.length>36?v.slice(0,36)+"…":v;if(typeof v==="number"||typeof v==="boolean")return String(v);
    if(Array.isArray(v))return`${v.length}件`;
    if(typeof v==="object"){if(v.name&&("measured" in v||"photos" in v))return`測点 ${v.name}`;if("data" in v||"id" in v)return"写真";const s=Object.entries(v).filter(([k,x])=>x!==""&&x!==null&&x!==undefined&&typeof x!=="object").map(([k,x])=>`${k}${x}`).join(" ");return s?(s.length>36?s.slice(0,36)+"…":s):"（空）";}
    return String(v);};
  const fName={H:"H（深さ）",B:"B（幅）",Ba:"Ba（舗装幅）",D:"D（埋設深）",D2:"D②",ta:"ta（舗装厚）",A:"A（弁芯距離）",Hs:"Hs（シート）",Dm:"Dm（マーカー）"};
  const hdrName={projectName:"工事名",location:"工事箇所",diameter:"口径",projectType:"工事の種類",workKind:"工種",pipe2:"2条目",originId:"元の工事",kkOff:"撮らない区分",pdfCover:"PDFの表紙",chief:"主任技術者",pubOff:"撮らない種類（測点のほか）",plan:"施工計画書の写真管理の表"};
  const typeName={pipeType:"管種",roadType:"道路種別",surfaceType:"路面"};
  const measLabel=(k)=>{let m=String(k||"").match(/^(\d+)_(f_)?(.+)$/);if(m)return`${stepLabel(m[1])} ${m[2]?m[3]:(fName[m[3]]||m[3])}`;m=String(k||"").match(/^(p:.+?)_f_(.+)$/);if(m)return`${stepLabel(m[1])} ${m[2]}`;m=String(k||"").match(/^k:(.+)$/);if(m)return m[1]==="_off"?"一覧から外した印":`条件 ${m[1]}`;return String(k||"");};
  const designLabel=(k)=>{if(k==="B")return"床付幅B";if(k==="Ba")return"舗装幅Ba";if(k==="ta")return"舗装厚ta";const st=steps.find(s=>s.tKey===k);return st?`${k}（${st.name}）`:String(k);};
  const chgWhere=(r)=>{const pt=r.pt?`${r.pt}・`:"";switch(r.area){
    case"type":return typeName[r.fld]||r.fld;case"header":return hdrName[r.fld]||(String(r.fld).startsWith("q:")?"突合の数":r.fld);case"design":return`設計値 ${designLabel(r.fld)}`;
    case"pt.measured":return pt+measLabel(r.fld);case"pt.dates":return`${pt}${stepLabel(r.fld)} の日付`;case"pt.date":return`${pt}測点の日付`;
    case"pt.photos":return`${pt}${stepLabel(r.fld)} の写真`;case"pt.other":return`${pt}${r.fld}`;
    case"point":return r.renameTo?`測点名 ${r.pt} → ${r.renameTo}`:`測点 ${r.pt}`;
    case"checkNotes":return`「${r.fld}」のメモ`;case"checkDims":return`「${r.fld}」の寸法`;case"checkPhotos":return`「${r.fld}」の写真`;
    case"albumPhotos":return"着手前及び完成の写真";case"checkItems":return"撮影項目の並び";case"albumPositions":return"写真台帳の位置";
    case"project":return"削除した工事を戻した";default:return r.fld||r.area;}};
  const isValueArea=(a)=>["type","header","design","checkNotes","checkDims","pt.measured","pt.dates","pt.date","pt.other","checkItems","albumPositions"].includes(a);
  const curValOf=(r)=>{const d=stateRef.current||{};const pt=r.pt?ptByName(d.points,r.pt):null;switch(r.area){
    case"type":return d[r.fld];case"header":case"design":case"checkNotes":case"checkDims":return(d[r.area]||{})[r.fld];
    case"pt.measured":return pt?(pt.measured||{})[r.fld]:undefined;case"pt.dates":return pt?(pt.dates||{})[r.fld]:undefined;case"pt.date":return pt?pt.date:undefined;case"pt.other":return pt?pt[r.fld]:undefined;
    case"checkItems":case"albumPositions":return d[r.area];default:return undefined;}};
  const photoPresent=(r,ph)=>{if(!ph)return false;const d=stateRef.current||{};const has=(arr)=>(arr||[]).some(x=>x&&((ph.id&&x.id===ph.id)||(photoUrlOf(ph)&&photoUrlOf(x)===photoUrlOf(ph))));
    if(r.area==="pt.photos"){const pt=ptByName(d.points,r.pt);return !!pt&&has((pt.photos||{})[r.fld]);}
    if(r.area==="checkPhotos")return has((d.checkPhotos||{})[r.fld]);if(r.area==="albumPhotos")return has(d.albumPhotos);return false;};
  // 記録を当てる：useNew=false なら「前の値に戻す」、true なら「この値にする」（別の端末の値を採りたい時）
  const rcApplyChange=async(r,useNew)=>{
    const say=(m)=>{setToast(m);setTimeout(()=>setToast(""),3000);};
    // 出来形の入力がある工事は、種別（管種・道路・路面）を記録からも変えない（数字・写真が別の工程にずれるため）
    if(r.area==="type"&&hasDekigataData((stateRef.current||{}).points)){say("出来形の入力があるので、管種・道路・路面は戻せません（数字や写真が別の工程にずれるため）");return;}
    const isPh=["pt.photos","checkPhotos","albumPhotos"].includes(r.area)&&r.kind==="del";
    // 写真の中身を先に探す（端末の控えを読む間に他の更新が入っても、その後の状態から写しを取るので消さない）
    let ph=null;
    if(isPh){ph=r.old&&typeof r.old==="object"?{...r.old}:null;if(!ph){say("戻せませんでした");return;}
      if(!photoUrlOf(ph)){const tr=((stateRef.current||{}).photoTrash||[]).find(x=>x&&ph.id&&x.id===ph.id&&typeof x.data==="string"&&!x.data.startsWith("("));
        if(tr)ph.data=tr.data;else{const all=await jAll(currentProjId);const e=all.find(x=>x.id===ph.id);if(e&&(e.url||e.data))ph.data=e.url||e.data;}}
      if(!ph.data||String(ph.data).startsWith("(")){say("写真の中身が見つかりませんでした");return;}}
    const target=useNew?r.new:r.old;const d=JSON.parse(JSON.stringify(stateRef.current||{}));
    const setKey=(obj,k,v)=>{if(v===null||v===undefined)delete obj[k];else obj[k]=v;};
    const findPt=(n)=>(d.points||[]).find(p=>p&&p.name===n);
    let msg="";
    if(isValueArea(r.area)){
      const curV=curValOf(r);
      if(!useNew&&!jsEq(curV,r.new)&&!window.confirm(`今の値（${fmtVal(curV,r.area)}）は、この記録のあとにも変わっています。\n「${fmtVal(r.old,r.area)}」に戻しますか？`))return;
      if(r.area==="type"){if(typeof target!=="string"){say("戻せませんでした");return;}d[r.fld]=target;}
      else if(["header","design","checkNotes","checkDims"].includes(r.area)){d[r.area]=d[r.area]||{};setKey(d[r.area],r.fld,target);}
      else if(r.area==="checkItems"||r.area==="albumPositions"){if(!Array.isArray(target)){say("戻せませんでした");return;}if(!window.confirm(`${chgWhere(r)}を、この時の内容（${target.length}件）にしますか？`))return;d[r.area]=target;}
      else{const p=ptByName(d.points,r.pt);if(!p){say(`測点「${r.pt}」が今はありません`);return;}
        if(r.area==="pt.measured"){p.measured=p.measured||{};setKey(p.measured,r.fld,target);}
        else if(r.area==="pt.dates"){p.dates=p.dates||{};setKey(p.dates,r.fld,target);}
        else if(r.area==="pt.date"){p.date=target||"";}
        else setKey(p,r.fld,target);}
      msg=`${chgWhere(r)} を「${fmtVal(target,r.area)}」にしました`;
    }else if(isPh){
      {const mvT=((stateRef.current||{}).photoTrash||[]).find(x=>x&&x.replacedBy&&((ph.id&&x.id===ph.id)||(photoUrlOf(x)&&photoUrlOf(x)===photoUrlOf(ph))));   // v2.2.7
        if(mvT){say(mvT.why==="move"?"この写真は別の項目へ移しました（移した先の写真を見てください）":"この写真は黒板を作り直しました（新しい方を見てください）");return;}}
      if(photoPresent(r,ph)){say("その写真は今も入っています");return;}
      d.photoTrash=(d.photoTrash||[]).map(x=>(x&&((ph.id&&x.id===ph.id)||(photoUrlOf(x)&&photoUrlOf(x)===photoUrlOf(ph)))&&trashActive(x))?{...x,restoredAt:new Date().toISOString()}:x);
      const e=r.area==="pt.photos"?{kind:"pt",point:r.pt,step:r.fld}:r.area==="checkPhotos"?{kind:"ck",item:r.fld}:{kind:"al",phase:ph.phase,position:ph.position,pu:ph.pu};
      const res=placePhotos(d,[{...e,data:ph.data,id:ph.id,time:ph.time,note:ph.note,kv:ph.kv,bd:ph.bd,raw:(typeof ph.raw==="string"&&/^https?:/.test(ph.raw))?ph.raw:undefined,exif:ph.exif}]);
      commitData(res.data,`写真を戻しました（${chgWhere(r)}）`);return;
    }else if(r.area==="point"&&r.kind==="del"){
      if(r.renameTo){const p=findPt(r.renameTo);if(!p||findPt(r.pt)){say("名前を戻せませんでした（今の測点名を確認してください）");return;}if(!window.confirm(`測点名「${r.renameTo}」を「${r.pt}」に戻しますか？`))return;p.name=r.pt;msg=`測点名を「${r.pt}」に戻しました`;}
      else{if(findPt(r.pt)){say("その測点は今もあります");return;}if(!r.old||typeof r.old!=="object"){say("戻せませんでした");return;}
        const p=JSON.parse(JSON.stringify(r.old));Object.keys(p.photos||{}).forEach(k=>{p.photos[k]=(p.photos[k]||[]).filter(x=>x&&photoUrlOf(x));});
        d.points=[...(d.points||[]),p];msg=`測点 ${r.pt} を戻しました`;}
    }else return;
    commitData(d,msg);};
  // ── ⑦ 削除した工事 ──
  const rcLoadDeleted=async()=>{setRc(r=>({...r,delLoading:true,delErr:null}));
    try{const res=await sbListDeleted();const active=new Set(projects.map(p=>p.id));const from=new Set(projects.map(p=>p.header&&p.header.originId).filter(Boolean));
      setRc(r=>({...r,delLoading:false,deleted:(res.rows||[]).filter(x=>x&&!active.has(x.id)&&!from.has(x.id)),delRpc:res.rpc}));}
    catch(e){setRc(r=>({...r,delLoading:false,delErr:"読めませんでした（電波を確認）"}));}};
  const rcRestoreDeleted=async(row)=>{
    if(!window.confirm(`削除した工事「${row.name||"(名称未設定)"}」を戻しますか？`))return;
    const say=(m)=>{setToast(m);setTimeout(()=>setToast(""),3500);};
    const r=await sbRestoreDeletedRpc(row.id);
    if(r&&r.ok){if(reconcileRef.current)await reconcileRef.current();setRc(x=>({...x,deleted:(x.deleted||[]).filter(y=>y.id!==row.id)}));say("戻しました（≡の一覧に出ます）");return;}
    // データベースに戻す仕組みが無い時：中身を写して「新しい工事」として戻す（写真は元の場所のまま使える）
    let data=row.data;
    if(!data){try{const res=await fetch(`${SB_URL}/rest/v1/dekigata_deleted?id=eq.${row.id}&select=data`,{headers:sbHeaders});const rows=await res.json();data=rows&&rows[0]&&rows[0].data;}catch(e){}}
    if(!data){say("中身を読めませんでした");return;}
    const nid=genUUID();const{_meta,...rest}=data;const d={...rest,header:{...(rest.header||{}),originId:row.id}};
    let ins=null;try{ins=await sbInsertProject(nid,row.name||(d.header&&d.header.projectName)||"",d);}catch(e){}
    if(!ins||!ins.ok){say("戻せませんでした（電波を確認）");return;}
    setProjects(prev=>{const next=[...prev,{id:nid,...d,updatedAt:ins.row.updated_at,localDirty:false}];writeLocalProjects(next);return next;});
    setRc(x=>({...x,deleted:(x.deleted||[]).filter(y=>y.id!==row.id)}));
    say("新しい工事として戻しました（≡の一覧から開けます）");};
  const rcJournal=async()=>{const all=await jAll(currentProjId);setRc(r=>({...r,journal:{total:all.length,pending:all.filter(e=>!e.syncedAt).length,raw:all.filter(e=>e.plain).length}}));};
  const rcExport=()=>{try{const d={app:"dekigata",v:APP_VERSION,exportedAt:new Date().toISOString(),device:deviceLabel(),id:currentProjId,data:forCloud(stateRef.current)};const blob=new Blob([JSON.stringify(d)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`出来形_${String(header.projectName||"工事").slice(0,24)}_${today()}.json`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);setToast("バックアップを保存しました");setTimeout(()=>setToast(""),2500);}catch(e){setToast("保存できませんでした");setTimeout(()=>setToast(""),2500);}};
  const importRef=useRef(null);
  const rcImportFile=(e)=>{const f=e.target.files&&e.target.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{try{const j=JSON.parse(String(rd.result||""));const old=j&&j.app==="dekigata"&&j.data?j.data:null;if(!old)throw new Error("bad");
      const r=additiveRestore(stateRef.current,old);if(!r.addP&&!r.addPh&&!r.addV){setToast("このファイルから戻せる分はありませんでした");setTimeout(()=>setToast(""),3000);return;}
      if(!window.confirm(`バックアップ（${fmtJst(j.exportedAt)}）から\n測点 ${r.addP}・写真 ${r.addPh}枚・入力値 ${r.addV}件 を足します。\n（今の入力は上書きしません）`))return;
      commitData(r.data,`バックアップから 測点${r.addP}・写真${r.addPh}枚・入力値${r.addV}件 を戻しました`);}catch(err){setToast("出来形かんたんのバックアップファイルではありません");setTimeout(()=>setToast(""),3000);}};rd.readAsText(f);e.target.value="";};
  const renameDevice=()=>{const v=window.prompt("この端末の名前（履歴に残ります。例：現場iPad、洋一iPhone）",devLabel);if(v===null)return;const t=v.trim().slice(0,20);try{if(t)localStorage.setItem("dekigata_device_label",t);else localStorage.removeItem("dekigata_device_label");}catch(e){}setDevLabel(deviceLabel());};
  const reasonLabel={periodic:"定期",points_down:"測点が減る更新の前",photos_down:"写真が減る更新の前",guard:"🛡 測点の消去を防いだ"};
  const rcBox={background:"#fff",border:"1px solid #ddd",borderRadius:12,padding:12,marginBottom:12};
  const rcBtn={padding:"10px 14px",fontSize:14,fontWeight:700,borderRadius:10,border:"1.5px solid #1565C0",background:"#E3F2FD",color:"#1565C0",cursor:"pointer"};
  const rcSmall={...rcBtn,padding:"6px 10px",fontSize:13};
  const srcLabel={cloud:"クラウド",storage:"倉庫",device:"この端末",db:"クラウド"};
  const changeRows=useMemo(()=>(restoreOpen&&rc.changes)?buildChangeList(rc.changes,!!rc.chgAll):[],[restoreOpen,rc.changes,rc.chgAll]);
  const restoreCenter=restoreOpen?createPortal(
    <div style={{position:"fixed",inset:0,background:"#f4f6f8",zIndex:10001,overflowY:"auto",WebkitOverflowScrolling:"touch",fontFamily:'"Helvetica Neue","Hiragino Sans",sans-serif',WebkitTextSizeAdjust:"100%"}}>
      <div style={{maxWidth:560,margin:"0 auto",padding:"12px 12px 60px"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:6}}>
          <h2 style={{fontSize:19,fontWeight:800,margin:0}}>🛟 復元センター</h2>
          <button onClick={()=>{setRestoreOpen(false);setRc({});}} style={{...rcBtn,background:"#fff",color:"#555",border:"1px solid #ccc"}}>閉じる</button></div>
        <div style={{fontSize:13,fontWeight:700,color:"#333",marginBottom:4}}>{header.projectName||"(名称未設定)"}</div>
        <div style={{fontSize:12,color:"#666",marginBottom:12,lineHeight:1.6}}>入力の書き換えは1件ずつ記録しています。写真ファイルは倉庫から消えず、黒板を入れる前の元写真も残します。消した写真はゴミ箱へ。どの戻し方も、今の入力を勝手に上書きしません。</div>
        {rescueInfo&&<div style={{...rcBox,background:"#E8F5E9",border:"2px solid #2E7D32",color:"#1B5E20",fontWeight:700,fontSize:14}}>✅ {rescueInfo}</div>}

        <div style={rcBox}><div style={{fontSize:15,fontWeight:800,marginBottom:6}}>① 変更の記録（1件ずつ戻す）</div>
          <div style={{fontSize:12,color:"#666",marginBottom:8}}>数字・設定・写真の書き換えと削除を、全部の端末ぶん新しい順に出します。間違えて書き換えた値や消した写真を、1件ずつ元に戻せます。</div>
          <div style={{display:"flex",gap:8,flexWrap:"wrap",alignItems:"center"}}>
            <button style={rcBtn} disabled={rc.chgLoading} onClick={rcLoadChanges}>{rc.chgLoading?"読み込み中…":rc.changes?"更新":"変更の記録を見る"}</button>
            {rc.changes&&<label style={{fontSize:12,color:"#555",display:"flex",alignItems:"center",gap:4}}><input type="checkbox" checked={!!rc.chgAll} onChange={e=>{const on=e.target.checked;setRc(r=>({...r,chgAll:on}));}}/>追加したものも出す</label>}</div>
          {rc.chgErr&&<div style={{color:"#C62828",fontSize:13,marginTop:6}}>{rc.chgErr}</div>}
          {rc.chgCloudErr&&<div style={{color:"#E65100",fontSize:12,marginTop:6}}>倉庫の記録を読めませんでした（この端末の記録だけ出しています）</div>}
          {rc.changes&&changeRows.length===0&&<div style={{fontSize:13,color:"#888",marginTop:8}}>{rc.chgAll?"まだ記録はありません":"書き換え・削除の記録はありません（「追加したものも出す」で全部見られます）"}</div>}
          {changeRows.slice(0,rc.chgN||60).map(r=>{const val=isValueArea(r.area);const ph=["pt.photos","checkPhotos","albumPhotos"].includes(r.area);const cv=val?curValOf(r):undefined;
            const atOld=val&&jsEq(cv,r.old);const atNew=val&&jsEq(cv,r.new);
            const thumb=ph?(photoUrlOf(r.old)||photoUrlOf(r.new)):null;
            return(<div key={r.keys.join(",")} style={{padding:"8px 0",borderBottom:"1px solid #eee"}}>
              <div style={{fontSize:12,color:"#777"}}>{fmtJst(r.atLast||r.at)}・{r.dev||"端末不明"}{r.via&&r.via!=="edit"?`（${{restore:"復元",guard:"自動ガード",rescue:"自動救出",journal:"控えから"}[r.via]||r.via}）`:""}{r.src?`・${srcLabel[r.src]||""}`:""}</div>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                {thumb&&<img src={thumb} onClick={()=>setViewPhoto(thumb)} style={{width:56,height:42,objectFit:"cover",borderRadius:6,background:"#ddd"}}/>}
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:14,fontWeight:700}}>{chgWhere(r)}</div>
                  {val&&<div style={{fontSize:13}}><span style={{color:"#C62828"}}>{fmtVal(r.old,r.area)}</span> → <span style={{color:"#1565C0"}}>{fmtVal(r.new,r.area)}</span>{!atNew&&!atOld?<span style={{fontSize:11,color:"#888"}}>（今は {fmtVal(cv,r.area)}）</span>:null}</div>}
                  {!val&&<div style={{fontSize:13,color:r.kind==="del"?"#C62828":"#2E7D32"}}>{r.renameTo?"測点名の変更":r.kind==="del"?"消えた":r.kind==="add"?"追加":"変更"}</div>}
                </div>
                <div style={{display:"flex",flexDirection:"column",gap:4,flexShrink:0}}>
                  {val&&!atOld&&<button style={rcSmall} onClick={()=>rcApplyChange(r,false)}>前の値に戻す</button>}
                  {val&&atOld&&!atNew&&r.new!==null&&r.new!==undefined&&r.new!==""&&<button style={rcSmall} onClick={()=>rcApplyChange(r,true)}>この値にする</button>}
                  {ph&&r.kind==="del"&&<button style={rcSmall} onClick={()=>rcApplyChange(r,false)}>写真を戻す</button>}
                  {r.area==="point"&&r.kind==="del"&&<button style={rcSmall} onClick={()=>rcApplyChange(r,false)}>{r.renameTo?"名前を戻す":"測点を戻す"}</button>}
                </div></div></div>);})}
          {changeRows.length>(rc.chgN||60)&&<button style={{...rcBtn,width:"100%",marginTop:8,background:"#fff"}} onClick={()=>setRc(r=>({...r,chgN:(r.chgN||60)+60}))}>もっと見る（あと{changeRows.length-(rc.chgN||60)}件）</button>}
        </div>

        <div style={rcBox}><div style={{fontSize:15,fontWeight:800,marginBottom:6}}>② 過去の版（まるごとの控え）</div>
          <div style={{fontSize:12,color:"#666",marginBottom:8}}>クラウドの履歴（10分おき・消える前は必ず）と、倉庫・この端末に残した控えです。選んだ版から、今足りない測点・写真・入力値だけを足します。</div>
          <button style={rcBtn} disabled={rc.histLoading} onClick={rcLoadHistory}>{rc.histLoading?"読み込み中…":rc.history?"更新":"履歴を見る"}</button>
          {rc.histErr&&<div style={{color:"#C62828",fontSize:13,marginTop:6}}>{rc.histErr}</div>}
          {rc.history&&rc.history.length===0&&<div style={{fontSize:13,color:"#888",marginTop:8}}>まだ履歴はありません（保存のたびに残っていきます）</div>}
          {(rc.history||[]).slice(0,rc.histN||40).map(v=>(<div key={v.key} style={{display:"flex",alignItems:"center",gap:8,padding:"8px 0",borderBottom:"1px solid #eee"}}>
            <div style={{flex:1,minWidth:0}}>
              {v.src==="cloud"?(<><div style={{fontSize:14,fontWeight:700}}>{fmtJst(v.at)} <span style={{fontSize:12,fontWeight:600,color:v.h.reason==="guard"?"#C62828":"#666"}}>{reasonLabel[v.h.reason]||v.h.reason}</span></div>
                <div style={{fontSize:12,color:"#666"}}>クラウド・測点{v.h.n_points}・写真{v.h.n_photos}枚{v.h.new_n_points!==null&&v.h.new_n_points!==undefined?` → 上書き後 測点${v.h.new_n_points}・写真${v.h.new_n_photos}枚`:""}{v.h.by_device?`（${v.h.by_device}）`:v.h.by_ua?`（${uaKind(v.h.by_ua)}）`:""}</div></>)
              :(<><div style={{fontSize:14,fontWeight:700}}>{fmtJst(v.at)} <span style={{fontSize:12,fontWeight:600,color:"#666"}}>{v.src==="storage"?"倉庫の控え":"この端末の控え"}</span></div>
                <div style={{fontSize:12,color:"#666"}}>{v.np!==undefined?`測点${v.np}・写真${v.nph}枚`:""}{v.dev?`（${v.dev}）`:""}</div></>)}
            </div>
            <button style={{...rcBtn,padding:"8px 10px",fontSize:13}} onClick={()=>rcRestoreVersion(v)}>足りない分を戻す</button></div>))}
          {(rc.history||[]).length>(rc.histN||40)&&<button style={{...rcBtn,width:"100%",marginTop:8,background:"#fff"}} onClick={()=>setRc(r=>({...r,histN:(r.histN||40)+40}))}>もっと見る</button>}
        </div>

        <div style={rcBox}><div style={{fontSize:15,fontWeight:800,marginBottom:6}}>③ 倉庫の写真と照合</div>
          <div style={{fontSize:12,color:"#666",marginBottom:8}}>倉庫にあるのに、この工事に入っていない写真を探して元の測点・工程に戻します。</div>
          <button style={rcBtn} disabled={rc.scanLoading} onClick={rcScanStorage}>{rc.scanLoading?"調べています…":rc.scanned?"もう一度調べる":"調べる"}</button>
          {rc.scanErr&&<div style={{color:"#C62828",fontSize:13,marginTop:6}}>{rc.scanErr}</div>}
          {rc.scanned&&<div style={{marginTop:10}}>
            <div style={{fontSize:13,fontWeight:700}}>倉庫の写真 {rc.total}枚 のうち、入っていない写真 {(rc.orphans||[]).length}枚</div>
            {(rc.orphans||[]).some(o=>!(rc.sel&&rc.sel[o.url]))&&<div style={{fontSize:12,color:"#888"}}>今その場所に写真がある分と、同じ場所の古い写真（テスト撮影など）は、チェックを外してあります</div>}
            {(rc.dups||[]).length>0&&<div style={{fontSize:12,color:"#888"}}>同じ写真の二重送信 {(rc.dups||[]).length}枚 は取り込みません</div>}
            {(rc.unknown||[]).length>0&&<div style={{fontSize:12,color:"#888"}}>場所が分からない写真 {(rc.unknown||[]).length}枚（今の工程にない）</div>}
            {(rc.orphans||[]).map(o=>(<label key={o.url} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:"1px solid #eee",cursor:"pointer"}}>
              <input type="checkbox" checked={!!(rc.sel&&rc.sel[o.url])} onChange={e=>{const on=e.target.checked;setRc(r=>({...r,sel:{...(r.sel||{}),[o.url]:on}}));}} style={{width:22,height:22}}/>
              <img src={o.url} onClick={(ev)=>{ev.preventDefault();setViewPhoto(o.url);}} style={{width:64,height:48,objectFit:"cover",borderRadius:6,background:"#ddd"}}/>
              <div style={{flex:1,minWidth:0}}><div style={{fontSize:14,fontWeight:700}}>{whereLabel(o.p)}</div><div style={{fontSize:12,color:"#666"}}>{fmtJst(o.p.ts)} 撮影分</div></div></label>))}
            {(rc.orphans||[]).length>0&&<button style={{...rcBtn,width:"100%",marginTop:10,background:"#1565C0",color:"#fff"}} onClick={rcImportOrphans}>チェックした {(rc.orphans||[]).filter(o=>rc.sel&&rc.sel[o.url]).length}枚 を取り込む</button>}
          </div>}
        </div>

        <div style={rcBox}><div style={{fontSize:15,fontWeight:800,marginBottom:6}}>④ ゴミ箱（消した写真）</div>
          {(()=>{const list=(photoTrash||[]).filter(t=>trashActive(t)&&!t.replacedBy).slice().sort((a,b)=>String(b.deletedAt).localeCompare(String(a.deletedAt)));
            if(!list.length)return(<div style={{fontSize:13,color:"#888"}}>ゴミ箱は空です</div>);
            return list.map(t=>(<div key={trashKeyOf(t)} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:"1px solid #eee"}}>
              <img src={t.data} onClick={()=>setViewPhoto(t.data)} style={{width:64,height:48,objectFit:"cover",borderRadius:6,background:"#ddd"}}/>
              <div style={{flex:1,minWidth:0}}><div style={{fontSize:14,fontWeight:700}}>{whereLabel(t)}</div><div style={{fontSize:12,color:"#666"}}>{fmtJst(t.deletedAt)} に削除{t.by?`（${t.by}）`:""}</div></div>
              <button style={{...rcBtn,padding:"8px 12px"}} onClick={()=>rcRestoreTrash(t)}>戻す</button></div>));})()}
        </div>

        <div style={rcBox}><div style={{fontSize:15,fontWeight:800,marginBottom:6}}>⑤ この端末の控え</div>
          <div style={{fontSize:12,color:"#666",marginBottom:8}}>この端末で撮った写真（黒板入り・元写真）は、クラウドに届いたと確認できるまで端末にも別に保存しています。開くたびに自動で照合します。</div>
          <button style={rcBtn} onClick={async()=>{await rcJournal();if(hydrateRef.current)await hydrateRef.current(currentProjId);await rcJournal();}}>今すぐ照合</button>
          {rc.journal&&<div style={{fontSize:13,marginTop:8}}>控え {rc.journal.total}件（クラウド未確認 {rc.journal.pending}件{rc.journal.raw?`・元写真の送信待ち ${rc.journal.raw}件`:""}）</div>}
        </div>

        <div style={rcBox}><div style={{fontSize:15,fontWeight:800,marginBottom:6}}>⑥ バックアップ</div>
          <div style={{fontSize:12,color:"#666",marginBottom:8}}>工事のデータ（写真の場所・入力値）をファイルに保存。写真そのものは倉庫にあります。</div>
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            <button style={rcBtn} onClick={rcExport}>ファイルに保存</button>
            <button style={rcBtn} onClick={()=>importRef.current&&importRef.current.click()}>ファイルから戻す</button>
            <input ref={importRef} type="file" accept="application/json,.json" style={{display:"none"}} onChange={rcImportFile}/></div>
        </div>

        <div style={rcBox}><div style={{fontSize:15,fontWeight:800,marginBottom:6}}>⑦ 削除した工事</div>
          <div style={{fontSize:12,color:"#666",marginBottom:8}}>≡ の一覧で削除した工事も、中身ごと残っています。ここから戻せます。</div>
          <button style={rcBtn} disabled={rc.delLoading} onClick={rcLoadDeleted}>{rc.delLoading?"読み込み中…":rc.deleted?"更新":"削除した工事を見る"}</button>
          {rc.delErr&&<div style={{color:"#C62828",fontSize:13,marginTop:6}}>{rc.delErr}</div>}
          {rc.deleted&&rc.deleted.length===0&&<div style={{fontSize:13,color:"#888",marginTop:8}}>削除した工事はありません</div>}
          {(rc.deleted||[]).map(x=>(<div key={x.id} style={{display:"flex",alignItems:"center",gap:8,padding:"8px 0",borderBottom:"1px solid #eee"}}>
            <div style={{flex:1,minWidth:0}}><div style={{fontSize:14,fontWeight:700,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{x.name||"(名称未設定)"}</div>
              <div style={{fontSize:12,color:"#666"}}>{x.deleted_at?`${fmtJst(x.deleted_at)} に削除・`:""}測点{x.n_points}・写真{x.n_photos}枚</div></div>
            <button style={{...rcBtn,padding:"8px 10px",fontSize:13}} onClick={()=>rcRestoreDeleted(x)}>この工事を戻す</button></div>))}
        </div>
        <div style={{fontSize:12,color:"#888",textAlign:"center"}}>この端末の名前：{devLabel}　<button onClick={renameDevice} style={{...S.sm,fontSize:12}}>変更</button></div>
      </div>
      {viewPhoto&&(<div onClick={()=>setViewPhoto(null)} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.85)",zIndex:10002,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}><img src={viewPhoto} style={{maxWidth:"100%",maxHeight:"90vh",borderRadius:12}}/></div>)}
      {toast&&<div style={{...S.to,zIndex:10003}}>{toast}</div>}
    </div>,document.body):null;
  const editPoint=(i,br)=>{const p=JSON.parse(JSON.stringify(points[i]));if(!p.photos)p.photos={};setCur(p);setEditIdx(i);setScreen("entry");setBrId(br||null);setGridOn(false);};
  // v2.4.0 公共の「測点のほかの写真」：箇所の一覧（i＝points の番号）・足して開く・1枚ずつの写真を開く
  const pubRecs=(g)=>(points||[]).map((p,i)=>({p,i})).filter(x=>x.p&&x.p.grp===g.n&&!pubHidden(x.p));
  const openRec=(rec,br)=>{const i=(points||[]).length;setPoints(p=>[...p,rec]);setCur(JSON.parse(JSON.stringify(rec)));setEditIdx(i);setScreen("entry");setBrId(br||null);setGridOn(false);};
  const pubAdd=(g,br)=>{setKkTab(null);openRec(newPoint(points,{name:pubNextName(points,g),grp:g.n}),br);};
  const openMany=(cat)=>{setKkTab(cat||null);const i=(points||[]).findIndex(p=>p&&p.grp==="随時");if(i>=0)editPoint(i);else openRec(newPoint(points,{name:PUB_MANY_NAME,grp:"随時"}));setTimeout(()=>window.scrollTo({top:0}),0);};
  // v2.8.0 ツリーの枝を開く：1枚ずつの写真は、その枝の項目だけを並べる
  const openBr=(id)=>{setKkTab(null);const i=(points||[]).findIndex(p=>p&&p.grp==="随時");if(i>=0)editPoint(i,id);else openRec(newPoint(points,{name:PUB_MANY_NAME,grp:"随時"}),id);setTimeout(()=>window.scrollTo({top:0}),0);};
  // 継手の表。次の番号の継手は、写真か管番号が入った時にはじめて工事に足す（表を開いただけでは増えない）
  const jointG=()=>pubOn.find(x=>x.n==="継手")||null;
  const jointNew=()=>{const g=jointG();if(!g)return;setCur(JSON.parse(JSON.stringify(newPoint(points,{name:pubNextName(points,g),grp:"継手"}))));setEditIdx((points||[]).length);setScreen("entry");setBrId("tsugite");setGridOn(true);};
  const jointPick=(i)=>{editPoint(i,"tsugite");setGridOn(true);};
  const openGrid=(uid)=>{const g=jointG();if(!g)return;setKkTab(null);setGridAll(false);const sts=pubSteps(g),rs=pubRecs(g),yet=(x)=>!progOf(x.p,sts).done,pl=planOf.get("g:継手")||0;
    if(!gridFit(sts)){const q=(uid&&rs.find(x=>x.p.uid===uid))||rs.find(yet);if(q)editPoint(q.i,"tsugite");else pubAdd(g,"tsugite");return;}
    const r=(uid&&rs.find(x=>x.p.uid===uid))||rs.find(x=>lastShots.some(y=>y.u===x.p.uid)&&yet(x))||rs.find(yet)||(pl&&rs.length>=pl?rs[rs.length-1]:null);if(r)jointPick(r.i);else jointNew();};
  // v2.5.0 書き戻す所は番号（uid）で決める（ほかの端末の分を取り込んで並びが変わっても、別の物に上書きしない）。名前を消して打ち直している間は、前の名前のまま残す
  const putCur=(p,c)=>{const i=idxByUid(p,editIdx,c.uid);if(i<0)return hasPtData(c)?[...p,{...c}]:p;const nx=nameKey(c)?c:{...c,name:p[i].name};if(JSON.stringify(p[i])===JSON.stringify(nx))return p;const n=[...p];n[i]={...nx};return n;};
  const savePoint=()=>{if(editIdx!==null)setPoints(p=>putCur(p,cur));setScreen("list");};
  // 測点編集中は cur の変更を即 points に反映（=自動保存→クラウドへ）。保存ボタン待ちで消える事故を構造で防ぐ
  useEffect(()=>{
    if(screen!=="entry"||editIdx===null)return;
    setPoints(p=>putCur(p,cur));
  // eslint-disable-next-line
  },[cur,screen,editIdx]);
  // v2.5.0 名前の始末：測点・箇所の画面を離れる時、空なら開いた時の名前に戻し、ほかと同じなら（2）を付ける（打っている途中は触らない）
  const nameWas=useRef(null);const curUid=(screen==="entry"&&cur&&cur.uid)||null;
  useEffect(()=>{const w=nameWas.current;if(w&&w.uid!==curUid&&w.pid===currentProjId){const l=points||[];const i=l.findIndex(p=>p&&p.uid===w.uid);
      if(i>=0){const base=w.blank?w.name:(nameKey(l[i])||w.name);const nm=freeName(base,new Set(l.filter((p,j)=>p&&j!==i).map(nameKey)));
        if(nm!==l[i].name){setPoints(p=>p.map(x=>x&&x.uid===w.uid?{...x,name:nm}:x));if(nm!==base){setToast(`「${base}」はもうあるので、「${nm}」にしました`);setTimeout(()=>setToast(""),4000);}}
        if(isPub&&!l[i].grp&&w.name&&nm!==w.name){setAlbumPhotos(a=>(a||[]).some(x=>x&&!x.pu&&x.position===w.name)?a.map(x=>x&&!x.pu&&x.position===w.name?{...x,pu:w.uid}:x):a);setAlbumPositions(a=>(a||[]).includes(w.name)&&!l.some((p,j)=>p&&j!==i&&nameKey(p)===w.name)?a.filter(x=>x!==w.name):a);}}}
    if(!curUid)nameWas.current=null;else if(!w||w.uid!==curUid)nameWas.current={uid:curUid,name:nameKey(cur),pid:currentProjId,blank:false};
  // eslint-disable-next-line
  },[curUid]);
  useEffect(()=>{if(nameWas.current&&nameWas.current.uid===curUid)nameWas.current.blank=!nameKey(cur);},[cur,curUid]);
  // v2.4.1 開いた時は画面の上から、一覧に戻った時は、一覧でさっき押した所へ戻す（前は、長い画面から戻ると一覧の下の方に出ていた）
  const listY=useRef(0),scrWas=useRef(screen);
  useLayoutEffect(()=>{const a=scrWas.current;scrWas.current=screen;if(a===screen)return;const sub=["entry","album","check","qty","plan"];
    if(a==="list"&&sub.includes(screen))window.scrollTo(0,0);else if(screen==="list"&&sub.includes(a))window.scrollTo(0,listY.current);},[screen]);
  useEffect(()=>{setPhAct(null);setPhMoveOpen(false);setShotAct(a=>a&&a.uid&&screen==="entry"&&cur&&a.uid===cur.uid?a:null);setFreeOpen(false);},[screen,editIdx]);   // v2.2.7
  useEffect(()=>{if(screen!=="plan"){setPlanIn("");setPlanOpen(false);setPlanEd(false);setPlanNew({});}if(screen!=="album")setAlbAdd([]);},[screen]);

  const manyKey=currentProjId?`dekigata_many_${currentProjId}`:null;const manyFor=useRef(null);
  useEffect(()=>{let v={};try{v=manyKey?(JSON.parse(sessionStorage.getItem(manyKey)||"{}")||{}):{};}catch(e){}manyFor.current=manyKey;setManyVals(v);},[manyKey]);
  useEffect(()=>{if(!manyKey||manyFor.current!==manyKey)return;try{if(Object.keys(manyVals||{}).length)sessionStorage.setItem(manyKey,JSON.stringify(manyVals));else sessionStorage.removeItem(manyKey);}catch(e){}},[manyVals,manyKey]);
  // v2.8.0 ツリーの開き具合・「まだの物だけ」・さっき撮った所。この端末にだけ覚える（工事のデータは変えない）
  const treeKey=currentProjId?`dekigata_tree_${currentProjId}`:null,lastKey=currentProjId?`dekigata_last_${currentProjId}`:null;
  const lsGet=(k)=>{try{return k?JSON.parse(localStorage.getItem(k)||"null"):null;}catch(e){return null;}},lsPut=(k,v)=>{try{if(k)localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
  useEffect(()=>{const s=lsGet(treeKey),l=lsGet(lastKey);setTreeSt({open:s&&s.open&&typeof s.open==="object"?s.open:{b:true},todo:!!(s&&s.todo)});setLastShots(Array.isArray(l)?l.filter(x=>x&&x.k):[]);setBrId(null);setGridOn(false);setGridAll(false);
  // eslint-disable-next-line
  },[treeKey]);
  const putTree=(n)=>{setTreeSt(n);lsPut(treeKey,n);};
  const flipTree=(id)=>putTree({...treeSt,open:{...treeSt.open,[id]:!treeSt.open[id]}});
  const noteShot=(o)=>{const n=[{...o,at:Date.now()},...lastShots.filter(x=>x.f!==o.f)].slice(0,5);setLastShots(n);lsPut(lastKey,n);};   // f＝流れ（"" 測点と着手前・竣工／箇所の種類）。新しい順
  const setListUi=(old)=>{setTreeOld(old);try{if(old)localStorage.setItem("dekigata_list_ui","old");else localStorage.removeItem("dekigata_list_ui");}catch(e){}window.scrollTo({top:0});};
  const autoFieldVal=(k)=>{if(k==="管径"){if(!header.diameter)return"—";return pipe2?`φ${dia}+φ${pipe2.diameter}`:`φ${header.diameter}`;}
    if(k==="管種")return pipeText(pipeType,dia,pipe2);if(k==="冷却時間")return HPPE_COOL[dia]?`${HPPE_COOL[dia]}分以上`:"規定の時間";return"";};   // v2.4.0
  // 文字の欄で、この工事で前に入れた言葉（新しい順・6つまで）。番号の欄には出さない（前の番号を押し間違えないように）
  const pastVals=(k,sid)=>{if(/番号$/.test(k))return[];const out=[];const put=(v)=>{const t=String(v==null?"":v).trim();if(t&&!out.includes(t))out.push(t);};
    [...(points||[])].reverse().forEach(p=>{if(!p||(!p.grp&&sid!==FREE_ID))return;const m=p.measured||{};if(!sid){put(m["k:"+k]);Object.keys(m).forEach(x=>{if(x.endsWith(`_f_${k}`))put(m[x]);});}
      Object.entries(p.photos||{}).filter(([id])=>!sid||id===String(sid)).map(([,a])=>a).forEach(a=>[...(Array.isArray(a)?a:[])].reverse().forEach(ph=>{(Array.isArray(ph&&ph.kv)?ph.kv:[]).forEach(([kk,v])=>{if(kk===k)put(v);});}));});
    return out.slice(0,6);};
  const textField=(k,v,set,opts,sid,noPast)=>{const past=noPast?[]:pastVals(k,((opts||[]).length||sid===FREE_ID)?(sid||"-"):null).filter(x=>x!==v&&!(opts||[]).includes(x)).slice(0,sid===FREE_ID?2:6);const chip=(o,on,key)=>(<button key={key} onClick={()=>set(on?"":o)} style={{padding:"6px 11px",borderRadius:14,border:`1.5px solid ${on?"#1565C0":"#ccc"}`,background:on?"#1565C0":"#fff",color:on?"#fff":"#555",fontSize:13,fontWeight:700,cursor:"pointer"}}>{o}</button>);
    return(<div style={{flex:1,minWidth:0}}>
      {(opts||[]).length>0&&<div style={{display:"flex",gap:5,flexWrap:"wrap",marginBottom:5}}>{opts.map(o=>chip(o,v===o,"o"+o))}</div>}
      <input style={{...S.inp,fontSize:16,fontWeight:700,padding:"8px 10px"}} value={v} aria-label={k} onChange={e=>set(e.target.value)} placeholder={(opts||[]).length?"ほかは、ここに書く":""}/>
      {past.length>0&&<div style={{display:"flex",gap:5,flexWrap:"wrap",marginTop:5,alignItems:"center"}}><span style={{fontSize:11,color:"#888"}}>前の：</span>{past.map(o=>chip(o,false,"p"+o))}</div>}
    </div>);};
  const limNote=(f,v)=>{const l=limText(f.lim,v,{pipeType,dia,u:f.u});if(!l)return null;return(<div data-lim={l.bad?"bad":"ok"} style={{fontSize:12,fontWeight:700,color:l.bad?"#C62828":"#888",marginTop:2,marginLeft:70}}>{l.bad?`⚠ ${l.bad}（${l.base}）`:l.base}</div>);};
  // v2.4.1 自由記入の打ちかけは、打った箇所の名前と一緒に控える（給水1で打ちかけた文字が、給水2の写真に入らないように）
  const freeAt=FREE_ID+"_at";
  const manyOf=(st)=>(st&&st.free&&(manyVals||{})[freeAt]!==(cur&&cur.name))?{}:(manyVals||{});
  const setManyVal=(st,k,v,at)=>setManyVals(p=>{const o={...(p||{})};if(st.free){const nm=at||cur.name;if(o[freeAt]!==nm)Object.keys(o).forEach(x=>{if(x.startsWith(FREE_ID+"_"))delete o[x];});o[freeAt]=nm;}o[`${st.id}_f_${k}`]=v;return o;});
  // 自由記入の選ぶ言葉：工種＝よく使う物（区画・箇所ではそのリストの区分。区分を選ぶと、その区分のPDFにも入る）、場所＝測点の名前
  const specOf=(st)=>{const sp=stepSpec(st);if(!st||!st.free||!sp)return sp;const kinds=curMany?FREE_KINDS:[...new Set(mergedSteps.map(x=>x.cat).filter(Boolean))];const names=curMany?mainPts.map(p=>p.name).filter(Boolean):[];
    return sp.map(f=>f.k==="工種"&&kinds.length?{...f,o:kinds}:f.k==="場所"&&names.length?{...f,o:names}:f);};
  const openFree=(place)=>{if(place)setManyVal(FREE_STEP,"場所",place,PUB_MANY_NAME);if(treeOn)openBr("jiyu");else openMany("その他");};
  const freeBar=(o)=>(<button data-free={o.kind} onClick={o.onClick} style={{display:"flex",alignItems:"center",gap:8,width:"100%",boxSizing:"border-box",padding:"10px 12px",marginBottom:10,borderRadius:12,border:"1.5px solid #1565C0",background:"#E3F2FD",color:"#0D47A1",fontSize:15,fontWeight:700,cursor:"pointer",textAlign:"left",fontFamily:"inherit"}}>
    <span style={{flex:1,minWidth:0,lineHeight:1.35}}>✏️ 自由記入で撮る<span style={{fontSize:12,fontWeight:500,marginLeft:4}}>（急ぎ・その他）</span>{o.blank>0&&<span data-free-blank="1" style={{display:"block",fontSize:12,color:"#E65100"}}>⚠ 内容がまだの写真 {o.blank}枚（タップして書く）</span>}</span>
    {o.n>0&&<span style={{fontSize:13,flexShrink:0}}>{o.n}枚</span>}{o.mark&&<span style={{fontSize:12,flexShrink:0}}>{o.mark}</span>}</button>);
  const freeBlank=(pt)=>freePhotos(pt).filter(ph=>!freeVal(ph,"内容")).length;
  const manyTitle=(st)=>{const t=st.title||st.name;return st.many&&st.kind&&!t.includes(st.kind)?`${st.kind}：${t}`:t;};
  const renderFields=(spec,get,set,opt)=>(<div style={{marginTop:8,display:"flex",flexDirection:"column",gap:6}}>
    {spec.map(f=>{
      if(f.t==="clock")return(<div key={f.k} style={{fontSize:12,color:"#888"}}>🕒 時刻は、撮った時に自動で黒板に入ります</div>);
      if(f.t==="fix")return(<div key={f.k} style={{display:"flex",alignItems:"center",gap:6,flexWrap:"wrap"}}><span style={{fontSize:13,fontWeight:700,minWidth:64}}>{f.k}</span><span style={{fontSize:16,fontWeight:800,color:"#1565C0"}}>{f.v}</span><span style={{fontSize:11,color:"#888"}}>（固定・黒板に入ります）</span></div>);
      if(f.t==="num"&&opt&&opt.big){const v=get(f.k)||"";const nv=Number(v);const mHint=f.u==="cm"&&v!==""&&!isNaN(nv)&&nv>0&&nv<3;
        return(<div key={f.k}><div style={{display:"flex",alignItems:"center",gap:6}}><span style={{fontSize:14,fontWeight:700,minWidth:64}}>{f.k}</span>
        <input inputMode="decimal" style={{...S.inp,width:96,textAlign:"right",fontSize:18,fontWeight:700,padding:"7px 8px"}} value={v} onChange={e=>set(f.k,e.target.value.replace(f.lim&&f.lim.max!==undefined&&f.lim.min===undefined?/[^0-9.]/g:/[^0-9.\-]/g,""))} placeholder=""/><span style={{fontSize:17,fontWeight:800,color:"#333"}}>{f.u||""}</span>{f.opt&&<span style={{fontSize:11,color:"#999"}}>（空でもよい）</span>}
        {f.lim&&f.lim.min<0&&<span data-sign={f.k} style={{display:"inline-flex",gap:3}}>{["＋","−"].map((o,i)=>{const no=!/\d/.test(v),on=!no&&nv!==0&&(nv<0)===(i===1);return(<button key={o} disabled={no} aria-label={i?"マイナスにする":"プラスにする"} onClick={()=>set(f.k,(i?"-":"")+v.replace(/-/g,""))} style={{width:38,height:42,borderRadius:10,border:`1.5px solid ${on?"#1565C0":"#ccc"}`,background:on?"#1565C0":"#fff",color:on?"#fff":no?"#ccc":"#555",fontSize:18,fontWeight:800,cursor:"pointer",padding:0}}>{o}</button>);})}</span>}</div>
        {mHint&&<div style={{fontSize:12,color:"#E65100",fontWeight:700,marginTop:2,marginLeft:70}}>m で入れてない？（{f.u} で入れてね）</div>}{f.u==="m"&&nv>=100&&<div style={{fontSize:12,color:"#E65100",fontWeight:700,marginTop:2,marginLeft:70}}>mm か cm で入れてない？（m で入れてね）</div>}{f.lim&&limNote(f,v)}</div>);}
      if(f.t==="text")return(<div key={f.k} style={{display:"flex",alignItems:"flex-start",gap:6}}><span style={{fontSize:14,fontWeight:700,minWidth:64,paddingTop:9}}>{f.k}{f.opt&&<span style={{display:"block",fontSize:10,fontWeight:500,color:"#999"}}>空でもよい</span>}</span>{textField(f.k,get(f.k)||"",(v)=>set(f.k,v),f.o,opt&&opt.sid)}</div>);
      if(f.t==="auto")return(<div key={f.k} style={{fontSize:12,color:"#1565C0",fontWeight:600}}>{f.k}：{autoFieldVal(f.k)}<span style={{fontSize:12,color:"#888",marginLeft:4}}>（設定から自動）</span></div>);
      if(f.t==="choice"&&opt&&opt.wide)return(<div key={f.k} style={{display:"flex",alignItems:"flex-start",gap:6}}><span style={{fontSize:14,fontWeight:700,minWidth:64,paddingTop:7,flexShrink:0}}>{f.k}</span><div style={{flex:1,minWidth:0,display:"flex",gap:5,flexWrap:"wrap"}}>
        {f.o.map(o=>{const on=get(f.k)===o;return(<button key={o} onClick={()=>set(f.k,on?"":o)} style={{padding:"7px 10px",borderRadius:14,border:`1.5px solid ${on?"#1565C0":"#ccc"}`,background:on?"#1565C0":"#fff",color:on?"#fff":"#555",fontSize:13,fontWeight:700,cursor:"pointer"}}>{o}</button>);})}</div></div>);
      if(f.t==="choice")return(<div key={f.k} style={{display:"flex",alignItems:"center",gap:6,flexWrap:"wrap"}}><span style={{fontSize:12,fontWeight:700,minWidth:40}}>{f.k}</span>
        {f.o.map(o=>{const on=get(f.k)===o;return(<button key={o} onClick={()=>set(f.k,on?"":o)} style={{padding:"6px 12px",borderRadius:14,border:`1.5px solid ${on?"#1565C0":"#ccc"}`,background:on?"#1565C0":"#fff",color:on?"#fff":"#555",fontSize:13,fontWeight:700,cursor:"pointer"}}>{o}</button>);})}</div>);
      if(f.t==="sum"){const sm=sumField(f,get);return(<div key={f.k} style={{display:"flex",alignItems:"center",gap:6}}><span style={{fontSize:12,fontWeight:700,minWidth:44}}>{f.k}</span>
        <span style={{width:96,textAlign:"right",fontSize:17,fontWeight:800,color:sm!==null?"#1565C0":"#bbb",padding:"7px 8px"}}>{sm!==null?sm:"—"}</span><span style={{fontSize:11,color:"#888"}}>{f.u||""}（自動）</span></div>);}
      if(f.t==="num")return(<div key={f.k} style={{display:"flex",alignItems:"center",gap:6}}><span style={{fontSize:12,fontWeight:700,minWidth:44}}>{f.k}</span>
        <input inputMode="decimal" style={{...S.inp,width:96,textAlign:"right",fontSize:16,fontWeight:700,padding:"7px 8px"}} value={get(f.k)||""} onChange={e=>set(f.k,e.target.value.replace(/[^0-9.\-]/g,""))} placeholder="0"/><span style={{fontSize:12,color:"#888"}}>{f.u||""}</span></div>);
      return null;})}
  </div>);
  const composeNote=(item)=>{
    const spec=itemSpec(item);
    if(spec){const free=(checkNotes[item]||"").trim();const pairs=fieldPairs(spec,(k)=>(checkDims[item]||{})[k],autoFieldVal).map(([k,v])=>`${k}${v}`);if(free)pairs.push(free);return pairs.join(" ");}
    const d=checkDims[item]||{};
    const parts=DIM_LABELS.filter(l=>d[l]!==undefined&&String(d[l]).trim()!=="").map(l=>`${l}${String(d[l]).trim()}`);
    const free=(checkNotes[item]||"").trim();
    if(free)parts.push(free);
    return parts.join(" ");
  };
  // 保存: 写真をいったん端末内データで反映 → 自動同期が倉庫(Storage)へ送ってURLに置き換える
  const applyShot=(t,data,extra)=>{
    const ex=extra||{};
    // 撮影情報（日時など）は写真の記録に付ける。元写真（黒板なし）は端末の控えに置き、同期の時に倉庫の raw/ へ送る
    const rec={id:genUUID(),data,time:t.time||nowTime(),...(t.date?{date:t.date}:{}),...(Array.isArray(t.kv)?{kv:t.kv}:{}),...(ex.exif?{exif:ex.exif}:{}),...(Array.isArray(t.bd)?{bd:t.bd}:{})};
    if(ex.plain)rec.raw="idb:"+rec.id;
    // 端末の控えにも同時に保存（クラウドに届いたと確認できるまで消さない）
    const jb={id:rec.id,projectId:currentProjId,time:rec.time,date:t.date||today(),data,url:null,plain:ex.plain||null,rawUrl:null,exif:ex.exif||null,createdAt:Date.now(),syncedAt:null,device:deviceLabel()};
    journalPendingRef.current.add(rec.id);
    // 端末の保存がいっぱいの時は、控えへの保存が終わってから端末保存をやり直す（写真は控え参照に置き換わる）
    const afterJ=(ok)=>{if(ok&&localWriteFull)setTimeout(()=>{mirrorLocal(currentProjIdRef.current,stateRef.current,null,true);},50);};
    if(t.kind==="check"){jPut({...jb,kind:"ck",item:t.checkTarget,note:t.note||""}).then(afterJ);setCheckPhotos(p=>({...p,[t.checkTarget]:[...(p[t.checkTarget]||[]),{...rec,note:t.note}]}));}
    else if(t.kind==="album"){const al={phase:t.album.phase,position:t.album.position,...(t.album.pu?{pu:t.album.pu}:{})};jPut({...jb,kind:"al",...al,...(rec.bd?{bd:rec.bd}:{})}).then(afterJ);setAlbumPhotos(p=>[...p,{...rec,...al}]);if(al.pu)noteShot({f:"",k:"al",ph:al.phase,u:al.pu});}
    else{const sid=t.photoStep;jPut({...jb,kind:"pt",point:nameKey(cur)||((nameWas.current&&nameWas.current.uid===cur.uid&&nameWas.current.name)||""),puid:cur.uid||null,...(rec.bd?{bd:rec.bd}:{}),step:String(sid),...(cur.grp?{grp:cur.grp}:{}),...(Array.isArray(t.kv)?{kv:t.kv}:{})}).then(afterJ);setCur(p=>{const ph={...(p.photos||{})};ph[sid]=[...(ph[sid]||[]),rec];const ds={...(p.dates||{})};if(t.date)ds[sid]=t.date;else if(!ds[sid])ds[sid]=today();return{...p,photos:ph,dates:ds,date:p.date||today()};});
      if(isPub&&cur.grp!=="随時"&&sid!==FREE_ID)noteShot({f:cur.grp||"",k:"pt",u:cur.uid,s:String(sid)});if(gridOn)gridAdv.current=cur.uid;
      if(t.many)setManyVals(p=>{const n={};Object.keys(p||{}).forEach(k=>{if(!k.startsWith(`${sid}_f_`))n[k]=p[k];});return n;});}
  };
  // 写真を消す＝ゴミ箱へ（あとで戻せる。削除は全端末に伝わる）
  const trashOf=(ph,ctx)=>({...ph,...ctx,deletedAt:new Date().toISOString(),restoredAt:null,by:deviceLabel()});
  const toTrash=(entries)=>{if(!entries.length)return;setPhotoTrash(t=>unionTrash(t,entries));setToast(entries.length>1?`${entries.length}枚をゴミ箱へ（🛟から戻せます）`:"ゴミ箱へ移しました（🛟から戻せます）");setTimeout(()=>setToast(""),2500);};
  useEffect(()=>{if(!pendingShot)return;const o=document.body.style.overflow;document.body.style.overflow="hidden";return()=>{document.body.style.overflow=o;};},[!!pendingShot]);
  const saveShot=()=>{const ps=pendingShot;if(!ps||!ps.data)return;applyShot(ps.tgt,ps.data,{plain:ps.plain,exif:ps.exif});setPendingShot(null);setToast("保存しました");setTimeout(()=>setToast(""),1800);};
  const retakeShot=()=>{setPendingShot(null);if(fileRef.current){fileRef.current.value="";fileRef.current.click();}};
  const cancelShot=()=>{setPendingShot(null);};
  // 確認画面: 端末と向きでレイアウト切替（iPhone縦=写真+黒板拡大／iPhone横=左右／タブレット=写真1枚）
  const shotPreview=(()=>{
    if(!pendingShot)return null;
    const isTablet=Math.min(vp.w,vp.h)>=600;const isLand=vp.w>vp.h;
    const mode=isTablet?"tablet":(isLand?"phoneLand":"phonePort");
    const ov={position:"fixed",inset:0,background:"#111",zIndex:10000,display:"flex",WebkitTextSizeAdjust:"100%",fontFamily:'"Helvetica Neue","Hiragino Sans",sans-serif'};
    const title=pendingShot.loading?"黒板を合成中…":`確認：${pendingShot.label||""}`;
    const btnRow=(compact)=>(<div style={{display:"flex",gap:compact?8:10}}>
      <button onClick={retakeShot} style={{flex:1,padding:compact?"11px 6px":"15px",fontSize:compact?15:17,fontWeight:700,borderRadius:12,border:"2px solid #fff",background:"transparent",color:"#fff",cursor:"pointer"}}>↺ 撮り直す</button>
      <button onClick={saveShot} style={{flex:1.4,padding:compact?"11px 6px":"15px",fontSize:compact?16:18,fontWeight:800,borderRadius:12,border:"none",background:"#2E7D32",color:"#fff",cursor:"pointer"}}>✓ 保存する</button></div>);
    const cancelBtn=(compact)=>(<button onClick={cancelShot} style={{width:"100%",marginTop:compact?4:6,padding:compact?"6px":"8px",fontSize:compact?12:14,borderRadius:10,border:"none",background:"transparent",color:"#aaa",cursor:"pointer"}}>やめる（保存しない）</button>);
    const fitImg=(src,extra)=>(<img src={src} style={{maxWidth:"100%",maxHeight:"100%",objectFit:"contain",display:"block",borderRadius:6,...(extra||{})}}/>);
    const zoomPane=(<div style={{width:"100%",height:"100%",overflow:"auto",WebkitOverflowScrolling:"touch"}} onClick={()=>setPreviewZoom(false)}><img src={pendingShot.data} style={{width:"250%",maxWidth:"none",display:"block"}}/></div>);
    let body;
    if(pendingShot.loading){
      body=(<div style={{...ov,flexDirection:"column",alignItems:"center",justifyContent:"center",color:"#ccc",fontSize:15}}>{title}<div style={{fontSize:12,color:"#888",marginTop:6}}>少々お待ちください</div></div>);
    }else if(mode==="tablet"){
      // タブレット: 写真1枚を画面いっぱい（スクロールなし）
      body=(<div style={{...ov,flexDirection:"column"}}>
        <div style={{color:"#fff",fontSize:17,fontWeight:700,textAlign:"center",padding:"12px 10px 8px",flexShrink:0}}>{title}</div>
        <div style={{flex:1,minHeight:0,display:"flex",alignItems:"center",justifyContent:"center",padding:"0 12px"}} onClick={()=>{if(!previewZoom)setPreviewZoom(true);}}>
          {previewZoom?zoomPane:fitImg(pendingShot.data)}
        </div>
        <div style={{flexShrink:0,padding:"10px 16px calc(12px + env(safe-area-inset-bottom,0px))",maxWidth:720,width:"100%",margin:"0 auto",boxSizing:"border-box"}}>
          <div style={{color:"#ccc",fontSize:13,textAlign:"center",paddingBottom:8}}>黒板の工程・数値・日付を確認して保存{previewZoom?"（タップで元に戻す）":"（写真タップで拡大）"}</div>
          {btnRow(false)}{cancelBtn(false)}
        </div>
      </div>);
    }else if(mode==="phoneLand"){
      // iPhone横: 左=写真全体／右=黒板拡大＋ボタン（スクロールなし）
      body=(<div style={{...ov,flexDirection:"row"}}>
        <div style={{flex:"1 1 58%",minWidth:0,display:"flex",alignItems:"center",justifyContent:"center",padding:"6px 6px 6px calc(6px + env(safe-area-inset-left,0px))"}} onClick={()=>{if(!previewZoom)setPreviewZoom(true);}}>
          {previewZoom?zoomPane:fitImg(pendingShot.data)}
        </div>
        <div style={{flex:"0 0 42%",minWidth:0,display:"flex",flexDirection:"column",padding:"6px calc(8px + env(safe-area-inset-right,0px)) calc(4px + env(safe-area-inset-bottom,0px)) 4px",boxSizing:"border-box"}}>
          <div style={{color:"#fff",fontSize:13,fontWeight:700,padding:"2px 0 4px",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",flexShrink:0}}>{title}</div>
          <div style={{flex:1,minHeight:0,display:"flex",alignItems:"center",justifyContent:"center",paddingBottom:6}}>
            {pendingShot.boardData?fitImg(pendingShot.boardData,{border:"2px solid #f5f5dc"}):fitImg(pendingShot.data)}
          </div>
          <div style={{flexShrink:0}}>{btnRow(true)}{cancelBtn(true)}</div>
        </div>
      </div>);
    }else{
      // iPhone縦: 写真全体＋黒板拡大（スクロール）
      body=(<div style={{...ov,flexDirection:"column"}}>
        <div style={{color:"#fff",fontSize:15,fontWeight:700,textAlign:"center",padding:"10px 8px 6px",flexShrink:0}}>{title}</div>
        <div style={{flex:1,minHeight:0,overflow:"auto",WebkitOverflowScrolling:"touch",padding:"0 6px"}}>
          <div onClick={()=>setPreviewZoom(z=>!z)} style={{overflow:"auto",WebkitOverflowScrolling:"touch",borderRadius:6}}>
            <img src={pendingShot.data} style={{width:previewZoom?"260%":"100%",maxWidth:"none",display:"block"}}/>
          </div>
          <div style={{color:"#9e9e9e",fontSize:11,textAlign:"right",padding:"3px 2px 8px"}}>{previewZoom?"タップで元に戻す":"写真をタップで拡大"}</div>
          {pendingShot.boardData&&(<>
            <div style={{color:"#f5f5dc",fontSize:13,fontWeight:700,padding:"2px 2px 6px"}}>▼ 黒板（拡大）</div>
            <img src={pendingShot.boardData} style={{width:"100%",display:"block",borderRadius:6,border:"2px solid #f5f5dc"}}/>
          </>)}
          <div style={{height:8}}/>
        </div>
        <div style={{flexShrink:0,padding:"8px 10px calc(10px + env(safe-area-inset-bottom,0px))",borderTop:"1px solid #333"}}>
          <div style={{color:"#ccc",fontSize:12,textAlign:"center",paddingBottom:8}}>黒板の工程・数値・日付を確認して保存</div>
          {btnRow(false)}{cancelBtn(false)}
        </div>
      </div>);
    }
    return createPortal(body,document.body);
  })();
  const takePhoto=(stepId)=>{setAlbumTarget(null);setCheckTarget(null);setPhotoStep(stepId);if(fileRef.current){fileRef.current.value="";fileRef.current.click();}};
  const albRows=()=>[["工事件名",header.projectName||""],["分　類","着手前及び完成"],["工　種",""],["場　所",header.location||""]];
  const albBd=(name)=>[["工事件名",header.projectName||""],["場所",header.location||""],["測点",String(name||"")]];
  const takeAlbumPhoto=(phase,position,pu)=>{setPhotoStep(null);setCheckTarget(null);setAlbumTarget({phase,position,...(pu?{pu}:{})});if(fileRef.current){fileRef.current.value="";fileRef.current.click();}};
  const takeCheckPhoto=(item)=>{setPhotoStep(null);setAlbumTarget(null);setCheckTarget(item);if(fileRef.current){fileRef.current.value="";fileRef.current.click();}};
  const onPhotoTaken=(e)=>{
    const file=e.target.files?.[0];if(!file||(photoStep===null&&!albumTarget&&!checkTarget))return;
    setPendingShot({loading:true});
    // 撮影情報（EXIF：撮影日時・機種・位置）を読む。読めなくても撮影は続ける
    const shotAt=new Date().toISOString();
    const exifP=(async()=>{try{const b=await file.slice(0,262144).arrayBuffer();return readExif(b);}catch(err){return null;}})();
    const reader=new FileReader();
    reader.onload=(ev)=>{
      const img=new Image();
      img.onload=async()=>{
        const canvas=document.createElement("canvas");
        const MAXPX=1600;const sc=Math.min(1,MAXPX/Math.max(img.width,img.height));
        canvas.width=Math.round(img.width*sc);canvas.height=Math.round(img.height*sc);
        const ctx=canvas.getContext("2d");
        ctx.drawImage(img,0,0,canvas.width,canvas.height);
        // 黒板を入れる前の元写真（同じ大きさ）を残す。埋め戻した後に測点名の間違いに気づいても、元写真から作り直せる
        let plain=null;try{plain=canvas.toDataURL("image/jpeg",0.82);}catch(err){plain=null;}
        let exif=null;try{exif=await exifP;}catch(err){exif=null;}
        exif={...(exif||{}),shotAt,...(file.lastModified?{fileTime:new Date(file.lastModified).toISOString()}:{}),w:img.width,h:img.height,...(file.size?{bytes:file.size}:{})};
        const cw=canvas.width,chh=canvas.height;
        // 黒板（左下）。内容量に合わせて高さ可変、工事名などは2行まで折り返し
        const FF=`"Hiragino Sans","MS Gothic",sans-serif`;
        const u=Math.min(cw,chh);
        const bbW=Math.round(Math.min(cw*0.45,Math.max(cw*0.32,u*0.43)));
        const bbX=Math.round(cw*0.02);
        const pad=Math.round(bbW*0.04);
        const minBbH=Math.round(u*0.30),maxBbH=Math.round(chh*0.5);
        const fitLayout=(mk)=>{let k=1,L=mk(k);for(let it=0;it<6&&L.h>maxBbH;it++){k*=Math.max(0.6,(maxBbH/L.h)*0.98);L=mk(k);}return L;};
        // 表組み（蔵衛門型）: 工事件名/分類/工種/場所 ＋ 中央の大きい文字
        const tableLayout=(k,rowsDef,center)=>{
          const rowH=Math.round(u*0.039*k),labelW=Math.round(bbW*0.24);
          const fsL=Math.round(u*0.0165*k),fsV=Math.round(u*0.018*k);
          const valX=bbX+3+labelW+Math.round(pad*0.6);const maxW=bbX+bbW-3-Math.round(pad*0.6)-valX;
          ctx.font=`bold ${fsV}px ${FF}`;
          const rows=rowsDef.map(([lab,v])=>{const vl=breakLines(ctx,v,maxW,2);return{lab,vl,h:vl.length>1?Math.round(rowH*1.65):rowH};});
          const rowsH=rows.reduce((acc,r)=>acc+r.h,0);
          const c=center(k);
          return{h:3+rowsH+c.h,draw:(top,H)=>{
            ctx.strokeStyle="#f5f5dc";ctx.lineWidth=Math.max(1.5,bbW*0.004);
            let ry=top+3;
            rows.forEach(r=>{
              ctx.strokeRect(bbX+3,ry,labelW,r.h);ctx.strokeRect(bbX+3+labelW,ry,bbW-6-labelW,r.h);
              ctx.font=`bold ${fsL}px ${FF}`;ctx.fillText(r.lab,bbX+3+Math.round(labelW*0.08),ry+r.h/2+fsL*0.36);
              if(r.vl.length>1){const f2=Math.round(fsV*0.92);ctx.font=`bold ${f2}px ${FF}`;const gap=f2*1.15;const y0=ry+r.h/2-gap/2+f2*0.36;r.vl.forEach((ln,i)=>ctx.fillText(ln,valX,y0+gap*i));}
              else{ctx.font=`bold ${fsV}px ${FF}`;ctx.fillText(r.vl[0]||"",valX,ry+r.h/2+fsV*0.36);}
              ry+=r.h;
            });
            c.draw(ry,top+H);
          }};
        };
        const checkCenter=(k)=>{
          let bigFs=Math.round(u*0.039*k);
          ctx.font=`bold ${bigFs}px ${FF}`;
          while(bigFs>10&&ctx.measureText(itemName(checkTarget)).width>bbW-pad*2){bigFs-=2;ctx.font=`bold ${bigFs}px ${FF}`;}
          const note=composeNote(checkTarget);
          const nfs=Math.round(u*0.0255*k),dfs=Math.round(u*0.0195*k);
          ctx.font=`bold ${nfs}px ${FF}`;
          const noteLines=note?wrapCanvas(ctx,note,bbW-pad*2,2):[];
          const contentH=bigFs*1.25+noteLines.length*nfs*1.3+dfs*1.6;
          return{h:pad*2+contentH,draw:(y0,y1)=>{
            let y=y0+Math.max(pad,((y1-y0)-contentH)/2);
            ctx.textAlign="center";
            ctx.font=`bold ${bigFs}px ${FF}`;y+=bigFs;ctx.fillText(itemName(checkTarget),bbX+bbW/2,y);y+=bigFs*0.25;
            ctx.font=`bold ${nfs}px ${FF}`;noteLines.forEach(ln=>{y+=nfs*1.3;ctx.fillText(ln,bbX+bbW/2,y-nfs*0.3);});
            ctx.font=`bold ${dfs}px ${FF}`;y+=dfs*1.4;ctx.fillText(today(),bbX+bbW/2,y);
            ctx.textAlign="left";
          }};
        };
        const albumCenter=(k)=>{
          const bigFs=Math.round(u*0.0405*k);const contentH=bigFs*2.5;
          return{h:pad*2+contentH,draw:(y0,y1)=>{
            const phaseLabel=albumTarget.phase==="pre"?"着手前":"完成";
            const y=y0+Math.max(pad,((y1-y0)-contentH)/2);
            ctx.textAlign="center";ctx.font=`bold ${bigFs}px ${FF}`;
            ctx.fillText(phaseLabel,bbX+bbW/2,y+bigFs);
            ctx.fillText(String(albumTarget.position||""),bbX+bbW/2,y+bigFs*2.25);
            ctx.textAlign="left";
          }};
        };
        // 工程用（項目: 値）
        const kvLayout=(k,lines,autoW)=>{
          const labelFs=Math.round(u*0.0195*k),valueFs=Math.round(u*0.0235*k),lineH=Math.round(u*0.03*k);
          let labelW=Math.round(bbW*0.22);
          if(autoW){ctx.font=`bold ${labelFs}px ${FF}`;const mw=Math.max(0,...lines.map(([lk])=>ctx.measureText(String(lk)).width));labelW=Math.round(Math.min(bbW*0.36,Math.max(bbW*0.22,mw+pad*0.8)));}
          const valX=bbX+pad+labelW;const maxW=bbX+bbW-pad-valX;
          ctx.font=`bold ${valueFs}px ${FF}`;
          const kin=(vl)=>{if(!autoW||vl.length<2)return vl;const o=[...vl];let done=false;const cut=()=>{const all=o[0]+o[1];let best=null;for(let c=2;c<=all.length-3;c++){const ch=all[c],pv=all[c-1];let a=null,b=null;if(ch===" "||ch==="　"){a=all.slice(0,c);b=all.slice(c+1);}else if(/[（(「『【〔]/.test(ch)||/[・、／\/]/.test(pv)){a=all.slice(0,c);b=all.slice(c);}if(a===null)continue;a=a.trim();b=b.trim();if(a.length<2||b.length<3||ctx.measureText(a).width>maxW||ctx.measureText(b).width>maxW)continue;const sc=Math.abs(a.length-b.length);if(!best||sc<best.sc)best={sc,a,b};}if(best){o[0]=best.a;o[1]=best.b;done=true;}};if(o.length===2&&o[1].trim().length<=2&&o[0].length>=6)cut();for(let i=1;i<o.length;i++){if(/^[）」』】〕)\]、。・]/.test(o[i])&&o[i].length<=3&&o[i-1].length>1){o[i]=o[i-1].slice(-1)+o[i];o[i-1]=o[i-1].slice(0,-1);}else if(/[（「『【〔(\[]$/.test(o[i-1])&&o[i-1].length>1){const cand=o[i-1].slice(-1)+o[i];if(ctx.measureText(cand).width<=maxW){o[i]=cand;o[i-1]=o[i-1].slice(0,-1);}}}if(!done&&o.length===2&&o[0].length>=6&&!/^[（(「『【〔\s]/.test(o[1])&&!/([・、／\/\s]|年度|地区|工区|工事|線)$/.test(o[0]))cut();if(o.length===2){const t0=o[0].replace(/\s+$/,""),t1=o[1].replace(/^\s+/,"");if(t0&&t1){o[0]=t0;o[1]=t1;}}return o;};const rows=lines.map(([kk,v])=>({k:kk,vl:(autoW&&kk==="内容"?tailLine:(x)=>x)(kin(breakLines(ctx,String(v),maxW,autoW?(kk==="工事名"?3:kk==="内容"?5:2):(kk==="工事名"||kk==="工程"||kk==="管種"||kk==="工種")?2:1)))}));
          const n=rows.reduce((acc,r)=>acc+r.vl.length,0);
          return{h:pad*2+n*lineH,draw:(top)=>{
            let ty=top+pad+Math.round(lineH*0.78);
            rows.forEach(r=>{
              ctx.font=`bold ${labelFs}px ${FF}`;ctx.fillText(r.k,bbX+pad,ty);
              ctx.font=`bold ${valueFs}px ${FF}`;
              r.vl.forEach((ln,i)=>{ctx.fillText(ln,valX,ty);ty+=(i<r.vl.length-1)?Math.round(lineH*0.88):lineH;});
            });
          }};
        };
        let L;let kkDate=null,kkTime=null,kkKv=null,shotBd=null;
        if(checkTarget){
          const rowsDef=[["工事件名",header.projectName||""],["分　類","工事写真"],["工　種",`${header.workKind||""}${header.diameter?` φ${header.diameter}`:""}`.trim()],["場　所",header.location||""]];
          L=fitLayout(k=>tableLayout(k,rowsDef,checkCenter));
        }else if(albumTarget){
          const rowsDef=albRows();if(isPub)shotBd=albBd(albumTarget.position);
          L=fitLayout(k=>tableLayout(k,rowsDef,albumCenter));
        }else{
          const step=mergedSteps.find(s=>s.id===photoStep)||steps.find(s=>s.id===photoStep)||(photoStep===FREE_ID?FREE_STEP:undefined);
          if(step&&step.kk){kkDate=today();kkTime=nowTime();const bpt=step.many?{...cur,measured:manyOf(step)}:cur;if(step.many)kkKv=kkPairs(step,bpt,kkCommonGet(kkCfg,cur),autoFieldVal);const kl=kkBoardLines(step,bpt,header,kkCfg.label,kkDate,kkTime,kkCommonGet(kkCfg,cur),{auto:autoFieldVal});if(!step.many)shotBd=bdOf(kl,true);L=fitLayout(k=>kvLayout(k,kl,true));}else{
          const lines=shotLines(step,cur,((cur.dates||{})[step.id])||today());shotBd=bdOf(lines);
          L=fitLayout(k=>kvLayout(k,lines));
          }
        }
        const bbH=Math.max(minBbH,Math.min(maxBbH,Math.round(L.h)));
        const bbY=chh-bbH-Math.round(chh*0.02);
        ctx.fillStyle="#0a4d2e";ctx.fillRect(bbX,bbY,bbW,bbH);
        ctx.strokeStyle="#f5f5dc";ctx.lineWidth=Math.max(2,bbW*0.006);
        ctx.strokeRect(bbX+3,bbY+3,bbW-6,bbH-6);
        ctx.fillStyle="#f5f5dc";
        L.draw(bbY,bbH);
        // 保存はまだしない → 確認画面（黒板入りの写真）を出す
        const stepObj=(!checkTarget&&!albumTarget)?(mergedSteps.find(x=>x.id===photoStep)||steps.find(x=>x.id===photoStep)||(photoStep===FREE_ID?FREE_STEP:undefined)):null;
        const label=checkTarget?itemName(checkTarget):albumTarget?`${albumTarget.phase==="pre"?"着手前":"完成"}・${albumTarget.position}`:`${cur.name||""}・${stepObj?(stepObj.photoOnly?(stepObj.kk?(stepObj.title||stepObj.name):stepObj.name):`${stepObj.id}.${stepObj.name}`):""}`;
        let boardData=null;
        try{const m=Math.round(bbW*0.03);const x0=Math.max(0,bbX-m),y0=Math.max(0,bbY-m);const w=Math.min(cw-x0,bbW+m*2),h=Math.min(chh-y0,bbH+m*2);
          const c2=document.createElement("canvas");c2.width=w;c2.height=h;c2.getContext("2d").drawImage(canvas,x0,y0,w,h,0,0,w,h);boardData=c2.toDataURL("image/jpeg",0.92);}catch(e){}
        setPreviewZoom(false);
        setPendingShot({data:canvas.toDataURL("image/jpeg",0.85),boardData,label,plain,exif,tgt:{kind:checkTarget?"check":albumTarget?"album":"step",checkTarget,album:albumTarget?{...albumTarget}:null,photoStep,note:checkTarget?composeNote(checkTarget):"",...(kkDate?{date:kkDate,time:kkTime}:{}),...(kkKv?{many:true,kv:kkKv}:{}),...(shotBd?{bd:shotBd}:{})}});
      };
      img.src=ev.target.result;
    };
    reader.readAsDataURL(file);
  };
  // v2.2.7 写真の操作：1枚目にする（公共のPDFには各項目の1枚目が載る）／別の項目へ移す（黒板は移した先の項目で、元写真から作り直す）
  //   移した元の写真はゴミ箱に「移した印（replacedBy）」付きで入れる → どの端末から来ても元の項目に戻らない。ゴミ箱の一覧には出さない
  //   作り直した写真には記録（log）を付ける：何をしたか・どの項目から・いつ・どの端末で
  //   項目の日付（黒板の日付）は、その項目の1枚目を撮った日（撮影の時と同じ決まり）
  const stepOf=(id)=>mergedSteps.find(s=>String(s.id)===String(id))||(String(id)===FREE_ID?FREE_STEP:null);
  const stepNameOf=(id)=>{const s=stepOf(id);return s?s.name:String(id||"").replace(/^p:/,"");};
  // 測点の黒板の中身（v2.5.0 撮影・別の項目へ移す・作り直す・今の数字との照合で、同じ物を使う）。日付だけ渡す
  const shotLines=(step,pt,date)=>{const lines=[];const ms=pt.measured||{};
    if(header.projectName)lines.push(["工事名",header.projectName]);
    lines.push(["分類",step.photoOnly?"施工状況":"出来形管理・施工状況"]);
    lines.push(["測点",pt.name||""]);
    lines.push(["工程",step.photoOnly?step.name:`${step.id}.${step.name}`]);
    if(step.photoOnly){const spec=stepSpec(step);if(spec)fieldPairs(spec,(k)=>ms[`${step.id}_f_${k}`],autoFieldVal).forEach(([k,v])=>lines.push([k,v]));}
    lines.push(["管種",pipeText(pipeType,dia,pipe2)]);
    if(!step.photoOnly){
      const hVal=designHFor(steps.find(x=>x.id===step.id)||step,steps,design,H0,D,ms,surfaceType);
      const mvB=(f)=>{const v=ms[`${step.id}_${f}`];return(v===undefined||v==="")?null:Number(v);};
      const dl=(lbl,dsg,f)=>{const m=mvB(f);if(m!==null&&dsg!==null&&dsg!==""){const j=judge(m-Number(dsg),f)||"";lines.push([lbl,`設${dsg} 実${m}${j}`]);}else lines.push([lbl,`設計${dsg!==null&&dsg!==""?dsg:"—"}`]);};
      if(step.inputs.includes("H"))dl("H",hVal,"H");
      if(step.inputs.includes("B")&&mvB("B")!==null)dl("B",design.B||"","B");
      if(step.inputs.includes("D"))dl(pipe2?"D①":"D",D,"D");
      if(step.inputs.includes("D2"))dl("D②",D2,"D2");
      if(step.inputs.includes("D")&&ms[`${step.id}_f_トルク`]){const tv=ms[`${step.id}_f_トルク`];lines.push(tv==="直管"?["継手","直管(トルク無)"]:["トルク",tv]);}
      if(step.inputs.includes("Ba"))dl("Ba",design.Ba||"","Ba");
      if(step.inputs.includes("ta"))dl("ta",Number(design.ta)||40,"ta");
      if(step.tKey&&design[step.tKey]){const tD=Number(design[step.tKey]);const tM=calcTm(step,steps,ms);if(tM!==null){const j=judge(tM-tD,step.tKey)||"";lines.push([step.tKey,`設${tD} 実${Math.round(tM)}${j}`]);}else lines.push([step.tKey,`設計${tD}`]);}
      step.extra.forEach(ex=>{const m=autoExtra(ex,step,steps,ms);if(m!==null){const j=judge(m-ex.design,ex.key,ex)||"";lines.push([ex.key,`設${ex.design} 実${m}${j}`]);}});
    }
    lines.push(["日付",date]);
    lines.push(["会社","(有)信濃住宅設備"]);
    return lines;};
  const loadRawImg=async(url)=>{try{const res=await fetch(url,{cache:"no-store"});if(!res.ok)return null;const bl=await res.blob();const ou=URL.createObjectURL(bl);
    const im=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=ou;});
    if(!im){URL.revokeObjectURL(ou);return null;}return{im,done:()=>URL.revokeObjectURL(ou)};}catch(e){return null;}};
  const hasRaw=(ph)=>!!ph&&typeof ph.raw==="string"&&/^https?:/.test(ph.raw);
  const regenBoard=async(ph,step,pt,date)=>{if(!hasRaw(ph))return null;const r=await loadRawImg(ph.raw);if(!r)return null;try{return redrawStepBoard(r.im,shotLines(step,pt,date));}catch(e){return null;}finally{r.done();}};
  // 端末の控えに入れる（クラウドに届いたと確認できるまで消さない。撮った写真と同じ扱い）
  const journalNew=(np,date,pt,sid,pl)=>{jPut({id:np.id,projectId:currentProjId,time:np.time||"",date,data:np.data,url:null,plain:pl||null,rawUrl:pl?null:np.raw,exif:np.exif||null,createdAt:Date.now(),syncedAt:null,device:deviceLabel(),...(pt?{kind:"pt",point:pt.name,puid:pt.uid||null,step:String(sid),...(pt.grp?{grp:pt.grp}:{})}:{kind:"al",phase:np.phase,position:np.position,...(np.pu?{pu:np.pu}:{})}),...(Array.isArray(np.bd)?{bd:np.bd}:{}),...(Array.isArray(np.kv)?{kv:np.kv}:{})}).then(ok=>{if(ok&&localWriteFull)setTimeout(()=>{mirrorLocal(currentProjIdRef.current,stateRef.current,null,true);},50);});journalPendingRef.current.add(np.id);};
  // v2.4.0 箇所・1枚ずつの写真：タップで大きく見る。数字や文字を打ち間違えた時は、元写真（黒板なし）から黒板を作り直せる
  const openShot=(sid,ph,uid)=>{const st=stepOf(sid);const vals={};if(st&&st.many)(Array.isArray(ph.kv)?ph.kv:[]).forEach(([k,v])=>{const f=(stepSpec(st)||[]).find(x=>x.k===k);const t=String(v);vals[k]=(f&&f.t==="num"&&f.u&&t.endsWith(f.u))?t.slice(0,-f.u.length):t;});setShotAct({sid,ph,vals,...(uid?{uid}:{}),edit:!!(st&&st.many&&!(Array.isArray(ph.kv)&&ph.kv.length)&&(stepSpec(st)||[]).some(f=>f.t==="num"||f.t==="text"||f.t==="choice"))});};
  // 元写真（黒板なし）：クラウドにあればそのURL、まだなら端末の控えの中身（撮った直後や電波の無い所でも直せる）。開いている画面の写しに元写真の印が無い時は、測点側の記録と端末の控えも見る
  const rawOfShot=async(ph,at)=>{const pt1=at||cur;const own=(((stateRef.current||{}).points)||[]).find(p=>p&&pt1&&p.uid===pt1.uid);const l=[ph,...Object.values((own&&own.photos)||{}).flatMap(x=>Array.isArray(x)?x:[]).filter(x=>samePhoto(x,ph))];
    const h=l.find(hasRaw);if(h)return{src:h.raw,raw:h.raw,plain:null};
    for(const id of [...new Set([...l.map(x=>(x&&typeof x.raw==="string"&&x.raw.startsWith("idb:"))?x.raw.slice(4):null),ph&&ph.id].filter(Boolean))]){let e=null;try{e=await jTx("readonly",st=>st.get(id));}catch(x){e=null;}
      if(e&&typeof e.rawUrl==="string"&&/^https?:/.test(e.rawUrl))return{src:e.rawUrl,raw:e.rawUrl,plain:null};if(e&&typeof e.plain==="string"&&e.plain.startsWith("data:"))return{src:e.plain,raw:null,plain:e.plain};}
    return null;};
  const fixBoard=async()=>{const a=shotAct;if(!a||phBusy)return;const st=stepOf(a.sid);const pt0=cur;if(!st||!pt0)return;
    const ph=(((pt0.photos||{})[a.sid])||[]).find(x=>samePhoto(x,a.ph));if(!ph)return;
    const tmp=st.many?{...pt0,measured:Object.fromEntries(Object.entries(a.vals||{}).map(([k,v])=>[`${st.id}_f_${k}`,v]))}:pt0;
    const com=kkCommonGet(kkCfg,pt0);const kv=st.many?kkPairs(st,tmp,com,autoFieldVal):null;const date=kkPhotoDate(ph,st,pt0);
    setPhBusy("黒板を作り直しています…");
    try{const rs=await rawOfShot(ph);if(!rs){alert("この写真は、元写真（黒板なし）が見つからないので直せません。撮り直してください。");return;}
      const kl=kkBoardLines(st,tmp,header,kkCfg.label,date,ph.time||"",com,{auto:autoFieldVal});const r=await loadRawImg(rs.src);let data=null;if(r){try{data=redrawStepBoard(r.im,kl,true);}catch(e){data=null;}finally{r.done();}}
      if(!data){alert("元写真を読み込めませんでした。電波の良い所でもう一度やってください。");return;}
      const nid=genUUID();const np={...ph,id:nid,data,raw:rs.raw||("idb:"+nid),...(kv?{kv}:{bd:bdOf(kl,true)}),log:[...(Array.isArray(ph.log)?ph.log:[]),{op:"board",...(Array.isArray(ph.kv)?{from:ph.kv}:{}),id:ph.id||null,at:new Date().toISOString(),by:deviceLabel()}]};
      journalNew(np,date,pt0,a.sid,rs.plain);
      setPhotoTrash(t=>unionTrash(t,[{...trashOf(ph,{kind:"pt",point:pt0.name,puid:pt0.uid||null,step:String(a.sid)}),replacedBy:np.id,why:"board"}]));
      setCur(p=>{if(!p||p.uid!==pt0.uid)return p;const P={...(p.photos||{})};P[a.sid]=(P[a.sid]||[]).map(x=>samePhoto(x,ph)?np:x);return{...p,photos:P};});
      setShotAct(null);setToast("黒板を作り直しました");setTimeout(()=>setToast(""),2500);
    }finally{setPhBusy("");}};
  const shotSheet=(()=>{if(!shotAct)return null;const st=stepOf(shotAct.sid);const ph=(((cur.photos||{})[shotAct.sid])||[]).find(x=>samePhoto(x,shotAct.ph));if(!st||!ph)return null;
    const close=()=>{if(!phBusy)setShotAct(null);};const sp=(specOf(st)||[]).filter(f=>f.t==="num"||f.t==="text"||f.t==="choice");
    const bS={display:"block",width:"100%",padding:"11px 10px",marginTop:8,borderRadius:10,border:"1px solid #90CAF9",background:"#E3F2FD",color:"#0D47A1",fontSize:15,fontWeight:700,cursor:"pointer",boxSizing:"border-box",fontFamily:"inherit"};
    return createPortal(<div data-shot-sheet="1" onClick={close} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.88)",zIndex:9999,display:"flex",flexDirection:"column",WebkitTextSizeAdjust:"100%",fontFamily:'"Helvetica Neue","Hiragino Sans",sans-serif',padding:"calc(10px + env(safe-area-inset-top,0px)) 12px calc(12px + env(safe-area-inset-bottom,0px))",boxSizing:"border-box"}}>
      <div style={{flex:"1 1 auto",minHeight:0,display:"flex",alignItems:"center",justifyContent:"center"}}><img src={ph.data} alt="" style={{maxWidth:"100%",maxHeight:"100%",objectFit:"contain",borderRadius:10}}/></div>
      <div onClick={e=>e.stopPropagation()} style={{flex:"0 0 auto",maxHeight:"62vh",overflowY:"auto",WebkitOverflowScrolling:"touch",background:"#fff",borderRadius:12,padding:"12px 14px",marginTop:10}}>
        <div style={{fontSize:14,fontWeight:800}}>{st.many?manyTitle(st):<>{cur.name}　{st.title||st.name}</>}</div>
        <div style={{fontSize:12,color:"#666",marginTop:2}}>撮影 {kkShotDays([ph],st,cur)} {ph.time||""}</div>
        {phBusy?(<div style={{fontSize:15,fontWeight:700,color:"#1565C0",padding:"14px 0"}}>{phBusy}</div>):(<>
          {shotAct.edit&&st.many&&renderFields(sp,(k)=>(shotAct.vals||{})[k]||"",(k,v)=>setShotAct(a=>a?{...a,vals:{...(a.vals||{}),[k]:v}}:a),{big:true,wide:true,sid:st.id})}
          {shotAct.edit?<button style={{...bS,background:"#1565C0",color:"#fff"}} onClick={fixBoard}>この内容で黒板を作り直す</button>
            :(st.many?sp.length>0:true)&&<button style={bS} onClick={()=>{if(st.many)setShotAct(a=>a?{...a,edit:true}:a);else if(window.confirm("今入っている数字・文字で、この写真の黒板を作り直しますか？\n（元写真から作ります。前の写真はゴミ箱に入ります）"))fixBoard();}}>{st.many?"黒板の数字・文字を直す":"今の数字・文字で黒板を作り直す"}</button>}
          {gridOn&&!st.many&&<button data-shot-open="1" style={bS} onClick={()=>{const sid=shotAct.sid;gridBack.current=null;setShotAct(null);setGridOn(false);setBrId("tsugite");setTimeout(()=>{const el=document.getElementById(`stepcard-${mergedSteps.findIndex(x=>String(x.id)===String(sid))}`),hd=document.getElementById("entry-sticky");if(el){el.style.scrollMarginTop=`${(hd?hd.offsetHeight:80)+8}px`;el.scrollIntoView({block:"start"});}},80);}}>この継手の画面を開く（撮り直す・消す）</button>}
          <button style={{...bS,background:"#f5f5f5",border:"1px solid #ddd",color:"#555"}} onClick={close}>閉じる</button></>)}
      </div></div>,document.body);})();
  const makeFirst=(sid,ph)=>{setCur(p=>{const a=[...((p.photos||{})[sid]||[])];const i=a.findIndex(x=>samePhoto(x,ph));if(i<=0)return p;const[x]=a.splice(i,1);a.unshift(x);return{...p,photos:{...(p.photos||{}),[sid]:a}};});
    setPhAct(null);setPhMoveOpen(false);setToast("1枚目にしました（PDFにはこの写真が載ります）");setTimeout(()=>setToast(""),2500);};
  const movePhoto=async(sid,ph,did)=>{
    if(phBusy)return;
    const src=stepOf(sid),dst=stepOf(did);const pt0=cur;
    if(!src||!dst||!dst.photoOnly||dst.kk||!pt0)return;
    const srcArr=((pt0.photos||{})[sid])||[];const idx=srcArr.findIndex(x=>samePhoto(x,ph));if(idx<0)return;
    if(!hasRaw(ph)){alert("この写真は、元写真（黒板なし）がまだクラウドに届いていないので移せません。\n電波の良い所で少し待ってから、もう一度やってください。");return;}
    const ds0=pt0.dates||{};
    const dDate=ds0[did]||photoDay(ph)||ds0[sid]||pt0.date||today();
    // 1枚目を移す時：残りの写真の黒板の日付（＝この項目の日付）が、次に1枚目になる写真の撮影日と違うなら、作り直すか聞く
    const rest=srcArr.filter(x=>!samePhoto(x,ph));
    const oldD=ds0[sid]||"";const nD=(idx===0&&rest.length)?photoDay(rest[0]):null;
    const askDate=!!(nD&&oldD&&nD!==oldD);
    if(!window.confirm(`この写真を「${src.name}」から「${dst.name}」へ移します。\n\n・黒板は「${dst.name}」・日付 ${dDate} で作り直します（元写真はそのまま）\n・「${src.name}」からは外れます`))return;
    const fixDate=askDate&&window.confirm(`「${src.name}」に残る${rest.length}枚は、黒板の日付が ${oldD} です（これから1枚目になる写真は ${nD} に撮影）。\nこの${rest.length}枚の黒板も ${nD} で作り直しますか？`);
    setPhBusy("黒板を作り直しています…");
    try{
      const nd=await regenBoard(ph,dst,pt0,dDate);
      if(!nd){alert("元写真を読み込めなかったので、移せませんでした。\n電波を確かめて、もう一度やってください。");return;}
      const at=new Date().toISOString(),by=deviceLabel();
      const np={...ph,id:genUUID(),data:nd,bd:bdOf(shotLines(dst,pt0,dDate)),log:[...(Array.isArray(ph.log)?ph.log:[]),{op:"move",from:String(sid),to:String(did),id:ph.id||null,date:dDate,at,by}]};
      let redo=[];
      if(fixDate){
        setPhBusy(`「${src.name}」の黒板を作り直しています…`);
        for(const x of rest){const d2=await regenBoard(x,src,pt0,nD);if(!d2){redo=null;break;}redo.push({old:x,np:{...x,id:genUUID(),data:d2,bd:bdOf(shotLines(src,pt0,nD)),log:[...(Array.isArray(x.log)?x.log:[]),{op:"date",from:oldD,to:nD,id:x.id||null,at,by}]}});}
        if(redo===null){redo=[];alert(`「${src.name}」に残る写真の元写真を読み込めなかったので、日付の作り直しはやめました（移す方は済ませます）。`);}
      }
      const newSrcDate=redo.length?nD:null;
      journalNew(np,dDate,pt0,did);redo.forEach(r=>journalNew(r.np,newSrcDate,pt0,sid));
      setPhotoTrash(t=>unionTrash(t,[{...trashOf(ph,{kind:"pt",point:pt0.name,puid:pt0.uid||null,step:String(sid)}),replacedBy:np.id,why:"move"},...redo.map(r=>({...trashOf(r.old,{kind:"pt",point:pt0.name,puid:pt0.uid||null,step:String(sid)}),replacedBy:r.np.id,why:"date"}))]));
      setCur(p=>{if(!p||p.uid!==pt0.uid)return p;const P={...(p.photos||{})};let a=(P[sid]||[]).filter(x=>!samePhoto(x,ph));redo.forEach(r=>{a=a.map(x=>samePhoto(x,r.old)?r.np:x);});
        P[sid]=a;P[did]=[...(P[did]||[]).filter(x=>!samePhoto(x,np)),np];
        const ds={...(p.dates||{})};if(!ds[did])ds[did]=dDate;if(!a.length)delete ds[sid];else if(newSrcDate)ds[sid]=newSrcDate;
        return{...p,photos:P,dates:ds};});
      setPhAct(null);setPhMoveOpen(false);
      setToast(`「${dst.name}」へ移しました${redo.length?`（「${src.name}」の${redo.length}枚の日付も直しました）`:""}`);setTimeout(()=>setToast(""),3000);
    }finally{setPhBusy("");}
  };
  const delPhoto=(sid,idx)=>{const dph=((cur.photos||{})[sid]||[])[idx];if(dph)toTrash([trashOf(dph,{kind:"pt",point:cur.name,puid:cur.uid||null,step:String(sid)})]);setCur(p=>{const ph={...p.photos};const a=[...(ph[sid]||[])];a.splice(idx,1);ph[sid]=a;return{...p,photos:ph};});};
  // ═══ v2.5.0 黒板と今の数字の照合・作り直し／出す前の確認 ═══
  // その測点・区画・箇所で使う項目のリスト（画面で開いている物に関係なく引ける）
  const ctxMemo={};
  const ctxOf=(pt)=>{const g0=(pt&&pt.grp)||"";if(ctxMemo[g0])return ctxMemo[g0];
    if(g0){const g=pubGs.find(x=>x.n===g0)||{...pubMeta(g0),items:[],lines:["#箇所"]};const cfg=kkConfig(g.lines);return ctxMemo[g0]={kk:true,steps:[...pubSteps(g),...(g.many?[]:[FREE_STEP])],cfg,label:cfg.label};}
    return ctxMemo[g0]=header.projectType==="kukaku"?{kk:true,steps:[...mergedSteps,FREE_STEP],cfg:kkCfg,label:kkCfg.label}:{kk:false,steps:mergedSteps,cfg:null,label:"測点"};};
  const bdNow=(ctx,pt,st)=>bdOf(ctx.kk?kkBoardLines(st,pt,header,ctx.label,"","",kkCommonGet(ctx.cfg,pt),{auto:autoFieldVal}):shotLines(st,pt,((pt.dates||{})[st.id])||pt.date||""),ctx.kk);
  // 写真の黒板と今の中身の違い（無ければ null）。控えの無い写真（前の版で撮った物）は、変更の記録から組み直した中身で比べる
  const diffOf=(ctx,pt,st,ph)=>{if(!ph||!st||st.many)return null;let bd=ph.bd;if(!Array.isArray(bd)){const o=((oldBd[currentProjId]||{}).map||{})[ph.id];if(!o)return null;bd=bdNow(ctx,{...pt,...o},st);}const d=bdDiff(bd,bdNow(ctx,pt,st));return d.length?d:null;};
  const lostOf=(d)=>(d||[]).some(([,a,b])=>a!==""&&!/^設計/.test(a)&&(b===""||/^設計/.test(b)));   // 黒板には数字があるのに、今は空（＝数字の方が消えている）→ 黒板は作り直さず、数字を入れ直してもらう
  // 測点・区画・箇所の気になる所。first＝PDFに載る1枚目の写真だけを見る（公共の測点）
  const issuesOf=(pt,o)=>{const op=o||{};const ctx=ctxOf(pt);const sts=ctx.steps.filter(st=>!op.only||op.only(st));const B=blanksOf(pt,sts,ctx.kk?kkCommonGet(ctx.cfg,pt):null);const diff=[];
    sts.forEach(st=>{const a=((pt.photos||{})[st.id])||[];(op.first?a.slice(0,1):a).forEach(ph=>{const d=diffOf(ctx,pt,st,ph);if(d)diff.push({sid:st.id,ph,d,name:st.photoOnly?(st.kk?(st.title||st.name):st.name):`${st.id}. ${st.name}`});});});
    return{blank:B.blank,todo:B.todo,diff};};
  // 前の版で撮った写真がある工事は、一覧を開いた時に1回だけ、変更の記録（読むだけ）から撮った時の数字を組み直す
  const oldBdTry=useRef({});const oldBdMake=useRef(null);
  oldBdMake.current=(log)=>{const map={};((stateRef.current||{}).points||[]).forEach(pt=>{if(!pt||pt.grp==="随時")return;const ctx=ctxOf(pt);
      ctx.steps.forEach(st=>{if(st.many)return;(((pt.photos||{})[st.id])||[]).forEach(ph=>{if(!ph||!ph.id||Array.isArray(ph.bd))return;const a=log.adds.get(ph.id);if(!a)return;if(a.pt!==pt.name){map[ph.id]={name:a.pt};return;}const o=ptAt(pt,log.vals,a.cid);map[ph.id]={measured:o.measured,dates:o.dates,date:o.date};});});});return map;};   // 撮ったあとで名前を直した物は、名前だけを比べる
  // 控えの無い写真（前の版で撮った物）がある工事か／その記録を読む。oldChk＝"ok" 調べ終わった・"wait" まだ・"err" 読めなかった
  const isOldPt=(p)=>!!p&&p.grp!=="随時"&&Object.values(p.photos||{}).some(a=>(Array.isArray(a)?a:[]).some(x=>x&&x.id&&!Array.isArray(x.bd)&&!Array.isArray(x.kv)));
  const hasOldPh=()=>((stateRef.current||{}).points||[]).some(isOldPt);
  const oldChk=()=>{const o=oldBd[currentProjId];return!hasOldPh()?"ok":!o?"wait":o.err?"err":"ok";};
  const loadOldBd=async()=>{const pid=currentProjIdRef.current;if(!pid||oldBdTry.current[pid])return;oldBdTry.current[pid]=1;
    try{const log=await sbFetchBoardLog(pid);if(currentProjIdRef.current!==pid){oldBdTry.current[pid]=0;return;}const map=oldBdMake.current(log);setOldBd(m=>({...m,[pid]:{map}}));}
    catch(e){oldBdTry.current[pid]=0;setOldBd(m=>({...m,[pid]:{map:{},err:true}}));}};
  useEffect(()=>{if(!loaded||!inited||screen!=="list"||!currentProjId)return;if(oldBdTry.current[currentProjId]||!hasOldPh())return;const tm=setTimeout(loadOldBd,1500);return()=>clearTimeout(tm);
  // eslint-disable-next-line
  },[screen,currentProjId,loaded,inited]);
  // 黒板を、今の数字で作り直す（元写真＝黒板を入れる前の写真から）。前の写真は「作り直した印」付きでゴミ箱へ。list＝[{uid,sid,ph}]
  const redoBoards=async(list)=>{if(phBusy||!list.length)return;const n=list.length;let ok=0,ng=0;
    try{for(let i=0;i<n;i++){const j=list[i];setPhBusy(n>1?`黒板を作り直しています… ${i+1}/${n}`:"黒板を作り直しています…");
        const pt=(((stateRef.current||{}).points)||[]).find(p=>p&&p.uid===j.uid);const ctx=pt?ctxOf(pt):null;const st=ctx?ctx.steps.find(x=>String(x.id)===String(j.sid)):null;const ph=st?(((pt.photos||{})[j.sid])||[]).find(x=>samePhoto(x,j.ph)):null;if(!ph){ng++;continue;}
        const rs=await rawOfShot(ph,pt);const im=rs?await loadRawImg(rs.src):null;if(!im){ng++;continue;}
        const date=ctx.kk?kkPhotoDate(ph,st,pt):(((pt.dates||{})[st.id])||photoDay(ph)||pt.date||today());const lines=ctx.kk?kkBoardLines(st,pt,header,ctx.label,date,ph.time||"",kkCommonGet(ctx.cfg,pt),{auto:autoFieldVal}):shotLines(st,pt,date);
        let data=null;try{data=redrawStepBoard(im.im,lines,ctx.kk);}catch(e){data=null;}finally{im.done();}if(!data){ng++;continue;}
        const nid=genUUID();const np={...ph,id:nid,data,raw:rs.raw||("idb:"+nid),bd:bdOf(lines,ctx.kk),log:[...(Array.isArray(ph.log)?ph.log:[]),{op:"board",id:ph.id||null,at:new Date().toISOString(),by:deviceLabel()}]};
        journalNew(np,date,pt,j.sid,rs.plain);
        setPhotoTrash(t=>unionTrash(t,[{...trashOf(ph,{kind:"pt",point:pt.name,puid:pt.uid,step:String(j.sid)}),replacedBy:nid,why:"board"}]));
        const sw=(p)=>{const P={...(p.photos||{})};P[j.sid]=(P[j.sid]||[]).map(x=>samePhoto(x,ph)?np:x);return{...p,photos:P};};
        const e=editRef.current;if(e&&e.screen==="entry"&&e.uid===j.uid)setCur(c=>c&&c.uid===j.uid?sw(c):c);else setPoints(ps=>ps.map(p=>p&&p.uid===j.uid?sw(p):p));
        ok++;await new Promise(r=>setTimeout(r,30));
        if(ok%4===0&&i<n-1&&syncSaveRef.current)await syncSaveRef.current();   // たくさん作り直す時は、途中で送って端末を軽くする
      }}finally{setPhBusy("");}
    if(ok){setToast(`黒板を作り直しました（${ok}枚）`);setTimeout(()=>setToast(""),3000);}
    if(ng)alert(`${ng}枚は、元写真（黒板を入れる前の写真）が見つからないか読めなかったので、作り直せませんでした。\n電波の良い所でもう一度やるか、撮り直してください。`);};
  const askRedo=(list,txt)=>{if(!list.length||phBusy)return;if(!window.confirm(`${list.length>1?`${list.length}枚の`:"この写真の"}黒板を、今の数字で作り直しますか？\n${txt?`\n${txt}\n`:""}\n・元写真（黒板を入れる前の写真）から作ります\n・前の写真はゴミ箱に残ります\n\n数字の方が違っている時は、先に数字を直してください。`))return;redoBoards(list);};
  // 項目のカードに出す知らせ
  const bdNote=(step,photos)=>{if(step.many||!photos.length)return null;const ctx=ctxOf(cur);const L=photos.map((ph,k)=>({ph,k,d:diffOf(ctx,cur,step,ph)})).filter(x=>x.d);if(!L.length)return null;const t=[...new Set(L.flatMap(x=>x.d.map(bdText)))];
    return(<div data-bd-ng={L.length} style={{marginTop:8,padding:"9px 11px",borderRadius:8,background:"#FFF3E0",border:"1px solid #FFB74D",color:"#BF360C",fontSize:13,lineHeight:1.5}}>
      <div style={{fontWeight:800}}>⚠ 黒板と今の数字などが違います{photos.length>1?`（${L.map(x=>x.k+1).join("・")}枚目）`:""}</div>
      {t.slice(0,6).map(x=><div key={x}>{x}</div>)}
      {L.some(x=>lostOf(x.d))?<div style={{fontWeight:700}}>数字の方が消えています。黒板の数字を入れ直してください</div>:<button onClick={()=>askRedo(L.map(x=>({uid:cur.uid,sid:step.id,ph:x.ph})),t.slice(0,6).join("\n"))} style={{...S.camBtn,marginTop:6,background:"#fff"}}>今の数字で黒板を作り直す{L.length>1?`（${L.length}枚）`:""}</button>}</div>);};
  const busyBox=(phBusy&&!phAct&&!shotAct)?createPortal(<div data-busy="1" style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.55)",zIndex:10002,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:'"Helvetica Neue","Hiragino Sans",sans-serif'}}><div style={{background:"#fff",borderRadius:12,padding:"18px 22px",fontSize:16,fontWeight:700,color:"#1565C0"}}>{phBusy}</div></div>,document.body):null;
  // 一覧から、その項目へ飛ぶ
  const goRef=useRef(null);
  const goTo=(uid,sid,cat,br)=>{const i=(points||[]).findIndex(p=>p&&p.uid===uid);if(i<0)return;setOutChk(null);goRef.current={uid,sid:String(sid||"")};setKkTab(points[i].grp==="随時"?(cat||null):null);editPoint(i,br);};
  useEffect(()=>{const g=goRef.current;if(!g||screen!=="entry"||!cur||cur.uid!==g.uid)return;goRef.current=null;const ix=mergedSteps.findIndex(s=>String(s.id)===g.sid);if(ix<0)return;const tm=setTimeout(()=>{const el=document.getElementById(`stepcard-${ix}`);if(!el)return;const hd=document.getElementById("entry-sticky");el.style.scrollMarginTop=`${(hd?hd.offsetHeight:80)+8}px`;el.scrollIntoView({block:"start"});},120);return()=>clearTimeout(tm);
  // eslint-disable-next-line
  },[screen,cur&&cur.uid]);
  // v2.8.0 継手の表：撮って済んだら、次のまだの継手へ進む（撮った写真が points に入ったのを見てから）。管番号がまだの時は、そのまま待つ。
  //   ほかの継手の写真を見た後は、見る前の継手へ戻る
  useEffect(()=>{if(screen!=="entry"||!gridOn||!curG||curG.n!=="継手"||pendingShot||shotAct||phBusy)return;const l=mergedSteps,uid=cur.uid,at=(u)=>(points||[]).findIndex(p=>p&&p.uid===u);
    if(gridBack.current){const u=gridBack.current;gridBack.current=null;if(u!==uid){const i=at(u);if(i>=0)jointPick(i);else jointNew();return;}}
    if(gridAdv.current!==uid)return;if(!progOf(cur,l).done){gridAdv.current=null;return;}const me=at(uid);if(me<0||!progOf(points[me],l).done)return;gridAdv.current=null;
    if(kkComGroups.some(g=>g.fields.some(f=>(f.t==="text"||f.t==="num")&&isBlank(cur.measured["k:"+f.k]))))return;
    const rs=pubRecs(curG),k=rs.findIndex(x=>x.p.uid===uid),q=[...rs.slice(k+1),...rs.slice(0,k)].find(x=>!progOf(x.p,l).done),pl=planOf.get("g:継手")||0;if(q)jointPick(q.i);else if(!pl||rs.length<pl)jointNew();
  // eslint-disable-next-line
  },[screen,gridOn,cur,points,!!pendingShot,!!shotAct,!!phBusy]);
  // v2.7.0 着手前・竣工：公共の工事は測点ごと（alb）。測点の画面と、着手前・竣工の画面の両方から撮れる
  const alb=isPub?albumView(points,albumPhotos,albumPositions,true,albAdd):null;
  const delAlbumPhoto=(id)=>{const dph=albumPhotos.find(x=>x.id===id);if(dph)toTrash([trashOf(dph,{kind:"al",phase:dph.phase,position:dph.position})]);setAlbumPhotos(p=>p.filter(x=>x.id!==id));};
  const albMiss=(ph)=>alb?alb.rows.filter(r=>r.uid&&!r[ph].length).map(r=>r.name):[];
  const fewNames=(l,n)=>l.length>n?`${l.slice(0,n).join("・")} ほか${l.length-n}`:l.join("・");
  const albCard=(phase)=>{const r=alb&&alb.rows.find(x=>x.uid===cur.uid);const l=r?r[phase]:[],ref=r&&phase==="comp"?r.pre:[],on=l.length>0;
    return(<div data-alb={phase} style={{...S.c,padding:"10px 12px",background:on?"#F1F8E9":"#FFFDF5",borderLeft:`5px solid ${on?"#2E7D32":"#FFB74D"}`}}>
      <div style={{display:"flex",alignItems:"center",gap:8}}>
        <span style={{flex:1,minWidth:0,fontSize:15,fontWeight:800,color:on?"#2E7D32":"#222",lineHeight:1.35}}>{phase==="pre"?"着手前（全景）":"完成・竣工（全景）"}<span style={{display:"block",fontSize:12,fontWeight:500,color:"#777"}}>{phase==="pre"?"掘る前に、この測点で1枚":"着手前と同じ場所・同じ向きで1枚"}</span></span>
        <button onClick={()=>takeAlbumPhoto(phase,r?r.name:nameKey(cur),cur.uid)} style={{...S.camBtn,padding:"10px 13px",fontSize:15,...(on?{background:"#fff",borderColor:"#A5D6A7",color:"#2E7D32"}:{background:"#1565C0",color:"#fff"})}}>📷 {on?`${l.length}枚`:"撮る"}</button></div>
      {ref.length>0&&<div data-alb-ref="1" style={{display:"flex",alignItems:"center",gap:8,marginTop:8,padding:6,background:"#FFF8E1",borderRadius:8,border:"1px solid #FFE082"}}>
        <img src={ref[ref.length-1].data} onClick={()=>setViewPhoto(ref[ref.length-1].data)} style={{width:84,height:63,objectFit:"cover",borderRadius:6,border:"1px solid #ddd",cursor:"pointer",flexShrink:0}}/>
        <span style={{fontSize:12,color:"#8D6E00",fontWeight:700,lineHeight:1.4}}>着手前の写真（タップで大きく）</span></div>}
      {on&&<div style={{display:"flex",gap:6,marginTop:8,flexWrap:"wrap"}}>{l.map(ph=>(<div key={ph.id} style={{position:"relative"}}>
        <img src={ph.data} onClick={()=>setViewPhoto(ph.data)} style={{width:64,height:64,objectFit:"cover",borderRadius:8,border:"1px solid #ddd",cursor:"pointer"}}/>
        <button onClick={()=>delAlbumPhoto(ph.id)} style={{position:"absolute",top:-6,right:-6,width:20,height:20,borderRadius:10,background:"#C62828",color:"#fff",border:"none",fontSize:12,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>×</button></div>))}</div>}
      {albNote(l)}
    </div>);};
  // 着手前・完成の黒板が今の名前と違う時の知らせと作り直し。着手前は掘った後では撮り直せないので、元写真（黒板を入れる前の写真）から作る
  const albDiff=(ph)=>{const now=albBd(ph.position);const d=bdDiff(Array.isArray(ph.bd)?ph.bd:albBd(ph.was||ph.position),now);return d.length?d:null;};
  const redoAlbum=async(list,txt)=>{if(phBusy||!list.length)return;if(!window.confirm(`${list.length>1?`${list.length}枚の`:"この写真の"}黒板を、今の名前で作り直しますか？\n\n${txt.slice(0,6).join("\n")}\n\n・元写真（黒板を入れる前の写真）から作ります\n・前の写真はゴミ箱に残ります`))return;
    let ok=0,ng=0;
    try{for(const v of list){setPhBusy("黒板を作り直しています…");const ph=((stateRef.current||{}).albumPhotos||[]).find(x=>x&&samePhoto(x,v));if(!ph){ng++;continue;}
        const rs=await rawOfShot(ph,{});const im=rs?await loadRawImg(rs.src):null;if(!im){ng++;continue;}
        let data=null;try{data=redrawStepBoard(im.im,null,false,{rows:albRows(),phase:ph.phase,name:v.position});}catch(e){data=null;}finally{im.done();}if(!data){ng++;continue;}
        const nid=genUUID();const np={...ph,id:nid,data,raw:rs.raw||("idb:"+nid),position:v.position,bd:albBd(v.position),log:[...(Array.isArray(ph.log)?ph.log:[]),{op:"board",id:ph.id||null,at:new Date().toISOString(),by:deviceLabel()}]};
        journalNew(np,photoDay(ph)||today(),null,null,rs.plain);
        setPhotoTrash(t=>unionTrash(t,[{...trashOf(ph,{kind:"al",phase:ph.phase,position:ph.position}),replacedBy:nid,why:"board"}]));setAlbumPhotos(a=>a.map(x=>samePhoto(x,ph)?np:x));ok++;await new Promise(r=>setTimeout(r,30));
      }}finally{setPhBusy("");}
    if(ok){setToast(`黒板を作り直しました（${ok}枚）`);setTimeout(()=>setToast(""),3000);}
    if(ng)alert(`${ng}枚は、元写真（黒板を入れる前の写真）が見つからないか読めなかったので、作り直せませんでした。\n電波の良い所でもう一度やってください。`);};
  const albNote=(l)=>{const L=l.map(ph=>({ph,d:albDiff(ph)})).filter(x=>x.d);if(!L.length)return null;const tx=[...new Set(L.flatMap(x=>x.d.map(bdText)))];
    return(<div data-alb-ng={L.length} style={{marginTop:8,padding:"7px 9px",borderRadius:8,background:"#FFF3E0",border:"1px solid #FFB74D",color:"#BF360C",fontSize:12.5,lineHeight:1.5}}><div style={{fontWeight:800}}>⚠ 黒板が今と違います</div>{tx.map(x=><div key={x}>{x}</div>)}
      <button onClick={()=>redoAlbum(L.map(x=>x.ph),tx)} style={{...S.camBtn,marginTop:6,background:"#fff",padding:"7px 6px",fontSize:12,whiteSpace:"nowrap"}}>黒板を作り直す{L.length>1?`（${L.length}枚）`:""}</button></div>);};
  // v2.7.0 施工計画書の写真管理の表：計画の数と撮った数
  const planL=isPub?planRows(header.plan):[];
  const planCtx=()=>({main:isKukaku?[]:mergedSteps,pts:mainPts,alb,gs:pubOn.map(g=>({n:g.n,t:g.t,many:!!g.many,steps:pubSteps(g),recs:g.many?(points||[]).filter(p=>p&&p.grp===g.n):pubRecs(g).map(x=>x.p)})),off:pubGs.filter(g=>pubOff.includes(g.n)).map(g=>g.n)});
  const planT=planL.length&&(screen!=="entry"||curMany||gridOn)?planTally(planL,planCtx()):[];
  const planSum=(()=>{const l=planT.filter(x=>x.ok!==null);return{n:l.length,ok:l.filter(x=>x.ok).length};})();
  // 計画の数：1枚ずつの項目（同じ項目に2行あれば足す）と、箇所の種類（2行あれば多い方）
  const planOf=new Map();planT.forEach(x=>{if(!x.at||x.n===null)return;const m=x.at.t==="m"||x.at.t==="pin";const k=m?"m:"+x.at.steps[0].id:x.at.t==="g"||x.at.t==="k"?"g:"+x.at.g.n:null;if(k)planOf.set(k,m?(planOf.get(k)||0)+x.n:Math.max(planOf.get(k)||0,x.n));});
  const planGo=(x)=>{const at=x.at;if(!at||at.t==="off"||at.t==="add")return;
    if(at.t==="al"){setScreen("album");return;}
    if(at.t==="m"||at.t==="pin"){const st=at.steps[0],p=(at.g.recs||[])[0];if(p)goTo(p.uid,st.id,st.cat);else openMany(st.cat);return;}
    const m=x.miss.find(y=>y.uid);if(m){goTo(m.uid,m.sid);return;}
    const gn=at.g&&at.g.n;if(gn&&treeOn){const o={...treeSt.open};treeCats.forEach(c=>c.br.forEach(b=>{if(b.grp&&b.grp.n===gn){o[c.id]=true;o[b.id]=true;}}));putTree({open:o,todo:false});}setScreen("list");if(gn)setTimeout(()=>{const el=document.querySelector(`[data-grp=${JSON.stringify(gn)}]`);if(el)el.scrollIntoView({block:"center"});},60);};
  const totalPhotos=(pt)=>{if(!pt.photos)return 0;return Object.values(pt.photos).reduce((s,a)=>s+a.length,0);};

  const handlePDF=()=>{
    generatePDF({header,pipeType,roadType,surfaceType,design,points:mainPts,steps:mergedSteps,dia,od,D,H0,pipe2,od2,D2,mode:"dekigata",cover:header.pdfCover!==false,chief:{name:(header.chief||"").trim(),seal:chiefSeal}});
    setToast(header.chief&&!chiefSeal?"出来形PDF出力（主任技術者の印はこの端末に入っていないので、名前だけ）":"出来形PDF出力");setTimeout(()=>setToast(""),4000);
  };
  // v2.3.0 主任技術者の印：この端末に入れてある画像を、名前で引く
  const chiefSeal=((seals[sealKey(header.chief)]||{}).img)||"";
  const putSeals=(o)=>{if(!saveSeals(o)){alert("この端末の保存場所がいっぱいで、印を入れられませんでした。");return false;}setSeals(o);return true;};
  const onSealPick=async(e)=>{const f=e.target.files&&e.target.files[0];e.target.value="";if(!f)return;const nm=(header.chief||"").trim();if(!sealKey(nm)){alert("先に、主任技術者の名前を入れてください。");return;}
    const img=await fileToSeal(f);if(!img){alert("印が見つかりませんでした。\n背景が透明な印の画像か、白い紙に朱肉で押した印の写真を選んでください。");return;}
    if(putSeals({...seals,[sealKey(nm)]:{name:nm,img}})){setToast("印をこの端末に入れました");setTimeout(()=>setToast(""),2500);}};
  const onSealTurn=async()=>{const k=sealKey(header.chief),v=seals[k];if(!v)return;const img=await turnSeal(v.img);if(img)putSeals({...seals,[k]:{...v,img}});};
  const onSealDel=()=>{const k=sealKey(header.chief);if(!seals[k])return;if(!window.confirm(`「${seals[k].name}」の印を、この端末から消します。よいですか？`))return;const o={...seals};delete o[k];putSeals(o);};
  const handleStatusPDF=()=>{
    generatePDF({header,pipeType,roadType,surfaceType,design,points:mainPts,steps:mergedSteps,dia,od,D,H0,pipe2,od2,D2,mode:"status",cover:header.pdfCover!==false});
    setToast("施工状況写真PDF出力");setTimeout(()=>setToast(""),3000);
  };
  // v2.4.0 仕様書 8.2.1-7 の見出し（1〜10）ごとの中身。(3) は 継手 → 異形管 → 不断水・弁、(7) は 水圧試験 → 舗装温度 の順
  const pubManyPt=(points||[]).find(p=>p&&p.grp==="随時")||null;
  const pubSecs=(head)=>{const rank=(x)=>x.g.n==="継手"?0:x.many?(head===3?1:9):5;const out=[];
    pubOn.forEach(g=>{const sts=pubSteps(g);if(g.many){const s0=sts.filter(x=>(PUB_CATHEAD[x.cat]||10)===head);const ss=[...s0.filter(x=>!x.free),...s0.filter(x=>x.free)];if(ss.length)out.push({g,many:true,steps:ss,points:pubManyPt?[pubManyPt]:[]});}
      else if((g.head||10)===head)out.push({g,flow:!!g.flow,steps:[...sts,FREE_STEP],points:pubRecs(g).map(x=>x.p),cfg:kkConfig(g.lines)});});
    return out.map((x,i)=>[x,i]).sort((a,b)=>rank(a[0])-rank(b[0])||a[1]-b[1]).map(x=>x[0]);};
  const secCount=(secs)=>secs.reduce((a,x)=>a+x.points.reduce((b,p)=>b+x.steps.reduce((c,st)=>c+((((p.photos||{})[st.id])||[]).length),0),0),0);
  const handleBook=(no,secs,title)=>{const t=title||PUB_HEADS[no];
    generatePDF({header,pipeType,roadType,surfaceType,design,points:[],steps:[],dia,od,D,H0,pipe2,od2,D2,mode:"status",kk:{book:{no,title:t},onlyShot:!kkWithBlank,auto:autoFieldVal,
      secs:secs.map(x=>({many:!!x.many,flow:!!x.flow,steps:x.steps,points:x.points,label:"箇所",com:(pt)=>kkCommonGet(x.cfg,pt)}))}});
    setToast(`工事写真PDF（${no}）${t}`);setTimeout(()=>setToast(""),3000);};

  const crit=(f,m)=>{const meta=m||FM[f];if(!meta)return"";let p=[];if(meta.minus!==null)p.push(`-${meta.minus}`);if(meta.plus!==null)p.push(`+${meta.plus}`);return p.join("/");};

  // ═══ LOCK ═══
  if(locked){const tryUnlock=()=>{if(kwOk(keyword)){try{localStorage.setItem("dekigata_unlocked","1");}catch(e){}setLocked(false);}else{setKwError(true);setKeyword("");}};
    return(<div style={{...S.w,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:"80vh"}}>
      <div style={{fontSize:40,marginBottom:16}}>🔒</div><h1 style={{fontSize:20,fontWeight:700,marginBottom:4}}>出来形かんたん</h1>
      <div style={{fontSize:12,color:"#888",marginBottom:24}}>関係者専用</div>
      <input style={{...S.inp,width:220,textAlign:"center",fontSize:18,letterSpacing:2}} value={keyword} onChange={e=>setKeyword(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")tryUnlock();}} placeholder="キーワード" autoFocus/>
      {kwError&&<div style={{fontSize:12,color:"#C62828",marginTop:8}}>キーワードが違います</div>}
      <button style={{...S.pri,width:220,marginTop:12}} onClick={tryUnlock}>入場</button></div>);}

  // ═══ SETUP ═══
  if(screen==="setup"){const dias=getDias(pipeType);
    const workMode=header.projectType===undefined?"public":header.projectType;
    const seqTpls=(templates||[]).filter(t=>(Array.isArray(t.items)?t.items:[]).some(i=>String(i).trim().startsWith("@")));
    const isKkTpl=(t)=>kkConfig(Array.isArray(t.items)?t.items:[]).on;
    const kkTpls=(templates||[]).filter(t=>!seqTpls.includes(t)&&isKkTpl(t));BUILTIN_TPLS.forEach(b=>{if(!kkTpls.some(t=>t.name===b.name))kkTpls.push(b);});
    const simpleTpls=(templates||[]).filter(t=>!seqTpls.includes(t)&&!isKkTpl(t));
    const hasAnyData=(points||[]).some(hasPtData)||Object.values(checkPhotos||{}).some(a=>Array.isArray(a)&&a.length>0);
    const selSimple=(tpl)=>{if(workMode==="simple"&&header.workKind===tpl.name)return;if(hasAnyData&&!window.confirm(`工種を「${tpl.name}」に切り替えますか？\n（撮影済みの写真・測点は消えません）`))return;setHeader(h=>({...h,projectType:"simple",workKind:tpl.name,diameter:""}));setCheckItems(Array.isArray(tpl.items)?tpl.items:[]);};
    const selPublic=()=>{if(workMode==="public"&&(hasAnchors||mainPts.some(hasPtData)))return;if(hasAnyData&&!window.confirm("工種を「公共工事・配水管布設」に切り替えますか？\n（撮影済みの写真・測点は消えません）"))return;setHeader(h=>({...h,projectType:"public",workKind:"",diameter:h.diameter&&Number(h.diameter)>0?Number(h.diameter):150}));if(!(checkItems||[]).some(i=>String(i).trim().startsWith("@")))setCheckItems([...pubBase(pipeType==="SHIKIRI"?"DCIP":pipeType,roadType,surfaceType),...PUB_LINES]);};
    const selKukaku=(tpl)=>{
      const ti=[...new Set(Array.isArray(tpl.items)?tpl.items:[])];
      if(workMode==="kukaku"&&header.workKind===tpl.name){
        // 同じ工種をもう一度選んだ時：リストが変わっていれば、最初の状態に戻すか聞く
        if(JSON.stringify(checkItems||[])===JSON.stringify(ti)){setPoints(p=>kkMigrate(p,tpl));return;}   // リストは同じ：前の項目に残った写真・数字があれば付け替えるだけ（無ければ何も変わらない）
        if(!window.confirm(`撮影リストを「${tpl.name}」の最初の状態に戻しますか？\n\n外した項目・足した項目・並べ替えが元に戻ります。\n写真・数字は消えません。`))return;
        setPoints(p=>kkMigrate(p,tpl));setCheckItems(ti);return;}
      if(typeLocked){
        // 出来形の入力がある工事は切り替えない。ただし、この工種で撮った写真がある工事（古い版のアプリで公共に切り替わってしまった区画の工事）は戻せるようにする
        const ids=new Set(mergeSteps([],ti).map(x=>String(x.id)).filter(k=>/[｜|]/.test(k)));
        const hasKk=(points||[]).some(pt=>pt&&Object.entries(pt.photos||{}).some(([k,a])=>ids.has(String(k))&&Array.isArray(a)&&a.length>0));
        if(!hasKk){window.alert("出来形の入力（実測値・出来形の写真）がある工事は、区画ごとの撮影に切り替えられません。\n\n取出しなどは、新しい工事（≡ → + 新規プロジェクト）を作ってください。");return;}
        if(!window.confirm(`この工事には「${tpl.name}」で撮った写真があります。\n区画ごとの撮影に戻しますか？\n\n写真・数字は消えません。出来形の工程で撮った写真は「リスト外」として残ります。`))return;
      }else if(hasAnyData&&!window.confirm(`工種を「${tpl.name}」に切り替えますか？\n（撮影済みの写真・測点は消えません）`))return;
      setHeader(h=>({...h,projectType:"kukaku",workKind:tpl.name,diameter:""}));setPoints(p=>kkMigrate(p,tpl));setCheckItems(ti);};
    return(<div style={{...S.w,zoom:fontScale}}>
    <div style={S.top}><h1 style={S.logo}>出来形かんたん <span style={{fontSize:10,color:"#bbb",fontWeight:500}}>v{APP_VERSION}</span></h1><div style={{display:"flex",alignItems:"center",gap:6}}><span style={S.bg}>{workMode==="simple"?"簡易":workMode==="kukaku"?`${kkCfg.label}ごと`:"1/3"}</span><button style={{...S.bk,fontSize:20,padding:"4px 8px"}} onClick={()=>setShowProjList(true)} title="プロジェクト一覧">≡</button></div></div>
    {rescueBanner}{restoreCenter}
    <div style={S.c}><div style={S.ch}>工事情報</div>
      {[["projectName","工事名"],["location","工事箇所"]].map(([k,l])=>(<div key={k} style={{marginBottom:8}}><label style={S.lb}>{l}</label><input style={S.inp} value={header[k]||""} onChange={e=>setHeader(h=>({...h,[k]:e.target.value}))} placeholder={l}/></div>))}</div>
    <div style={S.c}><div style={S.ch}>工種を選ぶ</div>
      <div style={{display:"flex",flexDirection:"column",gap:6}}>
        {simpleTpls.map(tpl=>(<button key={tpl.id} onClick={()=>selSimple(tpl)} style={{...S.sel,textAlign:"left",padding:"10px 14px",...(workMode==="simple"&&header.workKind===tpl.name?S.selOn:{})}}>
          <div style={{fontSize:14,fontWeight:700}}>{tpl.name}</div>
          <div style={{fontSize:12,opacity:.6}}>{(Array.isArray(tpl.items)?tpl.items:[]).length}項目・撮影チェックリスト</div></button>))}
        {kkTpls.map(tpl=>{const cf=kkConfig(tpl.items||[]);const n=(tpl.items||[]).filter(i=>!/^[#＃]/.test(String(i).trim())).length;return(<button key={tpl.id} onClick={()=>selKukaku(tpl)} style={{...S.sel,textAlign:"left",padding:"10px 14px",...(workMode==="kukaku"&&header.workKind===tpl.name?S.selOn:{})}}>
          <div style={{fontSize:14,fontWeight:700}}>{tpl.name}</div>
          <div style={{fontSize:12,opacity:.6}}>{n}項目・{cf.label}ごとに撮影（数字はテンキー・cm）</div></button>);})}
        {!tplLoaded&&<div style={{fontSize:12,color:"#888",textAlign:"center",padding:"6px 0"}}>工種テンプレ読込中…</div>}
        <button onClick={selPublic} style={{...S.sel,textAlign:"left",padding:"10px 14px",borderWidth:2,...(workMode==="public"?S.selOn:{})}}>
          <div style={{fontSize:14,fontWeight:700}}>公共工事・配水管布設（出来形管理）</div>
          <div style={{fontSize:12,opacity:.6}}>測点ごとの出来形・施工状況、切管・品質・材料・安全の写真（市の仕様書の項目）</div></button>
      </div></div>
    {workMode==="simple"&&<>
      <div style={S.c}><div style={S.ch}>口径（任意）</div>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          <span style={{fontSize:18,fontWeight:700}}>φ</span>
          <input inputMode="decimal" style={{...S.inp,width:110,fontSize:17,textAlign:"right",fontWeight:700}} value={header.diameter||""} onChange={e=>setHeader(h=>({...h,diameter:e.target.value.replace(/[^0-9.]/g,"")}))} placeholder="20"/>
          <span style={{fontSize:12,color:"#888"}}>黒板に入ります（空欄OK・後から変更可）</span></div></div>
      <button style={S.pri} onClick={()=>setScreen("check")}>📷 撮影スタート →</button>
    </>}
    {workMode==="kukaku"&&<>
      {kkFixBox}{kkLostBox}{kkOldBox(true)}{kkStrayBox(true)}
      <div style={S.c}><div style={S.ch}>この工事で撮るもの</div>
        <div style={{fontSize:12,color:"#888",marginBottom:8}}>外した区分は撮影リストに出ません（撮った写真は消えません）。水道だけ・下水だけの時に外してください</div>
        <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
          {kkCats.map(c=>{const on=!kkOff.includes(c);return(<button key={c} onClick={()=>setHeader(h=>{const off=kkOffList(h.kkOff).filter(x=>x!==c);if(on)off.push(c);return{...h,kkOff:off.length?off.join(","):"なし"};})} style={{padding:"8px 14px",borderRadius:16,border:`1.5px solid ${on?"#1565C0":"#ccc"}`,background:on?"#1565C0":"#fff",color:on?"#fff":"#888",fontSize:14,fontWeight:700,cursor:"pointer"}}>{on?"✓ ":""}{c}</button>);})}
        </div>
        <div style={{fontSize:12,color:"#1565C0",marginTop:8,fontWeight:600}}>{kkCfg.label}ごとに {mergedSteps.length} 項目</div>
        {mergedSteps.length===0&&<div style={{fontSize:12,color:"#C62828",fontWeight:700,marginTop:4}}>撮る区分が1つもありません。どれかを入れてください</div>}</div>
      <button style={S.pri} onClick={()=>{if(!(points||[]).length)setPoints([newPoint([],{name:kkNextName([],kkCfg.label)})]);setScreen("list");}}>{kkCfg.label}の一覧へ →</button>
    </>}
    {workMode==="public"&&<>
    {typeLocked&&<div style={{...S.c,background:"#FFF8E1",border:"1px solid #FFCC80",fontSize:13,color:"#8D6E00",fontWeight:700}}>🔒 出来形の入力があるので、管種・道路・路面は変えられません（数字や写真が別の工程にずれないように）</div>}
    <div style={{...S.c,...(typeLocked?{opacity:.55}:{})}}><div style={S.ch}>管種</div><div style={{display:"flex",gap:6}}>
      {["DCIP","HPPE"].map(k=>(<button key={k} onClick={()=>selPipe(k)} style={{...S.sel,flex:1,...(pipeType===k?S.selOn:{})}}><div style={{fontSize:14,fontWeight:700}}>{PL[k]}</div><div style={{fontSize:12,opacity:.6}}>{k==="DCIP"?"ダクタイル鋳鉄管":"ポリエチレン管"}</div></button>))}
      {pipeType==="SHIKIRI"&&<button style={{...S.sel,flex:.7,...S.selOn}}><div style={{fontSize:12,fontWeight:700}}>仕切弁筐</div></button>}</div>
      <div data-valve-note="1" style={{fontSize:12,color:"#888",marginTop:6,lineHeight:1.5}}>仕切弁・空気弁の弁函は、測点の一覧の「弁」で撮ります（検査記録表も出ます）</div></div>
    {pipeType!=="SHIKIRI"&&<>
      <div style={{...S.c,...(typeLocked?{opacity:.55}:{})}}><div style={S.ch}>道路種別</div><div style={{display:"flex",gap:8}}>
        {ROADS.map(r=>(<button key={r.key} onClick={()=>selRoad(r.key)} style={{...S.rb,...(roadType===r.key?S.rbOn:{})}}><span style={{fontSize:22,fontWeight:700}}>{r.label}</span><span style={{fontSize:12,opacity:.7}}>D={r.D}</span></button>))}</div></div>
      <div style={{...S.c,...(typeLocked?{opacity:.55}:{})}}><div style={S.ch}>路面</div><div style={{display:"flex",gap:8}}>
        {SURFACES.map(sf=>(<button key={sf.key} onClick={()=>selSurface(sf.key)} style={{...S.sfb,...(surfaceType===sf.key?S.sfbOn:{})}}><span style={{fontSize:16,fontWeight:700}}>{sf.label}</span><span style={{fontSize:12,opacity:.6}}>{sf.key==="asphalt"?"舗装あり":"舗装なし"}</span></button>))}</div></div>
      <div style={S.c}><div style={S.ch}>口径</div><div style={{display:"flex",flexWrap:"wrap",gap:6}}>
        {dias.map(d=>(<button key={d} onClick={()=>setHeader(h=>({...h,diameter:d}))} style={{...S.db,...(dia===d?S.dbOn:{})}}><div style={{fontSize:15,fontWeight:700}}>φ{d}</div><div style={{fontSize:12,opacity:.6}}>OD {getOD(pipeType,d)}</div></button>))}</div></div>
      <div style={S.c}><div style={S.ch}>2条配管</div>
        <div style={{display:"flex",gap:6}}>
          <button onClick={()=>setHeader(h=>{const n={...h};delete n.pipe2;return n;})} style={{...S.sel,flex:1,...(!header.pipe2?S.selOn:{})}}><div style={{fontSize:13,fontWeight:700}}>1条（通常）</div></button>
          <button onClick={()=>setHeader(h=>({...h,pipe2:h.pipe2||{pipeType:pipeType,diameter:dia}}))} style={{...S.sel,flex:1,...(header.pipe2?S.selOn:{})}}><div style={{fontSize:13,fontWeight:700}}>2条目あり</div><div style={{fontSize:12,opacity:.6}}>同一掘削に2本並列</div></button></div>
        {header.pipe2&&(<>
          <div style={{fontSize:12,color:"#888",margin:"8px 0 4px"}}>2条目の管種・口径（1条目は口径の大きい方＝主管にしてください）</div>
          <div style={{display:"flex",gap:6,marginBottom:6}}>
            {["DCIP","HPPE"].map(k=>(<button key={k} onClick={()=>setHeader(h=>{const ds=getDias(k);const cd=Number(h.pipe2?.diameter);return{...h,pipe2:{pipeType:k,diameter:ds.includes(cd)?cd:ds[0]}};})} style={{...S.sel,flex:1,...((header.pipe2.pipeType||pipeType)===k?S.selOn:{})}}><div style={{fontSize:13,fontWeight:700}}>{PL[k]}</div></button>))}
            <button onClick={()=>setHeader(h=>({...h,pipe2:{pipeType:pipeType,diameter:dia}}))} style={{...S.sel,flex:1}}><div style={{fontSize:12,fontWeight:700}}>1条目と同じ</div></button></div>
          <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
            {getDias(header.pipe2.pipeType||pipeType).map(d=>(<button key={d} onClick={()=>setHeader(h=>({...h,pipe2:{...h.pipe2,diameter:d}}))} style={{...S.db,...(Number(header.pipe2.diameter)===d?S.dbOn:{})}}><div style={{fontSize:14,fontWeight:700}}>φ{d}</div><div style={{fontSize:12,opacity:.6}}>OD {getOD(header.pipe2.pipeType||pipeType,d)}</div></button>))}</div>
          {od2>od&&<div style={{fontSize:12,color:"#C62828",marginTop:6,fontWeight:600}}>⚠ 2条目の方が大きい口径です。1条目（主管）と入れ替えてください</div>}
          <div style={{fontSize:12,color:"#1565C0",marginTop:6}}>設計H={H0}（大きい方のODで決定）／ 設計D①={D}　D②={D2}（同床付け・OD差分）</div>
        </>)}
      </div>
    </>}
    {pubGs.length>0?<div style={S.c}><div style={S.ch}>測点のほかに撮るもの</div>
      <div style={{fontSize:12,color:"#888",marginBottom:8,lineHeight:1.5}}>外したものは一覧に出ません（撮った写真は消えません）。継手の写真を施工情報システムで撮る時は「継手」を外してください</div>
      <div style={{display:"flex",flexDirection:"column",gap:6}}>
        {pubGs.map(g=>{const on=!pubOff.includes(g.n);return(<button key={g.n} data-puboff={g.n} onClick={()=>setHeader(h=>{const off=kkOffList(h.pubOff).filter(x=>x!==g.n);if(on)off.push(g.n);return{...h,pubOff:off.length?off.join(","):"なし"};})} style={{padding:"9px 14px",borderRadius:12,border:`1.5px solid ${on?"#1565C0":"#ccc"}`,background:on?"#E3F2FD":"#fff",color:on?"#0D47A1":"#999",fontSize:14,fontWeight:700,cursor:"pointer",textAlign:"left"}}>{on?"✓ ":"　 "}{g.t}</button>);})}
      </div></div>:null}
    <button style={S.pri} onClick={()=>{if(!(checkItems||[]).length&&!mainPts.some(hasPtData)&&pipeType!=="SHIKIRI")setCheckItems([...pubBase(pipeType,roadType,surfaceType),...PUB_LINES]);setScreen("design");}}>設計値確認 →</button>
    </>}
    {showProjList&&(<div onClick={()=>setShowProjList(false)} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",zIndex:9999,display:"flex",alignItems:"flex-start",justifyContent:"center",padding:20,paddingTop:60}}>
      <div onClick={e=>e.stopPropagation()} style={{background:"#fff",borderRadius:12,padding:20,maxWidth:480,width:"100%",maxHeight:"80vh",overflowY:"auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
          <h2 style={{fontSize:18,fontWeight:700,margin:0}}>プロジェクト一覧 <span style={{fontSize:11,color:"#999",fontWeight:500}}>v{APP_VERSION}</span></h2>
          <button style={{background:"none",border:"none",fontSize:24,cursor:"pointer",color:"#888",padding:"0 8px"}} onClick={()=>setShowProjList(false)}>×</button>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12,padding:"8px 10px",background:"#f5f5f5",borderRadius:8}}>
          <span style={{fontSize:13,fontWeight:600,flex:1}}>文字サイズ</span>
          {[["標準",1.0],["大",1.15],["特大",1.3]].map(([l,z])=>(<button key={l} onClick={()=>setZoom(z)} style={{padding:"6px 12px",borderRadius:14,border:`1.5px solid ${fontScale===z?"#1565C0":"#ccc"}`,background:fontScale===z?"#1565C0":"#fff",color:fontScale===z?"#fff":"#555",fontSize:13,fontWeight:700,cursor:"pointer"}}>{l}</button>))}
        </div>
        <button style={{...S.exp,marginBottom:10,background:"#f5f5f5",color:"#555",border:"1px solid #ddd"}} onClick={()=>{window.location.reload();}}>🔄 最新版に更新（v{APP_VERSION}）</button>
        <button style={{...S.exp,marginBottom:10,background:"#E8F5E9",color:"#1B5E20",border:"1px solid #A5D6A7"}} onClick={openRestore}>🛟 復元・履歴（この工事）</button>
        <div style={{fontSize:12,color:"#888",margin:"-4px 0 10px"}}>この端末の名前：{devLabel}　<button onClick={renameDevice} style={{...S.sm,fontSize:12}}>変更</button></div>
        <button style={{...S.pri,marginBottom:12}} onClick={newProject}>+ 新規プロジェクト</button>
        <div style={{display:"flex",gap:6,marginBottom:10,flexWrap:"wrap"}}>
          <button onClick={()=>{setDelMode(m=>!m);setDelSel([]);}} style={{padding:"7px 12px",borderRadius:8,border:"1px solid #ddd",background:delMode?"#FFEBEE":"#fff",color:delMode?"#C62828":"#555",fontSize:13,fontWeight:700,cursor:"pointer"}}>{delMode?"✕ まとめて削除をやめる":"🗑 まとめて削除"}</button>
          {delMode&&<button onClick={()=>setDelSel(projects.filter(p=>!(p.header&&String(p.header.projectName||"").trim())).map(p=>p.id))} style={{padding:"7px 12px",borderRadius:8,border:"1px solid #ddd",background:"#fff",color:"#555",fontSize:13,fontWeight:700,cursor:"pointer"}}>名称なしを全選択</button>}
        </div>
        {delMode&&<button disabled={delSel.length===0} onClick={bulkDelete} style={{...S.pri,marginBottom:12,background:delSel.length?"#C62828":"#ccc"}}>チェックした {delSel.length} 件を削除</button>}
        {projects.length===0?(<div style={{textAlign:"center",padding:"20px 0",color:"#888",fontSize:13}}>プロジェクトなし</div>):(
          [...projects].sort((a,b)=>(b.updatedAt||"").localeCompare(a.updatedAt||"")).map(pj=>{
            const isCurrent=pj.id===currentProjId;
            const pipeLabel=pj.header?.workKind||PL[pj.pipeType||"DCIP"];
            const nameShow=pj.header?.projectName||"(名称未設定)";
            const ptsN=(pj.points||[]).filter(p=>!(p&&p.grp)).length;
            const dt=pj.updatedAt?new Date(pj.updatedAt).toLocaleString("ja-JP",{month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"}):"";
            return(<div key={pj.id} style={{border:isCurrent?"2px solid #1565C0":"1px solid #ddd",borderRadius:10,padding:"10px 12px",marginBottom:8,background:isCurrent?"#E3F2FD":"#fff"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8}}>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:15,fontWeight:700,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{nameShow}{isCurrent&&<span style={{fontSize:12,color:"#1565C0",marginLeft:6}}>（現在）</span>}{pj.localDirty&&<span style={{fontSize:11,color:"#E65100",marginLeft:6}}>📱未同期</span>}</div>
                  <div style={{fontSize:12,color:"#888",marginTop:2}}>{pj.header?.projectType==="kukaku"?`${pipeLabel} / ${ptsN}${kkConfig(pj.checkItems||[]).label}`:<>{pipeLabel} φ{pj.header?.diameter||"—"} / {ptsN}測点</>} / {dt}</div>
                </div>
                <div style={{display:"flex",gap:4,flexShrink:0,alignItems:"center"}}>
                  {delMode?(<input type="checkbox" checked={delSel.includes(pj.id)} onChange={e=>{const on=e.target.checked;setDelSel(p=>on?[...p,pj.id]:p.filter(x=>x!==pj.id));}} style={{width:24,height:24,cursor:"pointer"}}/>):(<>
                  {!isCurrent&&<button style={{...S.sm,fontSize:13,background:"#E3F2FD",padding:"6px 10px",borderRadius:6}} onClick={()=>switchProject(pj.id)}>開く</button>}
                  <button style={{...S.sm,fontSize:13,color:"#C62828",padding:"6px 10px"}} onClick={()=>deleteProject(pj.id)}>削除</button></>)}
                </div>
              </div>
            </div>);
          })
        )}
      </div>
    </div>)}
    {toast&&<div style={S.to}>{toast}</div>}
    </div>);}

  // ═══ DESIGN ═══
  if(screen==="design"){return(<div style={{...S.w,zoom:fontScale}}>
    <div style={S.top}><button style={S.bk} onClick={()=>setScreen("setup")}>← 設定</button><span style={S.bg}>2/3 設計値</span></div>
    {pipe2&&<div style={{...S.c,background:"#E3F2FD",border:"1px solid #90CAF9"}}><div style={{fontSize:13,fontWeight:700,color:"#1565C0"}}>2条配管：{PL[pipeType]}φ{dia} ＋ {PL[pipe2.pipeType||pipeType]}φ{pipe2.diameter}</div>
      <div style={{fontSize:12,color:"#333",marginTop:4}}>設計H={H0}mm（大きい方のOD）／ D①={D}mm　D②={D2}mm（同一床付け、OD差分で自動）</div></div>}
    <div style={S.c}><div style={S.ch}>手入力</div>
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}><div style={{flex:1,fontSize:14,fontWeight:600}}>床付幅 B</div>
        <input type="number" inputMode="decimal" style={{...S.ni,width:100}} value={design.B??""} placeholder="mm" onChange={e=>setDesign(d=>({...d,B:e.target.value}))}/></div>
      {surfaceType==="asphalt"&&<div style={{display:"flex",alignItems:"center",gap:8}}><div style={{flex:1,fontSize:14,fontWeight:600}}>舗装幅 Ba</div>
        <input type="number" inputMode="decimal" style={{...S.ni,width:100}} value={design.Ba??""} placeholder="mm" onChange={e=>setDesign(d=>({...d,Ba:e.target.value}))}/></div>}</div>
    <div style={S.c}><div style={S.ch}>各層の設計厚</div>
      {steps.map(s=>{if(!s.tKey)return null;return(<div key={s.id} style={{display:"flex",alignItems:"center",gap:6,marginBottom:6}}>
        <span style={S.sd}>{s.id}</span><div style={{flex:1}}><span style={{fontSize:13,fontWeight:600}}>{s.tKey}</span><span style={{fontSize:12,color:"#888",marginLeft:4}}>{s.name}</span></div>
        <input type="number" inputMode="decimal" style={{...S.ni,width:70}} value={design[s.tKey]??""} placeholder="mm" onChange={e=>setDesign(d=>({...d,[s.tKey]:e.target.value}))}/></div>);})}
    </div>
    <div style={S.c}><div style={S.ch}>各工程の設計H</div>
      {steps.map(s=>{if(!s.inputs.includes("H"))return null;return(<div key={s.id} style={{display:"flex",alignItems:"center",gap:6,marginBottom:4}}>
        <span style={S.sd}>{s.id}</span><span style={{flex:1,fontSize:13}}>{s.name}</span>
        <span style={{fontSize:14,fontWeight:700,color:s.id===1?"#E65100":"#1565C0"}}>H={calcDesignH(s.id,{})}</span></div>);})}
    </div>
    <button style={S.pri} onClick={()=>{if(!mainPts.length)setScreen("bulk");else setScreen("list");}}>{!mainPts.length?"測点作成 →":"現場入力 →"}</button></div>);}

  // ═══ BULK ═══
  if(screen==="bulk"){return(<div style={{...S.w,zoom:fontScale}}>
    <div style={S.top}><button style={S.bk} onClick={()=>setScreen("design")}>← 設計値</button><span style={S.bg}>測点作成</span></div>
    <div style={S.c}><div style={{display:"flex",alignItems:"center",gap:12,justifyContent:"center",marginBottom:16}}>
      <button style={S.cb} onClick={()=>setBulkCount(c=>Math.max(1,c-1))}>−</button>
      <div style={{fontSize:36,fontWeight:700,width:60,textAlign:"center"}}>{bulkCount}</div>
      <button style={S.cb} onClick={()=>setBulkCount(c=>Math.min(20,c+1))}>+</button></div></div>
    <button style={S.pri} onClick={()=>{bulkCreate();setScreen("list");}}>{bulkCount>1?`No.0〜No.${bulkCount-1}`:"No.0"} を作成（{bulkCount}測点・起点No.0）</button></div>);}

  // ═══ ENTRY ═══
  if(screen==="entry"){
    const doneState=(st)=>stDone(cur,st);
    // v2.8.0 ツリーの枝から開いた時（brN）：その枝の項目（brS）だけを並べる。枝が全部の項目を持つ時は、いつもの並び
    const brN=curG?treeBr(brId):null;const brL=brN?(curMany?brN.many:brN.grp&&brN.grp.n===curG.n?brN.steps:[]):[];
    const brS=brL.length>0&&brL.length<mergedSteps.length?new Set(brL.map(x=>String(x.id))):null;const inBr=(st)=>!brS||brS.has(String(st.id));
    // v2.4.0：〔△…〕の項目（必要な時だけ）は、撮っていなくても「次」に出さない。1枚ずつの写真には順番が無いので「次」を出さない
    const waits=(st)=>!curMany&&doneState(st)!=="done"&&!(st.opt&&doneState(st)==="none");
    const doneN=mergedSteps.filter(st=>doneState(st)==="done").length;
    const firstOpen=mergedSteps.findIndex(waits);
    // v2.2.2：区分のタブ。tabOn＝選んでいる区分（区分が2つ以上ある区画の工事だけ）。tabIdx＝今並べる項目の番号
    const kkCats=isKukaku&&!brS?[...new Set(mergedSteps.filter(s=>s.kk&&s.cat).map(s=>s.cat))]:[];
    const tabOn=(kkCats.length>=2&&kkTab&&kkCats.includes(kkTab))?kkTab:null;
    const catIdx=(c)=>mergedSteps.map((s,i)=>i).filter(i=>inBr(mergedSteps[i])&&(!c||mergedSteps[i].cat===c));
    const tabIdx=catIdx(tabOn);
    const numIdx=tabIdx.filter(i=>!mergedSteps[i].free);   // 自由記入は「何項目のうち何項目」に数えない（v2.4.1）
    const vDone=numIdx.filter(i=>doneState(mergedSteps[i])==="done").length;
    const freeTop=isKukaku&&!curMany;const freeOn=freeTop&&freeOpen;   // 区画・箇所：画面の上の「自由記入で撮る」を押すと、いちばん上に出る
    // タブの「次」＝その区分で最後に撮った項目より後ろの、まだ撮っていない最初の項目（飛ばした項目に戻らない）。後ろに無ければ、飛ばした項目の最初
    //   公共の測点・箇所（v2.8.0）：最後に撮った項目より後ろの、まだの最初（飛ばした項目に戻らない）
    const vNext=(()=>{if(curMany)return-1;if(isPub&&!tabOn){const st=nextStep(cur,numIdx.map(i=>mergedSteps[i]));return st?mergedSteps.indexOf(st):-1;}if(!tabOn)return firstOpen;let last=-1;tabIdx.forEach(i=>{if(doneState(mergedSteps[i])!=="none")last=i;});
      const a=tabIdx.find(i=>i>last&&waits(mergedSteps[i]));if(a!==undefined)return a;const b=tabIdx.find(i=>waits(mergedSteps[i]));return b===undefined?-1:b;})();
    const jumpTo=(i)=>{const el=document.getElementById(`stepcard-${i}`);if(!el)return;if(isKukaku){const hd=document.getElementById("entry-sticky");if(hd)el.style.scrollMarginTop=`${hd.offsetHeight+8}px`;}el.scrollIntoView({behavior:"smooth",block:"start"});};
    const pickTab=(c)=>{setKkTab(c);setTimeout(()=>{if(!c){window.scrollTo({top:0});return;}const l=catIdx(c);if(l.length)jumpTo(l[0]);},60);};
    const stCol=(d)=>d==="done"?"#2E7D32":d==="partial"?"#F9A825":"#ccc";
    const jointTabs=(at)=>{const g=pubOn.find(x=>x.n==="継手"),b=treeBr("tsugite");if(!g||!b||!b.many.length)return null;const sts=pubSteps(g),rs=pubRecs(g),d=rs.filter(x=>progOf(x.p.uid===cur.uid?cur:x.p,sts).done).length,pl=Math.max(rs.length,planOf.get("g:継手")||0);
      const kp=pubManyPt&&pubManyPt.uid===cur.uid?cur:pubManyPt,kn=b.many.reduce((a,st)=>a+stPhotos(kp,st).length,0),kl=b.many.reduce((a,st)=>a+(planOf.get("m:"+st.id)||0),0);
      const chip=(i,x,f)=>(<button key={i} data-jtab={i} aria-pressed={at===i} onClick={at===i?undefined:f} style={{flex:1,minHeight:42,border:`2px solid ${at===i?"#66309B":"#C9D2DA"}`,borderRadius:10,background:at===i?"#F3EBFB":"#fff",color:at===i?"#66309B":"#1F2933",fontSize:14,fontWeight:800,cursor:"pointer",fontFamily:"inherit"}}>{x}</button>);
      return(<div style={{display:"flex",gap:8,margin:"0 0 8px"}}>{chip(0,`${pipeType==="HPPE"?"EF継手":"継手"}　${d}/${pl}`,()=>{openGrid();window.scrollTo({top:0});})}{chip(1,`K形など　${kn}${kl?`/${kl}`:"枚"}`,()=>{openBr("tsugite");window.scrollTo({top:0});})}</div>);};
    const syncChip=(()=>{const b=unsynced>0?{t:`⚠ 未送信${unsynced}枚`,c:"#C62828",bg:"#FFEBEE"}:syncStatus==="synced"?{t:"☁ 同期済",c:"#2E7D32",bg:"#E8F5E9"}:syncStatus==="syncing"?{t:"☁ 同期中…",c:"#E65100",bg:"#FFF3E0"}:{t:"⚠ オフライン",c:"#C62828",bg:"#FFEBEE"};return(<span style={{fontSize:11,fontWeight:700,color:b.c,background:b.bg,padding:"4px 8px",borderRadius:10,whiteSpace:"nowrap"}}>{b.t}</span>);})();
    if(gridOn&&curG&&curG.n==="継手"){
      const need=mergedSteps.filter(x=>!x.opt),cells=need.length?need:mergedSteps,optN=mergedSteps.length-cells.length;const plan=planOf.get("g:継手")||0;
      const recs=pubRecs(curG).map(r=>r.p.uid===cur.uid?{...r,p:cur}:r),real=recs.some(r=>r.p.uid===cur.uid);
      const rows=[...recs.map(r=>({...r,uid:r.p.uid})),...(real?[]:[{p:cur,i:-1,uid:cur.uid}])].map(r=>({...r,g:progOf(r.p,cells)}));
      const more=real&&(!plan||recs.length<plan)?pubNextName(points,curG):"";   // 次に足す継手（まだ工事に入れていない）
      const doneR=rows.filter(r=>r.g.done),hide=gridAll?[]:doneR.filter(r=>r.uid!==cur.uid).slice(0,-2);const hid=new Set(hide.map(r=>r.uid));const coms=kkComGroups.flatMap(g=>g.fields).filter(f=>f.t==="text"||f.t==="num");
      const asks=(st)=>(stepSpec(st)||[]).some(f=>(f.t==="num"||f.t==="text"||f.t==="choice")&&!f.opt);
      const toRec=(sid)=>{gridBack.current=null;setGridOn(false);setBrId("tsugite");setTimeout(()=>{const ix=sid?mergedSteps.findIndex(x=>String(x.id)===String(sid)):-1;if(ix>=0)jumpTo(ix);else window.scrollTo({top:0});},80);};
      const press=(r,st)=>{const ph=stPhotos(r.p,st);if(r.uid!==cur.uid){gridBack.current=ph.length?cur.uid:null;jointPick(r.i);}if(ph.length)openShot(st.id,ph[ph.length-1],r.uid);else if(asks(st))toRec(st.id);else takePhoto(st.id);};
      const nCol=66,cols=`${nCol}px repeat(${cells.length}, minmax(0, 1fr))`;
      const cell=(k,on,nx,n,lab,f)=>(<button key={k} data-cell={k} data-cs={on?"done":nx?"next":"none"} aria-label={lab} onClick={f} style={{position:"relative",display:"flex",alignItems:"center",justifyContent:"center",height:44,padding:0,borderRadius:10,border:`1.5px solid ${on?"#A5D6A7":"#1565C0"}`,background:on?"#E8F5E9":nx?"#1565C0":"#fff",cursor:"pointer"}}>{on?<IcOk c="#1E6B2B" s={21}/>:<IcCam c={nx?"#fff":"#1565C0"} s={21}/>}{n>1&&<span style={{position:"absolute",right:3,top:1,fontSize:10,fontWeight:800,color:"#1E6B2B"}}>{n}</span>}</button>);
      return(<div style={{...S.w,zoom:fontScale}} data-grid="1">
        <input ref={fileRef} type="file" accept="image/*" capture="environment" style={{display:"none"}} onChange={onPhotoTaken}/>
        <div id="entry-sticky" style={{position:"sticky",top:0,zIndex:50,background:"var(--color-background-primary,#fff)",padding:"8px 6px 4px",marginBottom:4,borderBottom:"1px solid #e0e0e0"}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
            <button onClick={savePoint} style={{flexShrink:0,padding:"9px 10px",borderRadius:10,border:"1.5px solid #90A4AE",background:"#fff",color:"#37474F",fontSize:14,fontWeight:700,cursor:"pointer",whiteSpace:"nowrap"}}>← 一覧</button>
            <div style={{flex:1,minWidth:0}}><div style={{fontSize:11.5,fontWeight:700,color:"#66309B"}}>品質管理写真</div><div style={{fontSize:16,fontWeight:800,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>接合<span data-jn={`${doneR.length}/${Math.max(recs.length,plan)}`} style={{fontSize:14,color:"#A83A00",marginLeft:8}}>{doneR.length}/{Math.max(recs.length,plan)}</span></div></div>{syncChip}</div>
          {jointTabs(0)}
          <div style={{display:"grid",gridTemplateColumns:cols,gap:6,padding:"0 4px",fontSize:10.5,fontWeight:700,color:"#4A5661",textAlign:"center",overflow:"hidden"}}><span/>{cells.map(st=><span key={st.id} style={{whiteSpace:"nowrap"}}>{gridHead(st)}</span>)}</div></div>
        {doneR.length>2&&<button data-jold={hide.length} onClick={()=>setGridAll(v=>!v)} style={{...S.sm,display:"block",width:"100%",textAlign:"left",padding:"9px 6px",fontSize:13,fontWeight:700,color:"#1E6B2B",borderBottom:"1px solid #EEF1F4"}}>{gridAll?"済んだ継手をたたむ ▲":`済んだ継手 ${hide.length}か所を見る ▼`}</button>}
        {rows.filter(r=>!hid.has(r.uid)).map(r=>{const on=r.uid===cur.uid,nx=on?nextStep(r.p,cells):null;const bad=r.g.any?issuesOf(r.p,{}).diff:[],bdN=bad.length,noB=on&&coms.filter(f=>isBlank(cur.measured["k:"+f.k])).map(f=>f.k);const no=String(kkCommonGet(kkCfg,r.p)("管番号")||"");
          return(<div key={r.uid} data-joint={r.p.name} data-jon={on?1:undefined} style={{padding:"5px 4px",borderBottom:"1px solid #EEF1F4",background:on?"#FFF8E1":"transparent",borderRadius:on?10:0}}>
            <div style={{display:"grid",gridTemplateColumns:cols,gap:6,alignItems:"center"}}>
              <button onClick={()=>{if(on||r.g.done){if(r.uid!==cur.uid)editPoint(r.i,"tsugite");toRec("");}else jointPick(r.i);}} style={{padding:0,border:"none",background:"transparent",textAlign:"left",cursor:"pointer",fontFamily:"inherit",color:r.g.done?"#1E6B2B":"#1F2933",minHeight:44}}><span style={{display:"block",fontSize:13.5,fontWeight:800,lineHeight:1.25,wordBreak:"break-word"}}>{r.p.name}</span>{no&&<span style={{display:"block",fontSize:11,fontWeight:600,color:"#5B6770",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{no}</span>}{bdN>0&&<span data-jbd={bdN} style={{fontSize:11,fontWeight:800,color:"#BF360C"}}>⚠黒板</span>}</button>
              {cells.map(st=>{const n=stPhotos(r.p,st).length;return cell(String(st.id),n>0,!!nx&&nx.id===st.id,n,`${r.p.name} ${st.title||st.name}${n?"の写真を見る":"を撮る"}`,()=>press(r,st));})}</div>
            {on&&<div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap",padding:"6px 2px 2px"}}>
              {coms.map(f=>{const v=cur.measured["k:"+f.k];const x=v===undefined||v===null?"":String(v);return(<label key={f.k} style={{display:"flex",alignItems:"center",gap:5,fontSize:13,fontWeight:700}}>{f.k}<input aria-label={f.k} data-jno={f.k} placeholder={f.k==="管番号"?"例 12-13":""} value={x} inputMode={f.t==="num"?"decimal":undefined} onChange={e=>setKkCom(f.k,f.t==="num"?e.target.value.replace(/[^0-9.\-]/g,""):e.target.value)} style={{...S.inp,width:104,padding:"7px 8px",fontSize:16,fontWeight:700,border:`1.5px solid ${x.trim()?"#ddd":"#FFB300"}`,background:x.trim()?"#fff":"#FFFDE7"}}/></label>);})}
              <span data-jnext={nx?(nx.title||nx.name):""} style={{flex:"1 1 120px",fontSize:12.5,fontWeight:700,color:"#1F2933",lineHeight:1.35}}>{nx?`次は ${nx.title||nx.name}`:noB.length?`写真はそろいました。${noB.join("・")}を入れてください`:"済み"}</span>
              {bdN>0&&!noB.length&&!bad.some(x=>lostOf(x.d))&&<button data-jredo={bdN} disabled={!!phBusy} onClick={()=>askRedo(bad.map(x=>({uid:cur.uid,sid:x.sid,ph:x.ph})),[...new Set(bad.flatMap(x=>x.d.map(bdText)))].slice(0,6).join("\n"))} style={{...S.camBtn,width:"100%",padding:"8px 10px",background:"#FFF3E0",border:"1.5px solid #FFB74D",color:"#BF360C",fontSize:13}}>⚠ 撮った写真 {bdN}枚の黒板を、今の内容で作り直す</button>}</div>}
          </div>);})}
        {more?<div data-joint-new={more} style={{display:"grid",gridTemplateColumns:cols,gap:6,alignItems:"center",padding:"5px 4px",borderBottom:"1px solid #EEF1F4"}}>
          <button onClick={jointNew} style={{padding:0,border:"none",background:"transparent",textAlign:"left",cursor:"pointer",fontFamily:"inherit",fontSize:13.5,fontWeight:700,color:"#5B6770",minHeight:44}}>{more}</button>
          {cells.map(st=>cell(String(st.id),false,false,0,`${more} ${st.title||st.name}を撮る`,()=>{jointNew();if(asks(st))toRec(st.id);else takePhoto(st.id);}))}</div>
          :real&&<button data-joint-add="1" onClick={jointNew} style={{...S.exp,background:"#fff",color:"#1565C0",border:"1px dashed #1565C0",margin:"10px 0 0"}}>＋ {pubNextName(points,curG)} を足す（計画の{plan}か所より多い時）</button>}
        <div style={{fontSize:12,color:"#777",lineHeight:1.6,padding:"10px 4px"}}>左の番号を押すと、その継手の画面（写真を消す・撮り直す・管番号を直す）が開きます。{optN>0?`ライナ・白線など、必要な時だけの${optN}項目も、そこで撮れます。`:""}</div>
        <button style={S.pri} onClick={savePoint}>✓ 一覧に戻る（写真は自動保存済み）</button>
        {shotSheet}{shotPreview}{busyBox}
      </div>);}
    // 狙いH と「あとで×になりそう」（v2.1.8）
    const winMap=planWindows(steps,design,H0,D,cur.measured,surfaceType);
    const riskMap=laterRisks(steps,winMap,cur.measured,design,surfaceType);
    const stepLabel=(id)=>{const s=steps.find(x=>x.id===id);return s?`${s.id}.${s.name}`:"";};
    const whyText=(w)=>Array.from(new Set((w.why||[]).map(k=>WHY_LABEL[k]).filter(Boolean))).join("・");
    const hasM=(k)=>{const v=cur.measured[k];return v!==undefined&&v!==null&&v!==""&&!isNaN(Number(v));};
    const fmtWin=(lo,hi)=>(lo===hi?`${lo} ちょうど`:`${lo}〜${hi}`)+(lo<0?"（マイナスは地表より上）":"");
    const boxS=(tone)=>({marginTop:6,padding:"8px 10px",borderRadius:8,fontSize:13,fontWeight:700,lineHeight:1.45,
      background:tone==="ng"?"#FFEBEE":tone==="warn"?"#FFF8E1":"#E3F2FD",border:`1px solid ${tone==="ng"?"#C62828":tone==="warn"?"#F9A825":"#1565C0"}55`,color:tone==="ng"?"#B71C1C":tone==="warn"?"#E65100":"#0D47A1"});
    const aimBox=(step)=>{
      const w=step.tKey?winMap[step.id]:null;if(!w||w.measured!==null)return null;
      const ready=step.prevRef==="D"?measuredD(steps,cur.measured)!==null:(step.prevRef!==null&&step.prevRef!==undefined&&hasM(`${step.prevRef}_H`));
      const narrowed=(w.hi-w.lo)<(FM.H.minus+FM.H.plus);
      if(!w.ok){const ownBad=w.own.lo>w.own.hi;return(<div style={boxS("ng")}>🔴 {ownBad?<>この層は、どう仕上げても×が出ます（{whyText(w)}が同時に○になりません）</>:<>この層をどう仕上げても、このあとの層で×が出ます</>}<div style={{fontSize:11,fontWeight:500,color:"#555"}}>前の層やDを直せるなら今のうち</div></div>);}
      if(!ready&&!narrowed)return null;
      return(<div style={boxS(w.tight?"warn":"aim")}>🎯 狙いH {fmtWin(w.lo,w.hi)}{w.tight?`　⚠ 余裕${Math.max(0,w.room)}mm`:""}<div style={{fontSize:11,fontWeight:500,color:"#555"}}>この範囲に仕上げれば {whyText(w)} が全部○{w.ahead?"（次の層の余裕も残る範囲）":""}</div></div>);
    };
    const riskBox=(step)=>{
      const r=riskMap[step.id];if(!r)return null;
      if(r.pave)return(<div style={boxS("ng")}>🔴 このHのままだと、舗装厚が足りません（舗装は {r.need}mm 以上必要、このHだと舗装厚 {r.h}mm）<div style={{fontSize:11,fontWeight:500,color:"#555"}}>直すなら舗装の前に</div></div>);
      if(r.kind==="ng")return(<div style={boxS("ng")}>🔴 この値のままだと、あとで「{stepLabel(r.target)}」で×が出ます（どう仕上げても全部○になりません）<div style={{fontSize:11,fontWeight:500,color:"#555"}}>直すなら今のうち</div></div>);
      const rw=winMap[r.target];const room=rw?Math.max(0,rw.room):Math.max(0,r.hi-r.lo);
      return(<div style={boxS("warn")}>⚠ この値だと「{stepLabel(r.target)}」の余裕が {room}mm しかありません（狙いH {fmtWin(r.lo,r.hi)}）</div>);
    };
    // 舗装厚＝路盤②の仕上げ検測（v2.1.9）
    const pLink=paveLink(steps);
    const linkBtn={marginLeft:6,fontSize:11,padding:"2px 8px",borderRadius:8,border:"1px solid #1565C0",background:"#E3F2FD",color:"#1565C0",fontWeight:700,cursor:"pointer"};
    const taLabel=(step)=>{
      if(!pLink||step.id!==pLink.pave.id)return null;
      const rh=cur.measured[pLink.hKey];const tv=cur.measured[pLink.taKey];const rn=pLink.roban.name;
      const sync=()=>setCur(p=>({...p,measured:{...p.measured,[pLink.taKey]:p.measured[pLink.hKey]}}));
      if(!hasM(pLink.hKey))return(<div style={{fontSize:11,color:"#888",fontWeight:500}}>＝{rn}の仕上げ検測（{rn}のHを入れると自動で入ります）</div>);
      if(sameNum(tv,rh))return(<div style={{fontSize:11,color:"#1565C0",fontWeight:700}}>＝{rn}の仕上げ検測（自動）</div>);
      if(tv===undefined||tv===null||tv==="")return(<div style={{fontSize:11,color:"#555"}}><button onClick={sync} style={{...linkBtn,marginLeft:0}}>{rn}の仕上げ検測 {rh} を入れる</button></div>);
      const df=Math.round((Number(tv)-Number(rh))*10)/10;const big=Math.abs(df)>(FM.ta.minus??7);
      return(<div style={{fontSize:11,fontWeight:700,color:big?"#C62828":"#E65100"}}>{big?"⚠ ":""}{rn}の仕上げ検測 {rh} と {df>0?"+":""}{df}<button onClick={sync} style={linkBtn}>合わせる</button></div>);
    };
    return(<div style={{...S.w,zoom:fontScale}}>
    <input ref={fileRef} type="file" accept="image/*" capture="environment" style={{display:"none"}} onChange={onPhotoTaken}/>
    <div style={S.top}><button style={S.bk} onClick={()=>setScreen("list")}>← 戻る</button><span style={S.bg}>{curMany?PUB_MANY_NAME:cur.name}</span></div>
    <div id="entry-sticky" style={{position:"sticky",top:0,zIndex:50,background:"var(--color-background-primary,#fff)",padding:"8px 6px",marginBottom:8,borderBottom:"1px solid #e0e0e0"}}>
      {brN&&<div data-path={brN.id} style={{fontSize:12,fontWeight:700,color:brN.cat.ink,background:brN.cat.bg,borderRadius:8,padding:"3px 9px",marginBottom:6,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{brN.cat.n}{curMany?"":` ＞ ${brN.n}`}</div>}
      <div style={{display:"flex",alignItems:"center",gap:8}}>
        <button {...(brN&&brN.id==="tsugite"&&!curMany&&gridFit(mergedSteps)?{"data-back-grid":1,onClick:()=>{openGrid(progOf(cur,mergedSteps).done?null:cur.uid);window.scrollTo({top:0});}}:{onClick:savePoint})} style={{flexShrink:0,padding:"9px 10px",borderRadius:10,border:"1.5px solid #90A4AE",background:"#fff",color:"#37474F",fontSize:14,fontWeight:700,cursor:"pointer",whiteSpace:"nowrap"}}>{brN&&brN.id==="tsugite"&&!curMany&&gridFit(mergedSteps)?"← 表":"← 一覧"}</button>
        <div style={{flex:1,minWidth:0}}>
          {curG&&<div style={{fontSize:15,fontWeight:700,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{curMany?(brS?brN.n:tabOn||"すべて"):cur.name}<span style={{fontSize:13,color:"#1565C0",marginLeft:8}}>{curMany?`${vDone}/${numIdx.length}項目`:`${tabOn?`${tabOn} `:""}${vDone}/${numIdx.length}`}</span></div>}
          {curG&&!curMany&&<div style={{fontSize:12,fontWeight:700,color:vNext>=0?"#E65100":"#2E7D32",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{vNext>=0?`次：${mergedSteps[vNext].title||mergedSteps[vNext].name}`:"撮り終わり ✅"}</div>}
          <div style={{fontSize:15,fontWeight:700,...(curG?{display:"none"}:{})}}>{tabOn?`${tabOn} `:""}完了 {vDone} / {numIdx.length}{vNext>=0&&<span style={{fontSize:12,color:"#E65100",marginLeft:8}}>次：{stepShort(mergedSteps[vNext])}</span>}{vNext<0&&<span style={{fontSize:12,color:"#2E7D32",marginLeft:8}}>{tabOn?`${tabOn}は`:"全工程"} 完了 ✅</span>}</div>
          <div style={{height:8,background:"#eee",borderRadius:4,marginTop:5,overflow:"hidden"}}><div style={{width:`${numIdx.length?Math.round(vDone/numIdx.length*100):0}%`,height:"100%",background:vNext<0?"#2E7D32":"#1565C0",transition:"width .3s"}}/></div>
        </div>
        {syncChip}
        {!curMany&&<button onClick={()=>jumpTo(vNext<0?tabIdx[tabIdx.length-1]:vNext)} style={{...S.camBtn,padding:"9px 12px",whiteSpace:"nowrap"}}>▼ 次へ</button>}
      </div>
      <div style={{display:"flex",gap:3,marginTop:6,flexWrap:"wrap"}}>
        {numIdx.map(i=>{const st=mergedSteps[i];const d=doneState(st);return(<button key={st.id} onClick={()=>jumpTo(i)} title={st.name} style={{width:14,height:14,borderRadius:3,border:"none",padding:0,background:stCol(d),cursor:"pointer",opacity:d==="none"?0.5:1}}/>);})}
      </div>
      {curG&&!curMany&&curG.n!=="継手"&&(()=>{const rs=pubRecs(curG);if(rs.length<2)return null;const l=brL.length?brL:mergedSteps;
        return(<div data-places={rs.length} ref={el=>{if(!el||el.dataset.at===cur.uid)return;el.dataset.at=cur.uid;const a=el.querySelector('[aria-pressed="true"]');if(a)el.scrollLeft=Math.max(0,a.offsetLeft-el.offsetLeft-40);}} style={{display:"flex",gap:6,marginTop:8,overflowX:"auto",WebkitOverflowScrolling:"touch",paddingBottom:2}}>
          {rs.map(({p,i})=>{const on=p.uid===cur.uid,g=progOf(on?cur:p,l);return(<button key={p.uid} aria-pressed={on} onClick={()=>{if(!on){editPoint(i,brId);window.scrollTo({top:0});}}} style={{flexShrink:0,padding:"8px 12px",borderRadius:12,border:`1.5px solid ${on?"#1565C0":g.done?"#A5D6A7":"#ccc"}`,background:on?"#E3F2FD":g.done?"#F1F8E9":"#fff",color:on?"#0D47A1":g.done?"#2E7D32":"#444",fontSize:14,fontWeight:700,cursor:"pointer",whiteSpace:"nowrap",fontFamily:"inherit"}}>{(on?cur:p).name}<span style={{fontSize:11,fontWeight:600,marginLeft:5}}>{g.done?"✓":`${g.d}/${g.n}`}</span></button>);})}</div>);})()}
      {kkCats.length>=2&&(<div id="kk-tabs" style={{display:"flex",gap:6,marginTop:8,overflowX:"auto",WebkitOverflowScrolling:"touch",paddingBottom:2}}>
        {[null,...kkCats].map(c=>{const on=(tabOn||null)===c;const l=catIdx(c).filter(i=>!mergedSteps[i].free);const dn=l.filter(i=>doneState(mergedSteps[i])==="done").length;const all=l.length>0&&dn===l.length;
          return(<button key={c||"_all"} onClick={()=>pickTab(c)} style={{flexShrink:0,padding:"8px 12px",borderRadius:16,border:`1.5px solid ${on?"#1565C0":all?"#A5D6A7":"#ccc"}`,background:on?"#1565C0":all?"#F1F8E9":"#fff",color:on?"#fff":all?"#2E7D32":"#444",fontSize:14,fontWeight:700,cursor:"pointer",whiteSpace:"nowrap"}}>{c||"すべて"}<span style={{fontSize:11,fontWeight:600,marginLeft:5,opacity:0.85}}>{dn}/{l.length}</span></button>);})}
      </div>)}
    </div>
    {curMany&&brN&&brN.id==="tsugite"&&brN.grp&&jointTabs(1)}
    {freeTop&&freeBar({kind:"here",n:freePhotos(cur).length,blank:freeBlank(cur),mark:freeOpen?"▲":"▼",onClick:()=>{const op=!freeOpen;setFreeOpen(op);if(op)setTimeout(()=>{const el=document.getElementById("freecard"),hd=document.getElementById("entry-sticky");if(el){el.style.scrollMarginTop=`${(hd?hd.offsetHeight:0)+8}px`;el.scrollIntoView({block:"start"});}},30);}})}
    {isPub&&!curG&&pubOn.some(g=>g.many)&&freeBar({kind:"point",n:0,blank:0,mark:"▶",onClick:()=>openFree(cur.name)})}
    {curMany?<div style={{...S.c,background:"#F3F8FF",border:"1px solid #90CAF9",fontSize:13,color:"#333",lineHeight:1.55}}>1枚ごとに、数字や文字を入れてから撮ります（黒板に入ります）。保存すると欄は空に戻るので、次の1枚の分を入れて、また撮ってください。</div>:<div style={S.c}><div style={{display:"flex",gap:8}}>
      <div style={{flex:1}}><label style={S.lb}>{isKukaku?kkCfg.label:"測点"}</label><input style={{...S.inp,fontWeight:700,fontSize:18}} value={cur.name} onChange={e=>setCur(p=>({...p,name:e.target.value}))}/>
        {(()=>{const k=nameKey(cur);const t=!k?`名前が空です。このまま戻ると「${(nameWas.current&&nameWas.current.uid===cur.uid&&nameWas.current.name)||"前の名前"}」に戻ります`:(points||[]).some(p=>p&&p.uid!==cur.uid&&nameKey(p)===k)?`「${k}」はもうあります。このまま戻ると、後ろに（2）が付きます`:"";return t?<div data-name-warn="1" style={{fontSize:12,color:"#C62828",fontWeight:700,marginTop:4,lineHeight:1.4}}>⚠ {t}</div>:null;})()}</div>
      {isKukaku?<div style={{flex:1,fontSize:12,color:"#888",alignSelf:"flex-end",paddingBottom:8,lineHeight:1.4}}>黒板の日付は、撮った日が自動で入ります</div>:<div style={{flex:1}}><label style={S.lb}>日付（既定・工程ごとに📅で上書き可）</label><input type="date" style={S.inp} value={cur.date||""} onChange={e=>setCur(p=>({...p,date:e.target.value}))}/></div>}</div></div>}
    {kkLostBox}{kkOldBox(false)}{kkStrayBox(false)}
    {isKukaku&&kkComGroups.length>0&&(<div style={{...S.c,background:"#F3F8FF",border:"1px solid #90CAF9"}}>
      <div style={{fontSize:14,fontWeight:800,color:"#0D47A1"}}>この{kkCfg.label}の条件</div>
      <div style={{fontSize:12,color:"#555",margin:"2px 0 4px"}}>1回入れると、関係する項目の黒板に自動で入ります</div>
      {kkComGroups.map(g=>(<div key={g.cat||"_"} style={{marginTop:8}}>
        {g.cat&&<div style={{fontSize:12,fontWeight:700,color:"#1565C0",marginBottom:4}}>{g.cat}</div>}
        <div style={{display:"flex",flexDirection:"column",gap:6}}>
          {g.fields.map(f=>{const raw=cur.measured["k:"+f.k];const v=(raw===undefined||raw===null)?"":String(raw);
            if(f.t==="choice"){const eff=v||f.def||"";return(<div key={f.k} style={{display:"flex",alignItems:"center",gap:6,flexWrap:"wrap"}}><span style={{fontSize:13,fontWeight:700,minWidth:72}}>{f.k}</span>
              {f.o.map(o=>{const on=eff===o;return(<button key={o} onClick={()=>setKkCom(f.k,v===o?"":o)} style={{padding:"7px 12px",borderRadius:14,border:`1.5px solid ${on?"#1565C0":"#ccc"}`,background:on?"#1565C0":"#fff",color:on?"#fff":"#555",fontSize:14,fontWeight:700,cursor:"pointer"}}>{o}</button>);})}
              {!v&&f.def&&<span style={{fontSize:11,color:"#888"}}>（最初の値）</span>}
              {!eff&&<span style={{fontSize:11,color:"#E65100",fontWeight:700}}>未選択</span>}</div>);}
            if(f.t==="text")return(<div key={f.k} style={{display:"flex",alignItems:"flex-start",gap:6}}><span style={{fontSize:13,fontWeight:700,minWidth:72,paddingTop:9}}>{f.k}</span>{textField(f.k,v,(x)=>setKkCom(f.k,x),f.o,undefined,!!curG&&curG.n==="弁"&&f.k==="場所")}</div>);
            return(<div key={f.k} style={{display:"flex",alignItems:"center",gap:6}}><span style={{fontSize:13,fontWeight:700,minWidth:72}}>{f.k}</span>
              <input inputMode="decimal" style={{...S.inp,width:96,textAlign:"right",fontSize:18,fontWeight:700,padding:"7px 8px"}} value={v} onChange={e=>setKkCom(f.k,e.target.value.replace(/[^0-9.\-]/g,""))} placeholder=""/><span style={{fontSize:17,fontWeight:800,color:"#333"}}>{f.u||""}</span></div>);})}
        </div></div>))}
      {mergedSteps.some(s=>(s.spec||[]).some(f=>f.t==="ref")&&((cur.photos&&cur.photos[s.id])||[]).length>0)&&<div style={{fontSize:11,color:"#8D6E00",marginTop:8,lineHeight:1.5}}>※ ここを変えても、撮影済みの写真の黒板は撮った時のままです（PDFの記入欄は新しい値になります）</div>}
    </div>)}
    {alb&&!curG&&albCard("pre")}
    {[...(freeOn?[FREE_STEP]:[]),...mergedSteps].map((step,ix)=>{
      const stepIdx=freeOn?ix-1:ix;   // 上に出した自由記入は −1
      if(stepIdx>=0&&((tabOn&&step.cat!==tabOn)||!inBr(step)))return null;
      const photos=(cur.photos&&cur.photos[step.id])||[];
      const seqBadge=step.free?null:(<span style={{fontSize:12,color:"#777",fontWeight:700,flexShrink:0,background:"#eee",borderRadius:6,padding:"2px 6px"}}>{numIdx.indexOf(stepIdx)+1}/{numIdx.length}</span>);
      const isNext=stepIdx>=0&&stepIdx===vNext;
      const dSt=doneState(step);const many=!!step.many;
      const statusTag=dSt==="done"?(<span style={{fontSize:12,fontWeight:700,color:"#2E7D32",background:"#E8F5E9",borderRadius:10,padding:"2px 8px",flexShrink:0}}>{many?`${photos.length}枚`:"✅ 完了"}</span>)
        :isNext?(<span style={{fontSize:12,fontWeight:700,color:"#fff",background:"#1565C0",borderRadius:10,padding:"2px 8px",flexShrink:0}}>▶ 次はここ</span>)
        :dSt==="partial"?(<span style={{fontSize:12,fontWeight:700,color:"#E65100",background:"#FFF3E0",borderRadius:10,padding:"2px 8px",flexShrink:0}}>⏳ 途中</span>)
        :step.opt&&!step.free?(<span style={{fontSize:11,fontWeight:700,color:"#777",background:"#eee",borderRadius:10,padding:"2px 8px",flexShrink:0}}>必要な時だけ</span>):null;
      const cardFrame=isNext?{border:"2.5px solid #1565C0",boxShadow:"0 0 0 3px #E3F2FD"}:{};
      const bigCam=(done)=>(<button onClick={()=>takePhoto(step.id)} style={{width:"100%",marginTop:10,padding:"14px",fontSize:17,fontWeight:700,borderRadius:12,border:done?"2px solid #A5D6A7":"none",background:done?"#fff":"#1565C0",color:done?"#2E7D32":"#fff",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>{done?(many?`📷 もう1枚撮る（${photos.length}枚 撮影済）`:`📷 追加で撮る（${photos.length}枚 撮影済）`):"📷 撮影する"}</button>);
      if(step.photoOnly){
        const done=photos.length>0;
        const kkHdr=(!tabOn&&!brS&&step.kk&&step.cat&&stepIdx>=0&&(stepIdx===0||(mergedSteps[stepIdx-1].cat||"")!==step.cat))?(<div style={{margin:"16px 4px 6px",fontSize:14,fontWeight:800,color:"#0D47A1",borderBottom:"2px solid #90CAF9",paddingBottom:3}}>■ {step.cat}</div>):null;
        const card=(<div key={step.id} id={stepIdx<0?"freecard":`stepcard-${stepIdx}`} {...(step.free?{"data-freecard":"1"}:{})} style={{...S.c,padding:"12px 14px",background:done?"#F1F8E9":isNext?"#F5F9FF":"#FAFAF5",borderLeft:`5px solid ${done?"#2E7D32":isNext?"#1565C0":"#FFB74D"}`,scrollMarginTop:90,...cardFrame}}>
          {step.kk?(<div>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              {seqBadge}
              <span style={{fontSize:16,fontWeight:800,flex:1,lineHeight:1.3,color:done?"#2E7D32":"#222"}}>{manyTitle(step)}</span>
              {statusTag}{step.free&&<button data-freeshot="1" onClick={()=>takePhoto(step.id)} style={{flexShrink:0,padding:"7px 11px",borderRadius:10,border:"none",background:"#1565C0",color:"#fff",fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>📷 すぐ撮る</button>}</div>
            <div style={{display:"flex",alignItems:"center",gap:8,marginTop:4}}>
              <span style={{fontSize:12,color:"#1565C0",fontWeight:600,flex:1,minWidth:0}}>{kkKindLabel(step)||"工事写真"}</span>
              {many&&planOf.has("m:"+step.id)&&<span data-plan-n={planOf.get("m:"+step.id)} style={{fontSize:12,fontWeight:700,flexShrink:0,color:photos.length>=planOf.get("m:"+step.id)?"#2E7D32":"#8D6E00"}}>計画 {planOf.get("m:"+step.id)}</span>}
              {done&&<span style={{fontSize:12,color:"#1565C0",flexShrink:0}}>📅 {kkShotDays(photos,step,cur)}</span>}</div>
            {step.hint&&<div style={{fontSize:12,color:"#6D4C41",background:"#FFF8E1",borderRadius:6,padding:"4px 8px",marginTop:5,lineHeight:1.5}}>{step.hint}</div>}
            {step.free&&freeBlank(cur)>0&&<button data-free-write="1" onClick={()=>openShot(step.id,freePhotos(cur).find(x=>!freeVal(x,"内容")))} style={{display:"block",width:"100%",boxSizing:"border-box",marginTop:6,padding:"9px 10px",borderRadius:10,border:"1.5px solid #E65100",background:"#FFF3E0",color:"#E65100",fontSize:14,fontWeight:700,cursor:"pointer",textAlign:"left",fontFamily:"inherit"}}>⚠ 内容がまだの写真 {freeBlank(cur)}枚　▶ 書く</button>}
          </div>):(<div data-stephead="1" style={{display:"flex",alignItems:"center",gap:"4px 8px",flexWrap:"wrap"}}>
            {seqBadge}
            <span style={{fontSize:15,fontWeight:700,flex:"1 1 7.5em",color:done?"#2E7D32":"#222"}}>{step.name}<span style={{fontSize:12,color:"#999",marginLeft:6,fontWeight:500}}>施工状況</span></span>
            {statusTag}
            {(()=>{const sd=(cur.dates||{})[step.id]||"";return(<label style={{display:"flex",alignItems:"center",gap:2,fontSize:12,color:sd?"#1565C0":"#999",flexShrink:0,marginLeft:"auto"}}>📅<input type="date" value={sd||cur.date||""} onChange={e=>setCur(p=>({...p,dates:{...(p.dates||{}),[step.id]:e.target.value}}))} style={{border:"none",background:"transparent",fontSize:12,color:"inherit",padding:0,width:112}}/></label>);})()}
            </div>)}
          {(()=>{const spec=specOf(step);if(!spec||spec.length===0)return null;return renderFields(spec,(k)=>(many?manyOf(step):cur.measured)[`${step.id}_f_${k}`]||"",many?(k,v)=>setManyVal(step,k,v):(k,v)=>setCur(p=>({...p,measured:{...p.measured,[`${step.id}_f_${k}`]:v}})),{big:!!step.kk,sid:step.id,wide:!!curG});})()}
          {many&&(()=>{const need=(stepSpec(step)||[]).filter(f=>(f.t==="num"||f.t==="text"||f.t==="choice")&&!f.opt);if(!need.length)return null;const em=need.filter(f=>!String(manyOf(step)[`${step.id}_f_${f.k}`]||"").trim()).map(f=>f.k);
            if(step.free){const t=String(manyOf(step)[`${step.id}_f_内容`]||"");return t.length>50?<div style={{fontSize:12,color:"#E65100",fontWeight:700,marginTop:6}}>長いので、黒板では途中で切れることがあります（PDFの記入欄には全部入ります）</div>:null;}
            return em.length===need.length?(done?null:<div style={{fontSize:12,color:"#1565C0",fontWeight:600,marginTop:6}}>先に入れてから撮ると、黒板に入ります</div>):em.length?(<div style={{fontSize:12,color:"#E65100",fontWeight:700,marginTop:6}}>まだ空：{em.join("・")}</div>):null;})()}
          {step.kk&&!many&&(()=>{const em=kkEmptyNums(step,cur.measured);if(!em.length)return null;return done?(<div style={{fontSize:12,color:"#E65100",fontWeight:700,marginTop:6}}>⚠ 数字が空です：{em.join("・")}（撮った写真の黒板には入っていません）</div>):(<div style={{fontSize:12,color:"#1565C0",fontWeight:600,marginTop:6}}>先に数字を入れてから撮ると、黒板に入ります</div>);})()}
          {step.kk&&(()=>{const refs=(stepSpec(step)||[]).filter(f=>f.t==="ref");if(!refs.length)return null;const g=kkCommonGet(kkCfg,cur);const have=refs.filter(f=>g(f.k)),miss=refs.filter(f=>!g(f.k));
            return(<div style={{marginTop:6,fontSize:12,lineHeight:1.5}}>
              {have.length>0&&<div style={{color:"#1565C0",fontWeight:600}}>{have.map(f=>`${f.k} ${g(f.k)}`).join("　")}<span style={{color:"#888",fontWeight:400,marginLeft:4}}>（{kkCfg.label}の条件から自動）</span></div>}
              {miss.filter(f=>kkDeclared.has(f.k)).length>0&&<div style={{color:"#E65100",fontWeight:700}}>⚠ {kkCfg.label}の条件が空です：{miss.filter(f=>kkDeclared.has(f.k)).map(f=>f.k).join("・")}（上の「この{kkCfg.label}の条件」で入れると黒板に入ります）</div>}
              {miss.filter(f=>!kkDeclared.has(f.k)).length>0&&<div style={{color:"#C62828",fontWeight:700}}>⚠ リストに「#共通」の行が無い欄：{miss.filter(f=>!kkDeclared.has(f.k)).map(f=>f.k).join("・")}（画面の上の赤い枠を見てください）</div>}
            </div>);})()}
          {step.kk&&(()=>{const pa=kkPartnerOf.get(step.id);if(!pa)return null;const pp=(cur.photos&&cur.photos[pa.id])||[];
            if(!pp.length)return(<div style={{fontSize:12,color:"#888",marginTop:6}}>{pa.cat}の「{pa.title||pa.name}」は、まだ撮っていません</div>);
            const ph=pp[pp.length-1];
            return(<div style={{display:"flex",alignItems:"center",gap:8,marginTop:8,padding:6,background:"#FFF8E1",borderRadius:8,border:"1px solid #FFE082"}}>
              <img src={ph.data} onClick={()=>setViewPhoto(ph.data)} style={{width:76,height:57,objectFit:"cover",borderRadius:6,border:"1px solid #ddd",cursor:"pointer",flexShrink:0}}/>
              <span style={{fontSize:12,color:"#8D6E00",fontWeight:700,lineHeight:1.4}}>{pa.cat}の写真。同じ場所・同じ向きで撮ると、見開きで比べやすい</span></div>);})()}
          {step.kk&&kkPairedIds.has(step.id)&&photos.length>1&&<div style={{fontSize:11,color:"#8D6E00",marginTop:6}}>見開きには、最後に撮った1枚が入ります（ほかの写真は後ろのページ）</div>}
          {bigCam(done)}
          {done&&many&&(<div style={{display:"flex",flexDirection:"column",gap:6,marginTop:8}}>
            {photos.map((ph,pi)=>{const kv=(Array.isArray(ph.kv)?ph.kv:[]).filter(([k])=>!(stepSpec(step)||[]).some(f=>f.t==="auto"&&f.k===k));return(<div key={ph.id||pi} data-many="1" style={{display:"flex",alignItems:"center",gap:8,background:"#fff",border:"1px solid #e0e0e0",borderRadius:8,padding:5}}>
              <img src={ph.data} onClick={()=>openShot(step.id,ph)} style={{width:60,height:46,objectFit:"cover",borderRadius:6,border:"1px solid #ddd",cursor:"pointer",flexShrink:0}}/>
              <span onClick={()=>openShot(step.id,ph)} style={{flex:1,minWidth:0,fontSize:13,fontWeight:700,color:"#333",lineHeight:1.4,cursor:"pointer",wordBreak:"break-all"}}>{kv.length?kv.map(([k,v])=>`${k} ${v}`).join("　"):step.free?null:<span style={{color:"#999",fontWeight:500}}>（記入なし）</span>}{step.free&&!freeVal(ph,"内容")&&<span style={{color:"#E65100",display:"block"}}>内容がまだ。タップして書く</span>}<span style={{display:"block",fontSize:11,color:"#888",fontWeight:500}}>{kkShotDays([ph],step,cur)} {ph.time||""}</span></span>
              <button onClick={()=>delPhoto(step.id,pi)} style={{flexShrink:0,width:28,height:28,borderRadius:14,background:"#fff",color:"#C62828",border:"1px solid #EF9A9A",fontSize:14,fontWeight:700,cursor:"pointer"}}>×</button></div>);})}</div>)}
          {done&&!many&&(<div style={{display:"flex",gap:6,marginTop:8,flexWrap:"wrap"}}>
            {photos.map((ph,pi)=>(<div key={pi} style={{position:"relative"}}>
              <img src={ph.data} onClick={()=>{if(curG)openShot(step.id,ph);else if(step.kk)setViewPhoto(ph.data);else{setPhMoveOpen(false);setPhAct({sid:step.id,ph});}}} style={{width:56,height:56,objectFit:"cover",borderRadius:8,border:"1px solid #ddd",cursor:"pointer"}}/>{!step.kk&&pi===0&&photos.length>1&&<span style={{position:"absolute",left:3,bottom:3,background:"rgba(13,71,161,0.9)",color:"#fff",fontSize:9,fontWeight:800,padding:"1px 4px",borderRadius:4,pointerEvents:"none"}}>PDF</span>}
              <button onClick={()=>delPhoto(step.id,pi)} style={{position:"absolute",top:-6,right:-6,width:20,height:20,borderRadius:10,background:"#C62828",color:"#fff",border:"none",fontSize:12,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>×</button></div>))}</div>)}
          {done&&!many&&bdNote(step,photos)}
        </div>);
        return kkHdr?(<Fragment key={step.id}>{kkHdr}{card}</Fragment>):card;
      }
      const tM=step.tKey?calcT(step,cur.measured):null;const tD=step.tKey&&design[step.tKey]?Number(design[step.tKey]):null;
      const tErr=tM!==null&&tD!==null?tM-tD:null;const tJ=tErr!==null?judge(tErr,step.tKey):null;
      const zoneInfo=(()=>{
        if(!step.tKey)return null;
        const zoneOf=(s2)=>!s2.tKey?null:s2.name.includes("路盤")?"B":(s2.name.includes("発生土")||s2.name.includes("砂埋戻し"))?"A":null;
        const zk=zoneOf(step);if(!zk)return null;
        const zsteps=steps.filter(s2=>zoneOf(s2)===zk);
        const idx=zsteps.indexOf(step);
        const isLast=idx===zsteps.length-1;const remainLayers=zsteps.length-1-idx;
        const hMraw=cur.measured[`${step.id}_H`];
        if(hMraw===undefined||hMraw==="")return{zk,isLast,cum:null};
        const hM=Number(hMraw);const hD=calcDesignH(step.id);
        let cum;
        if(zk==="A"){cum=Math.round(hD-hM);}
        else{
          const aSteps=steps.filter(s2=>zoneOf(s2)==="A");const lastA=aSteps[aSteps.length-1];
          const baseRaw=lastA?cur.measured[`${lastA.id}_H`]:undefined;
          const sumB=zsteps.slice(0,idx+1).reduce((a,s2)=>a+(Number(design[s2.tKey])||0),0);
          cum=(baseRaw!==undefined&&baseRaw!=="")?Math.round((Number(baseRaw)-hM)-sumB):Math.round(hD-hM);
        }
        const taNeed=surfaceType==="asphalt"?(Number(design.ta)||40):0;
        const need=zk==="A"?steps.filter(s2=>zoneOf(s2)==="B").reduce((a,s2)=>a+(Number(design[s2.tKey])||0),0)+taNeed:taNeed;
        const nextId=idx>=0&&idx<zsteps.length-1?zsteps[idx+1].id:null;
        return{zk,isLast,remainLayers,cum,hM,need,nextId};
      })();
      const dState=dSt;
      return(<div key={step.id} id={`stepcard-${stepIdx}`} style={{...S.c,borderLeft:`5px solid ${isNext?"#1565C0":stCol(dState)}`,background:dState==="done"?"#F1F8E9":isNext?"#F5F9FF":S.c.background,scrollMarginTop:90,...cardFrame}}>
        <div data-stephead="2" style={{display:"flex",alignItems:"center",gap:"4px 8px",flexWrap:"wrap",marginBottom:8}}>
          {seqBadge}
          <span style={S.sn}>{step.id}</span><span style={{fontSize:15,fontWeight:700,flex:"1 1 7.5em"}}>{step.name}<span style={{fontSize:12,color:"#999",marginLeft:6,fontWeight:500}}>出来形管理</span>{dState==="partial"&&<span style={{fontSize:12,color:"#E65100",marginLeft:6}}>{photos.length>0?"（数値未入力）":"（写真未撮影）"}</span>}</span>
          {statusTag}
          {(()=>{const sd=(cur.dates||{})[step.id]||"";return(<label style={{display:"flex",alignItems:"center",gap:2,fontSize:12,color:sd?"#1565C0":"#999",flexShrink:0,marginLeft:"auto"}}>📅<input type="date" value={sd||cur.date||""} onChange={e=>setCur(p=>({...p,dates:{...(p.dates||{}),[step.id]:e.target.value}}))} style={{border:"none",background:"transparent",fontSize:12,color:"inherit",padding:0,width:112}}/></label>);})()}
          </div>
        {step.inputs.map(f=>{
          const d=dv(f,step.id);const key=`${step.id}_${f}`;const mv=cur.measured[key]??"";
          const err=d!==null&&mv!==""?Number(mv)-Number(d):null;const j=err!==null?judge(err,f):null;
          return(<div key={f} style={S.er}>
            <div style={{flex:1.2}}><span style={{fontSize:16,fontWeight:700}}>{fl(f)}</span><div style={{fontSize:12,color:"#1565C0",fontWeight:600}}>{d!==null?Math.round(d):"—"}<span style={{fontSize:12,color:"#999",marginLeft:4}}>({crit(f)})</span>{f==="H"&&step.id!==1&&!(step.tKey==="t0")&&(()=>{const k=surfaceRefKind(steps.find(x=>x.id===step.id)||step,steps);if(k==="ta")return(<span style={{fontSize:11,color:"#1565C0",marginLeft:4,fontWeight:700}}>＝舗装厚</span>);if(k==="ta+roban")return(<span style={{fontSize:11,color:"#1565C0",marginLeft:4,fontWeight:700}}>＝舗装厚＋路盤</span>);if(k==="handoff")return(<span style={{fontSize:11,color:"#1565C0",marginLeft:4,fontWeight:700}}>＝舗装厚＋路盤全厚</span>);const dmv=measuredD(steps,cur.measured);const sdS=sandStepOf(steps);if(sdS&&step.id===sdS.id)return dmv!==null?(<span style={{fontSize:11,color:"#E65100",marginLeft:4}}>実測D起点</span>):null;const abS=absorbStepOf(steps);if(abS&&step.id===abS.id&&dmv!==null&&Math.round(dmv)!==Math.round(D)){const dd=Math.round(dmv-D);return(<span style={{fontSize:11,color:"#E65100",marginLeft:4}}>Dのズレ{dd>0?"+":""}{dd}をこの層で吸収</span>);}return null;})()}</div>{f==="ta"&&taLabel(step)}</div>
            <div style={{flex:1.3}}><input type="number" inputMode="decimal" style={S.mi} value={mv} placeholder="実測" onChange={e=>{const v=e.target.value;setCur(p=>({...p,measured:applyMeasure(p.measured,key,v,steps)}));}}/></div>
            <div style={{width:48,textAlign:"center",fontSize:14,fontWeight:700,color:err!==null?j==="×"?"#C62828":"inherit":"#ccc"}}>{err!==null?(err>0?`+${err}`:err):"—"}</div>
            <div style={{width:28,textAlign:"center",fontSize:20,fontWeight:800,color:j==="○"?"#2E7D32":j==="×"?"#C62828":"#ddd"}}>{j??"·"}</div></div>);})}
        {aimBox(step)}
        {riskBox(step)}
        {step.tKey&&(<div style={{marginTop:6,padding:"8px 10px",borderRadius:8,background:tJ==="○"?"#E8F5E9":tJ==="×"?"#FFEBEE":"#f5f5f5",display:"flex",alignItems:"center",gap:6,flexWrap:"wrap"}}>
          <div style={{flex:1}}><div style={{fontSize:13,fontWeight:600,color:tJ==="○"?"#2E7D32":tJ==="×"?"#C62828":"#888"}}>{step.tKey}={tM!==null?`${tM}mm`:"—"}</div>
            <div style={{fontSize:12,color:"#999"}}>{prevLbl(step)} / 設計:{tD??"-"}mm</div></div>
          {tErr!==null&&<div style={{fontSize:13,fontWeight:700,color:tJ==="○"?"#2E7D32":"#C62828"}}>{tErr>0?`+${tErr}`:tErr} {tJ}</div>}</div>)}
        {step.inputs.includes("D")&&(<>
          {renderFields([{k:"トルク",t:"choice",o:["60N·m","100N·m","直管"]}],(k)=>cur.measured[`${step.id}_f_${k}`]||"",(k,v)=>setCur(p=>({...p,measured:{...p.measured,[`${step.id}_f_${k}`]:v}})))}
          <div style={{fontSize:12,color:"#888",marginTop:2}}>異形管（継手ボルト）の時だけ60/100。直管はトルク管理なし → 「直管」を選ぶか未選択でOK</div></>)}
        {zoneInfo&&(()=>{
          const z=zoneInfo;const zname=z.zk==="A"?"発生土ゾーン（砂〜発生土）":"砕石ゾーン（路盤）";
          if(z.cum===null)return(<div style={{marginTop:6,padding:"6px 10px",borderRadius:8,background:"#fafafa",fontSize:12,color:"#999"}}>{zname}：Hを入力するとゾーン累計が出ます</div>);
          const a=Math.abs(z.cum);const lvl=a<=15?"ok":a<=30?"warn":"ng";
          const col=lvl==="ok"?"#2E7D32":lvl==="warn"?"#E65100":"#C62828";const bg=lvl==="ok"?"#E8F5E9":lvl==="warn"?"#FFF3E0":"#FFEBEE";
          const tag=lvl==="ok"?"順調":lvl==="warn"?"⚠ 注意":"🔴 要調整";
          const sign=z.cum>0?`+${z.cum}`:`${z.cum}`;
          // 舗装への残り深さは舗装厚の下限（−7）で見る（路盤のHが○でも舗装厚で×になるため）
          const rawDiff=z.hM-z.need;const diff=Math.round(rawDiff*10)/10;const bad=(z.zk==="B"&&z.need>0)?(rawDiff< -(FM.ta.minus??30)||rawDiff>30):Math.abs(rawDiff)>30;
          return(<div style={{marginTop:6,padding:"8px 10px",borderRadius:8,background:bg,border:`1px solid ${col}55`}}>
            <div style={{display:"flex",alignItems:"center",gap:6}}>
              <div style={{flex:1,fontSize:12,fontWeight:700,color:col}}>{zname} 累計 {sign}mm ／ 許容±30</div>
              <div style={{fontSize:12,fontWeight:700,color:col}}>{tag}</div></div>
            {!z.isLast&&(()=>{const nw=z.nextId!==null&&z.nextId!==undefined?winMap[z.nextId]:null;if(!nw||nw.measured!==null)return null;if(riskMap[step.id]&&riskMap[step.id].target===z.nextId)return null;const tight=nw.ok&&nw.tight;
              return(<div style={{fontSize:12,color:!nw.ok?"#C62828":tight?"#E65100":"#555",marginTop:3,fontWeight:!nw.ok||tight?700:400}}>{nw.ok?`次の「${stepLabel(z.nextId)}」の狙いH：${fmtWin(nw.lo,nw.hi)}${tight?`（余裕${Math.max(0,nw.room)}mm）`:""}`:`次の「${stepLabel(z.nextId)}」は、どう仕上げても×が出ます`}</div>);})()}
            {z.isLast&&<div style={{fontSize:12,color:bad?"#C62828":"#333",marginTop:3,fontWeight:bad?700:400}}>{z.zk==="A"?"砕石ゾーンへ渡す深さ":"舗装への残り深さ"}：実測 {Math.round(z.hM*10)/10} ／ 必要 {z.need}（{diff>0?"+":""}{diff}）{bad&&z.zk==="A"&&(diff<0?" ⚠ このまま進むと路盤が薄くなります":" ⚠ 路盤が厚くなり舗装高が合いません")}{bad&&z.zk==="B"&&(diff<0?" ⚠ 舗装厚が確保できません":" ⚠ 舗装が厚くなります")}</div>}
          </div>);})()}
        {step.extra.map(ex=>{const av=autoExtra(ex,step,steps,cur.measured);const err=av!==null?av-ex.design:null;const j=err!==null?judge(err,ex.key,ex):null;
          const formula=ex.key==="Dm"?"＝このH":"＝実測D①−H";
          return(<div key={ex.key} style={{marginTop:6,padding:"8px 10px",borderRadius:8,border:"1px dashed #1565C0",background:j==="○"?"#E8F5E9":j==="×"?"#FFEBEE":"#fff",display:"flex",alignItems:"center",gap:6}}>
            <div style={{flex:1}}><div style={{fontSize:13,fontWeight:600,color:"#1565C0"}}>{ex.key} {ex.label}<span style={{fontSize:12,color:"#888",marginLeft:4}}>自動{formula}</span></div><div style={{fontSize:12,color:"#888"}}>設計:{ex.design}mm</div></div>
            <div style={{width:90,textAlign:"center",fontSize:16,fontWeight:700,color:av!==null?"#1565C0":"#ccc"}}>{av!==null?`${av}`:"—"}</div> 
            <div style={{width:48,textAlign:"center",fontSize:14,fontWeight:700,color:err!==null?j==="×"?"#C62828":"inherit":"#ccc"}}>{err!==null?(err>0?`+${err}`:err):"—"}</div>
            <div style={{width:28,textAlign:"center",fontSize:18,fontWeight:800,color:j==="○"?"#2E7D32":j==="×"?"#C62828":"#ddd"}}>{j??"·"}</div></div>);})}
        {bigCam(photos.length>0)}
        {photos.length>0&&(<div style={{display:"flex",gap:6,marginTop:8,flexWrap:"wrap"}}>
          {photos.map((ph,pi)=>(<div key={pi} style={{position:"relative"}}>
            <img src={ph.data} onClick={()=>{if(step.kk)setViewPhoto(ph.data);else{setPhMoveOpen(false);setPhAct({sid:step.id,ph});}}} style={{width:64,height:64,objectFit:"cover",borderRadius:8,border:"1px solid #ddd",cursor:"pointer"}}/>{!step.kk&&pi===0&&photos.length>1&&<span style={{position:"absolute",left:3,bottom:3,background:"rgba(13,71,161,0.9)",color:"#fff",fontSize:9,fontWeight:800,padding:"1px 4px",borderRadius:4,pointerEvents:"none"}}>PDF</span>}
            <button onClick={()=>delPhoto(step.id,pi)} style={{position:"absolute",top:-6,right:-6,width:20,height:20,borderRadius:10,background:"#C62828",color:"#fff",border:"none",fontSize:12,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>×</button></div>))}</div>)}
        {bdNote(step,photos)}
      </div>);})}
    {alb&&!curG&&albCard("comp")}
    {isKukaku&&mergedSteps.length===0&&<div style={{...S.c,fontSize:13,color:"#C62828",fontWeight:700}}>撮る項目がありません。工事情報の画面で区分を入れてください。</div>}
    {isKukaku&&(()=>{const ids=new Set([...mergedSteps,FREE_STEP].map(x=>String(x.id)));const n=Object.entries(cur.photos||{}).reduce((a,[k,arr])=>a+(ids.has(String(k))?0:(Array.isArray(arr)?arr.length:0)),0);if(!n)return null;
      return(<div style={{...S.c,background:"#FFF8E1",border:"1px solid #FFCC80",fontSize:12,color:"#8D6E00",lineHeight:1.5}}>この{kkCfg.label}には、リストに無い写真が {n} 枚あります（外した区分・項目の写真、または古い版のアプリで撮った写真）。区分や項目を戻すと出てきます。写真は消えていません。</div>);})()}
    {brS&&!curMany&&<button data-br-all="1" style={{...S.exp,background:"#fff",color:"#555",border:"1px solid #ddd",marginBottom:8}} onClick={()=>{setBrId(null);window.scrollTo({top:0});}}>この{curG.unit||curG.n}の写真を全部見る（ほか{mergedSteps.length-brL.length}項目）</button>}
    {curG&&curG.n==="継手"&&treeOn&&gridFit(mergedSteps)&&<button data-to-grid="1" style={{...S.exp,background:"#F3EBFB",color:"#66309B",border:"1px solid #CE93D8",marginBottom:8}} onClick={()=>{openGrid(progOf(cur,mergedSteps).done?null:cur.uid);window.scrollTo({top:0});}}>継手の表に戻る</button>}
    {curG&&!curMany&&(()=>{const u=curG.unit||curG.n;const nx=pubRecs(curG).find(r=>r.i>editIdx);
      return(<button data-next="1" style={{...S.pri,background:"#fff",color:"#1565C0",border:"2px solid #1565C0",marginBottom:8}} onClick={()=>{if(nx)editPoint(nx.i,brId);else pubAdd(curG,brId);window.scrollTo({top:0});}}>{nx?`▶ 次の${u}（${nx.p.name}）へ`:`＋ 次の${u}（${pubNextName(points,curG)}）を足して開く`}</button>);})()}
    <button style={S.pri} onClick={savePoint}>✓ 一覧に戻る（入力・写真は自動保存済み）</button>
    {curG&&!curMany&&<button data-off="1" style={{...S.sm,display:"block",margin:"14px auto 4px",fontSize:12,color:"#999"}} onClick={()=>{const n=totalPhotos(cur);if(!window.confirm(`「${cur.name}」を一覧とPDFから外しますか？${n?`\n\n写真が${n}枚あります。`:""}\n写真・数字は消えません（一覧の「外した箇所」から戻せます）。`))return;
      const off={...cur,measured:{...(cur.measured||{}),"k:_off":"1"}};setCur(off);setPoints(p=>putCur(p,off));setScreen("list");}}>この{curG.unit||curG.n}を一覧から外す（間違えて足した時）</button>}
    {shotSheet}
    {shotPreview}{busyBox}
    {phAct&&(()=>{const st=stepOf(phAct.sid);const arr=((cur.photos||{})[phAct.sid])||[];const pi=arr.findIndex(x=>samePhoto(x,phAct.ph));const ph=pi>=0?arr[pi]:null;if(!st||!ph)return null;
      const canMove=!!st.photoOnly&&!st.kk;const dests=canMove?mergedSteps.filter(s=>s.photoOnly&&!s.kk&&String(s.id)!==String(st.id)):[];
      const sa=ph.exif&&ph.exif.shotAt;const when=sa?fmtJst(sa):(ph.time||"");
      const mv=(Array.isArray(ph.log)?ph.log:[]).filter(l=>l&&l.op==="move").slice(-1)[0];
      const close=()=>{if(phBusy)return;setPhAct(null);setPhMoveOpen(false);};
      const bS={display:"block",width:"100%",padding:"11px 10px",marginTop:8,borderRadius:10,border:"1px solid #90CAF9",background:"#E3F2FD",color:"#0D47A1",fontSize:15,fontWeight:700,cursor:"pointer",textAlign:"left",boxSizing:"border-box",fontFamily:"inherit"};
      const sub={display:"block",fontSize:12,fontWeight:500,color:"#1565C0",marginTop:2};
      return createPortal(<div data-ph-sheet="1" onClick={close} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.88)",zIndex:9999,display:"flex",flexDirection:"column",WebkitTextSizeAdjust:"100%",fontFamily:'"Helvetica Neue","Hiragino Sans",sans-serif',padding:"calc(10px + env(safe-area-inset-top,0px)) 12px calc(12px + env(safe-area-inset-bottom,0px))",boxSizing:"border-box"}}>
        <div style={{flex:"1 1 auto",minHeight:0,display:"flex",alignItems:"center",justifyContent:"center"}}><img src={ph.data} alt="" style={{maxWidth:"100%",maxHeight:"100%",objectFit:"contain",borderRadius:10}}/></div>
        <div onClick={e=>e.stopPropagation()} style={{flex:"0 0 auto",maxHeight:phMoveOpen?"62vh":"44vh",overflowY:"auto",WebkitOverflowScrolling:"touch",background:"#fff",borderRadius:12,padding:"12px 14px",marginTop:10}}>
          <div style={{fontSize:14,fontWeight:800}}>{cur.name}　{st.photoOnly?st.name:`${st.id}. ${st.name}`}{arr.length>1?`　${pi+1}枚目／${arr.length}枚`:""}</div>
          <div style={{fontSize:12,color:"#666",marginTop:2,lineHeight:1.5}}>撮影 {when}{pi===0&&arr.length>1?"　★PDFにはこの写真が載ります":""}{mv?`　（「${stepNameOf(mv.from)}」から移した写真）`:""}</div>
          {phBusy?(<div style={{fontSize:15,fontWeight:700,color:"#1565C0",padding:"14px 0"}}>{phBusy}</div>):(<>
            {pi>0&&<button style={bS} onClick={()=>makeFirst(st.id,ph)}>この写真を1枚目にする<span style={sub}>PDFには各項目の1枚目が載ります</span></button>}
            {!phMoveOpen&&(()=>{const d=diffOf(ctxOf(cur),cur,st,ph);const t=d?d.map(bdText):[];return(<button data-redo="1" style={{...bS,...(d?{background:"#FFF3E0",border:"1px solid #FFB74D",color:"#BF360C"}:{})}} onClick={()=>askRedo([{uid:cur.uid,sid:st.id,ph}],t.join("\n"))}>今の数字で黒板を作り直す<span style={{...sub,...(d?{color:"#BF360C"}:{})}}>{d?t.map(x=><span key={x} style={{display:"block"}}>⚠ {x}</span>):"元写真から作ります。前の写真はゴミ箱に残ります"}</span></button>);})()}
            {canMove&&!phMoveOpen&&<button style={bS} onClick={()=>setPhMoveOpen(true)}>別の項目へ移す<span style={sub}>黒板は移した先の項目で作り直します（元写真から）</span></button>}
            {canMove&&phMoveOpen&&(<div style={{marginTop:10}}>
              <div style={{fontSize:13,fontWeight:700,color:"#333"}}>どの項目へ移しますか</div>
              {dests.map(d=>{const n=(((cur.photos||{})[d.id])||[]).length;return(<button key={d.id} onClick={()=>movePhoto(st.id,ph,d.id)} style={{...bS,display:"flex",alignItems:"center",gap:8,background:"#fff",border:"1px solid #ddd",color:"#222",marginTop:6}}><span style={{flex:1}}>{d.name}</span><span style={{fontSize:12,color:n?"#2E7D32":"#999",fontWeight:600}}>{n?`${n}枚`:"未撮影"}</span></button>);})}
              {dests.length===0&&<div style={{fontSize:12,color:"#888",marginTop:4}}>移せる項目がありません（工程リストで項目を足してください）</div>}
            </div>)}
            <button style={{...bS,background:"#f5f5f5",border:"1px solid #ddd",color:"#555",textAlign:"center"}} onClick={close}>閉じる</button>
          </>)}
        </div>
      </div>,document.body);})()}
    {viewPhoto&&(<div onClick={()=>setViewPhoto(null)} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.85)",zIndex:9999,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
      <img src={viewPhoto} style={{maxWidth:"100%",maxHeight:"90vh",borderRadius:12}}/></div>)}
  </div>);}

  // ═══ 施工計画書の写真管理（v2.7.0） ═══
  if(screen==="plan"){
    const save=(rs)=>setHeader(h=>{const n={...h},x=planText(rs);if(x)n.plan=x;else delete n.plan;return n;});
    const putRow=(i,o)=>save(planL.map((r,j)=>j===i?{...r,...o}:r));
    const inP=planParse(planIn);const open=planOpen||!planL.length;
    const keys=(l)=>{const c=new Map();return l.map(r=>{const k=PN(r.a)+"/"+PN(r.b),i=c.get(k)||0;c.set(k,i+1);return k+"#"+i;});};   // 同じ名前の行（通水試験の本管と各戸など）は、何番目かで見分ける
    const use=()=>{const kO=keys(planL),kN=keys(inP.rows);save(inP.rows.map((r,i)=>{const j=kO.indexOf(kN[i]);return{...r,k:j>=0?planL[j].k:""};}));setPlanIn("");setPlanOpen(false);setPlanEd(false);setToast(`${inP.rows.length}行を入れました`);setTimeout(()=>setToast(""),2500);window.scrollTo({top:0});};
    const addItem=(r)=>{if(r.at&&r.at.t==="add"){const n=r.at.n,g=pubMeta(n);if(!window.confirm(`「${g.many?PUB_MANY_NAME:g.t}」の項目は、まだこの工事のリストに入っていません。\n市の仕様書の項目を足しますか？\n\n今までの写真・数字は変わりません。`))return;setCheckItems(p=>[...(p||[]),...PUB_LINES.filter(x=>(pubLine(x)||{}).g===n&&!(p||[]).includes(x))]);setToast("足しました");setTimeout(()=>setToast(""),2500);return;}
      const line=`#写真 随時｜その他｜${planSafe(r.a)}｜${planSafe(r.b)||"状況"}｛場所 文字 任意｝`;setCheckItems(p=>(p||[]).includes(line)?p:[...(p||[]),line]);setToast("「1枚ずつの写真」の「その他」に足しました");setTimeout(()=>setToast(""),2800);};
    const ctx=planCtx(),M=ctx.gs.find(g=>g.many);const col=(x)=>x.ok?"#2E7D32":x.ok===false?(x.got||x.mid?"#E65100":"#90A4AE"):"#90A4AE";
    const dif=[...new Set(planT.filter(x=>x.n!==null&&x.pts>0&&x.n!==x.pts).map(x=>x.n))];   // 測点ごとの行の計画の数と、アプリの測点の数の違い
    const steps1=[...new Set(ctx.main.map(s=>s.name))];const ib={...S.inp,padding:"7px 8px",fontSize:14,minWidth:0};
    return(<div style={{...S.w,zoom:fontScale}}>
      <div style={S.top}><button style={S.bk} onClick={()=>{setScreen("list");}}>← 戻る</button><span style={S.bg}>施工計画書の写真管理</span></div>
      {planL.length>0&&<div data-plan-sum={`${planSum.ok}/${planSum.n}`} style={{...S.c,background:"#F3F8FF",border:"1px solid #90CAF9",fontSize:13,color:"#333",lineHeight:1.55}}><b style={{fontSize:15,color:planSum.n>0&&planSum.ok===planSum.n?"#2E7D32":"#0D47A1"}}>計画の数にそろった {planSum.ok}/{planSum.n}</b><br/>行をタップすると、撮る所へ行きます。数は「撮った／計画」です。{dif.length>0&&<div data-plan-diff={dif.join("・")} style={{color:"#BF360C",fontWeight:700,marginTop:3}}>⚠ 測点の数が、計画は{dif.join("・")}、アプリは{mainPts.length}です</div>}</div>}
      {open&&<div data-plan-paste="1" style={S.c}><div style={S.ch}>計画書の表を貼り付ける</div>
        <div style={{fontSize:13,color:"#555",lineHeight:1.6,marginBottom:8}}>施工計画書のエクセルで「写真管理」の表をコピーして、下に貼り付けてください。計画書と同じ並びで、撮った数が出ます。<br/><b>シートを全部選んでコピーしてもOK</b>（写真管理の表だけを読みます）。PCで1回入れれば、スマホにも出ます。</div>
        <textarea aria-label="計画書の表" style={{...S.inp,width:"100%",minHeight:92,fontSize:13,fontFamily:"inherit",boxSizing:"border-box"}} value={planIn} placeholder={"工種\t撮影項目\t対象数量\t単位\t撮影頻度\t撮影数\t撮影地点"} onChange={e=>setPlanIn(e.target.value)}/>
        {inP.err&&<div data-plan-err={inP.err} style={{fontSize:13,color:"#C62828",fontWeight:700,marginTop:6,lineHeight:1.5}}>{inP.err==="head"?"「工種」と「撮影項目」の見出しの行が見つかりません。エクセルの表を、見出しの行も入れてコピーしてください（PDFからのコピーは読めません）":"読める行がありませんでした"}</div>}
        {inP.rows.length>0&&<><div data-plan-read={inP.rows.length} style={{fontSize:13,fontWeight:700,color:"#2E7D32",margin:"8px 0 4px"}}>{inP.rows.length}行 読めました</div>
          <div style={{maxHeight:190,overflowY:"auto",border:"1px solid #eee",borderRadius:8,padding:"4px 8px",fontSize:12.5,lineHeight:1.7}}>{inP.rows.map((r,i)=><div key={i} style={{display:"flex",gap:8}}><span style={{flex:1,minWidth:0}}>{r.a}　{r.b}</span><span style={{fontWeight:700}}>{r.n||"—"}</span></div>)}</div>
          <button data-plan-use="1" style={{...S.pri,marginTop:8}} onClick={use}>この表を使う（{inP.rows.length}行）</button></>}
        {planL.length>0&&<button style={{...S.sm,display:"block",margin:"10px auto 0",fontSize:13,color:"#777"}} onClick={()=>{setPlanOpen(false);setPlanIn("");}}>やめる</button>}</div>}
      {planL.length>0&&<div style={S.c}>
        {planT.map((x,i)=>{const at=x.at&&x.at.t==="add"?null:x.at,off=at&&at.t==="off";const st=!at?"no":off?"off":x.ok?"ok":x.ok===false?"ng":"free";const names=x.miss.map(m=>m.t+(m.part?"（途中）":""));
          const head=(<span style={{flex:1,minWidth:0}}><span style={{fontSize:14.5,fontWeight:700,color:"#222",lineHeight:1.4}}>{x.a}{x.b?`　${x.b}`:""}</span>
            {(x.f||x.p)&&<span style={{display:"block",fontSize:12,color:"#888",lineHeight:1.4}}>{[x.f,x.p].filter(Boolean).join("・")}</span>}</span>);
          return(<div key={i} data-plan-row={i} data-plan-st={st} style={{padding:"9px 0",borderBottom:"1px solid #eee"}}>
            <div onClick={planEd||!at||off?undefined:()=>planGo(x)} style={{display:"flex",alignItems:"center",gap:8,cursor:planEd||!at||off?"default":"pointer"}}>{head}
              {planEd?<><input aria-label={`${x.a} ${x.b} の計画の数`} inputMode="decimal" style={{...ib,width:58,textAlign:"right",fontWeight:700,fontSize:16}} value={planL[i].n} onChange={e=>putRow(i,{n:e.target.value.normalize("NFKC").replace(/[^0-9.]/g,"")})}/><button aria-label="この行を消す" onClick={()=>{if(window.confirm(`「${x.a}　${x.b}」の行を、この表から消しますか？\n（写真は消えません）`))save(planL.filter((_,j)=>j!==i));}} style={{...S.sm,color:"#C62828",padding:"4px 6px"}}>×</button></>
                :!at?<button data-plan-add={i} onClick={(e)=>{e.stopPropagation();addItem(x);}} style={{...S.camBtn,padding:"7px 9px",fontSize:12.5}}>アプリに足す</button>
                :off?<span style={{fontSize:12,color:"#888",textAlign:"right"}}>別で撮る</span>
                :<span data-plan-v={`${x.got}/${x.goal===null?"":x.goal}`} style={{fontSize:18,fontWeight:800,color:col(x),whiteSpace:"nowrap"}}>{x.ok?"✓ ":""}{x.got}<span style={{fontSize:13}}>{x.goal===null?(at.t==="g"||at.t==="k"?"か所":"枚"):`/${x.goal}`}</span></span>}</div>
            {!planEd&&x.ok===false&&names.length>0&&(x.got>0||x.mid>0)&&<div style={{fontSize:12,color:"#E65100",lineHeight:1.45,marginTop:2}}>まだ：{fewNames(names,5)}</div>}
            {!planEd&&!at&&<div style={{fontSize:12,color:"#8D6E00",lineHeight:1.45,marginTop:2}}>{x.at?`「${pubMeta(x.at.n).many?PUB_MANY_NAME:pubMeta(x.at.n).t}」の項目が、まだリストにありません`:"アプリに同じ項目がありません"}</div>}
            {planEd&&<select aria-label={`${x.a} ${x.b} を数える所`} style={{...ib,width:"100%",marginTop:5,fontSize:13}} value={planL[i].k} onChange={e=>putRow(i,{k:e.target.value})}>
              <option value="">自動（{!at?"項目なし":off?"別で撮る":at.t==="al"?(at.phase==="pre"?"着手前":"完成"):at.t==="pt"?`測点の ${at.steps.map(s=>s.name).join("・")}`:at.t==="m"||at.t==="pin"?`${at.steps[0].kind||at.steps[0].cat} ${at.steps[0].title}`:at.t==="g"?`${at.g.n}の箇所`:`${at.g.n}：${fewNames(at.steps.map(s=>s.title||s.name),2)}`}）</option>
              <option value="off">別で撮る（数えない）</option><option value="al:pre">着手前（測点ごと）</option><option value="al:comp">完成（測点ごと）</option>
              {ctx.gs.some(g=>!g.many)&&<optgroup label="箇所ごと">{ctx.gs.filter(g=>!g.many).map(g=><option key={g.n} value={"g:"+g.n}>{g.n}</option>)}</optgroup>}
              {M&&<optgroup label="1枚ずつ">{M.steps.filter(s=>!s.free).map(s=><option key={s.id} value={"m:"+s.id}>{s.kind||s.cat}　{s.title||s.name}</option>)}</optgroup>}
              {steps1.length>0&&<optgroup label="測点の工程">{steps1.map(n=><option key={n} value={"pt:"+n}>{n}</option>)}</optgroup>}</select>}
          </div>);})}
        {planEd&&<div data-plan-new="1" style={{display:"flex",gap:6,marginTop:10,alignItems:"center"}}>
          <input aria-label="足す行の工種" placeholder="工種" style={{...ib,flex:"1 1 0"}} value={planNew.a||""} onChange={e=>setPlanNew(v=>({...v,a:e.target.value}))}/>
          <input aria-label="足す行の撮影項目" placeholder="撮影項目" style={{...ib,flex:"1.4 1 0"}} value={planNew.b||""} onChange={e=>setPlanNew(v=>({...v,b:e.target.value}))}/>
          <input aria-label="足す行の数" placeholder="数" inputMode="decimal" style={{...ib,width:44,flexShrink:0,textAlign:"right"}} value={planNew.n||""} onChange={e=>setPlanNew(v=>({...v,n:e.target.value.normalize("NFKC").replace(/[^0-9.]/g,"")}))}/>
          <button disabled={!planClean(planNew.a)} onClick={()=>{save([...planL,{a:planNew.a,b:planNew.b,n:planNew.n}]);setPlanNew({});}} style={{...S.camBtn,padding:"8px 9px",fontSize:13,...(planClean(planNew.a)?{}:{color:"#B0BEC5",borderColor:"#CFD8DC"})}}>足す</button></div>}
      </div>}
      {planL.length>0&&!open&&<div style={{display:"flex",gap:8}}>
        <button data-plan-ed="1" style={{...S.exp,flex:1,background:planEd?"#1565C0":"#E3F2FD",color:planEd?"#fff":"#1565C0",border:"1px solid #90CAF9"}} onClick={()=>setPlanEd(v=>!v)}>{planEd?"直し終わり":"数・数える所を直す"}</button>
        {!planEd&&<button data-plan-re="1" style={{...S.exp,flex:1,background:"#fff",color:"#555",border:"1px solid #ddd"}} onClick={()=>{setPlanOpen(true);window.scrollTo({top:0});}}>表を貼り直す</button>}</div>}
      {toast&&<div style={S.to}>{toast}</div>}
    </div>);
  }

  // ═══ 数量のまとめ（v2.4.0） ═══
  if(screen==="qty"){
    const T=pubTally(points,pubOn.map(g=>({...g,steps:pubSteps(g),cfg:kkConfig(g.lines)})),steps);
    const qv=(id,w)=>header[`q:${id}:${w}`]||"";const setQ=(id,w,v)=>setHeader(h=>({...h,[`q:${id}:${w}`]:v}));const num=(v)=>v.normalize("NFKC").replace(/[^0-9.\-]/g,"");
    const secs=[...new Set(T.rows.map(r=>r.sec))];const cg={display:"grid",gridTemplateColumns:"minmax(0,1fr) 64px 60px 60px",gap:5,alignItems:"center"};const hd={fontSize:11,fontWeight:700,color:"#666",textAlign:"center",lineHeight:1.2};
    const ip={...S.inp,width:"100%",padding:"6px 4px",fontSize:15,textAlign:"right",fontWeight:700,minWidth:0};const bc=(x)=>x===true?{border:"1.5px solid #66BB6A",background:"#F1F8E9"}:x===false?{border:"1.5px solid #E53935",background:"#FFEBEE"}:{};const cmp=qv("cuts","l").trim()?cutCompare(T.cuts,qv("cuts","l")):null;
    const res=T.rows.map(r=>qtyCheck(r,qv(r.id,"c"),qv(r.id,"t")));const nOk=res.filter(x=>x&&x.ok).length,nNg=res.filter(x=>x&&!x.ok).length;
    return(<div style={{...S.w,zoom:fontScale}}>
      <div style={S.top}><button style={S.bk} onClick={()=>{setScreen("list");window.scrollTo({top:0});}}>← 戻る</button><span style={S.bg}>数量のまとめ</span></div>
      <div style={{...S.c,background:"#F3F8FF",border:"1px solid #90CAF9",fontSize:13,color:"#333",lineHeight:1.6}}>「アプリ」の数は、写真と一緒に入れた数字から出しています。チェックシート（施工情報システムなど）と数量表の数を入れると、違う所が赤で出ます。</div>
      {T.warn.length>0&&<div data-qty-warn="1" style={{...S.c,background:"#FFF3E0",border:"1px solid #FFCC80",fontSize:13,color:"#E65100",fontWeight:700,lineHeight:1.6}}>{T.warn.map((w,i)=><div key={i}>⚠ {w}</div>)}</div>}
      <div style={S.c}>
        <div style={{...cg,marginBottom:4}}><span style={{fontSize:13,fontWeight:700,color:nNg?"#C62828":nOk?"#2E7D32":"#888"}}>{nNg||nOk?`合っている ${nOk}・違う ${nNg}`:""}</span><span style={hd}>アプリ</span><span style={hd}>チェック<br/>シート</span><span style={hd}>数量表</span></div>
        {secs.map(s=>(<div key={s}><div style={{fontSize:13,fontWeight:800,color:"#0D47A1",borderBottom:"2px solid #90CAF9",padding:"8px 0 3px"}}>{s}</div>
          {T.rows.map((r,i)=>{if(r.sec!==s)return null;const c=res[i];return(<div key={r.id} data-q={r.id} style={{padding:"7px 0",borderBottom:"1px solid #eee"}}>
            <div style={cg}><span style={{fontSize:13.5,fontWeight:700,color:"#333",lineHeight:1.35}}>{r.t}</span>
              <span data-qv="1" style={{fontSize:16,fontWeight:800,textAlign:"right",color:r.v===null?"#bbb":"#222",whiteSpace:"nowrap"}}>{r.v===null?"—":Number(r.v.toFixed(r.d)).toLocaleString("ja-JP")}<span style={{fontSize:11,fontWeight:600,color:"#888"}}>{r.v===null?"":r.u}</span></span>
              {r.chk?<input inputMode="decimal" aria-label={`${r.t} チェックシート`} style={{...ip,...bc(c&&c.a)}} value={qv(r.id,"c")} onChange={e=>setQ(r.id,"c",num(e.target.value))}/>:<span style={{textAlign:"center",color:"#ccc"}}>—</span>}
              <input inputMode="decimal" aria-label={`${r.t} 数量表`} style={{...ip,...bc(c&&c.b)}} value={qv(r.id,"t")} onChange={e=>setQ(r.id,"t",num(e.target.value))}/></div>
            {(r.note||c)&&<div style={{display:"flex",justifyContent:"space-between",gap:8,fontSize:12,marginTop:2,lineHeight:1.45}}><span style={{color:"#888",minWidth:0}}>{r.note}</span>{c&&<span data-qr={c.ok?"ok":"ng"} style={{fontWeight:800,color:c.ok?"#2E7D32":"#C62828",flexShrink:0,textAlign:"right"}}>{c.ok?"○":c.msg}</span>}</div>}</div>);})}</div>))}
      </div>
      <div style={S.c}><div style={S.ch}>切管を1本ずつ突合</div>
        <div style={{fontSize:12,color:"#666",lineHeight:1.6,marginBottom:6}}>エクセルで「管番号」と「長さ」の2列を選んでコピーし、下に貼り付けてください（長さは m でも mm でも可）。検尺写真の数字と、管番号ごとに比べます。</div>
        <textarea aria-label="切管の貼り付け" style={{...S.inp,width:"100%",minHeight:84,fontSize:14,fontFamily:"inherit",boxSizing:"border-box"}} value={qv("cuts","l")} placeholder={"3\t1.25\n8\t0.98"} onChange={e=>setQ("cuts","l",e.target.value)}/>
        {cmp&&<div data-cutcmp="1" style={{marginTop:6,fontSize:13,lineHeight:1.7}}><div style={{fontWeight:800,color:cmp.out.length?"#C62828":"#2E7D32"}}>{cmp.n===0?"読める行がありません（管番号と長さを、1行に1本ずつ）":`${cmp.n}本のうち ${cmp.ok}本が合っています${cmp.out.length?"":" ○"}`}</div>{cmp.out.map((x,i)=><div key={i} style={{color:"#C62828"}}>・{x}</div>)}</div>}
        {T.cuts.length>0&&<div style={{marginTop:8,borderTop:"1px solid #eee",paddingTop:6}}>{T.cuts.map((c,i)=><div key={i} style={{fontSize:13,color:"#444",padding:"2px 0"}}>管番号 <b>{c.no||"—"}</b>　{c.kind}　<b>{c.mm===null?"—":(c.mm/1000).toFixed(3)}m</b>{c.from?`　元の管 ${c.from}`:""}<span style={{color:"#999"}}>　{c.date}{c.n>1?`（写真${c.n}枚を1本と数えています）`:""}</span></div>)}</div>}
      </div>
      <button style={{...S.exp,background:"#E3F2FD",color:"#1565C0",border:"1px solid #90CAF9"}} onClick={()=>{const blob=new Blob([qtyCsv(T,header)],{type:"text/csv;charset=utf-8;"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`数量のまとめ_${header.projectName||"data"}.csv`;a.click();setToast("CSV出力完了");setTimeout(()=>setToast(""),3000);}}>CSVで出す（エクセルで開けます）</button>
      {toast&&<div style={S.to}>{toast}</div>}
    </div>);
  }

  // ═══ CHECK（撮影チェックリスト） ═══
  const ck0={items:checkItems,set:setCheckItems,kuk:isKukaku,cfg:kkCfg,anch:hasAnchors};
  if(screen==="check"){
    // v2.4.0 公共の工事：この画面で直すリストを選ぶ。ckGrp が無い時＝測点の工程（「#写真」の行は見せずに残す）、ある時＝その種類の項目（区画の工事と同じ直し方）
    const ckGrp=(isPub&&ckG)?(pubGs.find(g=>g.n===ckG)||null):null;
    const pubKind=pipeType==="HPPE"?"HPPE":"DCIP";const pubSee=(x)=>{const o=parseItem(x).only;return!o||o===pubKind;};
    const checkItems=ckGrp?ckGrp.items:isPub?ck0.items.filter(x=>!pubLine(x)):ck0.items;
    const setCheckItems=(v)=>{if(!isPub){ck0.set(v);return;}
      ck0.set(q=>{const all=q||[];
        if(!ckGrp){const main=all.filter(x=>!pubLine(x)),pub=all.filter(pubLine);const nx=typeof v==="function"?v(main):(v||[]);const np=nx.filter(pubLine);return[...nx.filter(x=>!pubLine(x)),...(np.length?np:pub)];}
        const mine=all.map(pubLine).filter(x=>x&&x.g===ckGrp.n).map(x=>x.item);const nx=typeof v==="function"?v(mine.filter(pubSee)):(v||[]);
        const l2=[...nx];let at=null;mine.forEach(x=>{if(pubSee(x)){if(l2.includes(x))at=x;return;}l2.splice(at===null?0:l2.indexOf(at)+1,0,x);at=x;});   // 今の管種では見えない行（〈DCIP〉など）は、元の並びの所に残す
        const lines=l2.map(x=>`#写真 ${ckGrp.n}｜${x}`);const out=[];let put=false;
        all.forEach(x=>{const p=pubLine(x);if(p&&p.g===ckGrp.n){if(!put){put=true;out.push(...lines);}}else out.push(x);});return put?out:[...out,...lines];});};
    const isKukaku=ck0.kuk||!!ckGrp;const kkCfg=ckGrp?{...kkConfig(ckGrp.lines),label:ckGrp.many?"写真":(ckGrp.unit||ckGrp.n)}:ck0.cfg;const hasAnchors=ck0.anch&&!ckGrp;
    const ckCats=ckGrp?[...new Set(checkItems.filter(x=>!kkLine(x)).map(x=>parseItem(x).cat).filter(Boolean))]:[];const ckCat=ckCats.includes(newItemCat)?newItemCat:(ckCats[0]||"");
    const ckTabs=(isPub&&pubGs.length>0)?(<div data-cktabs="1" style={{display:"flex",gap:6,overflowX:"auto",WebkitOverflowScrolling:"touch",padding:"0 4px 10px"}}>
      {[{n:null,l:"測点ごと"},...pubGs.map(g=>({n:g.n,l:g.many?PUB_MANY_NAME:g.n}))].map(x=>{const on=(ckGrp?ckGrp.n:null)===x.n;return(<button key={x.l} onClick={()=>{setCkG(x.n);setNewItemName("");}} style={{flexShrink:0,padding:"8px 12px",borderRadius:16,border:`1.5px solid ${on?"#1565C0":"#ccc"}`,background:on?"#1565C0":"#fff",color:on?"#fff":"#444",fontSize:14,fontWeight:700,cursor:"pointer",whiteSpace:"nowrap"}}>{x.l}</button>);})}</div>):null;
    const delCheckPhoto=(item,idx)=>{const dph=(checkPhotos[item]||[])[idx];if(dph)toTrash([trashOf(dph,{kind:"ck",item})]);setCheckPhotos(p=>{const n={...p};const a=[...(n[item]||[])];a.splice(idx,1);n[item]=a;return n;});};
    const delItem=(item)=>{
      if((checkPhotos[item]||[]).length>0){if(!confirm(`「${item}」の写真はゴミ箱へ移ります（🛟から戻せます）。項目を削除しますか?`))return;}
      toTrash((checkPhotos[item]||[]).map(ph=>trashOf(ph,{kind:"ck",item})));
      setCheckItems(p=>p.filter(x=>x!==item));
      setCheckPhotos(p=>{const n={...p};delete n[item];return n;});
      setCheckNotes(p=>{const n={...p};delete n[item];return n;});
      setCheckDims(p=>{const n={...p};delete n[item];return n;});
    };
    const addItem=()=>{const n0=newItemName.trim();const n=(ckGrp&&n0&&!/[｜|]/.test(n0)&&!kkLine(n0)&&ckCat)?`${ckCat}｜${n0}`:n0;if(!n||checkItems.includes(n))return;if(isKukaku&&!kkLine(n)){const pn=parseItem(n);const say=(m)=>{setToast(m);setTimeout(()=>setToast(""),2500);};
        if(!pn.name){say("工程の名前を入れてください");return;}
        const nm=(x)=>parseItem(x).name.replace(/\|/g,"｜").replace(/\s+/g,"");
        if(checkItems.some(x=>!kkLine(x)&&nm(x)===nm(n))){say("同じ名前の項目があります");return;}
        // 同じ区分の最後の項目の次に入れる（無ければ一番下）
        setCheckItems(p=>{let at=-1;if(pn.cat)p.forEach((x,i)=>{if(!kkLine(x)&&parseItem(x).cat===pn.cat)at=i;});if(at<0)return[...p,n];const q=[...p];q.splice(at+1,0,n);return q;});setNewItemName("");return;}
      setCheckItems(p=>[...p,n]);setNewItemName("");};
    const applyTpl=(tpl)=>{setCheckItems(Array.isArray(tpl.items)?tpl.items:[]);setToast(`「${tpl.name}」を適用`);setTimeout(()=>setToast(""),2000);};
    const resetTpl=()=>{if(!confirm("チェックリストをリセットしますか?（撮影済み写真はゴミ箱へ移ります）"))return;toTrash(Object.entries(checkPhotos||{}).flatMap(([it,a])=>(a||[]).map(ph=>trashOf(ph,{kind:"ck",item:it}))));setCheckItems([]);setCheckPhotos({});setCheckNotes({});setCheckDims({});};
    const saveTpl=async()=>{
      const name=prompt("テンプレート名を入力（全工事で使い回せます）");
      if(!name)return;
      const ok=await sbSaveTemplate(name,ck0.items).catch(()=>false);
      if(ok){setTplLoaded(false);setToast("テンプレート保存済み");}else{setToast("保存失敗（オフライン?）");}
      setTimeout(()=>setToast(""),2500);
    };
    const doneN=checkItems.filter(it=>((checkPhotos[it]||[]).length>0)).length;
    const remainN=checkItems.length-doneN;
    return(<div style={{...S.w,zoom:fontScale}}>
      <input ref={fileRef} type="file" accept="image/*" capture="environment" style={{display:"none"}} onChange={onPhotoTaken}/>
      <div style={S.top}><button style={S.bk} onClick={()=>setScreen(header.projectType==="simple"?"setup":"list")}>← 戻る</button><span style={S.bg}>{ckGrp?`撮影リスト（${ckGrp.many?PUB_MANY_NAME:ckGrp.n}）`:isKukaku?`撮影リスト（${kkCfg.label}ごと）`:hasAnchors?"工程リスト（順序）":"撮影チェックリスト"}</span></div>
      {ckTabs}
      {checkItems.length===0&&!isKukaku?(<>
        {isPub&&pipeType!=="SHIKIRI"&&<button data-pubbase="1" onClick={()=>setCheckItems(pubBase(pipeType,roadType,surfaceType))} style={{...S.c,width:"100%",textAlign:"left",cursor:"pointer",border:"2px solid #1565C0"}}>
          <div style={{fontSize:15,fontWeight:700}}>配水管布設（市の仕様書どおり・{PL[pipeType]}）</div>
          <div style={{fontSize:12,color:"#888",marginTop:4}}>{pubBase(pipeType,roadType,surfaceType).length}項目：床均し・{pipeType==="HPPE"?"配管状況":"管布設状況"}・砕石の敷均しも入っています</div></button>}
        <div style={{fontSize:12,color:"#666",padding:"0 4px",marginBottom:10}}>工事種別テンプレを選ぶと撮影リストが展開されます。撮ると自動で✓が付き、取り忘れが一目で分かります。</div>
        {!tplLoaded?(<div style={{...S.c,textAlign:"center",color:"#888"}}>テンプレート読込中…</div>):(
          templates.length===0?(<div style={{...S.c,textAlign:"center",color:"#888",fontSize:12}}>テンプレートがありません。<br/>SupabaseでSQLを実行してください。<br/>（下の「空のリストで開始」でも使えます）</div>):(
            templates.map(tpl=>(<button key={tpl.id} onClick={()=>applyTpl(tpl)} style={{...S.c,width:"100%",textAlign:"left",cursor:"pointer",border:"1px solid #ddd"}}>
              <div style={{fontSize:15,fontWeight:700}}>{tpl.name}</div>
              <div style={{fontSize:12,color:"#888",marginTop:4}}>{(Array.isArray(tpl.items)?tpl.items:[]).length}項目：{(Array.isArray(tpl.items)?tpl.items:[]).slice(0,5).join(" / ")}{(tpl.items||[]).length>5?" …":""}</div>
            </button>))
          ))}
        {header.projectType!=="simple"&&<div style={{fontSize:11,color:"#E65100",marginBottom:6}}>※公共工事は「@」付きの工程テンプレ（配水管布設）を選ぶと測点画面が一本流れになります</div>}
        <button style={{...S.exp,marginTop:4}} onClick={()=>setCheckItems(["着手前","完了"])}>空のリストで開始（項目は自分で追加）</button>
      </>):(<>
        {ckGrp?(<div style={{...S.c,background:"#E3F2FD",border:"1px solid #90CAF9",fontSize:12,color:"#555",lineHeight:1.6}}>使わない項目は×で外せます（撮った写真は消えません）。▲▼で順番を変えられます。足す時は、下の欄に項目の名前だけ書けば入ります。<br/>数字や文字の欄も付ける時：排水状況｛場所 文字｝｛深さ cm｝</div>
        ):isKukaku?(<div style={{...S.c,background:"#E3F2FD",border:"1px solid #90CAF9"}}>
          <div style={{fontSize:13,fontWeight:700,color:"#1565C0",marginBottom:4}}>この順番で各{kkCfg.label}の画面に並びます</div>
          <div style={{fontSize:12,color:"#555",lineHeight:1.5}}>撮影は各{kkCfg.label}の画面で行います。項目の書き方：区分｜工種｜工程｛数字の欄 単位｝｛名前=固定の文字｝｛@共通の欄｝<br/>例：水道｜止水栓｜検測｛深さ cm｝。「#共通」＝{kkCfg.label}ごとに1回入れる欄（* が最初の値）、「#見開き」＝PDFで左右のページに並べる区分。▲▼で順番を変えられます。使わない項目は×で外してください（「次はここ」が止まらないように）。⚙（#で始まる行）は設定です。</div></div>
        ):hasAnchors?(<div style={{...S.c,background:"#E3F2FD",border:"1px solid #90CAF9"}}>
          <div style={{fontSize:13,fontWeight:700,color:"#1565C0",marginBottom:4}}>この順序で各測点の入力画面に展開されます</div>
          <div style={{fontSize:12,color:"#555"}}>📐＝出来形管理（@で位置指定）／📷＝施工状況。撮影は各測点の画面で行います。項目の追加・削除で順序を調整できます。</div>
          <button onClick={resetTpl} style={{...S.sm,fontSize:12,color:"#C62828",marginTop:6}}>リセット（テンプレ選び直し）</button></div>
        ):(<div style={{...S.c,display:"flex",alignItems:"center",gap:10,background:remainN>0?"#FFF3E0":"#E8F5E9",border:`1px solid ${remainN>0?"#FFCC80":"#A5D6A7"}`}}>
          <span style={{fontSize:22}}>{remainN>0?"📷":"✅"}</span>
          <div style={{flex:1}}>
            <div style={{fontSize:15,fontWeight:700,color:remainN>0?"#E65100":"#2E7D32"}}>{remainN>0?`未撮影 ${remainN}件`:"全項目 撮影済み!"}</div>
            <div style={{fontSize:12,color:"#888"}}>{doneN} / {checkItems.length} 完了</div></div>
          <button onClick={resetTpl} style={{...S.sm,fontSize:12,color:"#C62828"}}>リセット</button></div>)}
        {checkItems.map(item=>{
          const photos=checkPhotos[item]||[];
          const done=photos.length>0;
          if(isKukaku){
            const lk=kkLine(item);const isM=!!lk;const pi=parseItem(item);const sid="p:"+pi.name;
            const nPh=isM?0:(points||[]).reduce((a,pt)=>a+((((pt&&pt.photos)||{})[sid]||[]).length),0);
            const mv=(d)=>setCheckItems(p=>{const i=p.indexOf(item);if(i<0)return p;let j=i+d;while(j>=0&&j<p.length&&kkLine(p[j]))j+=d;if(j<0||j>=p.length)return p;const n=[...p];n.splice(i,1);n.splice(j,0,item);return n;});
            const mvBtn={...S.sm,fontSize:13,color:"#1565C0",padding:"4px 7px"};
            const rm=()=>{if(nPh>0&&!confirm(`「${pi.title}」には撮影済みの写真が${nPh}枚あります。\n項目を外すと一覧に出なくなります（写真は消えません。同じ項目を足すと戻ります）。外しますか？`))return;setCheckItems(p=>p.filter(x=>x!==item));};
            return(<div key={item} style={{...S.c,borderLeft:`4px solid ${isM?(lk.type==="unknown"?"#C62828":"#9E9E9E"):"#FFB74D"}`,padding:"8px 14px",display:"flex",alignItems:"center",gap:6}}>
              <span style={{fontSize:16,width:24,textAlign:"center"}}>{isM?"⚙":"📷"}</span>
              <span style={{fontSize:13,fontWeight:600,flex:1,minWidth:0,color:isM?"#777":"#333"}}>{isM?<>{String(item).trim()}{lk.type==="unknown"&&<span style={{fontSize:11,color:"#C62828",marginLeft:6}}>（読めない設定。×で消せます）</span>}</>:<>{pi.cat&&<span style={{fontSize:11,color:"#1565C0",marginRight:4}}>{kkKindLabel(pi)}</span>}{pi.title}{pi.spec&&<span style={{fontSize:11,color:"#888",marginLeft:4}}>［{pi.spec.map(f=>f.t==="fix"?f.v:f.t==="ref"?`@${f.k}`:`${f.k}${f.u?` ${f.u}`:""}`).join("・")}］</span>}{nPh>0&&<span style={{fontSize:11,color:"#2E7D32",marginLeft:4}}>📷{nPh}</span>}</>}</span>
              {!isM&&<><button onClick={()=>mv(-1)} style={mvBtn} title="上へ">▲</button><button onClick={()=>mv(1)} style={mvBtn} title="下へ">▼</button><button onClick={rm} style={{...S.sm,fontSize:12,color:"#C62828",padding:"4px 6px"}}>×</button></>}
              {isM&&(lk.type!=="mode"||item!==checkItems.find(x=>{const k=kkLine(x);return k&&k.type==="mode";}))&&<button onClick={()=>setCheckItems(p=>p.filter(x=>x!==item))} style={{...S.sm,fontSize:12,color:"#C62828",padding:"4px 6px"}}>×</button>}</div>);
          }
          if(hasAnchors){
            const isA=String(item).trim().startsWith("@");
            return(<div key={item} style={{...S.c,borderLeft:`4px solid ${isA?"#1565C0":"#FFB74D"}`,padding:"8px 14px",display:"flex",alignItems:"center",gap:8}}>
              <span style={{fontSize:16,width:24,textAlign:"center"}}>{isA?"📐":"📷"}</span>
              <span style={{fontSize:13,fontWeight:600,flex:1,color:isA?"#1565C0":"#333"}}>{isA?String(item).trim().slice(1)+"（出来形管理）":item}</span>
              {!isA&&[[-1,"▲","上へ"],[1,"▼","下へ"]].map(([d,t,ti])=>(<button key={t} title={ti} onClick={()=>setCheckItems(p=>{const i=p.indexOf(item);const j=i+d;if(i<0||j<0||j>=p.length)return p;const n=[...p];n.splice(i,1);n.splice(j,0,item);return n;})} style={{...S.sm,fontSize:13,color:"#1565C0",padding:"4px 7px"}}>{t}</button>))}
              <button onClick={()=>delItem(item)} style={{...S.sm,fontSize:12,color:"#C62828",padding:"4px 6px"}}>×</button></div>);
          }
          return(<div key={item} style={{...S.c,borderLeft:`4px solid ${done?"#2E7D32":"#FFB74D"}`,padding:"10px 14px"}}>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <span style={{fontSize:18,width:24,textAlign:"center"}}>{done?"✅":"⬜"}</span>
              <span style={{fontSize:14,fontWeight:600,flex:1,color:done?"#2E7D32":"#333"}}>{itemName(item)}</span>
              <button onClick={()=>takeCheckPhoto(item)} style={S.camBtn}>📷{done?` ${photos.length}`:""}</button>
              <button onClick={()=>delItem(item)} style={{...S.sm,fontSize:12,color:"#C62828",padding:"4px 6px"}}>×</button></div>
            {(()=>{const spec=itemSpec(item);
              if(spec===null)return(<>
            <div style={{display:"flex",gap:6,flexWrap:"wrap",marginTop:8}}>
              {DIM_LABELS.map(l=>{
                const active=(checkDims[item]||{})[l]!==undefined;
                return(<button key={l} onClick={()=>setCheckDims(p=>{const n={...p};const d={...(n[item]||{})};if(d[l]!==undefined)delete d[l];else d[l]="";n[item]=d;return n;})} style={{padding:"5px 12px",borderRadius:14,border:`1.5px solid ${active?"#1565C0":"#ccc"}`,background:active?"#E3F2FD":"#fff",color:active?"#1565C0":"#777",fontSize:12,fontWeight:600,cursor:"pointer"}}>{l}</button>);})}
            </div>
            {DIM_LABELS.some(l=>(checkDims[item]||{})[l]!==undefined)&&(
              <div style={{display:"flex",gap:10,flexWrap:"wrap",marginTop:8,alignItems:"center"}}>
                {DIM_LABELS.filter(l=>(checkDims[item]||{})[l]!==undefined).map(l=>(
                  <div key={l} style={{display:"flex",alignItems:"center",gap:4}}>
                    <span style={{fontSize:13,fontWeight:700,color:"#1565C0"}}>{l}</span>
                    <input inputMode="decimal" style={{...S.inp,width:80,padding:"8px 8px",fontSize:16,textAlign:"right",fontWeight:700}} value={(checkDims[item]||{})[l]||""} onChange={e=>{const v=e.target.value.replace(/[^0-9.\-]/g,"");setCheckDims(p=>{const n={...p};const d={...(n[item]||{})};d[l]=v;n[item]=d;return n;});}} placeholder="0"/>
                  </div>))}
              </div>)}
            <input style={{...S.inp,marginTop:6,fontSize:13,padding:"7px 10px"}} value={checkNotes[item]||""} onChange={e=>setCheckNotes(p=>({...p,[item]:e.target.value}))} placeholder="自由入力（黒板に追記）例: 東側"/>
              </>);
              if(spec.length===0)return null;
              return renderFields(spec,(k)=>(checkDims[item]||{})[k]||"",(k,v)=>setCheckDims(p=>{const n={...p};const d={...(n[item]||{})};d[k]=v;n[item]=d;return n;}));
            })()}
            {composeNote(item)&&<div style={{fontSize:12,color:"#1565C0",marginTop:4,fontWeight:600}}>黒板: {composeNote(item)}</div>}
            {done&&(<div style={{display:"flex",gap:6,marginTop:8,flexWrap:"wrap"}}>
              {photos.map((ph,pi)=>(<div key={pi} style={{position:"relative"}}>
                <img src={ph.data} onClick={()=>setViewPhoto(ph.data)} style={{width:56,height:56,objectFit:"cover",borderRadius:8,border:"1px solid #ddd",cursor:"pointer"}}/>
                <button onClick={()=>delCheckPhoto(item,pi)} style={{position:"absolute",top:-6,right:-6,width:20,height:20,borderRadius:10,background:"#C62828",color:"#fff",border:"none",fontSize:12,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>×</button></div>))}</div>)}
          </div>);})}
        <div style={S.c}>
          <div style={S.ch}>項目を追加</div>
          {ckCats.length>1&&<div style={{display:"flex",gap:5,flexWrap:"wrap",marginBottom:8}}>{ckCats.map(c=>{const on=ckCat===c;return(<button key={c} onClick={()=>setNewItemCat(c)} style={{padding:"6px 11px",borderRadius:14,border:`1.5px solid ${on?"#1565C0":"#ccc"}`,background:on?"#1565C0":"#fff",color:on?"#fff":"#555",fontSize:13,fontWeight:700,cursor:"pointer"}}>{c}</button>);})}</div>}
          <div style={{display:"flex",gap:8}}>
            <input style={{...S.inp,flex:1}} value={newItemName} onChange={e=>setNewItemName(e.target.value)} placeholder={ckGrp?"例: 清掃状況":isKukaku?"例: 水道｜止水栓｜検測｛深さ cm｝":hasAnchors?"例: 乳剤散布 ／ @管布設（出来形の位置）":"例: 水圧試験"}/>
            <button style={{...S.camBtn,flexShrink:0}} onClick={addItem}>+ 追加</button></div></div>
        <button style={{...S.exp,background:"#E3F2FD",color:"#1565C0",border:"1px solid #90CAF9"}} onClick={saveTpl}>このリストをテンプレとして保存（全工事で使い回し）</button>
      </>)}
      {shotPreview}
    {viewPhoto&&(<div onClick={()=>setViewPhoto(null)} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.85)",zIndex:9999,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
        <img src={viewPhoto} style={{maxWidth:"100%",maxHeight:"90vh",borderRadius:12}}/></div>)}
      {toast&&<div style={S.to}>{toast}</div>}
    </div>);}

  // ═══ ALBUM（着手前及び完成 写真台帳） ═══
  if(screen==="album"){
    const addPos=()=>{const n=newPosName.trim();if(alb&&n&&ALB_DEF.includes(n)&&!alb.positions.includes(n)){setAlbAdd(p=>[...p,n]);if(!albumPositions.includes(n))setAlbumPositions(p=>[...p,n]);setNewPosName("");return;}if(!n||albumPositions.includes(n)||(alb&&alb.positions.includes(n)))return;setAlbumPositions(p=>[...p,n]);setNewPosName("");};
    const delPos=(r)=>{const l=[...r.pre,...r.comp],pos=r.name;if(l.length){if(!confirm(`「${pos}」の写真はゴミ箱へ移ります。位置を削除しますか?`))return;toTrash(l.map(ph=>trashOf(ph,{kind:"al",phase:ph.phase,position:ph.position})));setAlbumPhotos(p=>p.filter(x=>!l.some(y=>y===x||samePhoto(x,y))));}setAlbumPositions(p=>p.filter(x=>x!==pos));};
    const handleAlbumPDF=()=>{generateAlbumPDF({header,albumPhotos:alb?alb.photos:albumPhotos,albumPositions:alb?alb.positions:albumPositions});setToast("写真台帳PDF出力");setTimeout(()=>setToast(""),3000);};
    return(<div style={{...S.w,zoom:fontScale}}>
      <input ref={fileRef} type="file" accept="image/*" capture="environment" style={{display:"none"}} onChange={onPhotoTaken}/>
      <div style={S.top}><button style={S.bk} onClick={()=>setScreen("list")}>← 戻る</button><span style={S.bg}>{alb?"着手前・竣工":"着手前及び完成"}</span></div>
      {alb&&alb.n>0?<div data-alb-sum="1" style={{...S.c,background:"#FFF8E1",border:"1px solid #FFE082",fontSize:13,color:"#333",lineHeight:1.55}}><b>着手前 {alb.pre}/{alb.n}　完成 {alb.comp}/{alb.n}</b><br/>測点ごとに1枚ずつ。PDFは、左に着手前・右に完成が、同じ測点どうしで並びます。</div>
        :<div style={{fontSize:12,color:"#888",padding:"0 4px",marginBottom:10}}>位置ごとに着手前・完成を撮影。出来形の測点とは別に始点(0M)・終点も撮れます。</div>}
      {(alb?alb.rows:albumPositions.map(n=>({name:n,uid:null,pre:albumPhotos.filter(p=>p.position===n&&p.phase==="pre"),comp:albumPhotos.filter(p=>p.position===n&&p.phase==="comp")}))).map(r=>{
        const pos=r.name,prePhotos=r.pre,compPhotos=r.comp;
        const thumb=(ph)=>(<div key={ph.id} style={{position:"relative"}}>
          <img src={ph.data} onClick={()=>setViewPhoto(ph.data)} style={{width:60,height:60,objectFit:"cover",borderRadius:8,border:"1px solid #ddd",cursor:"pointer"}}/>
          <button onClick={()=>delAlbumPhoto(ph.id)} style={{position:"absolute",top:-6,right:-6,width:20,height:20,borderRadius:10,background:"#C62828",color:"#fff",border:"none",fontSize:12,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>×</button></div>);
        return(<div key={r.uid||pos} data-alb-row={pos} style={S.c}>
          <div style={{display:"flex",alignItems:"center",marginBottom:8}}>
            <span style={{fontSize:15,fontWeight:700,flex:1}}>{pos}</span>
            {!r.uid&&<button onClick={()=>delPos(r)} style={{...S.sm,fontSize:12,color:"#C62828"}}>位置削除</button>}</div>
          <div style={{display:"flex",gap:8}}>
            <div style={{flex:1,padding:"8px",borderRadius:8,background:"#FFF8E1",border:"1px solid #FFE082"}}>
              <button onClick={()=>takeAlbumPhoto("pre",pos,r.uid)} style={{...S.camBtn,width:"100%",background:"#FFF3E0",borderColor:"#E65100",color:"#E65100"}}>📷 着手前{prePhotos.length>0?` ${prePhotos.length}`:""}</button>
              {prePhotos.length>0&&<div style={{display:"flex",gap:6,marginTop:8,flexWrap:"wrap"}}>{prePhotos.map(thumb)}</div>}{alb&&albNote(prePhotos)}
            </div>
            <div style={{flex:1,padding:"8px",borderRadius:8,background:"#E8F5E9",border:"1px solid #A5D6A7"}}>
              <button onClick={()=>takeAlbumPhoto("comp",pos,r.uid)} style={{...S.camBtn,width:"100%",background:"#E8F5E9",borderColor:"#2E7D32",color:"#2E7D32"}}>📷 完成{compPhotos.length>0?` ${compPhotos.length}`:""}</button>
              {compPhotos.length>0&&<div style={{display:"flex",gap:6,marginTop:8,flexWrap:"wrap"}}>{compPhotos.map(thumb)}</div>}{alb&&albNote(compPhotos)}
            </div>
          </div>
        </div>);})}
      <div style={S.c}>
        <div style={S.ch}>位置を追加</div>
        <div style={{display:"flex",gap:8}}>
          <input style={{...S.inp,flex:1}} value={newPosName} onChange={e=>setNewPosName(e.target.value)} placeholder="例: 中間点②"/>
          <button style={{...S.camBtn,flexShrink:0}} onClick={addPos}>+ 追加</button></div></div>
      <button style={S.exp} onClick={handleAlbumPDF}>写真台帳PDF出力（表紙+台帳）</button>
      {shotPreview}{busyBox}
    {viewPhoto&&(<div onClick={()=>setViewPhoto(null)} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.85)",zIndex:9999,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
        <img src={viewPhoto} style={{maxWidth:"100%",maxHeight:"90vh",borderRadius:12}}/></div>)}
      {toast&&<div style={S.to}>{toast}</div>}
    </div>);}

  // ═══ LIST ═══
  const kkPdfSel=(isKukaku&&kkPdfPt!==null&&kkPdfPt<(points||[]).length)?kkPdfPt:null;
  // v2.5.0 出す前の確認：空欄と、黒板と今の数字が違う写真を並べてから出す。無ければそのまま出る
  const outSecs=(a)=>pubSecs(a.no);
  const outRun=(a)=>{if(a.k==="deki")handlePDF();else if(a.k==="status")handleStatusPDF();else if(a.k==="valve")handleValve();else if(a.k==="book")handleBook(a.no,outSecs(a),a.title);else kkPdf(a.title,a.cats);};
  const collectOut=(a)=>{const out={blank:[],diff:[],todo:[]};
    const put=(pt,o)=>{const I=issuesOf(pt,o);const nm=pt.grp==="随時"?"":pt.name;I.blank.forEach(b=>out.blank.push({...b,uid:pt.uid,pt:nm}));I.diff.forEach(x=>out.diff.push({...x,uid:pt.uid,pt:nm}));if(o&&o.todo&&I.todo.length)out.todo.push({uid:pt.uid,pt:nm,l:I.todo});};
    if(a.k==="deki"||a.k==="status")mainPts.forEach(p=>{if(hasPtData(p))put(p,{first:true,todo:true,only:a.k==="deki"?(st)=>!st.photoOnly:null});else out.todo.push({uid:p.uid,pt:p.name,l:["まだ何も入っていません"]});});
    else if(a.k==="valve"&&vInfo){const ids=new Set(vInfo.photo.map(st=>String(st.id)));vInfo.recs.forEach((p,i)=>{put(p,{only:(st)=>ids.has(String(st.id))});const r=vInfo.rows[i],has=(st)=>(((p.photos||{})[st.id])||[]).length>0,none=r.a===null&&r.h===null,l=[];
      vInfo.photo.forEach(st=>{if(st!==vInfo.vf.st){if(!has(st))l.push("すり付けの写真");}else if(none)l.push("検測");else if(!has(st)){if(r.a===null)l.push("A");if(r.h===null)l.push("H");l.push("検測の写真");}});if(l.length)out.todo.push({uid:p.uid,pt:p.name,l:[`${l.join("・")} がまだ`]});});}
    else if(a.k==="book")outSecs(a).forEach(x=>{const ids=new Set(x.steps.map(st=>String(st.id)));x.points.forEach(p=>put(p,{only:(st)=>ids.has(String(st.id))}));});
    else (points||[]).forEach((p,i)=>{if(p&&hasPtData(p)&&(kkPdfSel===null||kkPdfSel===i))put(p,{only:(st)=>!a.cats||st.free||a.cats.includes(st.cat||"")});});
    return out;};
  // 前の版で撮った写真の黒板をまだ調べ終わっていない時は、確認の画面を出して待つ（調べる前に「違い無し」で出さない）
  const chkOf=(a)=>a&&a.k==="valve"&&!(vInfo?vInfo.recs:[]).some(isOldPt)?"ok":oldChk();   // 弁の表に前の版の写真が無ければ、待たずに出す
  const askOut=(a)=>{const c=collectOut(a),k=chkOf(a);if(k!=="ok"){if(k==="err")setOldBd(m=>{const n={...m};delete n[currentProjId];return n;});loadOldBd();}if(c.blank.length||c.diff.length||k!=="ok"||(a.k==="valve"&&vInfo&&vInfo.done>0&&c.todo.length))setOutChk(a);else outRun(a);};
  const ptTags=(pt)=>{const I=issuesOf(pt,{first:!isKukaku&&!pt.grp});const b=I.blank.reduce((n,x)=>n+x.f.length,0),d=I.diff.length;return{b,d,el:(b||d)?(<>{b>0&&<span data-tag-blank={b} style={tagS}>空欄{b}</span>}{d>0&&<span data-tag-bd={d} style={tagS}>黒板{d}</span>}</>):null};};
  const tagS={fontSize:11,fontWeight:800,color:"#BF360C",background:"#FFF3E0",border:"1px solid #FFB74D",borderRadius:8,padding:"1px 6px",whiteSpace:"nowrap"};
  const kkPdf=(title,cats)=>{generatePDF({header,pipeType,roadType,surfaceType,design,points,steps:mergedSteps,dia,od,D,H0,pipe2,od2,D2,mode:"status",kk:{label:kkCfg.label,title,cats,onlyShot:!kkWithBlank,pairs:kkCfg.pairs,com:(pt)=>kkCommonGet(kkCfg,pt),only:kkPdfSel}});setToast(`工事写真PDF（${kkPdfSel!==null?`${points[kkPdfSel].name}・`:""}${title}）`);setTimeout(()=>setToast(""),3000);};
  const kkPdfBtn={...S.exp,margin:0,background:"#fff",color:"#1565C0",border:"1px solid #90CAF9",textAlign:"left"};
  const kkPdfChip=(on)=>({padding:"6px 12px",borderRadius:14,border:`1.5px solid ${on?"#1565C0":"#90CAF9"}`,background:on?"#1565C0":"#fff",color:on?"#fff":"#1565C0",fontSize:13,fontWeight:700,cursor:"pointer"});
  const kkPdfCard=isKukaku?(<div style={{...S.c,background:"#E3F2FD",border:"1px solid #90CAF9"}}>
    <div style={{fontSize:14,fontWeight:700,color:"#1565C0",marginBottom:6}}>📄 工事写真PDF（{kkCfg.label}ごと・黒板の内容を記入欄へ）</div>
    {(points||[]).length>1&&(<div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:8}}>
      <button style={kkPdfChip(kkPdfSel===null)} onClick={()=>setKkPdfPt(null)}>すべての{kkCfg.label}</button>
      {points.map((pt,i)=>(<button key={i} style={kkPdfChip(kkPdfSel===i)} onClick={()=>setKkPdfPt(i)}>{pt.name}だけ</button>))}</div>)}
    <div style={{display:"flex",flexDirection:"column",gap:6}}>
      {kkCfg.pdf.map(p=>(<button key={p.name} style={kkPdfBtn} onClick={()=>askOut({k:"kk",title:p.name,cats:p.cats})}>{p.name}<span style={{fontSize:11,color:"#888",marginLeft:6}}>（{p.cats.join("・")}）</span></button>))}
      <button style={kkPdfBtn} onClick={()=>askOut({k:"kk",title:"全部",cats:null})}>全部</button></div>
    <label style={{display:"flex",alignItems:"center",gap:6,fontSize:12,color:"#555",marginTop:8}}><input type="checkbox" checked={kkWithBlank} onChange={e=>setKkWithBlank(e.target.checked)}/>まだ撮っていない項目も枠だけ入れる（取り忘れの確認用）</label>
    {kkCfg.pairs.length>0&&<div style={{fontSize:11,color:"#555",marginTop:6,lineHeight:1.5}}>{kkCfg.pairs[0].a}と{kkCfg.pairs[0].b}は見開き（表紙 → 左ページ＝{kkCfg.pairs[0].a}、右ページ＝{kkCfg.pairs[0].b}）。両面印刷で向かい合います</div>}
  </div>):null;
  // v2.4.0 公共の「測点のほかの写真」の入口と、仕様書の見出しごとのPDF
  const pubManyG=pubOn.find(g=>g.many)||null;const pubPlaceGs=pubOn.filter(g=>!g.many);const pubOffRecs=(points||[]).map((p,i)=>({p,i})).filter(x=>x.p&&x.p.grp&&pubHidden(x.p));
  const pubChip=(bg,bd,co)=>({padding:"8px 11px",borderRadius:14,border:`1.5px solid ${bd}`,background:bg,color:co,fontSize:14,fontWeight:700,cursor:"pointer",whiteSpace:"nowrap"});
  // v2.6.0 弁函設置工の検査記録表の元（弁の種類を使う工事だけ）。done＝A と H が両方入っている箇所
  const valveInfo=()=>{const g=pubOn.find(x=>x.n==="弁");if(!g)return null;const sts=pubSteps(g),vf=valveFields(sts);if(!vf)return null;const cfg=kkConfig(g.lines),recs=pubRecs(g).map(x=>x.p),com=(p)=>kkCommonGet(cfg,p);const rows=recs.map(p=>valveRow(p,vf,com(p)));
    return{com,vf,recs,rows,done:rows.filter(r=>r.a!==null&&r.h!==null).length,photo:sts.filter(st=>st===vf.st||/すり付け/.test(st.title||st.name))};};
  const vInfo=isPub?valveInfo():null;
  const handleValve=()=>{const v=vInfo;if(!v)return;
    generatePDF({header,pipeType,roadType,surfaceType,design,points:[],steps:[],dia,od,D,H0,pipe2,od2,D2,mode:"status",chief:{name:(header.chief||"").trim(),seal:chiefSeal},
      kk:{book:{no:6,title:"出来形管理（弁函設置工）"},file:`検査記録表_弁函設置工_${header.projectName||""}`,onlyShot:true,auto:autoFieldVal,valve:{rows:v.rows},secs:[{many:false,flow:true,steps:v.photo,points:v.recs,label:"箇所",com:v.com}]}});
    setToast(header.chief&&!chiefSeal?"弁函の検査記録表（主任技術者の印はこの端末に入っていないので、名前だけ）":"弁函の検査記録表");setTimeout(()=>setToast(""),4000);};
  // 規格の外の数字（〜以上・〜以下・±）がある箇所：一覧でも分かるように印を出す
  const limNg=(p,sts)=>sts.reduce((n,st)=>n+(stepSpec(st)||[]).filter(f=>{if(f.t!=="num"||!f.lim)return false;const l=limText(f.lim,((p&&p.measured)||{})[`${st.id}_f_${f.k}`],{pipeType,dia,u:f.u});return!!(l&&l.bad);}).length,0);
  const pubLinesOf=(ns)=>PUB_LINES.filter(x=>{const p=pubLine(x);return!!p&&ns.includes(p.g);});
  const pubMiss=isPub&&pubGs.length>0?PUB_GRPS.filter(g=>!pubGs.some(x=>x.n===g.n)):[];
  const pubMore=pubMiss.length>0&&<div style={{borderTop:treeOn?"none":"1px solid #DCE9F7",paddingTop:7,marginTop:2}}><button data-pub-more="1" style={{...S.sm,fontSize:13,color:"#1565C0",textAlign:"left"}} onClick={()=>{const ns=pubMiss.map(g=>g.n);if(!window.confirm(`次の写真の項目も、この工事に足しますか？\n\n${pubMiss.map(g=>"・"+g.t).join("\n")}\n\n今までの写真・数字は変わりません。`))return;setCheckItems(p=>[...(p||[]),...pubLinesOf(ns)]);}}>＋ ほかの種類も足す（{[...pubMiss].sort((x,y)=>(x.many?1:0)-(y.many?1:0)).map(g=>g.many?"切管・材料・安全など":g.unit||g.n).join("・")}）</button></div>;
  const pubOffBox=pubOffRecs.length>0&&<div style={{borderTop:treeOn&&!pubMiss.length?"none":"1px solid #DCE9F7",paddingTop:7,marginTop:2}}><button style={{...S.sm,fontSize:12,color:"#777"}} onClick={()=>setPubOffOpen(v=>!v)}>外した箇所 {pubOffRecs.length}{pubOffOpen?"（閉じる）":"（見る）"}</button>
        {pubOffOpen&&<div style={{display:"flex",gap:6,flexWrap:"wrap",marginTop:6}}>{pubOffRecs.map(({p,i})=><button key={i} onClick={()=>setPoints(q=>q.map((x,j)=>{if(j!==i)return x;const m={...(x.measured||{})};delete m["k:_off"];return{...x,measured:m};}))} style={pubChip("#fff","#ccc","#777")}>{p.name} を戻す</button>)}</div>}</div>;
  const pubCard=!isPub?null:pubGs.length===0?(checkItems.length>0?<><button data-pub-add="1" style={{...S.exp,background:"#F3F8FF",color:"#0D47A1",border:"1px dashed #1565C0"}} onClick={()=>{if(!window.confirm("測点のほかの写真（切管・継手・給水管・水圧試験・舗装温度・材料検査・安全管理・仮設・残土など）を、この工事に足しますか？\n\n市の仕様書（R8.4改定）の写真の項目です。\n今までの測点・写真・PDFは変わりません。"))return;setCheckItems(p=>[...(p||[]),...PUB_LINES]);}}>＋ 測点のほかの写真（切管・品質・材料・安全など）を使う</button>
    <button data-pub-add="弁" style={{...S.exp,background:"#F3F8FF",color:"#0D47A1",border:"1px dashed #1565C0"}} onClick={()=>{if(!window.confirm("弁（仕切弁・空気弁など）の出来形を、この工事に足しますか？\n\n弁函の検測（芯のずれ・高さ）と、すり付けの写真です。検査記録表も出せます。\n弁の設置・弁筐の組立の写真（埋める前）は入りません。これから埋める工事は、上のボタンを使ってください。\n\n今までの測点・写真・PDFは変わりません。"))return;setCheckItems(p=>[...(p||[]),...VALVE_LINES]);}}>＋ 弁の出来形だけ使う（弁函の検測・すり付け）</button></>:null):(
    <div data-pub="1" style={{...S.c,background:"#F3F8FF",border:"1px solid #90CAF9",marginBottom:0}}>
      <div style={{fontSize:15,fontWeight:800,color:"#0D47A1"}}>測点のほかの写真</div>
      {pubManyG&&(()=>{const sts=pubSteps(pubManyG);const cats=[...new Set(sts.map(x=>x.cat))];return(<>
        <div style={{fontSize:12,color:"#555",margin:"8px 0 5px"}}>1枚ずつ撮る物</div>
        <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>{cats.map(c=>{const n=sts.filter(x=>x.cat===c).reduce((a,x)=>a+((((pubManyPt&&pubManyPt.photos)||{})[x.id]||[]).length),0);const pl=sts.filter(x=>x.cat===c&&planOf.has("m:"+x.id));const plMiss=pl.filter(x=>((((pubManyPt&&pubManyPt.photos)||{})[x.id]||[]).length)<planOf.get("m:"+x.id)).length;
          return(<button key={c} data-cat={c} onClick={()=>openMany(c)} style={pubChip("#fff",n?"#1565C0":"#B0BEC5",n?"#0D47A1":"#546E7A")}>{c}<span style={{fontSize:12,marginLeft:5,color:n?"#1565C0":"#90A4AE"}}>{n?`📷${n}`:"0"}</span>{pl.length>0&&<span data-plan-cat={`${pl.length-plMiss}/${pl.length}`} title="施工計画書の数" style={{fontSize:12,marginLeft:4,color:plMiss?"#8D6E00":"#2E7D32"}}>{plMiss?`計画あと${plMiss}項目`:"計画✓"}</span>}{n>0&&pubManyPt&&blanksOf(pubManyPt,sts.filter(x=>x.cat===c),null).blank.length>0&&<span data-warn="many" style={{fontSize:12,marginLeft:3}}>⚠</span>}</button>);})}</div></>);})()}
      {pubPlaceGs.length>0&&<div style={{fontSize:12,color:"#555",margin:"12px 0 2px"}}>箇所ごとに撮る物</div>}
      {pubPlaceGs.map(g=>{const sts=pubSteps(g);const need=sts.filter(x=>!x.opt);const recs=pubRecs(g);return(<div key={g.n} data-grp={g.n} style={{display:"flex",gap:6,flexWrap:"wrap",alignItems:"center",padding:"7px 0",borderTop:"1px solid #DCE9F7"}}>
        <span style={{fontSize:14,fontWeight:700,color:"#333",marginRight:4}}>{g.t}{planOf.has("g:"+g.n)&&<span data-plan-g={planOf.get("g:"+g.n)} style={{fontSize:12,fontWeight:600,color:"#8D6E00",marginLeft:6}}>計画 {planOf.get("g:"+g.n)}</span>}</span>
        {recs.map(({p,i})=>{const dn=need.filter(x=>((((p.photos||{})[x.id])||[]).length>0)).length;const any=totalPhotos(p)>0;const all=need.length>0&&dn>=need.length;
          const ng=limNg(p,sts);
          return(<button key={i} data-ng={ng||undefined} onClick={()=>{setKkTab(null);editPoint(i);}} style={ng?pubChip("#FFEBEE","#C62828","#C62828"):pubChip(all?"#E8F5E9":any?"#FFF8E1":"#fff",all?"#81C784":any?"#FFB300":"#B0BEC5",all?"#2E7D32":any?"#E65100":"#546E7A")}>{p.name}<span style={{fontSize:12,marginLeft:5}}>{all&&!ng?"✓":`${dn}/${need.length}`}</span>{ng>0&&<span title="規格の外" style={{fontSize:13,fontWeight:800,marginLeft:4}}>×</span>}{(()=>{const t=ptTags(p);return t.el?<span data-warn={`${t.b}/${t.d}`} style={{fontSize:12,marginLeft:4}}>⚠</span>:null;})()}</button>);})}
        <button data-add={g.n} onClick={()=>pubAdd(g)} style={pubChip("#E3F2FD","#1565C0","#1565C0")}>＋ 足す</button></div>);})}
      {pubMore}
      {pubOffBox}
    </div>);
  const pubExtra=pubGs.length===0?pubCard:(pubMiss.length>0||pubOffRecs.length>0)?(<div style={{...S.c,padding:"8px 14px 12px",marginBottom:0}}>{pubMore}{pubOffBox}</div>):null;
  const pubBook=(isPub&&pubGs.length>0)?(<div data-book="1" style={{...S.c,background:"#E8F5E9",border:"1px solid #A5D6A7",marginBottom:0}}>
    <div style={{fontSize:15,fontWeight:800,color:"#1B5E20"}}>提出用のPDF（仕様書の見出しの順）</div>
    <div style={{fontSize:12,color:"#555",margin:"2px 0 6px",lineHeight:1.5}}>見出しごとに1つのPDFになります（表紙付き・両面で刷れます）</div>
    {PUB_HEADS.map((t,no)=>{if(!no)return null;const secs=pubSecs(no);if(!secs.length&&![1,2,6].includes(no))return null;const n=secCount(secs);const b={...S.camBtn,padding:"7px 10px",fontSize:13,background:"#fff"};const off={...b,color:"#B0BEC5",borderColor:"#CFD8DC",cursor:"default"};
      const albW=no===1&&alb&&alb.n&&albumPhotos.length?[["着手前","pre"],["完成","comp"]].filter(([,k])=>alb[k]<alb.n).map(([l,k])=>alb[k]?`${l} ${fewNames(albMiss(k),4)}`:`${l}（全部）`).join("／"):"";
      const albN=no===1&&alb?alb.photos.filter(albDiff).length:0;
      const wait=no===1?(albW?[albW]:[]):[...new Set(secs.flatMap(x=>x.many?x.steps.filter(st=>!st.opt&&!x.points.some(p=>(((p.photos||{})[st.id])||[]).length>0)).map(st=>st.kind==="切管"&&no!==6?"切管の加工":(st.kind||st.cat)):(x.points.length?[]:[x.g.unit||x.g.n])))];
      const bt=(no===1)?<button data-pdf="1" style={albumPhotos.length?b:off} disabled={!albumPhotos.length} onClick={()=>generateAlbumPDF({header,albumPhotos:alb?alb.photos:albumPhotos,albumPositions:alb?alb.positions:albumPositions})}>写真台帳 {albumPhotos.length}枚</button>
        :(no===2)?<><button style={b} onClick={()=>askOut({k:"status"})}>施工状況写真（{mainPts.length}測点）</button>{n>0&&<button style={b} onClick={()=>askOut({k:"book",no:2,title:"配水管布設工（横断部）"})}>横断部 {n}枚</button>}</>
        :(no===6)?<><button style={b} onClick={()=>askOut({k:"deki"})}>検査記録表・出来形写真</button>{vInfo&&vInfo.recs.length>0&&<button data-pdf="valve" style={b} onClick={()=>askOut({k:"valve"})}>弁函の検査記録表 {vInfo.done}/{vInfo.recs.length}か所</button>}{n>0&&<button style={b} onClick={()=>askOut({k:"book",no:6,title:"出来形管理（切管検尺）"})}>切管 {n}枚</button>}</>
        :<button data-pdf={no} style={n?b:off} disabled={!n} onClick={()=>askOut({k:"book",no})}>PDF {n}枚</button>;
      return(<div key={no} data-head={no} style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap",padding:"7px 0",borderTop:"1px solid #C8E6C9"}}>
        <span style={{flex:"1 1 150px",minWidth:0,fontSize:14,fontWeight:700,color:"#333"}}>（{no}）{t}{PUB_NOTE[no]&&<span style={{display:"block",fontSize:11,fontWeight:500,color:"#777",lineHeight:1.5}}>{PUB_NOTE[no]}</span>}{wait.length>0&&no!==2&&<span style={{display:"block",fontSize:11,fontWeight:500,color:"#8D6E00",lineHeight:1.5}}>まだ：{wait.join("・")}</span>}{albN>0&&<span data-alb-ngs={albN} style={{display:"block",fontSize:12,fontWeight:700,color:"#BF360C",lineHeight:1.5}}>⚠ 黒板が今と違う写真 {albN}枚（着手前・竣工の画面で直せます）</span>}</span>
        <span style={{display:"flex",gap:6,flexWrap:"wrap",justifyContent:"flex-end"}}>{bt}</span></div>);})}
    <label style={{display:"flex",alignItems:"center",gap:6,fontSize:12,color:"#555",marginTop:8}}><input type="checkbox" checked={kkWithBlank} onChange={e=>setKkWithBlank(e.target.checked)}/>箇所の、まだ撮っていない項目も枠だけ入れる（取り忘れの確認用）</label>
  </div>):null;
  const outSheet=outChk?(()=>{const c=collectOut(outChk);const nB=c.blank.reduce((n,x)=>n+x.f.length,0),nD=c.diff.length,ck=chkOf(outChk);const close=()=>{if(!phBusy)setOutChk(null);};
    const hd={fontSize:14,fontWeight:800,color:"#333",margin:"14px 0 4px"},row={display:"flex",alignItems:"center",gap:8,padding:"8px 0",borderBottom:"1px solid #eee"},go={...S.camBtn,padding:"6px 10px",fontSize:13,background:"#fff"};
    return createPortal(<div data-out="1" onClick={close} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.55)",zIndex:9998,display:"flex",alignItems:"flex-end",justifyContent:"center",WebkitTextSizeAdjust:"100%",fontFamily:'"Helvetica Neue","Hiragino Sans",sans-serif'}}>
      <div onClick={e=>e.stopPropagation()} style={{background:"#fff",borderRadius:"16px 16px 0 0",width:"100%",maxWidth:560,maxHeight:"88vh",display:"flex",flexDirection:"column",boxSizing:"border-box"}}>
        <div style={{padding:"14px 16px 8px",borderBottom:"1px solid #eee"}}><div style={{fontSize:17,fontWeight:800}}>出す前の確認</div>
          <div style={{fontSize:13,color:nB+nD||(outChk.k==="valve"&&c.todo.length)?"#BF360C":ck==="ok"?"#2E7D32":"#555",fontWeight:700,marginTop:2}}>{nB+nD?[nB?`数字などが空 ${nB}`:"",nD?`黒板と今の数字などが違う写真 ${nD}枚`:""].filter(Boolean).join("・"):outChk.k==="valve"&&c.todo.length?`まだの所がある弁 ${c.todo.length}か所`:ck==="ok"?"✅ 気になる所はありません":""}</div>
          {ck!=="ok"&&<div data-out-old={ck} style={{fontSize:13,color:ck==="err"?"#BF360C":"#1565C0",fontWeight:700,marginTop:2,lineHeight:1.45}}>{ck==="wait"?"前の版で撮った写真の黒板を調べています…":"⚠ 記録が読めなかったので、前の版で撮った写真の黒板は調べていません（電波の良い所で、もう一度PDFのボタンを押すと調べます）"}</div>}</div>
        <div style={{padding:"0 16px 8px",overflowY:"auto",WebkitOverflowScrolling:"touch",flex:"1 1 auto"}}>
          {nB>0&&<><div style={hd}>空いている所</div>{c.blank.map((x,i)=>(<div key={i} data-out-blank="1" style={row}><span style={{flex:1,minWidth:0,fontSize:14,lineHeight:1.45}}><b>{x.pt}</b>{x.pt?"　":""}{x.name}<span style={{display:"block",color:"#BF360C",fontWeight:700}}>{x.f.join("・")} が空</span></span><button style={go} onClick={()=>goTo(x.uid,x.sid,x.cat)}>開く</button></div>))}</>}
          {nD>0&&<><div style={hd}>黒板と今の数字などが違う写真</div>{c.diff.map((x,i)=>(<div key={i} data-out-bd="1" style={row}><span style={{flex:1,minWidth:0,fontSize:14,lineHeight:1.45}}><b>{x.pt}</b>　{x.name}{x.d.map(bdText).map(t=><span key={t} style={{display:"block",color:"#BF360C",fontSize:13}}>{t}</span>)}{lostOf(x.d)&&<span style={{display:"block",fontSize:12,color:"#666"}}>数字の方が消えています。開いて入れ直してください</span>}</span><button style={go} onClick={()=>goTo(x.uid,x.sid)}>開く</button></div>))}
            {c.diff.some(x=>x.d.some(([k])=>!["測点","区画","箇所","日付"].includes(k)))&&<div style={{fontSize:12,color:"#666",lineHeight:1.5,margin:"8px 0 0"}}>どちらが正しいかは、写真のスタッフで確かめてください。数字の方が違う時は、開いて数字を直すと、ここから消えます</div>}<div style={{height:8}}/>
            {(()=>{const l=c.diff.filter(x=>!lostOf(x.d));return l.length>0?<button data-out-redo={l.length} disabled={!!phBusy} style={{...S.exp,background:"#E3F2FD",color:"#1565C0",border:"1px solid #90CAF9"}} onClick={()=>askRedo(l.map(x=>({uid:x.uid,sid:x.sid,ph:x.ph})),"")}>{l.length}枚の黒板を、今の数字で作り直す</button>:null;})()}</>}
          {c.todo.length>0&&<><div style={hd}>{outChk.k==="valve"?"まだの所":"まだの工程"}</div>{c.todo.map((x,i)=>(<div key={i} data-out-todo="1" style={{fontSize:13,color:"#666",lineHeight:1.5,padding:"3px 0"}}><b>{x.pt}</b>　{x.l.length>3?`${x.l.slice(0,3).join("・")} ほか${x.l.length-3}`:x.l.join("・")}</div>))}</>}
        </div>
        <div style={{display:"flex",gap:8,padding:"10px 16px calc(12px + env(safe-area-inset-bottom,0px))",borderTop:"1px solid #eee"}}>
          <button onClick={close} style={{...S.exp,flex:1,background:"#f5f5f5",color:"#444",border:"1px solid #ddd"}}>{nB+nD?"戻って直す":"戻る"}</button>
          <button data-out-go="1" disabled={!!phBusy} onClick={()=>{const a=outChk;setOutChk(null);outRun(a);}} style={{...S.pri,flex:1.3}}>{nB+nD?"このままPDFを出す":"PDFを出す"}</button></div>
      </div></div>,document.body);})():null;
  // 同じ名前が2つある時（前の版で付けた物など）。中身は番号で分かれているので混ざらないが、書類で見分けが付かないので知らせる
  const sameNames=(()=>{const m=new Map();(points||[]).forEach(p=>{if(!p||pubHidden(p))return;const k=nameKey(p);if(k)m.set(k,(m.get(k)||0)+1);});return[...m].filter(([,n])=>n>1).map(([k])=>k);})();
  const dupes=dupPairs(points);
  // 測点の判定の数（○・×）
  const judgeOf=(pt)=>{let ok=0,ng=0;const m=pt.measured||{};const put=(j)=>{if(j==="○")ok++;if(j==="×")ng++;};
    steps.forEach(step=>{step.inputs.forEach(f=>{const d=dv(f,step.id,m);const mv=m[`${step.id}_${f}`];if(d!==null&&mv&&mv!=="")put(judge(Number(mv)-Number(d),f));});
      if(step.tKey){const tM=calcT(step,m);const tD=design[step.tKey]?Number(design[step.tKey]):null;if(tM!==null&&tD!==null)put(judge(tM-tD,step.tKey));}
      step.extra.forEach(ex=>{const av=autoExtra(ex,step,steps,m);if(av!==null)put(judge(av-ex.design,ex.key,ex));});});
    return{ok,ng};};
  // ═══ 撮影ツリー（v2.8.0） ═══
  const openAlb=(nm)=>{setScreen("album");setTimeout(()=>{const l=[...document.querySelectorAll("[data-alb-row]")],i=l.findIndex(x=>x.getAttribute("data-alb-row")===nm);if(i>0)l[i].scrollIntoView({block:"center"});},80);};
  const treeBox=!treeOn?null:(()=>{
    const mainL=mergedSteps.filter(x=>!x.free),dekiL=mainL.filter(x=>!x.photoOnly);const nm=(st)=>st.photoOnly?(st.title||st.name):`${st.name}（検測）`;const albR=alb?alb.rows.filter(r=>r.uid):[];
    // さっきの続き：この端末でさっき撮った所の次（測点・継手などの流れごと。新しい順）。この端末でまだ撮っていない時は、いちばん新しい写真の次
    const nows=(()=>{const L=mainPts.length;
      const main=(from)=>{for(let k=0;k<L;k++){const p=mainPts[(from+k)%L],st=nextStep(p,mainL);if(st)return{u:p.uid,s:st.id,t:`${p.name} ＞ ${nm(st)}`};}return null;};
      const al=(ph,from)=>{for(let k=0;k<albR.length;k++){const r=albR[(from+k)%albR.length];if(!r[ph].length)return{al:ph,n:r.name,t:`${ph==="pre"?"着手前":"完成"} ＞ ${r.name}`};}return null;};
      const any=()=>main(0)||al("comp",0)||al("pre",0);
      let h="さっきの続き",vs=lastShots;
      if(!vs.length){h="続き";const by=new Map();const put=(f,ph,o)=>{const at=(ph&&ph.exif&&ph.exif.shotAt)||"",e=by.get(f);if(at&&(!e||at>e.at))by.set(f,{f,at,...o});};
        (points||[]).forEach(p=>{if(p&&p.grp!=="随時"&&!pubHidden(p))Object.entries(p.photos||{}).forEach(([s,a])=>{if(s!==FREE_ID)(Array.isArray(a)?a:[]).forEach(x=>put(p.grp||"",x,{k:"pt",u:p.uid,s}));});});albR.forEach(r=>["pre","comp"].forEach(ph=>r[ph].forEach(x=>put("",x,{k:"al",ph,u:r.uid}))));
        vs=[...by.values()].sort((a,b)=>a.at<b.at?1:-1);}
      // その流れの中の、次の1つ（その流れが全部済んでいれば null）
      const one=(v)=>{if(v.k==="al")return al(v.ph,albR.findIndex(r=>r.uid===v.u)+1)||any();
        const p=(points||[]).find(x=>x&&x.uid===v.u&&!pubHidden(x));if(!p)return null;
        if(!p.grp){const st=nextStep(p,mainL,v.s);return st?{u:p.uid,s:st.id,t:`${p.name} ＞ ${nm(st)}`}:main(mainPts.indexOf(p)+1)||any();}
        const g=pubOn.find(x=>x.n===p.grp);if(!g)return null;const rs=pubRecs(g);
        if(g.n==="継手"){const l=pubSteps(g),mk=(q,st)=>({grid:1,u:q?q.uid:null,t:`${q?q.name:pubNextName(points,g)} ＞ ${nm(st)}`});const st=nextStep(p,l,v.s);if(st)return mk(p,st);const q=rs.find(x=>nextStep(x.p,l));if(q)return mk(q.p,nextStep(q.p,l));const pl=planOf.get("g:継手")||0;return!pl||rs.length<pl?mk(null,l.find(x=>!x.opt)||l[0]):null;}
        const b=treeCats.flatMap(c=>c.br).find(x=>x.grp&&x.grp.n===g.n&&x.steps.some(y=>String(y.id)===String(v.s)));const l=b?b.steps:pubSteps(g);const at=rs.findIndex(x=>x.p.uid===p.uid);
        for(const q of [rs[at],...rs.slice(at+1),...rs.slice(0,at)]){const st=q&&nextStep(q.p,l,q.p.uid===p.uid?v.s:null);if(st)return{u:q.p.uid,s:st.id,b:b&&b.id,t:`${q.p.name} ＞ ${nm(st)}`};}return null;};
      const out=[];vs.forEach((v,i)=>{const o=one(v);if(o&&!out.some(x=>x.t===o.t))out.push({h:i?"続き":h,...o});});
      if(!out.length){const o=(vs.length?null:al("pre",0))||any();if(o)out.push({h:vs.length?"続き":"ここから",...o});}
      return out.slice(0,2);})();const now=nows[0]||null;
    const nowGo=(n)=>{if(!n)return;if(n.al)openAlb(n.n);else if(n.grid)openGrid(n.u);else goTo(n.u,n.s,null,n.b);};
    // 枝の進み：v＝右に出す数、s＝done 済・mid 途中・none まだ・some 撮った（数の決まりは無い）・opt 必要な時だけ、w＝まだの物がある
    const info=(b)=>{
      if(b.t==="pre"||b.t==="comp"){const n=albR.length,d=albR.filter(r=>r[b.t].length).length,k=((alb&&alb.photos)||[]).filter(x=>x.phase===b.t).length;return n?{v:`${d}/${n}`,s:d>=n?"done":d?"mid":"none",w:d<n}:{v:`${k}枚`,s:k?"some":"none",w:!k};}
      if(b.t){const l=b.t==="pts"?mainL:dekiL,rows=mainPts.map(p=>({p,i:points.indexOf(p),...progOf(p,l),ng:judgeOf(p).ng})),d=rows.filter(r=>r.done).length;return{rows,v:`${d}/${rows.length}`,s:rows.length&&d>=rows.length?"done":rows.some(r=>r.any)?"mid":"none",w:!rows.length||d<rows.length};}
      const K=b.many.map(st=>({st,n:stPhotos(pubManyPt,st).length,pl:planOf.get("m:"+st.id)||0})),miss=K.filter(x=>x.pl?x.n<x.pl:!x.st.opt&&!x.n).length,kn=K.reduce((a,x)=>a+x.n,0);
      if(b.grp){const rows=pubRecs(b.grp).map(({p,i})=>({p,i,...progOf(p,b.steps),ng:limNg(p,b.steps)})),d=rows.filter(r=>r.done).length,goal=Math.max(rows.length,planOf.get("g:"+b.grp.n)||0);
        return{rows,v:goal?`${d}/${goal}`:"0か所",s:goal&&d>=goal?(miss?"mid":"done"):rows.some(r=>r.any)||kn?"mid":"none",w:!goal||d<goal||miss>0};}
      const one=K.length===1&&K[0].pl?K[0]:null;
      return{v:one?`${one.n}/${one.pl}`:kn||miss?`${kn}枚`:"必要な時",more:!one&&kn>0&&miss>0?`あと${miss}項目`:"",s:miss?(kn?"mid":"none"):!kn?"opt":K.some(x=>x.pl)&&K.every(x=>x.pl||x.st.opt)?"done":"some",w:miss>0};};
    const nc={done:"#1E6B2B",mid:"#A83A00",none:"#5B6770",some:"#0D56A6",opt:"#7B8794"};
    const num=(o)=>(<span data-tn={o.v} data-ts={o.s} style={{flexShrink:0,textAlign:"right",fontSize:13,fontWeight:800,color:nc[o.s],lineHeight:1.25}}>{o.s==="done"?"済 ":""}{o.v}{o.more&&<span style={{display:"block",fontSize:11,fontWeight:700}}>{o.more}</span>}</span>);
    const bs={display:"flex",alignItems:"center",gap:7,width:"100%",boxSizing:"border-box",border:"none",borderBottom:"1px solid #EEF1F4",textAlign:"left",color:"#1F2933",cursor:"pointer",fontFamily:"inherit"};
    const tag=(x,bg,co,k)=>(<span key={k} {...(k?{["data-t-"+k]:x}:{})} style={{display:"inline-block",marginLeft:5,fontSize:11,fontWeight:700,color:co,background:bg,borderRadius:6,padding:"0 5px",whiteSpace:"nowrap"}}>{x}</span>);
    const recRow=(b,r)=>{const deki=b.t==="deki",main=!!b.t,cur1=!!now&&now.u===r.p.uid&&!deki,tg=deki?null:ptTags(r.p);const go=()=>{setKkTab(null);if(deki){const st=dekiL.find(x=>stWait(r.p,x))||dekiL[0];if(st)goTo(r.p.uid,st.id);else editPoint(r.i);}else editPoint(r.i,main?null:b.id);};
      return(<button key={b.id+r.p.uid} data-rec={r.p.uid} data-now1={cur1?1:undefined} onClick={go} style={{...bs,minHeight:39,padding:"3px 12px 3px 52px",background:cur1?"#FFF8E1":"#F8FAFC"}}>
        <span style={{flex:1,minWidth:0,fontSize:14,fontWeight:cur1?800:600,lineHeight:1.35,wordBreak:"break-word"}}>{r.p.name}{r.ng>0&&tag(`×${r.ng}`,"#FFEBEE","#C62828","ng")}{tg&&tg.el&&<span style={{display:"inline-flex",gap:4,marginLeft:5}}>{tg.el}</span>}</span>
        {num({v:`${r.d}/${r.n}`,s:r.done?"done":r.any?"mid":"none"})}<IcChev c="#8895A0"/></button>);};
    const addRow=(k,x,f)=>(<button key={k} data-tadd={k} onClick={f} style={{...bs,minHeight:39,padding:"3px 12px 3px 52px",background:"#fff",color:"#1565C0",fontSize:13.5,fontWeight:700}}>{x}</button>);
    const brRow=(b,o)=>{const grid=b.id==="tsugite"&&!!b.grp&&gridFit(b.steps),fold=!!(b.t==="pts"||b.t==="deki"||(b.grp&&!grid)),op=fold&&!!treeSt.open[b.id];const blank=b.many.some(x=>x.free)?freeBlank(pubManyPt):b.many.length&&pubManyPt?blanksOf(pubManyPt,b.many,null).blank.length:0;
      const go=()=>{if(fold)flipTree(b.id);else if(b.t){const r=albR.find(x=>!x[b.t].length);openAlb(r?r.name:"");}else if(grid)openGrid();else openBr(b.id);};
      const rows=(o.rows||[]).filter(r=>!treeSt.todo||!r.done);
      return(<Fragment key={b.id}><button data-br={b.id} {...(b.grp?{"data-grp":b.grp.n}:{})} {...(fold?{"aria-expanded":op}:{})} onClick={go} style={{...bs,minHeight:40,padding:"3px 12px 3px 38px",background:"#fff"}}>
        <span style={{flex:1,minWidth:0,fontSize:14.5,fontWeight:700,lineHeight:1.35}}>{b.n}{b.tag&&tag(b.tag,"#E8F5E9","#1E6B2B","")}{blank>0&&tag(`空欄${blank}`,"#FFF3E0","#BF360C","blank")}</span>{num(o)}<IcChev c="#8895A0" o={op}/></button>
        {op&&<>{rows.map(r=>recRow(b,r))}
          {b.t==="pts"&&(o.rows.length?addRow("pts","＋ 測点を足す",()=>setPoints(p=>[...p,newPoint(p,{name:nextPointName(p)})])):addRow("bulk","＋ 測点を一括作成",()=>setScreen("bulk")))}
          {b.t==="deki"&&o.rows.length>0&&addRow("pdf","📄 検査記録表・出来形写真のPDF",()=>askOut({k:"deki"}))}
          {b.id==="tsugite"&&b.many.length>0&&addRow("K形","K形など（1枚ずつ）",()=>openBr(b.id))}
          {b.grp&&addRow(b.grp.n,`＋ ${pubNextName(points,b.grp)} を足す`,()=>pubAdd(b.grp,b.id))}
          {b.id==="hyokan"&&vInfo&&vInfo.recs.length>0&&addRow("valve",`📄 弁函の検査記録表 ${vInfo.done}/${vInfo.recs.length}か所`,()=>askOut({k:"valve"}))}</>}</Fragment>);};
    const cats=treeCats.map(c=>{const l=c.br.map(b=>({b,o:info(b)}));return{c,l,w:l.filter(x=>x.o.w).length,some:l.some(x=>x.o.s==="some")};}).filter(x=>!treeSt.todo||x.w>0);
    const seg=(on)=>({flex:1,minHeight:38,border:"none",borderRadius:8,fontSize:13.5,fontWeight:700,color:"#1F2933",background:on?"#fff":"transparent",cursor:"pointer",fontFamily:"inherit",boxShadow:on?"0 1px 2px rgba(0,0,0,.12)":"none"});
    const fb=freeBlank(pubManyPt),fn=freePhotos(pubManyPt).length;
    return(<div data-tree="1">
      <div style={{display:"flex",gap:8,marginBottom:8}}>
        <button data-now={now?now.t:""} disabled={!now} onClick={()=>nowGo(now)} style={{flex:1,minWidth:0,display:"flex",alignItems:"center",gap:10,minHeight:52,padding:"6px 12px",border:"none",borderRadius:12,background:now?"#1565C0":"#E8F5E9",color:now?"#fff":"#1E6B2B",textAlign:"left",cursor:now?"pointer":"default",fontFamily:"inherit"}}>
          <span style={{flex:1,minWidth:0}}><span style={{display:"block",fontSize:11.5,fontWeight:500}}>{now?now.h:"測点と箇所"}</span><span style={{display:"block",fontSize:15,fontWeight:800,lineHeight:1.3}}>{now?now.t:"全部そろいました"}</span></span>{now&&<IcCam c="#fff" s={24}/>}</button>
        {pubManyG&&<button data-free="tree" onClick={()=>openFree()} style={{flexShrink:0,width:68,padding:"4px 2px",border:"1.5px solid #1565C0",borderRadius:12,background:"#E3F2FD",color:"#0D47A1",fontSize:12.5,fontWeight:700,lineHeight:1.35,cursor:"pointer",fontFamily:"inherit"}}>✏️{fn>0?` ${fn}`:""}<span style={{display:"block"}}>自由記入</span>{fb>0&&<span data-free-blank="1" style={{display:"block",fontSize:11,color:"#BF360C"}}>内容まだ{fb}</span>}</button>}</div>
      {nows.length>1&&<div style={{display:"flex",flexDirection:"column",gap:6,marginBottom:8}}>{nows.slice(1).map(n=>(<button key={n.t} data-now2={n.t} onClick={()=>nowGo(n)} style={{display:"flex",alignItems:"center",gap:8,width:"100%",boxSizing:"border-box",minHeight:38,padding:"3px 12px",border:"1.5px solid #90CAF9",borderRadius:10,background:"#F3F8FF",color:"#0D47A1",fontSize:14,fontWeight:700,textAlign:"left",cursor:"pointer",fontFamily:"inherit"}}><span style={{flex:1,minWidth:0,lineHeight:1.3}}>{n.t}</span><IcCam c="#1565C0" s={20}/></button>))}</div>}
      <div style={{display:"flex",gap:3,background:"#EEF2F5",borderRadius:10,padding:3,marginBottom:8}}>
        <button data-tall="1" aria-pressed={!treeSt.todo} onClick={()=>putTree({...treeSt,todo:false})} style={seg(!treeSt.todo)}>全部</button>
        <button data-ttodo="1" aria-pressed={treeSt.todo} onClick={()=>putTree({...treeSt,todo:true})} style={seg(treeSt.todo)}>まだの物だけ</button></div>
      <div style={{border:"1px solid #D9E0E6",borderRadius:12,overflow:"hidden",background:"#fff",marginBottom:12}}>
        {cats.map(({c,l,w,some})=>{const op=!!treeSt.open[c.id];return(<Fragment key={c.id}>
          <button data-tcat={c.id} aria-expanded={op} onClick={()=>flipTree(c.id)} style={{...bs,minHeight:43,padding:"3px 12px",background:c.bg,borderBottom:"1px solid #D9E0E6"}}>
            <IcChev c={c.ink} o={op} s={17}/><IcDir c={c.ink} s={21}/><span style={{flex:1,minWidth:0,fontSize:16,fontWeight:800,color:c.ink}}>{c.n}</span>
            <span data-tw={w} style={{flexShrink:0,fontSize:12.5,fontWeight:700,color:w?"#4A5661":"#1E6B2B"}}>{w?`あと${w}種類`:some?"ひと通り済":"済"}</span></button>
          {op&&l.filter(x=>!treeSt.todo||x.o.w).map(x=>brRow(x.b,x.o))}</Fragment>);})}
        {!cats.length&&<div data-tnone="1" style={{padding:"22px 14px",textAlign:"center",fontSize:14,fontWeight:700,color:"#1E6B2B"}}>まだの物はありません</div>}</div>
    </div>);})();
  const syncBadge=unsynced>0?{t:`⚠ 写真未送信${unsynced}枚`,c:"#C62828",bg:"#FFEBEE"}:syncStatus==="synced"?{t:"☁ 同期済",c:"#2E7D32",bg:"#E8F5E9"}:syncStatus==="syncing"?{t:"☁ 同期中…",c:"#E65100",bg:"#FFF3E0"}:{t:"⚠ オフライン",c:"#C62828",bg:"#FFEBEE"};
  return(<div style={{...S.w,zoom:fontScale}} onClickCapture={()=>{listY.current=window.scrollY||0;}}>
    <div style={S.top}><button style={S.bk} onClick={()=>setScreen(isKukaku?"setup":"design")}>{isKukaku?"← 工事情報":"← 設計値"}</button>
      <h1 style={{fontSize:16,fontWeight:700,margin:0,flex:1,textAlign:"center",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{header.projectName||"出来形管理"}</h1>
      <span style={{fontSize:12,fontWeight:600,color:syncBadge.c,background:syncBadge.bg,padding:"3px 8px",borderRadius:10,whiteSpace:"nowrap"}}>{syncBadge.t}</span>
      <button style={{...S.bk,fontSize:18,padding:"4px 8px"}} onClick={()=>setShowProjList(true)} title="プロジェクト一覧">≡</button></div>
    {rescueBanner}{restoreCenter}{kkFixBox}{kkLostBox}{kkOldBox(true)}{kkStrayBox(true)}{outSheet}{busyBox}
    {sameNames.length>0&&<div data-same-name="1" style={{...S.c,background:"#FFF3E0",border:"1px solid #FFB74D",fontSize:13,fontWeight:700,color:"#BF360C",lineHeight:1.5}}>⚠ 同じ名前が2つあります：{sameNames.join("・")}<div style={{fontSize:12,fontWeight:500,color:"#555"}}>中身は別々に残っています。開いて、名前を直してください</div></div>}
    {oldDev&&oldDev.pid===currentProjId&&<div data-olddev="1" onClick={()=>setOldDev(null)} style={{...S.c,background:"#FFF3E0",border:"1px solid #FFB74D",fontSize:13,fontWeight:700,color:"#BF360C",lineHeight:1.5,cursor:"pointer"}}>⚠ {oldDev.t} が、前の版のアプリのまま保存しています<div style={{fontSize:12,fontWeight:500,color:"#555"}}>その端末で「🔄 最新版に更新」を押してください（もう更新してあれば大丈夫です）。前の版のままだと、箇所が二重になることがあります（タップで閉じる）</div></div>}
    {dupes.length>0&&<div data-dup="1" style={{...S.c,background:"#FFF3E0",border:"1px solid #FFB74D",fontSize:13,fontWeight:700,color:"#BF360C",lineHeight:1.5}}>⚠ 同じ箇所が2つに分かれています：{dupes.map(([a,b])=>`「${a}」と「${b}」`).join("、")}<div style={{fontSize:12,fontWeight:500,color:"#555"}}>前の版のままの端末で保存すると起きます（全部の端末を最新版にしてください）。数が二重になるので、いらない方を開いて、一番下の「一覧から外す」を押してください</div></div>}
    {treeOn?treeBox:<div style={{display:"flex",gap:6,fontSize:12,color:"#888",padding:"0 4px",marginBottom:10,flexWrap:"wrap"}}>
      {isKukaku?(<><span>{header.workKind}</span><span>{kkCfg.label}ごとに{mergedSteps.length}項目</span></>):(<><span>{PL[pipeType]}</span><span>φ{dia}</span><span>{road.label}</span><span>{steps.length}工程</span></>)}</div>}
    {!treeOn&&pubManyG&&freeBar({kind:"list",n:freePhotos(pubManyPt).length,blank:freeBlank(pubManyPt),mark:"▶",onClick:()=>openFree()})}
    {(isPub?mainPts:points).length===0?(<>{isPub&&pubGs.length>0&&!treeOn?<div style={{display:"flex",flexDirection:"column",gap:8}}>{pubCard}<button style={{...S.exp,background:"#FFF3E0",color:"#E65100",border:"1px solid #FFCC80"}} onClick={()=>setScreen("album")}>📷 着手前及び完成（写真台帳）</button></div>:null}<div style={{textAlign:"center",padding:"40px 16px",color:"#888"}}>
      <div style={{fontSize:40,marginBottom:8}}>📐</div>
      {isKukaku?<button style={{...S.pri,marginTop:16}} onClick={()=>setPoints([newPoint([],{name:kkNextName([],kkCfg.label)})])}>{kkNextName([],kkCfg.label)} を作る</button>:<button style={{...S.pri,marginTop:16}} onClick={()=>setScreen("bulk")}>測点を一括作成</button>}</div></>):(
    <>{alb&&!treeOn&&<button data-alb-open="1" onClick={()=>setScreen("album")} style={{display:"flex",alignItems:"center",gap:8,width:"100%",boxSizing:"border-box",padding:"10px 12px",marginBottom:10,borderRadius:12,border:"1.5px solid #FFB74D",background:"#FFF8E1",color:"#BF360C",fontSize:15,fontWeight:700,cursor:"pointer",textAlign:"left",fontFamily:"inherit"}}>
      <span style={{flex:1,minWidth:0,lineHeight:1.4}}>📷 着手前・竣工（測点ごと）<span style={{display:"block",fontSize:12,fontWeight:600,color:"#8D6E00"}}>着手前 {alb.pre}/{alb.n}　完成 {alb.comp}/{alb.n}{alb.pre>0&&alb.pre<alb.n?`　まだ：着手前 ${fewNames(albMiss("pre"),4)}`:alb.comp>0&&alb.comp<alb.n?`　まだ：完成 ${fewNames(albMiss("comp"),4)}`:""}</span></span>
      <span style={{fontSize:12,flexShrink:0}}>▶</span></button>}
    {points.map((pt,idx)=>{
      if(treeOn||(pt&&pt.grp))return null;   // v2.4.0 測点のほかの写真は、下の別の枠に出す
      const{ok,ng}=judgeOf(pt);
      const fl=ok+ng;const pc=totalPhotos(pt);const kkDone=isKukaku?mergedSteps.filter(st=>(((pt.photos||{})[st.id])||[]).length>0).length:0;const kkIn=isKukaku?mergedSteps.reduce((a,st)=>a+((((pt.photos||{})[st.id])||[]).length),0):0;const kkFr=isKukaku?freePhotos(pt).length:0;const tg=ptTags(pt);
      return(<div key={idx} style={{...S.pc,borderLeft:isKukaku?(kkDone===0?"3px solid #ddd":kkDone>=mergedSteps.length?"3px solid #2E7D32":"3px solid #FFB300"):fl===0?"3px solid #ddd":ng>0?"3px solid #C62828":tg.b||tg.d?"3px solid #FFB300":"3px solid #2E7D32"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div style={{display:"flex",alignItems:"center",gap:8,...(tg.el?{flexWrap:"wrap",rowGap:3,minWidth:0}:{})}}>
            <span style={{fontSize:16,fontWeight:700}}>{pt.name}</span><span style={{fontSize:12,color:"#999",whiteSpace:"nowrap"}}>{pt.date}</span>
            {isKukaku?(<>{kkIn>0&&<span style={{fontSize:12,color:"#1565C0"}}>📷{kkIn}</span>}<span style={{fontSize:12,fontWeight:700,color:mergedSteps.length>0&&kkDone>=mergedSteps.length?"#2E7D32":"#E65100"}}>{kkDone}/{mergedSteps.length}</span>{kkFr>0&&<span title="自由記入" style={{fontSize:12,fontWeight:700,whiteSpace:"nowrap",color:freeBlank(pt)?"#E65100":"#1565C0"}}>✏️{kkFr}{freeBlank(pt)?"⚠":""}</span>}{pc-kkIn-kkFr>0&&<span style={{fontSize:11,color:"#8D6E00"}}>リスト外{pc-kkIn-kkFr}枚</span>}</>):(pc>0&&<span style={{fontSize:12,color:"#1565C0",whiteSpace:"nowrap"}}>📷{pc}</span>)}{tg.el}</div>
          <button style={{...S.sm,fontSize:14,fontWeight:700,flexShrink:0,whiteSpace:"nowrap"}} onClick={()=>editPoint(idx)}>入力→</button></div></div>);})}
    <div style={{display:"flex",flexDirection:"column",gap:8,marginTop:12}}>
      {treeOn?<div data-docs="1" style={{display:"flex",alignItems:"baseline",gap:8,flexWrap:"wrap",padding:"0 4px"}}><span style={{fontSize:15,fontWeight:800,color:"#333"}}>書類・設定</span><span style={{fontSize:12,color:"#888"}}>{PL[pipeType]} φ{dia}　{road.label}　{steps.length}工程</span></div>
        :<button style={{...S.pri,background:"#fff",color:"#1565C0",border:"2px solid #1565C0"}} onClick={()=>setPoints(p=>[...p,newPoint(p,{name:isKukaku?kkNextName(p,kkCfg.label):nextPointName(p)})])}>{isKukaku?`+ ${kkCfg.label}追加`:"+ 測点追加"}</button>}
      {treeOn?pubExtra:pubCard}
      {isPub&&(planL.length?<button data-plan-open="1" onClick={()=>setScreen("plan")} style={{...S.exp,display:"flex",alignItems:"center",gap:8,textAlign:"left",background:"#F3F8FF",color:"#0D47A1",border:"1px solid #90CAF9"}}><span style={{flex:1,minWidth:0,lineHeight:1.4}}>📋 施工計画書の写真管理<span style={{display:"block",fontSize:12,fontWeight:600,color:planSum.n>0&&planSum.ok===planSum.n?"#2E7D32":"#555"}}>計画の数にそろった {planSum.ok}/{planSum.n}</span></span><span style={{fontSize:12}}>▶</span></button>
        :<button data-plan-open="0" onClick={()=>setScreen("plan")} style={{...S.exp,background:"#fff",color:"#0D47A1",border:"1px dashed #1565C0"}}>＋ 施工計画書の「写真管理」の表に合わせる</button>)}
      {(()=>{
        if(hasAnchors||header.projectType==="simple"||isKukaku)return null;
        const seq=(templates||[]).filter(t=>(Array.isArray(t.items)?t.items:[]).some(i=>String(i).trim().startsWith("@")));
        if(seq.length===0)return null;
        const hasPhotos=Object.values(checkPhotos||{}).some(a=>Array.isArray(a)&&a.length>0);
        return(<div style={{...S.c,background:"#FFF8E1",border:"2px solid #FFB300"}}>
          <div style={{fontSize:14,fontWeight:700,color:"#E65100",marginBottom:4}}>⚠ 施工状況と出来形管理が別画面になっています</div>
          <div style={{fontSize:12,color:"#555",marginBottom:8}}>工程テンプレを適用すると、各測点の画面で「施工状況📷 → 出来形管理📐」が{(seq[0].items||[]).length}項目の一本流れになります。{hasPhotos?"（今のチェックリストの写真は残ります）":""}</div>
          <button style={S.pri} onClick={()=>{setCheckItems(seq[0].items);setToast(`「${seq[0].name}」を適用 → 測点を開いてください`);setTimeout(()=>setToast(""),3000);}}>一本流れにする（{seq[0].name}）</button>
        </div>);})()}
      {!alb&&<button style={{...S.exp,background:"#FFF3E0",color:"#E65100",border:"1px solid #FFCC80"}} onClick={()=>setScreen("album")}>📷 着手前及び完成（写真台帳）</button>}
      <button style={{...S.exp,background:!hasAnchors&&!isKukaku&&checkItems.length>0&&checkItems.filter(it=>!((checkPhotos[it]||[]).length>0)).length>0?"#FFEBEE":"#F5F5F5",color:!hasAnchors&&!isKukaku&&checkItems.length>0&&checkItems.filter(it=>!((checkPhotos[it]||[]).length>0)).length>0?"#C62828":"#555",border:"1px solid #ddd"}} onClick={()=>setScreen("check")}>{isKukaku?"🗂 撮影リスト（項目・順番を編集）":hasAnchors?(pubGs.length>0?"🗂 撮影リスト（項目を足す・外す・並べ替える）":"🗂 工程リスト（撮影順を編集）"):`✓ 撮影チェックリスト${checkItems.length>0?(()=>{const r=checkItems.filter(it=>!((checkPhotos[it]||[]).length>0)).length;return r>0?`（未撮影 ${r}件）`:"（完了✅）";})():""}`}</button>
      {isKukaku?kkPdfCard:<>
      <label style={{display:"flex",alignItems:"flex-start",gap:8,fontSize:13,color:"#333",margin:"8px 4px 4px",lineHeight:1.45,cursor:"pointer"}}><input type="checkbox" checked={header.pdfCover!==false} onChange={e=>{const on=e.target.checked;setHeader(h=>({...h,pdfCover:on}));}} style={{width:20,height:20,flexShrink:0,marginTop:1}}/><span>PDFに測点ごとの表紙を付ける<span style={{display:"block",fontSize:11,color:"#777"}}>出来形PDFは、検査記録表を1測点1枚にしてその測点の表紙にします（外すと、2測点ずつの検査記録表が最初にまとまって出ます）。両面で刷っても表紙は必ず表に来ます</span></span></label>
      {(()=>{const nm=header.chief||"";const known=Object.keys(seals).map(k=>seals[k].name).filter(n=>sealKey(n)!==sealKey(nm));const sb={padding:"8px 12px",fontSize:13,fontWeight:600,borderRadius:8,border:"1px solid #90CAF9",background:"#E3F2FD",color:"#1565C0",cursor:"pointer"};return(
      <div data-chief="1" style={{margin:"6px 0 8px",padding:"8px 10px",border:"1px solid #ddd",borderRadius:10,background:"#fff",fontSize:13,color:"#333"}}>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          <span style={{flex:1,lineHeight:1.45}}>検査記録表の主任技術者：<b style={{whiteSpace:"nowrap"}}>{nm||"（未入力）"}</b>{nm?<span style={{display:"block",fontSize:11,color:chiefSeal?"#2E7D32":"#E65100"}}>{chiefSeal?"印も入ります":"この端末には印が入っていません（PDFには名前だけ）"}</span>:null}</span>
          {chiefSeal&&<img src={chiefSeal} alt="印" style={{width:36,height:36,objectFit:"contain"}}/>}
          <button style={{...sb,background:"#f5f5f5",color:"#555",border:"1px solid #ddd"}} onClick={()=>setChiefOpen(v=>!v)}>{chiefOpen?"閉じる":"名前・印"}</button>
        </div>
        {chiefOpen&&<div style={{marginTop:8}}>
          <input style={S.inp} value={nm} placeholder="例：信濃 太郎" aria-label="主任技術者の名前" onChange={e=>{const v=e.target.value;setHeader(h=>({...h,chief:v}));}}/>
          {known.length>0&&<div style={{display:"flex",flexWrap:"wrap",gap:6,marginTop:6}}>{known.map(n=><button key={n} style={{...sb,padding:"5px 10px",fontSize:12}} onClick={()=>setHeader(h=>({...h,chief:n}))}>{n}（印あり）</button>)}</div>}
          <div style={{display:"flex",flexWrap:"wrap",gap:6,marginTop:8}}>
            <label style={sb}>印の画像を選ぶ<input type="file" accept="image/*" aria-label="印の画像" onChange={onSealPick} style={{display:"none"}}/></label>
            {chiefSeal&&<button style={sb} onClick={onSealTurn}>↻ 向きを回す</button>}
            {chiefSeal&&<button style={{...sb,background:"#fff",color:"#C62828",border:"1px solid #EF9A9A"}} onClick={onSealDel}>この端末から消す</button>}
          </div>
          <div style={{fontSize:11,color:"#777",marginTop:6,lineHeight:1.5}}>名前は工事ごとに覚えます。印の画像は、この端末のこのブラウザの中だけに入ります（クラウドには送りません）。PDFを出す端末で1回だけ入れてください</div>
        </div>}
      </div>);})()}
      {pubBook?<>{pubBook}<button data-qty="1" style={{...S.exp,background:"#F3E5F5",color:"#4A148C",border:"1px solid #CE93D8"}} onClick={()=>{setScreen("qty");window.scrollTo({top:0});}}>🔢 数量のまとめ（チェックシート・数量表と突合）</button></>:<>
      <button style={S.exp} onClick={()=>askOut({k:"deki"})}>出来形PDF（検査記録表＋各測点{steps.length}枚・豆図付き）</button>
      <button style={{...S.exp,background:"#E3F2FD",color:"#1565C0",border:"1px solid #90CAF9"}} onClick={()=>askOut({k:"status"})}>施工状況写真PDF（各測点{mergedSteps.length}枚・黒板欄付き）</button></>}
      <button style={{...S.exp,background:"#E3F2FD",color:"#1565C0",border:"1px solid #90CAF9"}} onClick={()=>{
        let csv="\uFEFF";csv+=`工事名,${header.projectName}\n\n`;csv+=`測点,工程,項目,設計,実測,誤差,判定,日付\n`;
        mainPts.forEach(pt=>{steps.forEach(step=>{step.inputs.forEach(f=>{const d=dv(f,step.id,pt.measured||{});const key=`${step.id}_${f}`;const mv=pt.measured[key]??"";const err=d!==null&&mv!==""?Number(mv)-Number(d):"";const j=err!==""?judge(err,f):"";
          csv+=`${pt.name},${step.name},${f},${d!==null?Math.round(d):""},${mv},${err},${j},${pt.date}\n`;});});});
        const blob=new Blob([csv],{type:"text/csv;charset=utf-8;"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`出来形_${header.projectName||"data"}.csv`;a.click();
        setToast("CSV出力完了");setTimeout(()=>setToast(""),3000);
      }}>CSV出力</button></>}
    </div></>)}
    {isPub&&(hasAnchors||pubGs.length>0)&&<button data-ui={treeOn?"tree":"old"} onClick={()=>setListUi(treeOn)} style={{...S.sm,display:"block",margin:"16px auto 4px",fontSize:12.5,color:"#777",textDecoration:"underline"}}>{treeOn?"前の一覧の形で見る":"撮影ツリーの形で見る"}</button>}
    {toast&&<div style={S.to}>{toast}</div>}
    {showProjList&&(<div onClick={()=>setShowProjList(false)} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.5)",zIndex:9999,display:"flex",alignItems:"flex-start",justifyContent:"center",padding:20,paddingTop:60}}>
      <div onClick={e=>e.stopPropagation()} style={{background:"#fff",borderRadius:12,padding:20,maxWidth:480,width:"100%",maxHeight:"80vh",overflowY:"auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
          <h2 style={{fontSize:18,fontWeight:700,margin:0}}>プロジェクト一覧 <span style={{fontSize:11,color:"#999",fontWeight:500}}>v{APP_VERSION}</span></h2>
          <button style={{background:"none",border:"none",fontSize:24,cursor:"pointer",color:"#888",padding:"0 8px"}} onClick={()=>setShowProjList(false)}>×</button>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12,padding:"8px 10px",background:"#f5f5f5",borderRadius:8}}>
          <span style={{fontSize:13,fontWeight:600,flex:1}}>文字サイズ</span>
          {[["標準",1.0],["大",1.15],["特大",1.3]].map(([l,z])=>(<button key={l} onClick={()=>setZoom(z)} style={{padding:"6px 12px",borderRadius:14,border:`1.5px solid ${fontScale===z?"#1565C0":"#ccc"}`,background:fontScale===z?"#1565C0":"#fff",color:fontScale===z?"#fff":"#555",fontSize:13,fontWeight:700,cursor:"pointer"}}>{l}</button>))}
        </div>
        <button style={{...S.exp,marginBottom:10,background:"#f5f5f5",color:"#555",border:"1px solid #ddd"}} onClick={()=>{window.location.reload();}}>🔄 最新版に更新（v{APP_VERSION}）</button>
        <button style={{...S.exp,marginBottom:10,background:"#E8F5E9",color:"#1B5E20",border:"1px solid #A5D6A7"}} onClick={openRestore}>🛟 復元・履歴（この工事）</button>
        <div style={{fontSize:12,color:"#888",margin:"-4px 0 10px"}}>この端末の名前：{devLabel}　<button onClick={renameDevice} style={{...S.sm,fontSize:12}}>変更</button></div>
        <button style={{...S.pri,marginBottom:12}} onClick={newProject}>+ 新規プロジェクト</button>
        <div style={{display:"flex",gap:6,marginBottom:10,flexWrap:"wrap"}}>
          <button onClick={()=>{setDelMode(m=>!m);setDelSel([]);}} style={{padding:"7px 12px",borderRadius:8,border:"1px solid #ddd",background:delMode?"#FFEBEE":"#fff",color:delMode?"#C62828":"#555",fontSize:13,fontWeight:700,cursor:"pointer"}}>{delMode?"✕ まとめて削除をやめる":"🗑 まとめて削除"}</button>
          {delMode&&<button onClick={()=>setDelSel(projects.filter(p=>!(p.header&&String(p.header.projectName||"").trim())).map(p=>p.id))} style={{padding:"7px 12px",borderRadius:8,border:"1px solid #ddd",background:"#fff",color:"#555",fontSize:13,fontWeight:700,cursor:"pointer"}}>名称なしを全選択</button>}
        </div>
        {delMode&&<button disabled={delSel.length===0} onClick={bulkDelete} style={{...S.pri,marginBottom:12,background:delSel.length?"#C62828":"#ccc"}}>チェックした {delSel.length} 件を削除</button>}
        {projects.length===0?(<div style={{textAlign:"center",padding:"20px 0",color:"#888",fontSize:13}}>プロジェクトなし</div>):(
          [...projects].sort((a,b)=>(b.updatedAt||"").localeCompare(a.updatedAt||"")).map(pj=>{
            const isCurrent=pj.id===currentProjId;
            const pipeLabel=pj.header?.workKind||PL[pj.pipeType||"DCIP"];
            const nameShow=pj.header?.projectName||"(名称未設定)";
            const ptsN=(pj.points||[]).filter(p=>!(p&&p.grp)).length;
            const dt=pj.updatedAt?new Date(pj.updatedAt).toLocaleString("ja-JP",{month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"}):"";
            return(<div key={pj.id} style={{border:isCurrent?"2px solid #1565C0":"1px solid #ddd",borderRadius:10,padding:"10px 12px",marginBottom:8,background:isCurrent?"#E3F2FD":"#fff"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8}}>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:15,fontWeight:700,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{nameShow}{isCurrent&&<span style={{fontSize:12,color:"#1565C0",marginLeft:6}}>（現在）</span>}{pj.localDirty&&<span style={{fontSize:11,color:"#E65100",marginLeft:6}}>📱未同期</span>}</div>
                  <div style={{fontSize:12,color:"#888",marginTop:2}}>{pj.header?.projectType==="kukaku"?`${pipeLabel} / ${ptsN}${kkConfig(pj.checkItems||[]).label}`:<>{pipeLabel} φ{pj.header?.diameter||"—"} / {ptsN}測点</>} / {dt}</div>
                </div>
                <div style={{display:"flex",gap:4,flexShrink:0,alignItems:"center"}}>
                  {delMode?(<input type="checkbox" checked={delSel.includes(pj.id)} onChange={e=>{const on=e.target.checked;setDelSel(p=>on?[...p,pj.id]:p.filter(x=>x!==pj.id));}} style={{width:24,height:24,cursor:"pointer"}}/>):(<>
                  {!isCurrent&&<button style={{...S.sm,fontSize:13,background:"#E3F2FD",padding:"6px 10px",borderRadius:6}} onClick={()=>switchProject(pj.id)}>開く</button>}
                  <button style={{...S.sm,fontSize:13,color:"#C62828",padding:"6px 10px"}} onClick={()=>deleteProject(pj.id)}>削除</button></>)}
                </div>
              </div>
            </div>);
          })
        )}
      </div>
    </div>)}
    </div>);
}

const S={
  w:{maxWidth:540,margin:"0 auto",padding:"8px 0",fontFamily:'"Helvetica Neue","Hiragino Sans",sans-serif',color:"var(--color-text-primary,#1a1a1a)"},
  top:{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14,padding:"0 4px"},
  logo:{fontSize:20,fontWeight:700,margin:0},bg:{fontSize:12,fontWeight:600,background:"#E3F2FD",color:"#1565C0",padding:"3px 10px",borderRadius:20},
  c:{background:"var(--color-background-secondary,#fafafa)",border:"0.5px solid var(--color-border-tertiary,#e0e0e0)",borderRadius:12,padding:14,marginBottom:10},
  ch:{fontSize:14,fontWeight:600,marginBottom:10},lb:{display:"block",fontSize:12,fontWeight:500,color:"#666",marginBottom:3},
  inp:{width:"100%",padding:"10px 12px",fontSize:15,border:"1px solid #ddd",borderRadius:8,background:"#fff",color:"inherit",boxSizing:"border-box",outline:"none"},
  ni:{padding:"8px 6px",fontSize:15,border:"2px solid #FFB300",borderRadius:8,textAlign:"center",background:"#FFFDE7",color:"inherit",boxSizing:"border-box",outline:"none"},
  mi:{width:"100%",padding:"10px 8px",fontSize:17,fontWeight:600,border:"2px solid #FFB300",borderRadius:8,textAlign:"center",background:"#FFFDE7",color:"inherit",boxSizing:"border-box",outline:"none"},
  sel:{padding:"10px",border:"1.5px solid #ddd",borderRadius:10,background:"#fff",cursor:"pointer",textAlign:"center"},selOn:{borderColor:"#1565C0",background:"#E3F2FD"},
  rb:{flex:1,padding:"14px 12px",border:"2px solid #ddd",borderRadius:12,background:"#fff",cursor:"pointer",textAlign:"center",display:"flex",flexDirection:"column",gap:4,alignItems:"center"},rbOn:{borderColor:"#1565C0",background:"#E3F2FD",color:"#1565C0"},
  sfb:{flex:1,padding:"12px",border:"2px solid #ddd",borderRadius:12,background:"#fff",cursor:"pointer",textAlign:"center",display:"flex",flexDirection:"column",gap:2,alignItems:"center"},sfbOn:{borderColor:"#E65100",background:"#FFF3E0",color:"#E65100"},
  db:{padding:"8px 14px",border:"1.5px solid #ddd",borderRadius:10,background:"#fff",cursor:"pointer",textAlign:"center"},dbOn:{borderColor:"#1565C0",background:"#E3F2FD",color:"#1565C0"},
  sn:{width:24,height:24,borderRadius:12,background:"#1565C0",color:"#fff",fontSize:13,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0},
  sd:{width:20,height:20,borderRadius:10,background:"#ddd",color:"#666",fontSize:12,fontWeight:600,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0},
  er:{display:"flex",alignItems:"center",padding:"8px 0",borderBottom:"0.5px solid #eee",gap:4},
  pri:{width:"100%",padding:"14px",fontSize:16,fontWeight:700,background:"#1565C0",color:"#fff",border:"none",borderRadius:12,cursor:"pointer"},
  exp:{width:"100%",padding:"12px",fontSize:14,fontWeight:600,background:"#E8F5E9",color:"#2E7D32",border:"1px solid #A5D6A7",borderRadius:12,cursor:"pointer"},
  bk:{background:"none",border:"none",fontSize:14,color:"#1565C0",cursor:"pointer",fontWeight:500,padding:"4px 0"},
  pc:{background:"#fafafa",border:"0.5px solid #e0e0e0",borderRadius:10,padding:"10px 12px",marginBottom:6},
  sm:{background:"none",border:"none",fontSize:14,color:"#1565C0",cursor:"pointer",fontWeight:500},
  cb:{width:44,height:44,borderRadius:22,border:"2px solid #1565C0",background:"#fff",color:"#1565C0",fontSize:22,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"},
  to:{position:"fixed",bottom:20,left:"50%",transform:"translateX(-50%)",background:"#333",color:"#fff",padding:"10px 24px",borderRadius:8,fontSize:14,fontWeight:500,zIndex:999},
  camBtn:{padding:"7px 12px",border:"1.5px solid #1565C0",borderRadius:8,background:"#E3F2FD",color:"#1565C0",fontSize:14,fontWeight:600,cursor:"pointer",flexShrink:0},
};
