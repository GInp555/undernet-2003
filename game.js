(()=>{'use strict';
const KEY='undernet_2003_alpha_v6',AP_BASE=6;
const $=id=>document.getElementById(id);
const rand=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const yen=v=>Math.round(v).toLocaleString('ja-JP')+'円';
const SIZE={tiny:{label:'極小',range:[1,7]},small:{label:'小',range:[15,72]},medium:{label:'中',range:[85,320]},large:{label:'大',range:[390,1120]}};
const QUALITY={complete:['完全品','💎'],low:['劣化品','📼'],cut:['欠落あり','✂️'],fake:['偽装','🎭'],corrupt:['破損','💥'],virus:['ウイルス','🦠']};
const GENRES=[
 {id:'single',size:'tiny',label:'楽曲・単曲',names:['深夜ラジオのエンディング曲','地下アイドルの幻のデモ音源','未公開ライブ音源','廃盤シングル'],ext:['mp3'],risk:0.02,pay:90},
 {id:'serial',size:'tiny',label:'連載漫画・最新話',names:['海賊冒険譚 第108話','学園超能力バトル 最新話','月刊ロボット漫画 最新話'],ext:['zip','jpg'],risk:0.29,pay:130},
 {id:'illustration',size:'tiny',label:'イラスト',names:['人気作品の非公式イラスト集','謎の絵師のCG1枚','古い画像掲示板のログ'],ext:['jpg','png','zip'],risk:0.28,pay:120},
 {id:'tips',size:'tiny',label:'攻略情報・裏技',names:['裏技大全・改訂版','誰も知らない攻略メモ','未検証の解析ノート'],ext:['txt','zip'],risk:0.19,pay:85},
 {id:'unknownExe',size:'tiny',label:'正体不明の小型ツール',names:['謎の高速化パッチ','再生補助ツール','便利そうな小物ソフト'],ext:['exe','zip'],risk:0.56,pay:140},
 {id:'album',size:'small',label:'楽曲アルバム',names:['廃盤アルバム全曲','インディーズ全曲集','路上ライブ音源集'],ext:['zip','rar'],risk:0.07,pay:330},
 {id:'comic',size:'small',label:'漫画単行本',names:['週刊漫画の単行本 第1巻','幻の読み切り単行本','ロボット漫画 復刻巻'],ext:['zip','rar','pdf'],risk:0.23,pay:360},
 {id:'doujin',size:'small',label:'同人作品集',names:['同人CG集・初版','小規模即売会の記念作品','有志制作画集'],ext:['zip','rar'],risk:0.23,pay:420},
 {id:'manual',size:'small',label:'設定資料・攻略本',names:['絶版攻略本・データ版','未公開設定集','開発ノートとラフ集'],ext:['zip','pdf'],risk:0.13,pay:400},
 {id:'tool',size:'small',label:'便利ソフト・改造ツール',names:['PCカスタムツール','非公式拡張パック','怪しい修復ソフト'],ext:['exe','zip'],risk:0.44,pay:350},
 {id:'adultMovie',size:'medium',label:'大人向け映像',names:['深夜配信の映像集','レトロ映像・高画質版','人気シリーズ総集編'],ext:['avi','mpg'],risk:0.48,pay:820},
 {id:'game',size:'medium',label:'ゲームデータ',names:['幻のPCゲーム完全版','名作ゲーム移植版','懐かしいゲーム体験版'],ext:['zip','iso','rar'],risk:0.47,pay:850},
 {id:'tv',size:'medium',label:'テレビ録画',names:['地方局の深夜番組','テレビの放送事故集','幻の特番録画'],ext:['avi','mpg'],risk:0.24,pay:570},
 {id:'anime',size:'medium',label:'アニメ・映像',names:['自主制作アニメ第0話','廃盤OVAの記録','深夜アニメ未放送回'],ext:['avi','mp4'],risk:0.30,pay:680},
 {id:'homeVideo',size:'large',label:'個人撮影・自主映像',names:['謎の自主映画・完全版','自主制作ドキュメンタリー','個人撮影の長編記録'],ext:['avi','mpg'],risk:0.61,pay:1440},
 {id:'bigGame',size:'large',label:'大作ゲーム・分割データ',names:['星屑戦線','蒼の迷宮'],ext:['rar','zip'],risk:0.47,pay:1850},
 {id:'bundle',size:'large',label:'シリーズ詰め合わせ',names:['幻の旧作シリーズ全巻','全話パッケージ・決定版','究極の詰め合わせ'],ext:['rar','zip'],risk:0.50,pay:1630},
 {id:'mystery',size:'large',label:'正体不明の巨大データ',names:['暗号化された巨大ファイル','存在しないはずのバックアップ','匿名の大容量アーカイブ'],ext:['bin','rar'],risk:0.70,pay:2200}
];
const LINES=[{name:'56K相当の回線',mult:1,cost:0},{name:'ADSL',mult:1.8,cost:1900},{name:'光回線',mult:3.2,cost:5400}];
const PCS=[{name:'中古の自作PC',mult:1,cost:0},{name:'メモリ増設PC',mult:1.25,cost:1500},{name:'高性能自作PC',mult:1.65,cost:4100}];
const STORAGE=[{name:'古いHDD',slots:10,cost:0},{name:'増設HDD',slots:16,cost:900},{name:'大容量HDD',slots:25,cost:2700},{name:'複数HDD構成',slots:40,cost:6500}];
const SECURITY=[{name:'対策なし',cost:0},{name:'簡易隔離環境',cost:850},{name:'解析用仮想環境',cost:2600}];
const VIRUSES=[
 {id:'eater',name:'メモリイーター',trigger:'day',condition:'3AP以上行動した日を終える',curse:'保存枠 −3',blessing:'保存枠 ＋5（高成長個体は＋7）',desc:'容量を食いつぶす厄介者。耐え抜けばデータ整理の達人に。'},
 {id:'mirage',name:'ミラージュ',trigger:'complete',condition:'完全品を入手する',curse:'鑑定情報が不正確に',blessing:'鑑定の精度が上がる',desc:'偽の情報を囁く。騙されず本物を集め続けられるか。'},
 {id:'dial',name:'ダイヤルジャック',trigger:'download',condition:'ダウンロードを完了させる',curse:'転送APが約25%増加',blessing:'転送APが約25%減少',desc:'回線を占拠する小悪魔。飼い慣らせば転送を助ける。'},
 {id:'leech',name:'報酬喰らい',trigger:'job',condition:'仕事を成功させる',curse:'仕事報酬が25%減少',blessing:'仕事報酬が35%増加',desc:'依頼報酬を横取りする。克服すれば強力な商売相棒に。'},
 {id:'noise',name:'ノイズシード',trigger:'release',condition:'ファイルを放流する',curse:'検索に追加1 AP',blessing:'検索結果が1件増加',desc:'検索を妨害する騒音源。育つとレアな探索先が見つかる。'}
];
const GRADES=[{name:'C',need:8,weight:55},{name:'B',need:6,weight:27},{name:'A',need:5,weight:14},{name:'S',need:4,weight:4}];
const TRENDS=[
 {id:'usual',name:'いつものネット',desc:'平穏な流通。危険もお宝もいつも通り。',rare:0,fake:0,virus:0},
 {id:'rare',name:'幻のデータの噂',desc:'出所不明の希少品が各所に流れている。',rare:.04,fake:.02,virus:0},
 {id:'fake',name:'偽装ファイル横行',desc:'うまい話には裏がある。今日は偽装率が高め。',rare:0,fake:9,virus:1},
 {id:'lab',name:'解析屋の騒動',desc:'小型ツールの出所に注意。珍しい危険データの目撃情報も。',rare:.015,fake:1,virus:7},
 {id:'clean',name:'静かな通信網',desc:'比較的安全。ただし大当たりも少なめ。',rare:-.012,fake:-3,virus:-2}
 ];
const SKILLS=[
 {id:'trace',branch:'鑑定',name:'拡張子チェック',req:null,desc:'怪しい兆候を検索結果に表示。'},
 {id:'signature',branch:'鑑定',name:'形式鑑定',req:'trace',desc:'中身の推定情報と判定精度が上がる。'},
 {id:'history',branch:'鑑定',name:'流通履歴の照合',req:'signature',desc:'共有者が少ないファイルを危険候補として目立たせる。'},
 {id:'integrity',branch:'鑑定',name:'転送中検査',req:'history',desc:'転送の途中で一部の異常を警告する。'},
 {id:'sharp',branch:'鑑定',name:'神の審美眼',req:'integrity',desc:'推定品質の精度をさらに高める（確定判定ではない）。'},
 {id:'index',branch:'探索',name:'検索索引',req:null,desc:'検索結果が1件増える。'},
 {id:'rumor',branch:'探索',name:'裏の噂',req:'index',desc:'検索結果に希少度を表示する。'},
 {id:'packets',branch:'探索',name:'転送の段取り',req:'rumor',desc:'必要な時間マスを約15％軽減。'},
 {id:'relicSense',branch:'探索',name:'珍品の嗅覚',req:'packets',desc:'珍品に出会う確率を少し上げる。'},
 {id:'deepSearch',branch:'探索',name:'深層検索',req:'relicSense',desc:'検索結果がさらに1件増える。'},
 {id:'seed',branch:'放流',name:'配布の心得',req:null,desc:'良品放流の経験値が増える。'},
 {id:'contacts',branch:'放流',name:'人脈の輪',req:'seed',desc:'依頼の報酬が15％増える。'},
 {id:'goodChain',branch:'放流',name:'善意の連鎖',req:'contacts',desc:'良品放流のカルマ改善効果が大きくなる。'},
 {id:'badChain',branch:'放流',name:'悪意の連鎖',req:'contacts',desc:'偽装放流の報酬増加。ただし監視も強まる。'},
 {id:'broadcast',branch:'放流',name:'伝説の放流者',req:'goodChain',alt:'badChain',desc:'良品・偽装放流の経験値をさらに増やす。'},
 {id:'quarantine',branch:'ウイルス',name:'隔離技術',req:null,desc:'隔離設備を整え、保存枠を追加で2枠獲得。'},
 {id:'symptoms',branch:'ウイルス',name:'症状解析',req:'quarantine',desc:'ウイルスの成長に必要な行動が1回減る。'},
 {id:'safeStop',branch:'ウイルス',name:'安全停止',req:'symptoms',desc:'ウイルスの停止・隔離が無料になる。'},
 {id:'resilience',branch:'ウイルス',name:'共生耐性',req:'safeStop',desc:'ウイルスの負荷が一部軽くなる。'},
 {id:'forbidden',branch:'ウイルス',name:'禁忌の研究者',req:'resilience',desc:'高汚染環境で特異なウイルスの発見機会が増える。'}
];
const RELICS=[
 {id:'pirate',name:'某海賊漫画の最終回原稿',desc:'長い冒険の最後に主人公が一言。「こりゃ笑っちまうな！」……本物か？',src:'tiny'},
 {id:'cursor',name:'踊るカーソル',desc:'動かしていないのに勝手に踊る、1KBの小さなプログラム。',src:'tiny'},
 {id:'code',name:'画像に埋め込まれた暗号',desc:'普通のイラストに見えたのに、拡大すると謎の文字列が……。',src:'tiny'},
 {id:'dot',name:'幻の32×32ドット絵',desc:'これだけで感動できた時代があった。',src:'small'},
 {id:'book',name:'発売されなかった攻略本',desc:'未発売ソフトの攻略本。なぜかラスボスまで載っている。',src:'small'},
 {id:'station',name:'無人駅の録音テープ',desc:'誰もいないホームから拍手だけが聞こえる。',src:'medium'},
 {id:'cg',name:'失われたCG画集',desc:'古い雑誌の付録だけに存在したという、幻の画集。',src:'medium'},
 {id:'browser',name:'謎の初期ブラウザ',desc:'起動すると存在しないホームページだけが表示される。',src:'medium'},
 {id:'film',name:'無名監督の未公開長編',desc:'完成版の存在さえ疑われていた。',src:'large'},
 {id:'gameRelic',name:'伝説の未発売ゲーム',desc:'企画が消えたはずなのに、なぜか完成している。',src:'large'},
 {id:'repair',name:'復旧された謎のメモ',desc:'作業依頼中に見つかった「読まない方がいい」の一文。',src:'job'},
 {id:'letter',name:'匿名放流者の礼状',desc:'顔も名前も知らない誰かから届いた感謝状。',src:'good'},
 {id:'mask',name:'ミミックの仮面',desc:'化かす者と化かされる者。その正体は……。',src:'bad'}
];
const NEW=()=>({day:1,ap:AP_BASE,money:2800,xp:0,reputation:0,karma:0,heat:0,ended:false,line:0,pc:0,security:0,storage:0,archive:[],relics:[],inventory:[],candidates:[],queue:[],serial:0,pending:null,logs:[],forum:[],forumQueue:[],jobsDone:0,downloads:0,seenEndings:[],skills:[],contracts:[],offers:[],salesToday:0,genericToday:false,trend:'usual',secretUnlocked:false,virusAchievements:0,tutorialDone:false});
let s=NEW(),sourceVersion=0,storageOk=true,selectedBranch='鑑定';
const queueLimit=()=>[3,5,8][s.pc];
const whole=(v,fallback=0)=>Number.isSafeInteger(v)&&v>=0?v:fallback;
const record=v=>v&&typeof v==='object'&&!Array.isArray(v);
const list=v=>Array.isArray(v)?v:[];
const strings=v=>list(v).filter(x=>typeof x==='string');

function cleanFile(f){
 if(!record(f)||typeof f.type!=='string'||!Object.hasOwn(QUALITY,f.type))return null;
 const name=typeof f.name==='string'?f.name:'不明なファイル';
 const file={...f,name,filename:typeof f.filename==='string'?f.filename:name,
  size:whole(f.size,1)||1,peers:whole(f.peers),special:strings(f.special),
  signal:Number.isFinite(f.signal)?f.signal:0,virusProgress:whole(f.virusProgress)};
 if(typeof file.sizeClass!=='string'||!Object.hasOwn(SIZE,file.sizeClass))file.sizeClass='tiny';
 if(file.split&&(!record(file.split)||typeof file.split.series!=='string'||![1,2,3,4].includes(file.split.part)))file.split=null;
 if(file.split)file.split.count=4;
 if(file.type==='virus'){
  file.grade=grade(file).name;
  if(!['active','mature','isolated','stabilized'].includes(file.virusState))file.virusState='isolated';
  if(['mature','stabilized'].includes(file.virusState))file.virusMatured=true;
 }
 return file;
}

function normalize(data,version){
 if(![4,5,6].includes(version)||!record(data)||!whole(data.day)||!Array.isArray(data.inventory))
  throw Error('セーブ形式が不正です');
 const result=NEW();
 for(const [key,value] of Object.entries(result)){
  const raw=data[key];
  if(Array.isArray(value))result[key]=list(raw);
  else if(typeof value==='number')result[key]=whole(raw,value);
  else if(typeof raw===typeof value)result[key]=raw;
 }
 for(const key of ['reputation','karma']){
  const n=Number.isSafeInteger(data[key])?data[key]:0;
  result[key]=clamp(key==='karma'&&version===4?-n:n,-100,100);
 }
 for(const [key,max] of Object.entries({ap:6,heat:100,pc:2,storage:3,security:2,line:2}))
  result[key]=Math.min(max,result[key]);
 for(const key of ['archive','relics','skills','seenEndings'])
  result[key]=[...new Set(strings(data[key]))];
 result.skills=result.skills.filter(id=>SKILLS.some(k=>k.id===id));
 result.relics=result.relics.filter(id=>RELICS.some(r=>r.id===id));
 result.forumQueue=strings(data.forumQueue);
 for(const key of ['logs','forum'])result[key]=result[key].filter(record);
 for(const key of ['offers','contracts']){
  result[key]=result[key].filter(c=>record(c)&&whole(c.pay)&&c.id!=null).map(c=>({...c,id:String(c.id)}));
 }
 result.inventory=result.inventory.map(cleanFile).filter(Boolean);
 result.pending=cleanFile(data.pending);
 // IDs are independent of file IDs and of the gameplay random stream.
 result.serial=Math.min(result.serial,1e12);
 const ids=new Set();
 function unique(id){
  if(typeof id!=='string'||!/^t[0-9]{1,13}$/.test(id)||ids.has(id)){
   do{id='t'+(++result.serial)}while(ids.has(id));
  }
  result.serial=Math.max(result.serial,Number(id.slice(1)));
  ids.add(id);
  return id;
 }
 result.queue=[];
 for(const q of Array.isArray(data.queue)?data.queue:[data.queue]){
  const file=cleanFile(q?.file);
  if(!file||!whole(q.remaining))continue;
  const total=Math.max(whole(q.total),q.remaining);
  file.ticket=unique(q.id);
  result.queue.push({id:file.ticket,file,total,remaining:q.remaining,started:whole(q.started)||result.day,
   inspected:!!q.inspected,warning:!!q.warning});
 }
 result.candidates=result.candidates.map(cleanFile).filter(Boolean);
 for(const f of result.candidates)f.ticket=unique(f.ticket);
 if(version<6&&(result.downloads||result.jobsDone||result.day>1))result.tutorialDone=true;
 return result;
}
for(const version of [6,5,4]){
 try{
  const raw=localStorage.getItem('undernet_2003_alpha_v'+version);
  if(!raw)continue;
  s=normalize(JSON.parse(raw),version);
  sourceVersion=version;
  break;
 }catch{ /* Try the next older version without modifying that key. */ }
}

function log(message,tone=''){s.logs.unshift({day:s.day,text:message,type:tone});s.logs=s.logs.slice(0,85)}

function networkStage(){const k=s.karma;return k>=90?['崩壊','良品や依頼が激減。自分の放流が通信網を壊した。']:k>=60?['無法地帯','危険なファイルが流通の中心になった。']:k>=30?['汚染拡大','偽装やウイルスが増えている。']:k<=-30?['互助的な通信網','良品が比較的見つかりやすい。']:['いつもの魔境','良品とハズレが入り混じる。']}
function arrestScore(){const badRep=Math.max(0,-s.reputation-10)*.46;const active=activeVirus();return clamp(Math.round(s.heat+badRep+(active&&active.forbidden?12:0)),0,100)}
function riskInfo(){const r=arrestScore();return r>=75?{name:'極めて危険',cls:'critical',icon:'🔴'}:r>=50?{name:'危険',cls:'danger',icon:'🟠'}:r>=25?{name:'注意',cls:'caution',icon:'🟡'}:{name:'平常',cls:'',icon:'🟢'}}
function dangerousAction(label,heatGain,forceWarning=false){
 const projected=clamp(arrestScore()+heatGain,0,100);
 if((forceWarning||projected>=50)&&!confirm(`⚠ 逮捕リスク警告\n「${label}」を実行すると監視が強まります。\n危険な行動を続けると強制ゲームオーバーになる可能性があります。\n\nそれでも続行しますか？`))return false;
 return true;
}
function addHeat(value){s.heat=clamp((s.heat||0)+value,0,100)}
function arrestCheck(added){const r=arrestScore();if(r<50)return false;const p=r>=90?.46:r>=75?.24:r>=60?.12:.035;const prob=clamp(p+added/500,0,.65);if(Math.random()<prob){s.ended=true;log('通信遮断。警察の捜査により活動が終了した。＼ﾀｲ━━━━ﾎ!!／','warn');return true}return false}
const FORUM_SMALLTALK=[
 'ｷﾀ━━━━(ﾟ∀ﾟ)━━━━!! と思ったら破損だった','誰か昨日の深夜ラジオ録ってない？','うちのHDDがそろそろ限界な件','寝ろよお前らｗ','何このファイル名、釣りだろｗ','探すのに三日かかった。寝る','初心者です。半年ROMります','誰か例の未発売ゲーム見た？','回線遅すぎて朝になった','礼は言わんが助かった。ありがとよ','まだ56Kで頑張ってる奴いる？　俺だよ','糞画質でも思い出補正で名作になる','落としたのに再生できねぇｗ','このスレ妙に居心地がいいな','知らん奴だが、無事に集められるといいな'];
const FORUM_GOOD=['この前の完品、ちゃんと全部あった。神','久々にまともな放流者がいたわ','助かった。こういう奴まだいるんだな','喧嘩してたのに情報は正確でワロタ'];
const FORUM_BAD=['また中身違いかよ。誰が流してんだ','変な実行ファイル増えてね？','最近検索結果がゴミばっかりだぞ','流してる奴、いい加減にしろｗ'];
const FORUM_COLLAPSE=['誰もおらん……','まともなファイルどこ？','ここも終わったな','過疎りすぎて草も生えない','もう別の場所に行くわ'];
function queueForum(message){s.forumQueue.push(message);s.forumQueue=s.forumQueue.slice(-12)}
function forumNextDay(){
 const limit=s.karma>=90?rand(1,2):rand(3,5),out=[];
 for(const t of s.forumQueue.splice(0,2))out.push(t);
 while(out.length<limit){let pool=s.karma>=90?FORUM_COLLAPSE:s.karma>=50?FORUM_BAD:s.karma<=-35?FORUM_GOOD:FORUM_SMALLTALK;
  if(Math.random()<.4)pool=FORUM_SMALLTALK;
  out.push(pick(pool));
 }
 for(let i=0;i<out.length;i++)s.forum.unshift({day:s.day,time:`${String(rand(0,23)).padStart(2,'0')}:${String(rand(0,59)).padStart(2,'0')}`,text:out[i]});
 s.forum=s.forum.slice(0,70);
}
function forumHTML(messages){return (messages.length?messages.slice(0,10):[{day:1,time:'00:03',text:'…誰かいる？'}]).map((m,i)=>`<div class="forum-msg"><div class="forum-stamp">${String(m.day).padStart(2,'0')}日目　${esc(m.time)}　名無しさん${i%3===0?'＠接続中':''}</div><div>${esc(m.text)}</div></div>`).join('')}

function persist(){try{localStorage.setItem(KEY,JSON.stringify(s));storageOk=true}catch(e){storageOk=false}}
function level(){return 1+Math.floor(Math.sqrt(s.xp/4))}
function hasSkill(id){return s.skills.includes(id)}
function points(){return Math.max(0,level()-s.skills.length)}
function canLearn(k){return !k.req||hasSkill(k.req)||(k.alt&&hasSkill(k.alt))}
function slots(n){return `<div class="time-slots" aria-label="残り${n}マス">${Array.from({length:AP_BASE},(_,i)=>`<span class="time-cell ${i<n?'':'spent'}" title="${i<n?'残り':'使用済み'}"></span>`).join('')}</div>`}
function trend(){return TRENDS.find(t=>t.id===s.trend)||TRENDS[0]}
function gFor(f){return GENRES.find(g=>g.id===f.genreId)||{label:'未分類',pay:200,risk:.2}}
function virusDef(f){return VIRUSES.find(v=>v.id===f.virusId)||VIRUSES[0]}
function activeVirus(){return s.inventory.find(f=>f.type==='virus'&&(f.virusState==='active'||f.virusState==='mature'))||null}
function matureEffect(id){const a=activeVirus();return a&&a.virusState==='mature'&&a.virusId===id?a:null}
function curseEffect(id){const a=activeVirus();return a&&a.virusState==='active'&&a.virusId===id?a:null}
function grade(f){return GRADES.find(g=>g.name===f.grade)||GRADES[0]}
function storageLimit(){const a=matureEffect('eater'),b=curseEffect('eater');return STORAGE[s.storage].slots+(a?(a.grade==='S'?7:5):0)-(b?(hasSkill('resilience')?2:3):0)+(hasSkill('quarantine')?2:0)}
function usage(){return s.inventory.length}
function searchCost(){return curseEffect('noise')&&!hasSkill('resilience')?2:1}
function throughput(){return LINES[s.line].mult*PCS[s.pc].mult}
function cost(f){let base=Math.max(1,Math.ceil((f.size||1)/(37*throughput())));if(curseEffect('dial'))base=Math.ceil(base*(hasSkill('resilience')?1.12:1.25));if(matureEffect('dial'))base=Math.max(1,Math.ceil(base*(matureEffect('dial').grade==='S'?.6:.75)));if(hasSkill('packets'))base=Math.max(1,Math.ceil(base*.85));return base}
function spend(ap){if(s.ap<ap){log(`行動力が足りない（必要 ${ap} AP）。`, 'warn');render();return false}s.ap-=ap;return true}
function growthNeed(v){return Math.max(2,grade(v).need-(hasSkill('symptoms')?1:0))}
function growth(kind){const v=activeVirus();if(!v||v.virusState!=='active'||virusDef(v).trigger!==kind)return;v.virusProgress=(v.virusProgress||0)+1;
 if(v.virusProgress>=growthNeed(v)){v.virusState='mature';v.virusMatured=true;s.virusAchievements=(s.virusAchievements||0)+1;log(`🌟 ウイルス「${virusDef(v).name}」が制御に成功！ 呪いが強力な特典に変化した。`,'ok')}
 else log(`🧪 ${virusDef(v).name} 成長 ${v.virusProgress}/${growthNeed(v)}`,'mutedlog')}
function selectGrade(){
 const poison=Math.max(0,s.karma)/100;
 const weights=[55-poison*20,27-poison*10,14+poison*18,4+poison*12];
 let r=Math.random()*weights.reduce((a,b)=>a+b,0);
 for(let i=0;i<GRADES.length;i++){r-=weights[i];if(r<=0)return GRADES[i].name}return 'C'
}
function makeVirus(f){
 f.type='virus';f.virusId=pick(VIRUSES).id;f.grade=selectGrade();f.virusState='isolated';f.virusProgress=0;
 f.forbidden=s.karma>=35&&Math.random()<(.018+Math.max(0,s.karma-35)*.0009+(hasSkill('forbidden')?.035:0));
 if(f.forbidden){f.special.push('禁忌型');f.grade='S'}
 return f;
}
function pickQuality(g){
 const r=g.risk,t=trend(),pollution=Math.max(0,s.karma)/100,care=Math.max(0,-s.karma)/100;
 let weights=[(61-r*34)*(1-.78*pollution)*(1+.25*care),14*(1-.55*pollution),9+r*5,8+r*20+t.fake+pollution*80-care*5,5+r*7+pollution*17,3+r*9+t.virus+pollution*70-care*2];
 weights=weights.map(x=>Math.max(1,x));const total=weights.reduce((a,b)=>a+b,0);let x=Math.random()*total;
 for(let i=0;i<weights.length;i++){x-=weights[i];if(x<=0)return Object.keys(QUALITY)[i]}return 'low';
}
function chooseSize(){let r=Math.random();return r<.36?'tiny':r<.64?'small':r<.87?'medium':'large'}
function makeFile(){
 const sizeClass=chooseSize(),g=pick(GENRES.filter(x=>x.size===sizeClass));
 const [min,max]=SIZE[sizeClass].range;
 const f={id:rand(1,1e9),genreId:g.id,name:pick(g.names),sizeClass,size:rand(min,max),type:pickQuality(g),peers:rand(1,39),extension:pick(g.ext),realExt:null,rarity:Math.random()<Math.max(.01,.08+trend().rare)?'レア':'通常',special:[],relicId:null,signal:Math.random()};
 if(g.id==='bigGame'){
   // 入手済みのセットを優先して、集める面白さが体験できるようにする。
   const stored=s.inventory.filter(x=>x.split&&x.type==='complete');
   const activeSeries=stored.length&&Math.random()<.75?pick(stored).split.series:null;
   f.name=activeSeries||pick(g.names);
   const present=stored.filter(x=>x.split&&x.split.series===f.name).map(x=>x.split.part);
   const missing=[1,2,3,4].filter(n=>!present.includes(n));
   f.split={series:f.name,part:pick(missing.length?missing:[1,2,3,4]),count:4};
   f.special.push('分割アーカイブ');
 }
 if(f.type==='virus')makeVirus(f);
 const extCandidates=['mp3','jpg','zip','avi','rar','exe','scr','bin'];
 f.realExt=f.type==='fake'?pick(extCandidates):f.type==='virus'?'exe':f.extension;
 if(f.type==='fake'&&Math.random()<.42)f.special.push('拡張子偽装');
 if(f.type==='low')f.special.push('再圧縮');
 if(f.type==='cut')f.special.push('欠損・未完成');
 if(f.type==='virus')f.special.push('不明な実行コード');
 const rareOdds=Math.max(.006,.024+trend().rare*.5+(sizeClass==='tiny'?.018:0)+(hasSkill('relicSense')?.015:0));
 if(f.type==='complete'&&Math.random()<rareOdds){
   const choices=RELICS.filter(x=>x.src===sizeClass),unfound=choices.filter(x=>!s.relics.includes(x.id));
   const relic=pick(unfound.length?unfound:choices);f.relicId=relic.id;f.name=relic.name;f.rarity='珍品';f.special.push('来歴不明');
 }
 let suffix=f.split?` [${String(f.split.part).padStart(2,'0')}-of-04]`:(f.type==='cut'?'_sample':f.type==='low'?'_low':'');
 let shown=f.extension;
 if(f.type==='virus'&&Math.random()<.55)shown=pick(['zip','mp3','jpg']);
 f.extension=shown;f.filename=f.name+suffix+'.'+shown;
 if(f.type==='fake'&&Math.random()<.24)f.filename='[完全版]'+f.filename;
 return f;
}
function search(initial=false){let sc=searchCost();if(!initial&&!spend(sc))return;let n=(s.reputation>=40?6:5)+(matureEffect('noise')?1:0)+(hasSkill('index')?1:0)+(hasSkill('deepSearch')?1:0);
 s.candidates=Array.from({length:n},()=>({...makeFile(),ticket:'t'+(++s.serial)}));log(`検索結果を更新（${n}件 / ${initial?'初回無料':sc+' AP'}）。`,'mutedlog');render()}
function awardRelic(id){if(!id||s.relics.includes(id))return false;let r=RELICS.find(x=>x.id===id);if(!r)return false;s.relics.push(id);s.xp+=5;log(`★ 珍品アルバム登録：「${r.name}」`, 'ok');if(s.relics.length%4===0){let money=s.relics.length*400;s.money+=money;log(`アルバム ${s.relics.length}/${RELICS.length} 記念報酬 ${yen(money)}`, 'ok')}return true}
// Freeze the selected object and its cost. Only advance() can complete it.
function displayName(f){
 const name=f.relicId?(gFor(f).names?.[0]||'名称不明')+'.'+f.extension:f.filename;
 return name.replace(/_(sample|low)(?=[.])/,'');
}
function startDownload(ticket){
 if(s.pending||s.queue.length>=queueLimit())return;
 const index=s.candidates.findIndex(f=>f.ticket===ticket);
 if(index<0)return;
 const [file]=s.candidates.splice(index,1);
 const total=cost(file);
 s.queue.push({id:ticket,file,total,remaining:total,started:s.day,inspected:!!file.checked,warning:!!file.warning});
 log(`予約完了「${displayName(file)}」必要 ${total} マス。HDD消費なし。`,'ok');
 render();
}
function advance(id,n){
 const q=s.queue.find(item=>item.id===id);
 if(s.pending||!q||!Number.isInteger(n)||n<1||n>Math.min(q.remaining,s.ap))return;
 q.remaining-=n;
 s.ap-=n;
 if(!q.remaining){
  s.queue=s.queue.filter(item=>item!==q);
  finish(q.file,q.total);
  resetView();
  return;
 }
 log(`${n} マス投入 ｜ 残り ${q.remaining} マス`,'mutedlog');
 if(hasSkill('integrity')&&!q.inspected&&q.remaining<=q.total/2){
  q.inspected=true;
  q.warning=['fake','corrupt','virus'].includes(q.file.type)&&Math.random()<.62;
  if(q.warning)log('転送中検査で異常の兆候。取消もできます。','warn');
 }
 render();
 fx.progress(id,n,q);

}
function finish(f,total){s.downloads++;s.xp+=f.type==='complete'?f.sizeClass==='large'?5:3:1;s.pending=f;

 if(f.type==='virus')log(`☣ ウイルス発見！ ${virusDef(f).name}（成長 ${f.grade}）。破棄 / 隔離 / 活性化を選択。`,'warn');
 else log(`📦 受信完了：「${f.filename}」→ ${QUALITY[f.type][0]}。保存するか選択。`,f.type==='complete'?'ok':'warn');
 log(`転送完了：${f.size} MB / ${total} AP`,'mutedlog');growth('download');render()}
function takePending(mode){const f=s.pending;if(!f)return;
 if(mode==='discard'){s.pending=null;log('受信データを破棄。ストレージ・状態に影響なし。','mutedlog');render();return}
 if(usage()>=storageLimit()){log('保存枠が足りない！ 先にローカルのファイルを削除するかHDDを強化してね。','warn');render();return}
 if(f.type==='virus'){
   if(mode==='activate'&&f.forbidden&&!dangerousAction('禁忌型ウイルスの活性化',10,true))return;
   if(mode==='activate'&&activeVirus()){log('活性ウイルスは1個まで。先に現在のウイルスを停止してね。','warn');return}
   f.virusState=mode==='activate'?'active':'isolated';
   s.inventory.unshift(f);s.pending=null;
   if(mode==='activate'&&f.forbidden){addHeat(10);arrestCheck(10)}
   log(mode==='activate'?`☣ 自ら選んで活性化：「${virusDef(f).name}」。成長条件を達成しよう。`:`🔒 「${virusDef(f).name}」を隔離保管。デメリットは発生しない。`,mode==='activate'?'warn':'ok');
 }else{
   s.inventory.unshift(f);s.pending=null;
   if(f.type==='complete'&&f.relicId)awardRelic(f.relicId);
   if(f.type==='complete'&&!f.split){if(!s.archive.includes(f.name))s.archive.push(f.name);growth('complete')}
   log(`保存完了：「${f.filename}」`,f.type==='complete'?'ok':'mutedlog');
 }
 render()}
function discard(i){let f=s.inventory[i];if(!f)return;const activated=f.type==='virus'&&['active','mature'].includes(f.virusState);if(activated&&!confirm('活性化したウイルスを削除しますか？ 成長状況と効果は失われます。'))return;
 s.inventory.splice(i,1);log(`削除：「${f.filename}」`, 'mutedlog');render()}
function cancel(id){
 const q=s.queue.find(item=>item.id===id);
 if(!q||!confirm(`「${displayName(q.file)}」を取り消しますか？ 投入済みの${q.total-q.remaining}マスは戻りません。`))return;
 s.queue=s.queue.filter(item=>item!==q);
 // Keep the same draw available for a fresh reservation.
 q.file.checked=q.inspected;
 q.file.warning=q.warning;
 q.file.ticket='t'+(++s.serial);
 s.candidates.unshift(q.file);
 log('予約を取消。候補に戻しました。','warn');
 render();
}
function virusAction(i,mode){const f=s.inventory[i];if(!f||f.type!=='virus')return;
 if(mode==='activate'){
  if(activeVirus()){log('活性化できるウイルスは1個まで。','warn');render();return}
  if(f.forbidden&&!dangerousAction('禁忌型ウイルスの活性化',10,true))return;
  f.virusState=f.virusMatured?'mature':'active';if(!f.virusMatured)f.virusProgress=0;
  if(f.forbidden){addHeat(10);arrestCheck(10)}
  log(f.virusMatured?`🌟 「${virusDef(f).name}」を再装着。`:`☣ 「${virusDef(f).name}」を活性化。呪い発動。`,f.virusMatured?'ok':'warn');render();return;
 }
 if(mode==='stop'){
  if(!hasSkill('safeStop')&&!spend(1))return;
  f.virusState=f.virusMatured?'stabilized':'isolated';if(!f.virusMatured)f.virusProgress=0;
  log(`「${virusDef(f).name}」を停止・隔離。${f.virusMatured?'成長済み効果は保持':'育成途中の進捗は失われた'}。`,'mutedlog');render();return;
 }
 if(mode==='sell'){
  if(['active','mature'].includes(f.virusState))return;
  if(!dangerousAction('危険なウイルスの闇取引',12+(f.grade==='S'?7:0)))return;
  if(!spend(2))return;
  const pay=({C:200,B:550,A:1050,S:1750}[f.grade]||200)+(f.virusMatured?1400:0);
  s.money+=pay;s.reputation=clamp(s.reputation-13,-100,100);s.karma=clamp(s.karma+9,-100,100);
  addHeat(12+(f.grade==='S'?7:0));s.inventory.splice(i,1);s.jobsDone++;growth('job');
  queueForum('あの怪しい取引、誰か見たか？');log(`☠ ウイルス闇取引 ${yen(pay)} / カルマ +9 / 評判 -13`,'warn');arrestCheck(12);render();return;
 }
 if(mode==='release'){
  if(['active','mature'].includes(f.virusState)){log('放流するなら先に隔離してください。','warn');render();return}
  const added=f.forbidden?44:f.grade==='S'?32:f.grade==='A'?24:17;
  if(!dangerousAction('危険なウイルスの放流',added,true))return;
  if(!spend(1))return;
  s.reputation=clamp(s.reputation-24,-100,100);s.karma=clamp(s.karma+(f.forbidden?24:14),-100,100);
  addHeat(added);s.inventory.splice(i,1);s.xp+=4;
  queueForum('おい、ウイルス入りの放流で被害出てるぞ');queueForum('通報しますた。冗談じゃねえ');
  log(`☣ ${f.forbidden?'禁忌型':''}ウイルス放流。カルマ悪化、監視が急上昇。`,'warn');growth('release');arrestCheck(added);render();return;
 }
}
function release(i,mode){const f=s.inventory[i];if(!f||f.releasedMode||f.type==='virus')return;
 if(mode==='good'&&f.type!=='complete')return;
 if(mode==='fake'&&!dangerousAction('偽装ファイルの放流',8))return;
 if(!spend(1))return;
 if(mode==='good'){
  const good=hasSkill('goodChain')?5:2;
  s.reputation=clamp(s.reputation+11,-100,100);const before=s.karma;s.karma=clamp(s.karma-good,-100,100);
  s.xp+=hasSkill('seed')?5:2;s.xp+=hasSkill('broadcast')?2:0;
  queueForum(pick(FORUM_GOOD));log(`✓ 完全品を放流 / 評判 ${s.reputation} / カルマ ${before} → ${s.karma}（${s.karma-before}）`,'ok');if(Math.random()<.22)awardRelic('letter');
 }else{
  let gain=rand(220,590);if(hasSkill('badChain'))gain=Math.floor(gain*1.45);
  s.money+=gain;s.reputation=clamp(s.reputation-15,-100,100);s.karma=clamp(s.karma+8,-100,100);
  addHeat(hasSkill('badChain')?13:8);s.xp+=hasSkill('broadcast')?3:1;
  queueForum(pick(FORUM_BAD));log(`☠ 偽装放流 ${yen(gain)} / 評判 −15 / カルマ +8`,'warn');if(Math.random()<.22)awardRelic('mask');
  arrestCheck(8);
 }
 f.releasedMode=mode;growth('release');render(mode);
}
function sellFile(i){const f=s.inventory[i];if(!f||f.type==='virus'||s.salesToday>=2)return;const rate=f.type==='complete'?.35:f.type==='low'?.08:.015;
 const pay=Math.max(0,Math.floor(gFor(f).pay*rate*(f.rarity==='レア'?1.5:1)));
 s.money+=pay;s.salesToday++;s.inventory.splice(i,1);log(`小口の引き渡し：「${f.filename}」 ${yen(pay)}。今日の引取 ${s.salesToday}/2`,'mutedlog');render()}
function learnSkill(id){const k=SKILLS.find(x=>x.id===id);if(!k||hasSkill(id)||points()<1||!canLearn(k))return;s.skills.push(id);log(`★ 技能を習得：「${k.name}」`,'ok');render()}
function resetSkills(){if(!s.skills.length)return;if(!confirm('スキルを無料で全振り直ししますか？ 使用ポイントは全額返却されます。'))return;s.skills=[];log('スキルを無料で振り直し。技能ポイントを全額返却した。','ok');render()}
function splitGroups(){const group=new Map();for(const f of s.inventory){if(!f.split||f.type!=='complete')continue;const key=f.split.series;if(!group.has(key))group.set(key,new Set());group.get(key).add(f.split.part)}return group}
function assemble(series){const relevant=s.inventory.filter(x=>x.split&&x.split.series===series&&x.type==='complete');const parts=new Set(relevant.map(x=>x.split.part));if(parts.size!==4){log('パートが揃っていない。','warn');return}if(!spend(1))return;
 for(let n=1;n<=4;n++){const idx=s.inventory.findIndex(x=>x.split&&x.split.series===series&&x.split.part===n&&x.type==='complete');if(idx>=0)s.inventory.splice(idx,1)}
 let g=GENRES.find(x=>x.id==='bigGame');const result={id:rand(1,1e9),genreId:'bigGame',name:series+'（復元完成版）',filename:series+'（復元完成版）.iso',size:950,sizeClass:'large',type:'complete',extension:'iso',realExt:'iso',special:['分割復元済み'],rarity:'レア',peers:0};s.inventory.unshift(result);if(!s.archive.includes(result.name))s.archive.push(result.name);s.xp+=12;log(`🏆 分割アーカイブ「${series}」4/4を復元！ 保存枠が3つ空いた。`,'ok');render('assemble')}
function genericDeliver(){
 if(s.genericToday)return;const i=s.inventory.findIndex(f=>f.type==='complete'&&!f.split);if(i<0)return;
 const f=s.inventory.splice(i,1)[0];s.money+=450;s.genericToday=true;s.jobsDone++;s.xp+=2;
 log(`🔰 引取窓口：${f.filename} を納品。450円獲得。`,'ok');growth('job');render();
}
function makeOffers(){
 const slots=s.karma>=90?['tiny']:s.karma>=60?['tiny','small']:['tiny','small','medium','large'];
 return slots.map(size=>{
  const g=pick(GENRES.filter(x=>x.size===size));const base={tiny:260,small:720,medium:1730,large:3400}[size];
  const pay=Math.round((base+rand(0,Math.round(base*.38)))*1.2);
  return {id:`${s.day}-${g.id}-${rand(1000,9999)}`,genreId:g.id,size,pay,prepAp:0,name:`${g.label}を探してほしい`,detail:`「${g.label}」の完全品を1件納品。分割品は復元後に納品。`};
 });
}
function acceptOffer(id){const i=s.offers.findIndex(x=>x.id===id);if(i<0)return;if(s.contracts.length>=4){log('受注枠は最大4件。納品してから追加しよう。','warn');render();return}
 const c=s.offers.splice(i,1)[0];s.contracts.push(c);log(`📜 依頼受注：「${c.name}」。納品期限なし。`,'mutedlog');render()}
function matchFile(c){return s.inventory.findIndex(f=>f.genreId===c.genreId&&f.type==='complete'&&!f.split)}
function payout(c){
 let pay=c.pay;
 if(hasSkill('contacts'))pay=Math.floor(pay*1.15);
 if(curseEffect('leech'))pay=Math.floor(pay*.75);
 if(matureEffect('leech'))pay=Math.floor(pay*(matureEffect('leech').grade==='S'?1.55:1.35));
 return pay;
}
// Reserve each inventory object once. Bring forward higher-paying requests
// when several contracts need the same genre.
function deliveryPlan(){
 const available=s.inventory.filter(f=>f.type==='complete'&&!f.split);
 const plan=[];
 const requests=[...s.contracts,...s.offers].sort((a,b)=>b.pay-a.pay);
 for(const request of requests){
  const index=available.findIndex(f=>f.genreId===request.genreId);
  if(index>=0)plan.push({request,file:available.splice(index,1)[0]});
 }
 return plan;
}
function deliverAll(){
 const plan=deliveryPlan();
 if(plan.length<2)return;
 const names=plan.map(item=>'・'+item.file.filename).join('\n');
 if(!confirm(`${plan.length}件をまとめて納品しますか？ 記録を残し、次の品を渡します。\n${names}`))return;
 const start=s.money;
 for(const {request,file} of plan)settle(request,file);
 log(`一括納品 ${plan.length}件 ｜ 合計 ＋${yen(s.money-start)}`,'ok');
 render();
}
function deliverContract(id){
 let j=s.contracts.findIndex(x=>x.id===id),offers=false;
 if(j<0){j=s.offers.findIndex(x=>x.id===id);offers=true}
 if(j<0)return;
 const c=(offers?s.offers:s.contracts)[j],i=matchFile(c);
 if(i<0){log('依頼条件を満たす完全品がありません。','warn');render();return}
 settle(c,s.inventory[i]);
 render();
}
function settle(c,f){
 const list=s.contracts.includes(c)?s.contracts:s.offers;
 const index=list.indexOf(c),slot=s.inventory.indexOf(f);
 if(index<0||slot<0)return;
 list.splice(index,1);
 s.inventory.splice(slot,1);
 const pay=payout(c);
 s.money+=pay;s.jobsDone++;s.xp+=3;s.reputation=clamp(s.reputation+3,-100,100);
 log(`📜 ワンタッチ納品：「${f.filename}」報酬 ${yen(pay)}。時間マス消費なし！`,'ok');growth('job');
 if(Math.random()<.07)awardRelic('repair');
}
function upgrade(which){let list=which==='line'?LINES:which==='pc'?PCS:which==='storage'?STORAGE:SECURITY;let next=s[which]+1;if(next>=list.length)return;let cost=list[next].cost;if(s.money<cost){log('資金不足。','warn');return}s.money-=cost;s[which]=next;log(`🛠 強化完了：「${list[next].name}」`,`ok`);render()}
function nextDay(){
 if(s.ended)return;
 const worked=s.ap<=AP_BASE-3;
 s.day++;s.ap=AP_BASE;s.salesToday=0;s.genericToday=false;s.trend=pick(TRENDS).id;s.offers=makeOffers();
 s.heat=Math.max(0,(s.heat||0)-1);
 if(activeVirus()?.forbidden){addHeat(2);if(!s.ended)arrestCheck(1)}
 if(worked)growth('day');
 forumNextDay();
 log(`翌日。活動時間 ${AP_BASE}マス回復。流通状況：「${trend().name}」。`,'mutedlog');render();
}
const ENDINGS=[
 {id:'collection',title:'伝説の収集家',ok:()=>s.archive.length>=10,hint:'異なる完全品を10種類アーカイブ'},
 {id:'hardware',title:'回線の向こうの自由人',ok:()=>s.money>=7000&&s.line>=1&&s.pc>=1,hint:'資金7,000円以上・回線とPCを各1段階強化'},
 {id:'trusted',title:'名もなき支援者',ok:()=>s.reputation>=60&&s.karma<=-10&&s.jobsDone>=3,hint:'評判+60以上・カルマ−10以下・依頼3回達成'},
 {id:'outlaw',title:'恐れられた放流者',ok:()=>s.reputation<=-55&&s.karma>=40,hint:'評判−55以下・カルマ＋40以上'},
 {id:'virus',title:'呪いを手懐けた者',ok:()=>s.virusAchievements>=1,hint:'ウイルスを1体成長させる'},
 {id:'relic',title:'珍品に取り憑かれた人',ok:()=>s.relics.length===RELICS.length,hint:'珍品アルバムを全種類収集'},
 {id:'collapse',title:'ネットワークの終焉',ok:()=>s.karma>=90,hint:'カルマ＋90以上。荒廃からの復興は極めて困難'},
 {id:'secret',title:'404の向こう側',ok:()=>s.secretUnlocked,hint:'3つの暗号の手がかりを集め、正しいコードを入力'}
];
function ending(id){const item=ENDINGS.find(x=>x.id===id);if(!item||!item.ok())return;
 if(!s.seenEndings.includes(id))s.seenEndings.push(id);render();alert(`★ エンディング：${item.title} ★\nここまでの軌跡がひとつの結末になった。\n（試作版の演出）\n\nゲームはこのまま続けられます。`)}
function decipher(){const clues=['cursor','code','browser'];if(!clues.every(x=>s.relics.includes(x))){log('暗号の手がかりがまだ揃っていません。','warn');render();return}
 const el=$('cipher-code');if(!el)return;let v=el.value.trim().toUpperCase().replace(/\s/g,'');if(v==='404'){s.secretUnlocked=true;log('🔑 暗号が解けた。隠されたエンディングが解放された！','ok');render()}else{log('暗号が違う。珍品の説明を見直そう。','warn');render()}}

function save(){persist();log(storageOk?'このブラウザにセーブしました。':'この環境は自動保存ができません。バックアップを書き出してください。',storageOk?'ok':'warn');render()}
function exportSave(){const blob=new Blob([JSON.stringify({version:6,data:s},null,2)],{type:'application/json'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=`undernet_save_day${s.day}.json`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);log('セーブデータをJSONで書き出しました。','ok');render()}
function importSaveFile(file){
 const reader=new FileReader();
 reader.onload=()=>{
  let next;
  try{
   const x=JSON.parse(reader.result);
   next=normalize(x.data,x.version);
  }catch{alert('復元できません。α0.4〜α0.6のJSONを選んでください。');return}
  if(!confirm('現在の進行をバックアップで置き換えますか？'))return;
  s=next;
  if(!s.forum.length)forumNextDay();
  log('バックアップを復元しました。','ok');
  render();
  document.querySelector('nav [data-tab=explore]').click();
 };
 reader.readAsText(file);
}
function reset(){if(!confirm('α0.6の進行を初期化しますか？（旧版のセーブは残ります）'))return;s=NEW();s.offers=makeOffers();log('ニューゲーム開始。','ok');search(true)}

function renderTransfers(){
 const panel=$('transfer');
 const choices=new Map([...panel.querySelectorAll('select')].map(el=>[el.dataset.id,Number(el.value)]));
 const full=s.queue.length>=queueLimit();
 const capacity=`予約 ${s.queue.length}/${queueLimit()}件`;
 $('search-cost').textContent=capacity+(s.pending?' ｜ 受信品を先に処理':
  full?' ｜ 満杯。投入・取消・PC強化で空きを作ろう':' ｜ 予約無料')+
  ` ｜ 再検索 ${searchCost()}マス${s.ap<searchCost()?'（時間不足）':''}`;
 $('capacity').textContent=capacity+' ・ HDD不要';
 $('toQueue').hidden=!s.queue.length;
 panel.innerHTML=(s.pending?'<p class="blocked">受信品を処理すると投入できます。</p>':
  !s.ap?'<p class="blocked">時間切れ。翌日へ進むと続きから投入できます。</p>':'')+
  s.queue.map(q=>{
   const done=q.total-q.remaining,max=Math.min(q.remaining,s.ap);
   const selected=Math.min(choices.get(q.id)||max,max);
   const options=Array.from({length:max},(_,i)=>`<option value="${i+1}" ${i+1===selected?'selected':''}>${i+1}マス</option>`).join('');
   const disabled=s.pending||!max?'disabled':'';
   return `<div class="transfer-row">
    <div><b>${esc(displayName(q.file))}</b>
     <div class="bar"><i style="width:${100*done/q.total}%"></i></div>
     <small>DAY ${q.started} ｜ ${done}/${q.total} マス ・ <strong>残り ${q.remaining}</strong>
     ${q.warning?' ⚠ 異常の兆候':q.inspected?' 検査済み':''}</small>
    </div>
    <div class="invest">
     <select data-id="${q.id}" aria-label="${esc(displayName(q.file))}の投入量" ${disabled}>${options||'<option>0マス</option>'}</select>
     <button class="btn blue small" data-action="continue" data-id="${q.id}" ${disabled}>投入</button>
     <button class="btn small" data-action="cancel" data-id="${q.id}">取消</button>
    </div>
   </div>`;
  }).join('');
}
function virusInfo(f){
 const v=virusDef(f);
 const state=f.virusState;
 const active=state==='active'||state==='mature';
 return `<div class="virus-info">
  <b>${f.forbidden?'⚠ 禁忌型 ・ 活性化で監視上昇 ｜ ':''}${v.name} / ${grade(f).name}級</b>
  <div>呪い：${v.curse} → 特典：${v.blessing}</div>
  <div>${f.virusMatured?(active?'特典発動中':'育成済み・再装着で特典復活'):
   `${v.condition} ・ ${f.virusProgress||0}/${growthNeed(f)}回`}</div>
  ${active?`停止すると隔離。${f.virusMatured?'育成済みの状態は保持。':'進捗はリセット。'}`:'隔離中は効果なし。活性化は1体まで。'}
 </div>`;
}
function renderReceipt(f,free,act){
 const box=$('pending');
 if(!f){box.replaceChildren();return}
 const virus=f.type==='virus',complete=f.type==='complete';
 const style=virus?'virus':!complete?f.type:f.relicId?'relic':f.rarity==='レア'?'rare':'done';
 const subtitle=virus?'ウイルス検出':f.relicId?'珍品を発見！':f.rarity==='レア'?'レアファイル':'受信完了';
 box.innerHTML=`<div class="receipt ${style}">
  <div class="result-title"><span class="scene"></span><div>
   <small>RECEIVED　100%　/　${subtitle}</small>
   <h3>${QUALITY[f.type][1]} ${QUALITY[f.type][0]}</h3>
   <b>${esc(f.filename)}</b>
  </div></div>
  <p>${esc(gFor(f).label)} ・ ${f.size} MB ・ 実形式 .${esc(f.realExt||f.extension)} ${f.split?`・ 分割 ${f.split.part}/4`:''}</p>
  ${virus?virusInfo(f):f.relicId?'<p>保存すると「記録」の珍品アルバムに登録！</p>':
   complete&&!f.split?'<p>保存すれば納品・良品放流に使えます。</p>':
   '<p>そのままでは納品できません。</p>'}
  <div class="ops">
   <button class="btn small" data-action="pending" data-mode="discard">破棄（安全）</button>
   ${virus?`<button class="btn green small" data-action="pending" data-mode="isolate" ${free?'':'disabled'}>隔離（1枠・無効）</button>
    <button class="btn orange small" data-action="pending" data-mode="activate" ${free&&!act?'':'disabled'}>活性化（1枠・呪いと育成）</button>`:
    `<button class="btn green small" data-action="pending" data-mode="store" ${free?'':'disabled'}>保存（1枠）</button>`}
  </div>
  ${!free?'<p class="blocked">HDD満杯。「保管」で削除するか「育成」でHDD強化。</p>':''}
  ${virus&&act?'<p class="blocked">別の個体が活性中。「保管」で先に停止してください。</p>':''}
 </div>`;
}
function renderHelp(){
 const step=s.pending?'受信完了！ 結果を確認して、保存するか破棄しよう。':
 s.inventory.some(f=>f.type==='complete'&&!f.split)&&(!s.genericToday||[...s.offers,...s.contracts].some(c=>matchFile(c)>=0))?'「依頼」で完全品を納品。時間を使わずに稼げます。':
 !s.ap?'翌日へ進むと6マス回復。予約と進捗はそのまま。':
 s.queue.length?'進めたい予約でマス数を選び「投入」。複数に分けてもOK。':
 s.jobsDone&&!s.pc&&s.money>=PCS[1].cost?'「育成」でPCを強化すると、予約枠が3件から5件に増えます。':
 !s.candidates.length?'「再検索」で次の候補を探そう。':
 '必要マスの少ない候補から「＋予約」。予約だけなら時間は減りません。';
 $('tutorial').innerHTML=`${s.tutorialDone?'':'<strong>'+step+'</strong>'}<button class="btn small" data-action="tutorial">${s.tutorialDone?'ガイドを表示':'ガイドを隠す'}</button>`;
 $('manual').innerHTML=`<div class="manual"><details open><summary>まず何をする？</summary><p>「探索」の＋予約 → マス数を選び投入 → 完全品を保存 →「依頼」で納品 →「育成」で強化。納品は0マスで、品物を渡しても収集記録は残ります。常設窓口は1日1件450円。ほかの依頼は2件以上まとめて納品できます。</p></details><details><summary>転送キューと取消</summary><p>予約は無料でHDD不要。PC強化で3 → 5 → 8件。必要マスと中身は予約時に固定。再検索・翌日も残り、各行で1マスから投入できます。自動転送はありません。取消は候補に戻り、投入分は失われます。受信品を処理してから次の投入へ。</p></details><details><summary>時間マス・円・スキルポイント</summary><p>時間マスは1日6つで、翌日回復。ダウンロードや再検索などに使用。円はPC・回線・HDDを購入する資金。SPは技能の習得に使い、いつでも無料で全振り直しできます。</p></details><details><summary>放流とカルマ</summary><p>良品放流でカルマが下がり（通常−2、善意の連鎖で−5、下限−100）、偽装や危険な放流で上がります。カルマが上がると偽装やウイルスが増加し、＋90以上では通信網が荒廃。復興は可能ですが大変です。</p></details><details><summary>逮捕リスク</summary><p>常時「平常・注意・危険・極めて危険」で表示。評判の悪化や危険な行動が監視を強めます。極端な行為には事前警告。逮捕されるとそのプレイは強制終了です。</p></details><details><summary>ウイルス育成</summary><p>破棄は安全。隔離は1枠で効果なし。活性化は同時に1体まで。途中停止で進捗はリセット、育成後なら再装着できます。活性化中はデメリットがある反面、成長すると強力な特典に変化。危険な放流は任意で、逮捕リスクが高くなります。</p></details><details><summary>珍品・エンディング・匿名ログ</summary><p>受信した珍品は保存するとアルバムに登録。エンディングは条件を達成した後、自分の意思で見ることができます。匿名ログは日ごとに更新され、プレイヤーの行動が反映されます。</p></details></div>`;
}
function renderEnding(){const panel=$('end-overlay');if(!s.ended){panel.hidden=true;return}panel.hidden=false;panel.innerHTML=`<div class="end-box"><p class="muted">UNDERNET 2003 / SYSTEM FAILURE</p><pre>&gt; 接続を確認しています...\n&gt; 通信が切断されました。\n&gt; 応答がありません。</pre><h2>＼ ﾀｲ━━━━ﾎ!! ／</h2><p>あなたのアングラネット生活は、ここで幕を閉じた。</p><p>DAY ${s.day} ／ 評判 ${s.reputation} ／ カルマ ${s.karma}</p><p class="mini">BAD END：逮捕。ゲームを続けることはできません。セーブと記録は残ります。</p><div class="ops"><button class="btn" data-action="export">セーブ書き出し</button><button class="btn red" data-action="reset">最初からやり直す</button></div></div>`}
function renderForum(){const latest=s.forum[0];$('forum').innerHTML=forumHTML(s.forum);$('forum-peek').textContent=`💬 匿名ログ：${latest?latest.text:'…接続しています'}`;$('forum-mobile-list').innerHTML=forumHTML(s.forum)}
function toggleForum(){const p=$('forum-popup'),open=p.hidden;p.hidden=!open;$('forum-peek').setAttribute('aria-expanded',String(open))}

function render(event=null){
 const lv=level(),used=usage(),limit=storageLimit(),act=activeVirus();
 $('day-title').textContent=`2003年 / DAY ${String(s.day).padStart(2,'0')}`;
 $('ap-summary').textContent=`残り ${s.ap}/${AP_BASE} マス ｜ 所持金 ${yen(s.money)} ｜ HDD ${used}/${limit}`;
 $('time-slots').innerHTML=slots(s.ap);const risk=riskInfo();$('risk-chip').className='risk-chip '+risk.cls;$('risk-chip').textContent=`${risk.icon} 逮捕リスク：${risk.name}`;
 $('network-note').textContent=`▣ 通信網：${networkStage().join(' — ')}`;
 $('trend-note').textContent=`▣ 今日の噂：${trend().name} — ${trend().desc}`;
 $('search-button').disabled=s.ap<searchCost()||!!s.pending;

 const rep=s.reputation>=0?`信用 +${s.reputation}`:`警戒 ${Math.abs(s.reputation)}`;
 const karma=s.karma>0?`汚染寄り +${s.karma}`:s.karma<0?`互助寄り ${s.karma}`:'中立 0';
 $('stats').innerHTML=`<div class="stat"><span>所持金</span><strong>${yen(s.money)}</strong></div><div class="time-wrap"><div class="time-summary"><span>時間マス</span><strong>${s.ap}/${AP_BASE} マス</strong></div>${slots(s.ap)}</div><div class="stat"><span>鑑定 Lv.</span><strong>${lv}（${s.xp} XP）</strong></div><div class="stat"><span>評判</span><strong>${rep}</strong></div><div class="bar"><i style="width:${(s.reputation+100)/2}%"></i></div><div class="stat"><span>カルマ</span><strong>${karma}</strong></div><div class="bar heat"><i style="width:${(s.karma+100)/2}%"></i></div><div class="stat"><span>保存枠（HDD）</span><strong>${used}/${limit}</strong></div><div class="bar"><i style="width:${clamp(100*used/Math.max(1,limit),0,100)}%"></i></div><div class="stat"><span>完全品アーカイブ</span><strong>${s.archive.length}種</strong></div><div class="stat"><span>珍品アルバム</span><strong>${s.relics.length}/${RELICS.length}</strong></div><p class="hint">カルマ＋は汚染、−は互助。評判は信用度、逮捕リスクは監視の強さ。${act?`<br>☣ 活性中：${esc(virusDef(act).name)}`:''}${storageOk?'':'<br>⚠ このブラウザでは自動保存不可。バックアップを使用してください。'}</p>`;
 $('upgrades').innerHTML=[['line','回線',LINES],['pc','PC',PCS],['storage','保存容量',STORAGE],['security','隔離解析',SECURITY]].map(([key,label,list])=>{const next=list[s[key]+1];return `<div class="upgrade"><b>${label}</b><div class="up-row"><span>${esc(list[s[key]].name)}${key==='storage'?'（'+list[s[key]].slots+'枠）':key==='pc'?'（予約'+queueLimit()+'件）':''}</span>${next?`<button class="btn small" data-action="upgrade" data-which="${key}" ${s.money<next.cost?'disabled':''}>強化 ${yen(next.cost)}${s.money<next.cost?'（資金不足）':key==='pc'?' → 予約'+[3,5,8][s.pc+1]+'件':' / 時間不要'}</button>`:'<span class="tag good">MAX</span>'}</div></div>`}).join('');
 $('skills').innerHTML=`<div class="career"><strong>技能ポイント：${points()} SP</strong><p class="info">鑑定Lv.が上がるとSPを獲得。いつでも無料で全振り直しできます。</p><button class="btn red small" data-action="resetSkills" ${s.skills.length?'':'disabled'}>↺ スキル全振り直し（無料）</button></div>`+['鑑定','探索','放流','ウイルス'].map((branch,bi)=>`<details class="skill-category" ${selectedBranch===branch?'open':''}><summary>${branch}系（${SKILLS.filter(k=>k.branch===branch&&hasSkill(k.id)).length}/${SKILLS.filter(k=>k.branch===branch).length}）</summary>${SKILLS.filter(k=>k.branch===branch).map(k=>{const have=hasSkill(k.id),locked=!canLearn(k);return `<div class="skill"><b>${esc(k.name)}</b><p class="mini">${esc(k.desc)}${locked?`<br>前提：${esc(SKILLS.find(t=>t.id===k.req)?.name||'')}${k.alt?' または別ルート':''}`:''}</p><button class="btn small ${have?'green':'blue'}" data-action="skill" data-id="${k.id}" ${have||locked||points()===0?'disabled':''}>${have?'取得済み':locked?'未解放':'習得 1 SP'}</button></div>`}).join('')}</details>`).join('');
 renderTransfers();
 renderReceipt(s.pending,used<limit,act);
 $('results').innerHTML=s.candidates.map(f=>{const lvl=level(),suspect=f.peers<=4?'共有者が少ない':/\.(exe|scr)$/.test(f.filename)?'実行形式のファイルに注意':f.split?'全パートを揃える必要あり':f.sizeClass==='large'?'大容量。転送時間に注意':'目立つ兆候はなし';const detected=['完全品らしい','劣化の気配','欠けているかも','名前と中身が違いそう','破損の兆候','実行コードの疑い'];let types=Object.keys(QUALITY),idx=Math.max(0,types.indexOf(f.type)),reliability=clamp(.62+lv*.035+s.security*.065+(hasSkill('signature')?.13:0)+(hasSkill('sharp')?.12:0)-(curseEffect('mirage')?.23:0)+(matureEffect('mirage')?(matureEffect('mirage').grade==='S'?.25:.19):0),.42,.96);const guess=f.signal<reliability?idx:(idx+1+Math.floor(f.signal*5))%6;
 return `<div class="file"><span class="fi">${f.sizeClass==='tiny'?'🎵':f.sizeClass==='large'?'💿':f.sizeClass==='medium'?'📼':'📚'}</span><div><div class="fn">${esc(displayName(f))}</div><div class="meta">${esc(gFor(f).label)}｜${SIZE[f.sizeClass]?.label||'不明'} ${f.size} MB｜ピア ${f.peers}｜必要 ${cost(f)} マス${f.split?'｜分割 '+f.split.part+'/'+f.split.count:''}${hasSkill('rumor')?'｜'+esc(f.rarity):''}</div>${lvl>=3||s.security>=1||hasSkill('trace')?`<div class="clue">⚠ ${suspect}${hasSkill('history')&&f.peers<8?' / 履歴に不安あり':''}</div>`:''}${lvl>=5||s.security>=2||hasSkill('signature')?`<div class="clue">🔎 推定：${detected[guess]}（誤判定あり）</div>`:''}</div><button class="btn blue small" data-action="download" data-id="${f.ticket}" ${s.queue.length>=queueLimit()||s.pending?'disabled':''}>＋予約</button></div>`}).join('')||'<p class="empty">再検索してください。</p>';
 $('inventory').innerHTML=`<div class="strip">保存 ${used}/${limit} 枠。納品で品物は消え、記録は残ります。放流は各1回。良品はカルマ−（互助）、偽装は＋（汚染）。小口引取 ${s.salesToday}/2回。残り ${s.ap} マス。</div>`+(s.inventory.length?s.inventory.map((f,i)=>{
 const vi=f.type==='virus',q=QUALITY[f.type]||['不明','📁'];const v=vi?virusDef(f):null,vs=vi?f.virusState||'isolated':null;
 let actions=vi?`${(vs==='isolated'||vs==='stabilized')?`<button class="btn orange small" data-action="virus" data-mode="activate" data-index="${i}" ${act?'disabled':''}>${f.virusMatured?'🌟 再装着':'☣ 活性化'}</button><button class="btn red small" data-action="virus" data-mode="sell" data-index="${i}" ${s.ap<2?'disabled':''}>闇取引（2マス）</button><button class="btn red small" data-action="virus" data-mode="release" data-index="${i}" ${s.ap<1?'disabled':''}>☣ 危険な放流（1マス）</button>`:`<button class="btn red small" data-action="virus" data-mode="stop" data-index="${i}" ${s.ap<1&&!hasSkill('safeStop')?'disabled':''}>停止・隔離（${hasSkill('safeStop')?0:1}マス）</button>`}`:
 `${!f.releasedMode?`${f.type==='complete'?`<button class="btn green small" data-action="release" data-mode="good" data-index="${i}" ${s.ap<1?'disabled':''}>良品放流（1マス）</button>`:''}<button class="btn red small" data-action="release" data-mode="fake" data-index="${i}" ${s.ap<1?'disabled':''}>偽装放流（1マス）</button>`:''}<button class="btn small" data-action="sell" data-index="${i}" ${s.salesToday>=2?'disabled':''}>小口引取</button>`;
 const matched=!vi&&f.type==='complete'&&!f.split&&[...s.contracts,...s.offers].some(c=>c.genreId===f.genreId);
 const use=vi?({isolated:'隔離',stabilized:'育成済み',active:'呪い発動中',mature:'特典発動中'})[vs]:
  matched?'依頼に一致 → 納品可':f.type!=='complete'?'小口引取・納品不可':f.split?'4種で復元':'完全品・引取可';
 return `<div class="section"><div class="meta">1枠 ｜ <span class="tag ${matched?'good':''}">${use}</span>
 ${!vi&&!f.releasedMode?' ｜ 未放流':''}</div><b>${q[1]} ${esc(f.filename)} <span class="tag ${f.type==='complete'?'good':'bad'}">${q[0]}</span> ${f.releasedMode?'<span class="tag good">放流済み</span>':''}</b><p class="meta">${esc(gFor(f).label)} / 表示 .${esc(f.extension||'?')} → 実形式 .${esc(f.realExt||f.extension||'?')} / 希少度 ${esc(f.rarity||'通常')}${f.split?' / '+f.split.part+'/'+f.split.count:''}${f.special?.length?' / '+esc(f.special.join('・')):''}</p>${vi?virusInfo(f):''}<div class="ops">${actions}<button class="btn small" data-action="discard" data-index="${i}">削除</button></div></div>`
 }).join(''):'<p class="empty">保存データなし。</p>');
 const groups=splitGroups();$('splits').innerHTML=groups.size?Array.from(groups.entries()).map(([name,parts])=>`<div class="section"><b>💿 ${esc(name)}</b><p class="meta">${[1,2,3,4].map(i=>parts.has(i)?'●':'○').join(' ')}　${parts.size}/4 パート</p><button class="btn green small" data-action="assemble" data-series="${esc(name)}" ${parts.size<4||s.ap<1?'disabled':''}>4つを結合・復元（1 AP）</button></div>`).join(''):'<p class="empty">大型ゲームの分割パートを保存すると、ここに表示されます。</p>';
 const offers=s.offers.map(c=>{const i=matchFile(c);return `<div class="contract ${i>=0?'active':''}"><b>📜 ${esc(c.name)}</b><p class="sub">${esc(c.detail)}<br>報酬：${yen(payout(c))} ｜ 時間マス消費なし<br>${i>=0?'✅ '+esc(s.inventory[i].filename):'対象ファイル未所持'}</p><button class="btn ${i>=0?'green':'small'}" data-action="deliver" data-id="${esc(c.id)}" ${i<0?'disabled':''}>${i<0?'完全品を探す':'ワンタッチ納品 → '+yen(payout(c))}</button></div>`}).join('');
 const accepted=s.contracts.map(c=>{const i=matchFile(c);return `<div class="contract active"><b>📌 引継ぎ依頼：${esc(c.name)}</b><p class="sub">報酬：${yen(payout(c))} / 時間不要<br>${i>=0?'✅ '+esc(s.inventory[i].filename):'完全品を探してください。'}</p><button class="btn green small" data-action="deliver" data-id="${esc(c.id)}" ${i<0?'disabled':''}>ワンタッチ納品</button></div>`}).join('');
 const generic=s.inventory.findIndex(f=>f.type==='complete'&&!f.split);
 const batch=deliveryPlan().length;
 $('jobs').innerHTML=`<div class="strip">✅ 納品は時間不要。品物は消え、収集記録は残ります。報酬は「育成」でPC強化に使えます。</div>
 ${batch>=2?`<div class="strip"><button class="btn green" data-action="batch">一括納品（${batch}件）</button> 常設窓口は対象外。同ジャンルは高額順。</div>`:''}
 <div class="contract"><b>🔰 常設の引取窓口</b><p class="sub">ジャンル不問。1日1回・450円。${generic>=0&&!s.genericToday?'対象：'+esc(s.inventory[generic].filename):''}</p><button class="btn green small" data-action="genericDeliver" ${generic<0||s.genericToday?'disabled':''}>${s.genericToday?'本日受付終了':generic<0?'完全品を持っていない':'完全品を1件納品 → 450円'}</button></div>${accepted?`<h3 style="margin:12px 0 7px;font-size:13px">前の版からの依頼</h3>${accepted}`:''}<h3 style="margin:12px 0 7px;font-size:13px">本日の募集</h3>${offers||'<p class="empty">今日は募集終了。翌日更新。</p>'}<p class="explain">依頼に合うものを貯めて一気に納品するのもアリ。ウイルスの危険な闇取引は「保管」にあります。</p>`;
 $('album').innerHTML=`<div class="bar"><i style="width:${100*s.relics.length/RELICS.length}%"></i></div><p class="mini" style="margin:0 0 9px">${s.relics.length}/${RELICS.length} 種類 ・ 4個ごとに記念報酬</p><div class="album">${RELICS.map((r,i)=>{const found=s.relics.includes(r.id);let hint=r.id==='cursor'?' 暗号の1桁目：4':r.id==='code'?' 暗号の2桁目：0':r.id==='browser'?' 暗号の最後は最初と同じ。':'';return `<div class="slot ${found?'found':''}"><img alt="" src="assets/${found?r.id:'locked'}.svg"><b>${String(i+1).padStart(2,'0')} ${found?esc(r.name):'？？？？'}</b><span>${found?esc(r.desc+hint):r.src==='tiny'?'極小ファイルに潜む':r.src==='small'?'小容量ファイルに潜む':r.src==='medium'?'中容量ファイルに潜む':r.src==='large'?'巨大ファイルに潜む':r.src==='job'?'裏仕事の噂':'放流者に関係する'}</span></div>`}).join('')}</div>`;
 const clues=['cursor','code','browser'],got=clues.filter(x=>s.relics.includes(x)).length;
 $('goals').innerHTML=`<p class="explain">通常エンディングは任意で閲覧・継続可能。ネットワーク崩壊は復興困難な状態、逮捕は強制終了です。</p>${ENDINGS.map(e=>`<div class="section"><b>${s.seenEndings.includes(e.id)?'🏆':e.ok()?'✨':'🔒'} ${esc(e.title)}</b><p class="mini">${esc(e.hint)}</p><button class="btn ${e.ok()?'green':''} small ending-btn" data-action="ending" data-id="${e.id}" ${e.ok()?'':'disabled'}>${s.seenEndings.includes(e.id)?'もう一度見る':e.ok()?'エンディングを見る':'未解放'}</button></div>`).join('')}<div class="meter"><strong>⌨ 隠し端末</strong><p class="info">珍品「踊るカーソル」「画像に埋め込まれた暗号」「謎の初期ブラウザ」に手がかり。発見 ${got}/3</p><div class="range-row"><input class="codeinput" id="cipher-code" maxlength="16" placeholder="暗号を入力" aria-label="暗号の入力" ${got<3?'disabled':''}><button class="btn blue" data-action="decipher" ${got<3||s.secretUnlocked?'disabled':''}>解読</button></div></div>${s.archive.length?`<p class="explain" style="margin-top:8px">完全品の記録（${s.archive.length}種）：${s.archive.slice(-16).map(esc).join('、')}</p>`:''}`;
 $('machine').innerHTML=[['PC',PCS[s.pc]],['回線',LINES[s.line]],['HDD',STORAGE[s.storage]],['防御',SECURITY[s.security]]]
  .map(([key,value])=>`<div class="stat"><span>${key}</span><b>${esc(value.name)}</b></div>`).join('');
 $('transfer').closest('section').hidden=!s.queue.length;
 $('pending').closest('section').hidden=!s.pending;
 $('status').textContent=(storageOk?'▸ ':'保存不可 ｜ ')+(s.logs[0]?.text||'待機中');

 renderHelp();renderForum();renderEnding();
 $('log').innerHTML=s.logs.map(x=>`<div class="${esc(x.type)}">[D${String(x.day).padStart(2,'0')}] ${esc(x.text)}</div>`).join('')||'<p>待機中</p>';
 persist();
 fx.update(s,{
  event,risk:arrestScore(),active:act?virusDef(act):null,
  relic:RELICS.find(r=>r.id===s.relics.at(-1)),count:RELICS.length,
  line:LINES[s.line].mult,pc:PCS[s.pc].mult,slots:limit,capacity:queueLimit()
 });
}

document.addEventListener('click',e=>{const tab=e.target.closest('.mobile-nav [data-tab]');if(tab){document.body.dataset.tab=tab.dataset.tab;document.querySelectorAll('nav [data-tab]').forEach(t=>{t.classList.toggle('active',t===tab);t.setAttribute('aria-current',t===tab?'page':'false')});resetView();return}
 const el=e.target.closest('[data-action]');if(!el||el.disabled)return;const action=el.dataset.action,i=Number(el.dataset.index);if(s.ended&&!['export','reset'].includes(action))return;
 if(action==='batch')return deliverAll();
 if(action==='toSearch')return $('search-button').closest('section').scrollIntoView({block:'start'});
 if(action==='toQueue')return resetView();
 if(action==='pending')resetView();
 if(action==='download'){
  startDownload(el.dataset.id);
  if(s.queue.length===queueLimit()||!s.candidates.length)resetView();
  return;
 }
 if(action==='continue')return advance(el.dataset.id,Number(el.closest('.transfer-row').querySelector('select').value));
 if(action==='cancel')return cancel(el.dataset.id);
 if(['import','reset','export'].includes(action))$('options').close();
 if(action==='next')nextDay();else if(action==='save')save();else if(action==='export')exportSave();else if(action==='import')$('import-file').click();else if(action==='reset')reset();else if(action==='search')search();else if(action==='pending')takePending(el.dataset.mode);else if(action==='discard')discard(i);else if(action==='release')release(i,el.dataset.mode);else if(action==='virus')virusAction(i,el.dataset.mode);else if(action==='upgrade')upgrade(el.dataset.which);else if(action==='accept')acceptOffer(el.dataset.id);else if(action==='deliver')deliverContract(el.dataset.id);else if(action==='sell')sellFile(i);else if(action==='skill')learnSkill(el.dataset.id);else if(action==='assemble')assemble(el.dataset.series);else if(action==='ending')ending(el.dataset.id);else if(action==='decipher')decipher();else if(action==='resetSkills')resetSkills();else if(action==='genericDeliver')genericDeliver();else if(action==='forumtoggle')toggleForum();else if(action==='tutorial'){s.tutorialDone=!s.tutorialDone;render();}
});
document.addEventListener('toggle',e=>{if(e.target.matches?.('details.skill-category')&&e.target.open)selectedBranch=e.target.querySelector('summary')?.textContent.split('系')[0]||'鑑定'},true);
$('import-file').addEventListener('change',e=>{const f=e.target.files?.[0];if(f)importSaveFile(f);e.target.value=''});

function resetView(){
 $('workspace').scrollTop=0;
 window.scrollTo(0,0);
 if(!$('forum-popup').hidden)toggleForum();
}
function recordPage(id){
 for(const button of document.querySelectorAll('[data-page]')){
  const selected=button.dataset.page===id;
  button.setAttribute('aria-pressed',String(selected));
  $(button.dataset.page).closest('section').hidden=!selected;
 }
}
for(const button of document.querySelectorAll('[data-page]')){
 button.onclick=()=>recordPage(button.dataset.page);
}
recordPage('album');
$('settings').onclick=()=>$('options').showModal();

if(sourceVersion&&sourceVersion!==6)log(`α0.${sourceVersion}の進行を引き継ぎました。`,'ok');
if(!s.logs.length)log('接続完了。怪しいネットワークにログインした。','ok');if(!s.forum.length)forumNextDay();
if(!sourceVersion){s.offers=makeOffers();search(true)}else render();
})();
