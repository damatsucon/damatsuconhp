var RAW=[];

var ITEMS=[];
var PREFS=["北海道","青森県","岩手県","宮城県","秋田県","山形県","福島県","茨城県","栃木県","群馬県","埼玉県","千葉県","東京都","神奈川県","新潟県","富山県","石川県","福井県","山梨県","長野県","岐阜県","静岡県","愛知県","三重県","滋賀県","京都府","大阪府","兵庫県","奈良県","和歌山県","鳥取県","島根県","岡山県","広島県","山口県","徳島県","香川県","愛媛県","高知県","福岡県","佐賀県","長崎県","熊本県","大分県","宮崎県","鹿児島県","沖縄県"];
var REGIONS={"北海道":["北海道"],"東北":["青森県","岩手県","宮城県","秋田県","山形県","福島県"],"関東":["茨城県","栃木県","群馬県","埼玉県","千葉県","東京都","神奈川県"],"中部":["新潟県","富山県","石川県","福井県","山梨県","長野県","岐阜県","静岡県","愛知県"],"近畿":["三重県","滋賀県","京都府","大阪府","兵庫県","奈良県","和歌山県"],"中国":["鳥取県","島根県","岡山県","広島県","山口県"],"四国":["徳島県","香川県","愛媛県","高知県"],"九州・沖縄":["福岡県","佐賀県","長崎県","熊本県","大分県","宮崎県","鹿児島県","沖縄県"]};
var ORG_TYPES={};
var CAT_HINTS={
"AI・DX":"「入門」で終えず、参加者が自社の仕事を一つ持ち帰って試せる実践型にすると、他地域の企画でも軸がぶれません。",
"人材・労務・採用":"法改正の解説だけでなく、採用・定着の現場の困りごとに寄せると、参加する理由が明確になります。",
"販路・集客":"SNSやチラシなど、明日から直せる具体物に落とすと、小規模事業者に届きやすくなります。",
"経営戦略":"単独テーマより、事業計画や価格転嫁と組み合わせると参加の動機づけが強くなります。",
"創業":"基礎編から実践編へのシリーズ化で、創業前後の継続支援につなげやすくなります。",
"財務・会計":"決算・資金繰り・税制改正など、時期に合わせた開催月の設定が効きます。",
"事業承継":"親族内承継・第三者承継など対象を絞ると、その後の個別相談につなげやすくなります。",
"セキュリティ":"「うちは大丈夫」という思い込みをほぐす、事例型のタイトルが他地域でも見られます。",
"環境・脱炭素":"取引先からの要請という経営課題として位置づけると、参加動機が明確になります。",
"BCP":"地域の災害事情と結びつけると、参加者にとって自分ごとになりやすくなります。",
"補助金・事業計画":"公募時期に合わせ、申請書の自己採点など「持ち帰れる作業」を入れると満足度が上がります。",
"価格転嫁・交渉":"「値上げしたいが言えない」という現場の悩みに寄せ、交渉を度胸ではなく準備の話として設計すると響きます。",
"その他専門":"専門テーマは対象業種・対象者をタイトルで明示すると、届くべき人に届きやすくなります。"};
var DMTC={
"AI・DX":{name:"AI活用セミナー",desc:"経営者の日常業務へのAIの入れ方を、事業計画・補助金／市場調査／プロモーション／業務効率化の4つの柱で、実践報告の形式でお話しします"},
"補助金・事業計画":{name:"補助金活用・事業計画セミナー",desc:"公募要領から審査の評価シートを作り、自分の申請書を自己採点して直していく進め方などをお話しします"},
"販路・集客":{name:"販路開拓・プロモーションセミナー",desc:"市場調査から販路開拓・プロモーションの設計までをお話しします"},
"人材・労務・採用":{name:"人材育成・研修メニュー",desc:"従業員の育成と定着に向けた研修をお手伝いしています"},
"経営戦略":{name:"経営戦略セミナー",desc:"経営計画の立て方と、計画を実行に移す設計をお話しします"},
"価格転嫁・交渉":{name:"価格転嫁・交渉術セミナー",desc:"値上げの交渉を「度胸」ではなく「準備」の話として進める方法をお話しします"}};
var CATS=[];
var MONTHS=[];
var S={pref:"岡山県",cmp:"全国",period:"",shown:30};
var memoText="";
var COLLECTED_DATE_LABEL="2026年12月8日";
var COLLECTED_RANGE_LABEL="2026年12月5日・7日・8日";
function totalCountLabel(){return ITEMS.length.toLocaleString("ja-JP");}
function sourceCitationHtml(){return "<div class='memo-source'><strong>出典：ダーマツコンサルティング調べ</strong>"+COLLECTED_DATE_LABEL+"時点で収集・分類した、全国の経営支援団体等のセミナー案内"+totalCountLabel()+"件に基づきます。すべてのセミナーを網羅したものではありません。</div>";}
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function scrollOpts(){var r=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;return {behavior:r?"auto":"smooth",block:"start"};}
function pct(n,d){return d? (n/d*100):0;}
function pct1(n,d){return pct(n,d).toFixed(1);}
function parsePeriod(v){if(!v)return null;if(v.indexOf(":")>=0){var p=v.split(":");return [p[0],p[1]];}return [v,v];}
function inPeriod(it,per){if(!per)return true;var m0=it.d0.slice(0,7),m1=(it.d1||it.d0).slice(0,7);return m1>=per[0]&&m0<=per[1];}
function scope(pref,per){return ITEMS.filter(function(x){return (pref===null||x.p===pref)&&inPeriod(x,per);});}
function catCounts(items){var m={};items.forEach(function(x){m[x.c]=(m[x.c]||0)+1;});return m;}
function monthLabel(m){var p=m.split("-");return p[0]+"年"+parseInt(p[1],10)+"月";}
function fmtDate(d){if(!d)return "";var p=d.split("-");var dt=new Date(parseInt(p[0],10),parseInt(p[1],10)-1,parseInt(p[2],10));var w=["日","月","火","水","木","金","土"][dt.getDay()];return parseInt(p[1],10)+"月"+parseInt(p[2],10)+"日（"+w+"）";}
function todayStr(){var t=new Date();function z(n){return (n<10?"0":"")+n;}return t.getFullYear()+"-"+z(t.getMonth()+1)+"-"+z(t.getDate());}
function statusOf(it){return (it.d1||it.d0)<todayStr()?"開催済み":"開催予定";}
function regionOf(pref){for(var k in REGIONS){if(REGIONS[k].indexOf(pref)>=0)return k;}return "";}
function monthAdd(m,delta){var p=m.split("-");var dt=new Date(parseInt(p[0],10),parseInt(p[1],10)-1+delta,1);function z(n){return (n<10?"0":"")+n;}return dt.getFullYear()+"-"+z(dt.getMonth()+1);}
function periodLabel(per){if(!per)return "全期間";if(per[0]===per[1])return monthLabel(per[0]);return monthLabel(per[0])+"〜"+monthLabel(per[1]);}

function onMainCtl(){
  S.pref=document.getElementById("prefSel").value;
  S.cmp=document.getElementById("cmpSel").value;
  S.period=document.getElementById("periodSel").value;
  S.shown=30;
  var mp=document.getElementById("memoPref");if(mp)mp.value=S.pref;
  renderAll();
}
function renderAll(){renderKPIs();renderAnswers();renderSummary();renderGauges();renderRankings();renderThemeBars();renderMonthChart();renderCmpExtra();buildOrgFilter();renderList();}
function cmpItems(per){return S.cmp==="全国"?scope(null,per):scope(S.cmp,per);}
function nationalItems(per){return scope(null,per);}
function tokyoItems(per){return scope("東京都",per);}
function renderKPIs(){
  var per=parsePeriod(S.period);
  var a=scope(S.pref,per),b=nationalItems(per),tk=tokyoItems(per);
  document.getElementById("kpiPrefLabel").textContent=S.pref+"の件数（"+periodLabel(per)+"）";
  document.getElementById("kpiPref").textContent=a.length+"件";
  var orgs={};a.forEach(function(x){orgs[x.o]=1;});
  document.getElementById("kpiPrefSub").textContent="（"+Object.keys(orgs).length+"団体）";
  document.getElementById("kpiCmpLabel").textContent="全国の件数（"+periodLabel(per)+"）";
  document.getElementById("kpiCmp").textContent=b.length+"件";
  var orgs2={};b.forEach(function(x){orgs2[x.o]=1;});
  document.getElementById("kpiCmpSub").textContent="（47都道府県・"+Object.keys(orgs2).length+"団体）";
  document.getElementById("kpiTkLabel").textContent="東京都の件数（"+periodLabel(per)+"・先行指標）";
  document.getElementById("kpiTk").textContent=tk.length+"件";
  var orgs3={};tk.forEach(function(x){orgs3[x.o]=1;});
  document.getElementById("kpiTkSub").textContent="（"+Object.keys(orgs3).length+"団体）";
  document.getElementById("ctlNote").textContent="選択中："+S.pref+" ／ "+periodLabel(per)+"（基本比較：全国 ／ 東京は先行指標"+(S.cmp&&S.cmp!=="全国"?" ／ 追加比較："+S.cmp:"")+"）";
  document.getElementById("legendPref").textContent=S.pref;document.getElementById("legendPref3").textContent=S.pref;
  document.getElementById("legendCmp").textContent="全国";
  document.getElementById("legendCmp3").textContent=S.cmp;
  document.getElementById("themeSub").textContent=S.pref+"と全国のテーマ構成比の比較です（金のバーは先行指標としての東京都）。行を選ぶと、そのテーマで下の一覧を絞り込めます。";
  document.getElementById("listSub").textContent="「自分の県＝"+S.pref+"」「期間＝"+periodLabel(per)+"」の条件で絞り込まれています。テーマ・団体・状態・キーワードでさらに絞れます。";
}
function renderAnswers(){
  var per=parsePeriod(S.period);
  var a=scope(S.pref,per),b=nationalItems(per);
  var ac=catCounts(a),bc=catCounts(b);
  document.getElementById("ansTopSub").textContent=S.pref+"（"+periodLabel(per)+"・"+a.length+"件）で開催件数の多い順";
  var top=CATS.map(function(c){return {c:c,n:ac[c]||0};}).sort(function(x,y){return y.n-x.n;}).filter(function(x){return x.n>0;}).slice(0,3);
  document.getElementById("ansTop").innerHTML=top.length?top.map(function(x){return "<li><b>"+esc(x.c)+"</b> "+x.n+"件 <span class='pt'>"+pct1(x.n,a.length)+"%</span></li>";}).join(""):"<li>この条件のセミナーはまだ収集できていません。</li>";
  renderTokyoTrend(per);
}
function renderTokyoTrend(per){
  var tk=scope("東京都",per);
  var months=[];var seen={};tk.forEach(function(x){var m=x.d0.slice(0,7);if(!seen[m]){seen[m]=1;months.push(m);}});months.sort();
  var fallback=false;
  if(months.length<2){tk=scope("東京都",null);months=MONTHS.slice();fallback=true;}
  var first=months[0],rest=months.slice(1);
  var t1=tk.filter(function(x){return x.d0.slice(0,7)===first;});
  var t2=tk.filter(function(x){return rest.indexOf(x.d0.slice(0,7))>=0;});
  var c1=catCounts(t1),c2=catCounts(t2);
  document.getElementById("ansTkSub").textContent="東京都（全"+tk.length+"件）で、"+monthLabel(first)+"とそれ以降（"+rest.map(monthLabel).join("・")+"）の割合の比較。件数と分母（その期間の全件数）を併記しています";
  var rows=CATS.map(function(c){return {c:c,n1:c1[c]||0,n2:c2[c]||0,d:pct(c2[c]||0,t2.length)-pct(c1[c]||0,t1.length)};}).filter(function(x){return x.d>0.05;}).sort(function(x,y){return y.d-x.d;}).slice(0,3);
  document.getElementById("ansTk").innerHTML=rows.length?rows.map(function(x){
    var cntNote=(x.n2<x.n1)?" <span class='zero'>件数自体は減っています（割合のみ上昇）</span>":(x.n2===x.n1?" <span class='zero'>件数は横ばいです（割合のみ上昇）</span>":"");
    return "<li><b>"+esc(x.c)+"</b><br>"+monthLabel(first)+"："+x.n1+"件／全"+t1.length+"件（"+pct1(x.n1,t1.length)+"%）→ 以降："+x.n2+"件／全"+t2.length+"件（"+pct1(x.n2,t2.length)+"%）<br><span class='pt'>割合 +"+x.d.toFixed(1)+"ポイント</span>"+cntNote+"</li>";}).join(""):"<li>この条件では、割合が上がっているテーマは見当たりません。</li>";
  document.getElementById("ansTkFoot").textContent=(fallback?"選択した期間が1か月のため、全期間で計算しています。":"")+"開催件数の割合の変化であり、参加者数の増減ではありません。後の月ほど案内がまだ出そろっていないため、参考値としてご覧ください。東京で先行したテーマは、遅れて地方に広がることがあります。";
}
function renderSummary(){
  var per=parsePeriod(S.period);
  var a=scope(S.pref,per),b=nationalItems(per);
  var ac=catCounts(a),bc=catCounts(b);
  var top=CATS.map(function(c){return {c:c,n:ac[c]||0};}).sort(function(x,y){return y.n-x.n;})[0];
  var html="<strong>"+esc(S.pref)+"のいま（"+periodLabel(per)+"）：</strong>";
  if(a.length===0){html+="この条件で収集できたセミナーはまだありません。";}
  else{
    html+="全"+a.length+"件のうち最も多いのは<strong>"+esc(top.c)+"</strong>で"+top.n+"件（"+pct1(top.n,a.length)+"%）。";
    if(b.length>0){
      var gaps=CATS.map(function(c){return {c:c,an:ac[c]||0,d:pct(bc[c]||0,b.length)-pct(ac[c]||0,a.length)};}).filter(function(x){return x.d>0.05;}).sort(function(x,y){return y.d-x.d;});
      if(gaps.length){var g=gaps[0];html+="全国と比べると<strong>"+esc(g.c)+"</strong>が最も手薄で、割合の差は"+g.d.toFixed(1)+"ポイント"+(g.an===0?"（"+S.pref+"ではまだ開催がありません）":"")+"です。次に企画するなら、この空白が候補になります。";}
    }
  }
  document.getElementById("summaryText").innerHTML=html;
}
var GAUGE_C=2*Math.PI*34;
function gaugeArc(p,color,offset){
  var v=Math.max(0,Math.min(100,p));
  return "<circle cx='42' cy='42' r='34' fill='none' stroke='"+color+"' stroke-width='10' stroke-linecap='round' stroke-dasharray='"+(v/100*GAUGE_C).toFixed(1)+" "+GAUGE_C.toFixed(1)+"' stroke-dashoffset='"+(-(offset||0)/100*GAUGE_C).toFixed(1)+"' transform='rotate(-90 42 42)'/>";
}
function gaugeDonut(arcs){
  return "<svg viewBox='0 0 84 84' aria-hidden='true' focusable='false'><circle cx='42' cy='42' r='34' fill='none' stroke='var(--border)' stroke-width='10'/>"+arcs+"</svg>";
}
function gaugeCell(label,donut,centerB,centerS,name,numHtml,aria){
  return "<figure class='gauge' role='img' aria-label='"+esc(aria)+"'>"
    +"<div class='gauge-donut'>"+donut+"<div class='gauge-center' aria-hidden='true'><b>"+centerB+"</b>"+(centerS?"<span>"+centerS+"</span>":"")+"</div></div>"
    +"<figcaption class='gauge-info'><p class='gauge-label'>"+label+"</p><p class='gauge-name'>"+esc(name)+"</p><p class='gauge-num'>"+numHtml+"</p></figcaption></figure>";
}
function renderGauges(){
  var per=parsePeriod(S.period);
  var a=scope(S.pref,per),b=nationalItems(per),tk=tokyoItems(per);
  var box=document.getElementById("summaryGauges");
  if(!box)return;
  if(a.length===0){box.innerHTML="<p class='gauge-empty'>この条件では、計器に表示できるデータがまだありません。</p>";return;}
  var ac=catCounts(a),bc=catCounts(b),tc=catCounts(tk);
  var pl=periodLabel(per);
  var cells=[];
  /* (1) 県内の最多テーマの割合（0〜100%のドーナツ） */
  var top=CATS.map(function(c){return {c:c,n:ac[c]||0};}).sort(function(x,y){return y.n-x.n;})[0];
  var topP=pct(top.n,a.length);
  cells.push(gaugeCell(
    S.pref+"の最多テーマ",
    gaugeDonut(gaugeArc(topP,"var(--teal)",0)),
    topP.toFixed(1)+"%","県内シェア",
    top.c,
    "<b>"+top.n+"件</b> ／ 全"+a.length+"件",
    S.pref+"（"+pl+"）で最も多いテーマは"+top.c+"で、"+top.n+"件、全"+a.length+"件の"+topP.toFixed(1)+"パーセントです。"
  ));
  /* (2) 最も手薄なテーマと全国との差（県の割合＝深緑、全国までの差分＝青を同じ0〜100%の輪に表示） */
  var gaps=CATS.map(function(c){var ap=pct(ac[c]||0,a.length),bp=pct(bc[c]||0,b.length);return {c:c,an:ac[c]||0,ap:ap,bp:bp,d:bp-ap};}).filter(function(x){return x.d>0.05;}).sort(function(x,y){return y.d-x.d;});
  if(gaps.length){
    var g=gaps[0];
    cells.push(gaugeCell(
      "最も手薄なテーマ（全国との差）",
      gaugeDonut(gaugeArc(g.ap,"var(--teal)",0)+gaugeArc(g.d,"var(--navy)",g.ap)),
      g.d.toFixed(1),"ポイント差",
      g.c,
      S.pref+" <b>"+g.an+"件・"+g.ap.toFixed(1)+"%</b> ／ 全国 <b>"+g.bp.toFixed(1)+"%</b>",
      "最も手薄なテーマは"+g.c+"です。"+S.pref+"では"+g.an+"件で割合は"+g.ap.toFixed(1)+"パーセント、全国は"+g.bp.toFixed(1)+"パーセントで、差は"+g.d.toFixed(1)+"パーセンテージポイントです。"
    ));
  }else{
    cells.push(gaugeCell(
      "最も手薄なテーマ（全国との差）",
      gaugeDonut(""),
      "―","ポイント差",
      "該当なし",
      "全国より割合が小さいテーマはありません",
      "全国より割合が小さいテーマはありません。"
    ));
  }
  /* (3) 東京の先行指標：全国との差が最も大きいテーマの東京での割合（金色） */
  if(tk.length>0){
    var tkRows=CATS.map(function(c){return {c:c,n:tc[c]||0,tp:pct(tc[c]||0,tk.length),bp:pct(bc[c]||0,b.length)};}).filter(function(x){return x.n>0;}).sort(function(x,y){return (y.tp-y.bp)-(x.tp-x.bp)||y.tp-x.tp;});
    var t=tkRows[0];
    cells.push(gaugeCell(
      "東京の先行指標",
      gaugeDonut(gaugeArc(t.tp,"var(--accent)",0)),
      t.tp.toFixed(1)+"%","東京シェア",
      t.c,
      "東京 <b>"+t.n+"件</b> ／ 全"+tk.length+"件（全国は"+t.bp.toFixed(1)+"%）",
      "東京で目立つテーマは"+t.c+"で、東京では"+t.n+"件、全"+tk.length+"件の"+t.tp.toFixed(1)+"パーセントです。全国の割合は"+t.bp.toFixed(1)+"パーセントです。"
    ));
  }else{
    cells.push(gaugeCell(
      "東京の先行指標",
      gaugeDonut(""),
      "―","東京シェア",
      "データなし",
      "この期間の東京の案内はまだ収集できていません",
      "この期間の東京の案内はまだ収集できていません。"
    ));
  }
  box.innerHTML=cells.join("");
}
function renderThemeBars(){
  var per=parsePeriod(S.period);
  var a=scope(S.pref,per),b=nationalItems(per),tk=tokyoItems(per);
  var ac=catCounts(a),bc=catCounts(b),tc=catCounts(tk);
  var sel=document.getElementById("catFilter").value;
  var rows=CATS.map(function(c){return {c:c,an:ac[c]||0,bn:bc[c]||0,tn:tc[c]||0,ap:pct(ac[c]||0,a.length),bp:pct(bc[c]||0,b.length),tp:pct(tc[c]||0,tk.length)};}).sort(function(x,y){return y.ap-x.ap||y.bp-x.bp;});
  var max=0;rows.forEach(function(r){max=Math.max(max,r.ap,r.bp,r.tp);});if(max===0)max=1;
  document.getElementById("themeBars").innerHTML=rows.map(function(r){
    var isSel=sel===r.c;
    return "<button type='button' class='cmp-row"+(isSel?" selected":"")+"' aria-pressed='"+(isSel?"true":"false")+"' aria-label='"+esc(r.c)+"でセミナー一覧を絞り込む' onclick='pickTheme(\""+esc(r.c)+"\")'>"
      +"<span class='cmp-head'><span class='nm'>"+esc(r.c)+"</span><span class='vl'>"+S.pref+" <b>"+r.an+"件・"+r.ap.toFixed(1)+"%</b> ／ 全国 <b>"+r.bn+"件・"+r.bp.toFixed(1)+"%</b> ／ 東京 <b>"+r.tn+"件・"+r.tp.toFixed(1)+"%</b></span></span>"
      +"<span class='cmp-track'><span class='cmp-fill' style='width:"+(r.ap/max*100)+"%'></span></span>"
      +"<span class='cmp-track sub'><span class='cmp-fill sub' style='width:"+(r.bp/max*100)+"%'></span></span>"
      +"<span class='cmp-track tk'><span class='cmp-fill tk' style='width:"+(r.tp/max*100)+"%'></span></span></button>";}).join("");
}
function renderRankings(){
  var per=parsePeriod(S.period);
  var a=scope(S.pref,per),b=nationalItems(per),tk=tokyoItems(per);
  var ac=catCounts(a),bc=catCounts(b),tc=catCounts(tk);
  var rows=CATS.map(function(c){
    var ap=pct(ac[c]||0,a.length),bp=pct(bc[c]||0,b.length),tp=pct(tc[c]||0,tk.length);
    return {c:c,an:ac[c]||0,tn:tc[c]||0,ap:ap,bp:bp,tp:tp,d:bp-ap};
  }).filter(function(x){return x.d>0.05;}).sort(function(x,y){return y.d-x.d;});
  document.getElementById("rankList").innerHTML=rows.length?rows.map(function(x,i){
    var tag=(x.tn>0&&x.tp>=x.bp)?" <span class='tk-tag'>東京で目立つ</span>":"";
    return "<div class='rank-row'><span class='rk-nm'>"+(i+1)+"．"+esc(x.c)+tag+"</span>"
      +"<span class='rk-vl'>"+S.pref+" <b>"+x.an+"件・"+x.ap.toFixed(1)+"%</b></span>"
      +"<span class='rk-vl'>全国 <b>"+x.bp.toFixed(1)+"%</b></span>"
      +"<span class='rk-gap'>差 "+x.d.toFixed(1)+"ポイント</span>"
      +"<span class='rk-vl'>東京 <b>"+x.tn+"件・"+x.tp.toFixed(1)+"%</b></span>"
      +"<span class='rk-actions'><button type='button' class='mini-btn' onclick='goList(\""+esc(x.c)+"\")'>一覧で見る</button><button type='button' class='mini-btn ghost' onclick='goMemo(\""+esc(x.c)+"\")'>企画メモへ</button></span></div>";
  }).join(""):"<p class='sec-note'>この条件では、全国より割合が小さいテーマは見当たりません。</p>";
  var note="比較相手は全国（"+b.length+"件）です。「東京で目立つ」は、東京での割合が全国の割合以上のテーマです。";
  note+=" ※注意："+S.pref+"の件数は"+a.length+"件です。県内件数が少ない場合は、1件の増減でも割合や全国との差が大きく振れやすいため、順位や差を断定せず、参考値として扱ってください。";
  document.getElementById("rankNote").textContent=note;
}
function renderCmpExtra(){
  var per=parsePeriod(S.period);
  var note=document.getElementById("cmpNote"),box=document.getElementById("cmpBars");
  var card=document.getElementById("cmpExtraCard");
  if(S.cmp==="全国"){
    card.classList.add("hidden");
    box.innerHTML="";return;
  }
  card.classList.remove("hidden");
  if(S.cmp===S.pref){
    note.innerHTML="比べる相手が自分の県（<b>"+esc(S.pref)+"</b>）と同じです。別の県を選ぶと、ここにテーマ別の追加比較が表示されます。";
    box.innerHTML="";return;
  }
  var a=scope(S.pref,per),b=scope(S.cmp,per);
  var ac=catCounts(a),bc=catCounts(b);
  var gaps=CATS.map(function(c){return {c:c,an:ac[c]||0,d:pct(bc[c]||0,b.length)-pct(ac[c]||0,a.length)};}).filter(function(x){return x.d>0.05;}).sort(function(x,y){return y.d-x.d;});
  note.innerHTML="<b>"+esc(S.pref)+"</b>（"+a.length+"件）と<b>"+esc(S.cmp)+"</b>（"+b.length+"件）の追加比較です（"+periodLabel(per)+"）。"+(gaps.length?"割合の差が最も大きいのは<b>"+esc(gaps[0].c)+"</b>で、"+S.cmp+"の方が"+gaps[0].d.toFixed(1)+"ポイント高い構成です。":"割合で相手を上回るテーマは見当たりません。");
  var rows=CATS.map(function(c){return {c:c,an:ac[c]||0,bn:bc[c]||0,ap:pct(ac[c]||0,a.length),bp:pct(bc[c]||0,b.length)};}).sort(function(x,y){return y.ap-x.ap||y.bp-x.bp;});
  var max=0;rows.forEach(function(r){max=Math.max(max,r.ap,r.bp);});if(max===0)max=1;
  box.innerHTML=rows.map(function(r){
    return "<div class='cmp-row'>"
      +"<div class='cmp-head'><span class='nm'>"+esc(r.c)+"</span><span class='vl'>"+S.pref+" <b>"+r.an+"件・"+r.ap.toFixed(1)+"%</b> ／ "+S.cmp+" <b>"+r.bn+"件・"+r.bp.toFixed(1)+"%</b></span></div>"
      +"<div class='cmp-track'><div class='cmp-fill' style='width:"+(r.ap/max*100)+"%'></div></div>"
      +"<div class='cmp-track sub'><div class='cmp-fill sub' style='width:"+(r.bp/max*100)+"%'></div></div></div>";}).join("");
}
function pickTheme(c){
  var sel=document.getElementById("catFilter");
  sel.value=(sel.value===c)?"":c;
  S.shown=30;renderThemeBars();renderList();
  document.getElementById("listSub").scrollIntoView(scrollOpts());
}
function goList(c){
  document.getElementById("catFilter").value=c;
  S.shown=30;renderThemeBars();renderList();
  document.getElementById("listTitle").scrollIntoView(scrollOpts());
}
function goMemo(c){
  document.getElementById("memoPref").value=S.pref;
  document.getElementById("memoCat").value=c;
  buildMemo();
}
function renderMonthChart(){
  var today=todayStr();
  var m0=today.slice(0,7);
  var months=[m0,monthAdd(m0,1),monthAdd(m0,2)];
  var a=scope(S.pref,null),b=cmpItems(null);
  function cnt(items,m){return items.filter(function(x){return x.d0.slice(0,7)===m&&(x.d1||x.d0)>=today;}).length;}
  function mini(label,items,cls){
    var rows=months.map(function(m){return {m:m,n:cnt(items,m)};});
    var max=0;rows.forEach(function(r){max=Math.max(max,r.n);});if(max===0)max=1;
    var total=rows.reduce(function(s,r){return s+r.n;},0);
    var bars=rows.map(function(r){
      return "<div class='month-col'><div class='month-pair'><div class='month-bar "+cls+"' style='height:"+Math.max(2,r.n/max*100)+"%'><span>"+r.n+"件</span></div></div></div>";}).join("");
    var labels=rows.map(function(r){return "<div class='month-label' style='flex:1'>"+monthLabel(r.m)+"</div>";}).join("");
    return "<div class='month-mini'><div class='month-mini-title'>"+esc(label)+"（3か月合計 "+total+"件・目盛りはこの表示専用）</div><div class='month-chart'>"+bars+"</div><div style='display:flex;gap:10px'>"+labels+"</div></div>";
  }
  document.getElementById("monthChart").innerHTML=mini(S.pref,a,"a")+mini(S.cmp,b,"b");
}
function buildOrgFilter(){
  var per=parsePeriod(S.period);
  var items=listBase(per);
  var m={};items.forEach(function(x){m[x.o]=(m[x.o]||0)+1;});
  var orgs=Object.keys(m).sort(function(x,y){return m[y]-m[x]||x.localeCompare(y,"ja");});
  var sel=document.getElementById("orgFilter");
  var cur=sel.value;
  sel.innerHTML="<option value=''>すべての団体</option>"+orgs.map(function(o){return "<option value='"+esc(o)+"'>"+esc(o)+"（"+m[o]+"件）</option>";}).join("");
  if(cur&&m[cur])sel.value=cur;
}
function listBase(per){
  var sc=document.getElementById("searchScope");
  return (sc&&sc.value==="全国")?scope(null,per):scope(S.pref,per);
}
function filteredList(){
  var per=parsePeriod(S.period);
  var cat=document.getElementById("catFilter").value;
  var org=document.getElementById("orgFilter").value;
  var st=document.getElementById("statusFilter").value;
  var q=document.getElementById("searchInput").value.trim();
  var terms=q?q.split(/\s+/).map(function(t){return t.toLowerCase();}):[];
  return listBase(per).filter(function(x){
    if(cat&&x.c!==cat)return false;
    if(org&&x.o!==org)return false;
    if(st&&statusOf(x)!==st)return false;
    if(terms.length){
      var hay=(x.t+" "+x.o+" "+x.lec+" "+x.tg+" "+x.c+" "+x.nt).toLowerCase();
      for(var i=0;i<terms.length;i++){if(hay.indexOf(terms[i])<0)return false;}
    }
    return true;
  }).sort(function(x,y){return x.d0<y.d0?-1:x.d0>y.d0?1:(x.t<y.t?-1:1);});
}
function renderList(){
  var list=filteredList();
  var show=list.slice(0,S.shown);
  var per=parsePeriod(S.period);
  var scEl=document.getElementById("searchScope");
  var isNat=scEl&&scEl.value==="全国";
  document.getElementById("listSub").textContent=isNat
    ?"キーワード検索の範囲は全国です（「自分の県」の絞り込みは解除されています）。期間＝"+periodLabel(per)+"。テーマ・団体・状態・キーワードでさらに絞れます。結果は開催日順です。"
    :"「自分の県＝"+S.pref+"」「期間＝"+periodLabel(per)+"」の条件で絞り込まれています。テーマ・団体・状態・キーワードでさらに絞れます。";
  var q=document.getElementById("searchInput").value.trim();
  document.getElementById("resultCount").textContent=(q?"キーワード「"+q+"」の該当 "+list.length+"件中 ":"全"+list.length+"件中 ")+show.length+"件を表示";
  document.getElementById("tbody").innerHTML=show.map(function(x){
    var subs=[];if(x.f)subs.push(esc(x.f));if(x.fee)subs.push(esc(x.fee));if(x.lec)subs.push("講師："+esc(x.lec));
    var date=fmtDate(x.d0);if(x.d1&&x.d1!==x.d0)date+=" 〜 "+fmtDate(x.d1);
    var st=statusOf(x);
    return "<tr><td><span class='badge pref-badge'>"+esc(x.p)+"</span></td>"
      +"<td class='date-cell'>"+date+"</td>"
      +"<td class='org-cell'>"+esc(x.o)+"</td>"
      +"<td class='title-cell'>"+esc(x.t)+(subs.length?"<div class='title-sub'>"+subs.join(" ／ ")+"</div>":"")+"</td>"
      +"<td><span class='badge cat-badge'>"+esc(x.c)+"</span></td>"
      +"<td><span class='badge "+(st==="開催済み"?"badge-done":"badge-upcoming")+"'>"+st+"</span></td>"
      +"<td><a class='source-link' href='"+esc(x.u)+"' target='_blank' rel='noopener' aria-label='出典："+esc(x.t)+"（新しいタブで開きます）'>出典 ↗</a></td></tr>";}).join("");
  var empty=document.getElementById("emptyState");
  if(list.length===0){empty.classList.remove("hidden");empty.textContent="条件に合うセミナーが見つかりませんでした。キーワード・検索範囲・県・期間・テーマを変えてお試しください。";}
  else empty.classList.add("hidden");
  var more=document.getElementById("moreBtn");
  if(list.length>S.shown){more.classList.remove("hidden");more.textContent="もっと見る（残り"+(list.length-S.shown)+"件）";}
  else more.classList.add("hidden");
}
function showMore(){S.shown+=30;renderList();}
function onListFilter(){S.shown=30;renderThemeBars();renderList();}
function onSearchScope(){S.shown=30;buildOrgFilter();renderList();}
function clearFilters(){
  document.getElementById("catFilter").value="";document.getElementById("orgFilter").value="";
  document.getElementById("statusFilter").value="";document.getElementById("searchInput").value="";
  document.getElementById("searchScope").value="県";
  S.shown=30;buildOrgFilter();renderThemeBars();renderList();
}

/* ---------- 企画メモ ---------- */
function buildMemo(){
  var mp=document.getElementById("memoPref").value;
  var mm=document.getElementById("memoMonth").value;
  var mc=document.getElementById("memoCat").value;
  var prefAll=ITEMS.filter(function(x){return x.p===mp;});
  var natAll=ITEMS;
  var tkAll=ITEMS.filter(function(x){return x.p==="東京都";});
  var pc=prefAll.filter(function(x){return x.c===mc;});
  var nc=natAll.filter(function(x){return x.c===mc;});
  var tc=tkAll.filter(function(x){return x.c===mc;});
  var pShare=pct(pc.length,prefAll.length),nShare=pct(nc.length,natAll.length),tShare=pct(tc.length,tkAll.length);
  var diffN=pShare-nShare,diffT=pShare-tShare;
  var verdict,verdictCls;
  if(pc.length===0){verdict="手薄（"+mp+"では開催がまだありません）";}
  else if(diffN<=-3){verdict="手薄（全国より割合が小さい）";}
  else if(diffN>=3){verdict="厚い（全国より割合が大きい）";}
  else{verdict="平均的（全国とほぼ同じ水準）";}
  function inMonth(x,m){return x.d0.slice(0,7)<=m&&(x.d1||x.d0).slice(0,7)>=m;}
  var overlap=prefAll.filter(function(x){return x.c===mc&&inMonth(x,mm);}).sort(function(a,b){return a.d0<b.d0?-1:1;});
  var region=regionOf(mp);
  var neighbors=(REGIONS[region]||[]).filter(function(p){return p!==mp;});
  var near=ITEMS.filter(function(x){return neighbors.indexOf(x.p)>=0&&x.c===mc&&inMonth(x,mm);}).sort(function(a,b){return a.d0<b.d0?-1:1;});
  var nearNote="";
  if(near.length===0){
    var mmPrev=monthAdd(mm,-1),mmNext=monthAdd(mm,1);
    near=ITEMS.filter(function(x){return neighbors.indexOf(x.p)>=0&&x.c===mc&&(inMonth(x,mmPrev)||inMonth(x,mmNext));}).sort(function(a,b){return a.d0<b.d0?-1:1;});
    nearNote="（"+monthLabel(mm)+"には近隣県の類似予定がないため、前後の月を表示しています）";
  }
  var examples=[];var seenOrg={};
  nc.filter(function(x){return x.p!==mp;}).sort(function(a,b){return a.d0<b.d0?1:-1;}).forEach(function(x){
    if(examples.length>=5)return;if(seenOrg[x.o])return;seenOrg[x.o]=1;examples.push(x);});
  var fmtKnown=nc.filter(function(x){return x.f;});
  var onlineN=fmtKnown.filter(function(x){return x.f.indexOf("オンライン")>=0||x.f.indexOf("ハイブリッド")>=0;}).length;
  var feeKnown=nc.filter(function(x){return x.fee;});
  var freeN=feeKnown.filter(function(x){return x.fee==="無料";}).length;
  var angles=[];
  if(pc.length===0||diffN<=-3){angles.push(mc+"は"+mp+"では手薄なため、「地域で初めての"+mc+"」という位置づけで、基本編・入門編から設計できます。先行事例が少ない分、他地域のタイトル例がそのまま参考になります。");}
  else if(diffN>=3){angles.push(mc+"は"+mp+"でも開催が多いテーマです。同じ切り口では埋もれるため、対象業種や対象者を絞った実践編で差別化するのが有効です。");}
  else{angles.push(mc+"は"+mp+"でも全国並みに開催されています。他地域のタイトル例から、まだ地元で見ない切り口（対象の絞り方・形式）を拾うと企画が立ちます。");}
  if(fmtKnown.length>=5){angles.push("全国の"+mc+"では、形式を確認できた"+fmtKnown.length+"件のうちオンライン／ハイブリッドが"+onlineN+"件（"+pct1(onlineN,fmtKnown.length)+"%）です。遠方の参加者を取り込むなら、オンライン併用が標準的な選択肢になっています。");}
  if(feeKnown.length>=5){angles.push("参加費は、確認できた"+feeKnown.length+"件のうち無料が"+freeN+"件（"+pct1(freeN,feeKnown.length)+"%）です。");}
  if(CAT_HINTS[mc])angles.push(CAT_HINTS[mc]);
  var overlapHtml;
  if(overlap.length===0){overlapHtml="<div class='overlap-ok'><strong>重なりチェック：</strong>"+monthLabel(mm)+"に"+mp+"で"+mc+"の開催予定は確認できませんでした（収集分では重なりなし）。日程面では置きやすい月です。</div>";}
  else if(overlap.length<=2){overlapHtml="<div class='overlap-warn'><strong>重なりチェック：</strong>"+monthLabel(mm)+"に"+mp+"で"+mc+"が"+overlap.length+"件あります。日程をずらすか、対象・切り口を分ける検討をおすすめします。<ul>"+overlap.map(function(x){return "<li>"+fmtDate(x.d0)+"｜"+esc(x.o)+"「"+esc(x.t)+"」</li>";}).join("")+"</ul></div>";}
  else{overlapHtml="<div class='overlap-warn'><strong>重なりチェック：</strong>"+monthLabel(mm)+"に"+mp+"で"+mc+"が"+overlap.length+"件と多く、競合が激しい月です。月をずらすか、切り口を大きく変える検討をおすすめします。<ul>"+overlap.map(function(x){return "<li>"+fmtDate(x.d0)+"｜"+esc(x.o)+"「"+esc(x.t)+"」</li>";}).join("")+"</ul></div>";}
  var d=DMTC[mc];
  var dmtcHtml=d?"<div class='dmtc'>なお、このテーマについては、ダーマツコンサルティング（中小企業診断士・松田周司）でも対応するセミナーをご用意しています ― <b>"+esc(d.name)+"</b>："+esc(d.desc)+"。ご関心があれば、<a href='https://dmtc-biz.com/' target='_blank' rel='noopener'>公式サイト</a>からお気軽にお声がけください。</div>":"";
  var html="<div class='memo' id='memoCard'>"
    +"<h3>企画メモ｜"+esc(mp)+" × "+monthLabel(mm)+" × "+esc(mc)+"</h3>"
    +"<p class='memo-meta'>作成日："+COLLECTED_DATE_LABEL+" ／ 根拠データ：全国47都道府県・"+totalCountLabel()+"件（"+COLLECTED_RANGE_LABEL+"収集分）。収集できた範囲での傾向であり、全件ではありません。</p>"
    +"<h4>このテーマの手薄さ</h4>"
    +"<p><span class='verdict'>判定："+verdict+"</span><br>"
    +esc(mp)+"では全"+prefAll.length+"件中 "+pc.length+"件（"+pShare.toFixed(1)+"%）。全国では全"+natAll.length+"件中 "+nc.length+"件（"+nShare.toFixed(1)+"%）で、差は"+(diffN>=0?"+":"")+diffN.toFixed(1)+"ポイント。東京都では全"+tkAll.length+"件中 "+tc.length+"件（"+tShare.toFixed(1)+"%）で、差は"+(diffT>=0?"+":"")+diffT.toFixed(1)+"ポイントです。</p>"
    +"<h4>同じ月・同じテーマの重なり</h4>"+overlapHtml
    +"<h4>近隣県（"+esc(region)+"地方）の類似予定</h4>"
    +(near.length?"<ul>"+near.slice(0,6).map(function(x){return "<li>"+fmtDate(x.d0)+"｜"+esc(x.p)+"・"+esc(x.o)+"「"+esc(x.t)+"」 <a href='"+esc(x.u)+"' target='_blank' rel='noopener' aria-label='出典："+esc(x.t)+"（新しいタブで開きます）'>出典 ↗</a></li>";}).join("")+"</ul>":"<p>近隣県でも類似の予定は確認できませんでした。")+(nearNote?"<p style='font-size:12.5px;color:var(--muted)'>"+nearNote+"</p>":"")
    +"<h4>他地域のタイトル例（同じテーマ）</h4>"
    +"<ul>"+examples.map(function(x){return "<li>"+esc(x.p)+"・"+esc(x.o)+"「"+esc(x.t)+"」（"+fmtDate(x.d0)+"） <a href='"+esc(x.u)+"' target='_blank' rel='noopener' aria-label='出典："+esc(x.t)+"（新しいタブで開きます）'>出典 ↗</a></li>";}).join("")+"</ul>"
    +"<h4>企画の切り口案</h4><ul>"+angles.map(function(t){return "<li>"+esc(t)+"</li>";}).join("")+"</ul>"
    +dmtcHtml
    +sourceCitationHtml()
    +"<div class='memo-actions'><button class='btn' onclick='copyMemo()'>メモをコピー</button><span class='copy-done hidden' id='copyDone'>コピーしました</span><span style='font-size:12.5px;color:var(--muted);align-self:center'>印刷はブラウザの印刷機能で（メモだけが印刷されます）</span></div>"
    +"</div>";
  document.getElementById("memoOut").innerHTML=html;
  document.body.classList.add("has-memo");
  var lines=[];
  lines.push("企画メモ｜"+mp+" × "+monthLabel(mm)+" × "+mc);
  lines.push("作成日："+COLLECTED_DATE_LABEL+"／根拠データ：全国47都道府県・"+totalCountLabel()+"件（"+COLLECTED_RANGE_LABEL+"収集分）。収集できた範囲での傾向であり、全件ではありません。");
  lines.push("");
  lines.push("■ このテーマの手薄さ");
  lines.push("判定："+verdict);
  lines.push(mp+"：全"+prefAll.length+"件中 "+pc.length+"件（"+pShare.toFixed(1)+"%）／ 全国：全"+natAll.length+"件中 "+nc.length+"件（"+nShare.toFixed(1)+"%、差 "+(diffN>=0?"+":"")+diffN.toFixed(1)+"ポイント）／ 東京都：全"+tkAll.length+"件中 "+tc.length+"件（"+tShare.toFixed(1)+"%、差 "+(diffT>=0?"+":"")+diffT.toFixed(1)+"ポイント）");
  lines.push("");
  lines.push("■ 同じ月・同じテーマの重なり");
  if(overlap.length===0)lines.push(monthLabel(mm)+"に"+mp+"で"+mc+"の開催予定は確認できませんでした（収集分では重なりなし）。");
  else{lines.push(monthLabel(mm)+"に"+mp+"で"+mc+"が"+overlap.length+"件あります。");overlap.forEach(function(x){lines.push("・"+fmtDate(x.d0)+"｜"+x.o+"「"+x.t+"」");});}
  lines.push("");
  lines.push("■ 近隣県（"+region+"地方）の類似予定"+nearNote);
  if(near.length===0)lines.push("近隣県でも類似の予定は確認できませんでした。");
  else near.slice(0,6).forEach(function(x){lines.push("・"+fmtDate(x.d0)+"｜"+x.p+"・"+x.o+"「"+x.t+"」 "+x.u);});
  lines.push("");
  lines.push("■ 他地域のタイトル例（同じテーマ）");
  examples.forEach(function(x){lines.push("・"+x.p+"・"+x.o+"「"+x.t+"」（"+fmtDate(x.d0)+"） "+x.u);});
  lines.push("");
  lines.push("■ 企画の切り口案");
  angles.forEach(function(t){lines.push("・"+t);});
  if(d){lines.push("");lines.push("※ このテーマについては、ダーマツコンサルティング（中小企業診断士・松田周司）でも「"+d.name+"」をご用意しています。"+d.desc+"。 https://dmtc-biz.com/");}
  lines.push("");
  lines.push("―");
  lines.push("出典：ダーマツコンサルティング調べ");
  lines.push(COLLECTED_DATE_LABEL+"時点で収集・分類した、全国の経営支援団体等のセミナー案内"+totalCountLabel()+"件に基づきます。すべてのセミナーを網羅したものではありません。");
  memoText=lines.join("\n");
  document.getElementById("memoCard").scrollIntoView(scrollOpts());
}
function copyMemo(){
  function done(){var el=document.getElementById("copyDone");if(el){el.classList.remove("hidden");setTimeout(function(){el.classList.add("hidden");},2500);}}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(memoText).then(done,function(){fallback();});}
  else fallback();
  function fallback(){var ta=document.createElement("textarea");ta.value=memoText;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();try{document.execCommand("copy");done();}catch(e){}document.body.removeChild(ta);}
}

/* ---------- init ---------- */
function buildMonthOptions(){
  var periodSel=document.getElementById("periodSel");
  var memoMonth=document.getElementById("memoMonth");
  if(!MONTHS.length)return;
  var first=MONTHS[0],last=MONTHS[MONTHS.length-1];
  var opts="<option value=''>全期間（"+monthLabel(first)+"〜"+monthLabel(last)+"）</option>";
  MONTHS.forEach(function(m){opts+="<option value='"+m+"'>"+monthLabel(m)+"</option>";});
  if(MONTHS.length>1){opts+="<option value='"+MONTHS[1]+":"+last+"'>"+monthLabel(MONTHS[1])+"〜"+monthLabel(last)+"</option>";}
  periodSel.innerHTML=opts;
  var memoOpts="";
  MONTHS.forEach(function(m){memoOpts+="<option value='"+m+"'"+(m==="2027-01"?" selected":"")+">"+monthLabel(m)+"</option>";});
  memoMonth.innerHTML=memoOpts;
  if(!memoMonth.value)memoMonth.value=MONTHS[Math.min(1,MONTHS.length-1)];
}
function initDashboard(data){
  var meta=data.meta||{};
  RAW=data.items||[];
  ITEMS=RAW.map(function(a){return {p:a[0],o:a[1],d0:a[2],d1:a[3],t:a[4],c:a[5],u:a[6],f:a[7],fee:a[8],lec:a[9],tg:a[10],nt:a[11]};});
  ORG_TYPES=meta.orgTypes||{};
  if(meta.collectedDateLabel)COLLECTED_DATE_LABEL=meta.collectedDateLabel;
  if(meta.collectedRangeLabel)COLLECTED_RANGE_LABEL=meta.collectedRangeLabel;
  var cm={};ITEMS.forEach(function(x){cm[x.c]=(cm[x.c]||0)+1;});
  CATS=Object.keys(cm).sort(function(a,b){return cm[b]-cm[a];});
  var ms={};ITEMS.forEach(function(x){ms[x.d0.slice(0,7)]=1;});
  MONTHS=Object.keys(ms).sort();
  buildMonthOptions();
  var prefSel=document.getElementById("prefSel");
  prefSel.innerHTML=PREFS.map(function(p){return "<option value='"+p+"'"+(p===S.pref?" selected":"")+">"+p+"</option>";}).join("");
  var cmpSel=document.getElementById("cmpSel");
  cmpSel.innerHTML="<option value='全国' selected>全国</option>"+PREFS.map(function(p){return "<option value='"+p+"'>"+p+"</option>";}).join("");
  var memoPref=document.getElementById("memoPref");
  memoPref.innerHTML=PREFS.map(function(p){return "<option value='"+p+"'"+(p===S.pref?" selected":"")+">"+p+"</option>";}).join("");
  document.getElementById("memoCat").innerHTML=CATS.map(function(c){return "<option value='"+esc(c)+"'>"+esc(c)+"</option>";}).join("");
  document.getElementById("catFilter").innerHTML="<option value=''>すべてのテーマ分類</option>"+CATS.map(function(c){return "<option value='"+esc(c)+"'>"+esc(c)+"</option>";}).join("");
  var orgSet={};ITEMS.forEach(function(x){orgSet[x.o]=1;});
  document.getElementById("metaLine").textContent="最終収集日："+COLLECTED_DATE_LABEL+" ／ 収集件数："+totalCountLabel()+"件 ／ 主催団体数："+Object.keys(orgSet).length+"団体 ／ 出典：ダーマツコンサルティング調べ";
  var pc={};ITEMS.forEach(function(x){pc[x.p]=(pc[x.p]||0)+1;});
  document.getElementById("prefCounts").innerHTML=PREFS.map(function(p){return "<span class='tag'>"+p+" "+(pc[p]||0)+"件</span>";}).join("");
  document.getElementById("orgTypeCounts").innerHTML=Object.keys(ORG_TYPES).map(function(k){return "<span class='tag'>"+k+" "+ORG_TYPES[k]+"件</span>";}).join("");
  if(meta.missing){
    var mf=document.getElementById("missingFee"),mfo=document.getElementById("missingFormat"),ml=document.getElementById("missingLecturer");
    if(mf)mf.textContent=meta.missing.fee; if(mfo)mfo.textContent=meta.missing.format; if(ml)ml.textContent=meta.missing.lecturer;
  }
  renderAll();
}
(function(){
  fetch("data/seminar-dashboard-data.json",{cache:"no-cache"})
    .then(function(r){if(!r.ok)throw new Error("data load failed");return r.json();})
    .then(initDashboard)
    .catch(function(){
      var el=document.getElementById("loadError");
      if(el){el.classList.remove("hidden");}
      var st=document.getElementById("summaryText");
      if(st)st.textContent="データを読み込めませんでした。時間をおいて、ページを再読み込みしてください。";
    });
})();
