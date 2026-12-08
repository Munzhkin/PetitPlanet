const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const views = ['items', 'daily', 'gifts', 'calendar'];
const active = views.includes(params.get('tab')) ? params.get('tab') : 'items';
$(active).hidden = false;
document.querySelector('[data-tab="' + active + '"]').setAttribute('aria-current', 'page');
const {animals, plants, gifts, birthdays, slots} = plannerData;
const normalize = value => String(value ?? '').normalize('NFKC').toLowerCase().replace(/[‘’]/g, "'");
function matches(query, fields) {
  const text = normalize(fields.join(' '));
  return normalize(query).trim().split(/\s+/).every(word => text.includes(word));
}
function make(tag, value, cls) {
  const n = document.createElement(tag);
  if (value) n.textContent = value;
  if (cls) n.className = cls;
  return n;
}
function link(label, href) {
  const a = make('a', label);
  a.href = href;
  return a;
}
function card(th, en, icon, lines) {
  const article = make('article', '', 'card');
  const head = make('div', '', 'card-head');
  if (icon?.startsWith('https://cdn.miracleparade.com/')) {
    const img = make('img', '', 'art');
    img.src = icon;
    img.alt = '';
    img.loading = 'lazy';
    img.addEventListener('error', () => img.remove(), {once:true});
    head.append(img);
  }
  head.append(make('h3', th));
  if (en !== th) head.append(make('p', en, 'sub'));
  article.append(head);
  for (const line of lines.filter(Boolean)) article.append(make('p', line, 'meta'));
  return article;
}
function results(id, rows, draw) {
  const host = $(id);
  const score = make('p', rows.length ? rows.length+' รายการ' : 'ยังไม่พบรายการที่ตรงเงื่อนไขในแหล่งข้อมูล', 'status');
  score.setAttribute('role', 'status');
  const list = make('div', '', 'grid');
  const more = make('button','แสดงเพิ่มเติม','button more');
  let next = 0;
  function append() {
    list.append(...rows.slice(next, next+36).map(draw));
    next += 36;
    more.hidden = next >= rows.length;
  }
  more.addEventListener('click',append);
  host.replaceChildren(score,list,more);
  append();
}
const grades = {Common:1,Uncommon:2,Rare:3,Stellar:4};
const seasonNames = {spring:'ใบไม้ผลิ',summer:'ร้อน',autumn:'ใบไม้ร่วง',fall:'ใบไม้ร่วง',winter:'หนาว'};
const labels = {fish:'ปลา',critter:'สัตว์ชายฝั่ง',bug:'แมลง'};
function animalCard(a) {
  const hours = {Daytime:'กลางวัน',Nighttime:'กลางคืน','Any time':'ทุกเวลา'};
  const weather = {'Any Weather':'ทุกสภาพอากาศ',Rain:'ฝน',Snow:'หิมะ'};
  const seasons = a[12].map(s => seasonNames[s] || s).join(' / ') || (a[11]==='Year-Round'?'ทั้งปี':a[11]);
  const regions = [a[7],a[8]].filter(Boolean);
  const c = card(a[0],a[1],a[3],[
    [labels[a[4]],a[5],a[6]].filter(Boolean).join(' · '),
    regions.length && 'พื้นที่ '+regions.join(' · '),
    [a[9] && (hours[a[9]]||a[9]),a[10] && (weather[a[10]]||a[10]),seasons].filter(Boolean).join(' · ')
  ]);
  c.append(link('ดูข้อมูลสัตว์','https://miracleparade.com/tha/gallery/'+encodeURIComponent(a[2])));
  return c;
}
function fitsAnimal(a, slot) {
  if (slot === 'Fish') return a[4]==='fish';
  if (['Freshwater Fish','Saltwater Fish'].includes(slot)) return a[5]===slot;
  if (a[4]!=='critter') return false;
  if (slot==='Seafood') return ['Crab','Crayfish','Hermit Crab','Lobster','Shellfish','Shrimp','Sea Urchin'].includes(a[5]);
  if (slot==='Lobster') return a[5]==='Lobster'||(a[5]==='Crayfish'&&/lobster/i.test(a[1]));
  return a[5]===slot.replace(' (Type)','');
}
function items(){
  const slot = $('slot');
  for (const [en,th] of slots) slot.add(new Option(th+' · '+en,en));
  slot.value = slots.some(s=>s[0]===params.get('item')) ? params.get('item') : 'Fish';
  $('grade').value = ['Rare','Stellar'].includes(params.get('grade')) ? params.get('grade') : '';
  function render(){
    const terms = slot.value.split(' / ');
    const grade = $('grade').value;
    const valid = value => !grade || (grades[value]||0)>=grades[grade];
    const query = $('item-query').value;
    const wildlife = animals.filter(a=>valid(a[6])&&terms.some(t=>fitsAnimal(a,t))&&matches(query,[a[0],a[1],a[7],a[8]]));
    const crops = plants.filter(p=>valid(p[5])&&terms.some(t=>p[1]===t||p[4].includes(t))&&matches(query,[p[0],p[1],p[6]]));
    results('item-results',[...wildlife.map(a=>[true,a]),...crops.map(p=>[false,p])],([wild,a])=>wild?animalCard(a):card(a[0],a[1],a[3],[a[5],a[6]]));
    if (!wildlife.length&&!crops.length) $('item-results').append(link('ดูวิธีหาที่ระบุไว้ในสารบัญ','ingredients.html?'+new URLSearchParams({item:slot.value,grade})));
  }
  for(const id of ['slot','grade','item-query']) $(id).addEventListener('input',render);
  render();
}
const offsets = {asia:8,tw:8,eu:1,us:-5};
function gameDay(now,server) { return new Date(now+(offsets[server]-6)*3600000).toISOString().slice(0,10); }
function read(key, fallback) {try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function save(key,data){try{localStorage.setItem(key,JSON.stringify(data))}catch{}}
function daily(){
  const server=$('server'),laps=$('laps'),goal=$('goal');
  const tasks=['รับรางวัลรอบแรกและ Lucasprouts','รดน้ำและเก็บเกี่ยว','คุยหรือให้ของขวัญเพื่อนบ้าน','ดูสินค้าวันนี้ที่ Glenn’s Goods','เช็ก Loomix Mart และ Star Anchor'];
  const boxes=tasks.map(task=>{const label=make('label');const box=make('input');box.type='checkbox';label.append(box,document.createTextNode(task));$('checks').append(label);return box;});
  const remembered=read('pp-daily-server','asia');
  server.value=Object.hasOwn(offsets,remembered)?remembered:'asia';
  let key='';
  const stateKey=()=> 'pp-daily:'+server.value+':'+gameDay(Date.now(),server.value);
  function display(){
    const next=Date.parse(gameDay(Date.now(),server.value)+'T00:00:00Z')+(30-offsets[server.value])*3600000;
    $('reset-time').textContent='รีเซ็ตถัดไป '+new Intl.DateTimeFormat('th-TH',{timeZone:'Asia/Bangkok',dateStyle:'medium',timeStyle:'short'}).format(next)+' เวลาไทย · 06:00 เวลาเซิร์ฟเวอร์';
    const n=Math.max(0,Math.min(9999,Math.floor(Number(laps.value)||0)));
    const total=Math.min(n,4)*400+Math.min(Math.max(n-4,0),2)*200+Math.min(Math.max(n-6,0),3)*100+Math.max(n-9,0)*20;
    $('score').textContent=n+' / '+goal.value+' รอบ · รางวัลจากรอบที่บันทึก '+total.toLocaleString('th-TH')+' รอยเท้า';
  }
  function loadDay(){
    const newKey=stateKey();
    if(newKey!==key){
      key=newKey;
      const s=read(key,{});
      laps.value=s.laps||0;goal.value=read('pp-daily-goal:'+server.value,'1');
      boxes.forEach((b,i)=>{b.checked=Boolean(s.tasks?.[i]);});
    }
    display();
  }
  function record(){
    if(stateKey()!==key){loadDay();return}
    save(key,{laps:laps.value,tasks:boxes.map(b=>b.checked)});
    save('pp-daily-goal:'+server.value,goal.value);
    display();
  }
  server.addEventListener('change',()=>{save('pp-daily-server',server.value);loadDay();});
  [laps,goal,...boxes].forEach(n=>n.addEventListener('input',record));
  window.addEventListener('focus',loadDay);
  setInterval(loadDay,1000);
  loadDay();
}
const giftTerms={Bamboo:'ไม้ไผ่ (วัสดุ)',Stone:'หิน',Headwear:'เครื่องประดับศีรษะ',Slippers:'รองเท้าแตะ',Pepper:'พริก',Brown:'สีน้ำตาล',Drink:'เครื่องดื่ม',Multicolor:'หลายสี',Yarn:'ไหมพรม','Tree Fruit':'ผลไม้จากต้น','Study Supplies':'อุปกรณ์การเรียน','Water Feature':'ของตกแต่งทางน้ำ','Broken Seashell':'เปลือกหอยแตก',Artistic:'แนวศิลปะ',Apple:'แอปเปิล',Avocado:'อะโวคาโด','Bamboo Log':'ท่อนไม้ไผ่','Bamboo (Material)':'ไม้ไผ่ (วัสดุ)','Farm Decor':'ของตกแต่งฟาร์ม',Green:'สีเขียว',Red:'สีแดง',Black:'สีดำ',White:'สีขาว',Blue:'สีฟ้า',Yellow:'สีเหลือง',Orange:'สีส้ม',Purple:'สีม่วง',Teal:'สีเขียวอมฟ้า',Fertilizer:'ปุ๋ย',Plastic:'พลาสติก',Metal:'โลหะ',Wood:'ไม้',Flower:'ดอกไม้',Butterfly:'ผีเสื้อ',Beetle:'ด้วง',Dessert:'ของหวาน',Stew:'สตู',Fridge:'ตู้เย็น',Glass:'แก้ว',Glasses:'แว่นตา',Laptop:'แล็ปท็อป',Classic:'คลาสสิก',Sporty:'สปอร์ต',Romantic:'โรแมนติก',Bathtub:'อ่างอาบน้ำ',Shower:'ฝักบัว',Plushie:'ตุ๊กตาผ้า',Dress:'ชุดเดรส',Clock:'นาฬิกา',Desk:'โต๊ะทำงาน',Bookshelf:'ชั้นหนังสือ','Contains Fruit':'มีผลไม้','Contains Tomato':'มีมะเขือเทศ','Contains Fish':'มีปลา','Contains Seafood':'มีอาหารทะเล','Street Decor':'ของตกแต่งถนน','Outdoor Decor':'ของตกแต่งกลางแจ้ง','Grilled Dish':'อาหารย่าง','Natural Fiber':'เส้นใยธรรมชาติ','Aquatic Creature':'สัตว์น้ำ','Shore-Dweller':'สัตว์ชายฝั่ง','Meat Dish':'อาหารเนื้อสัตว์',Veggie:'อาหารผัก'};
function giftSearch(){
  const query = $('gift-query'), tier = $('gift-tier');
  function render(){
    const rows=gifts.filter(r=>(tier.value===''||+tier.value===r[3])&&matches(query.value,[...r.slice(1,3),...r.slice(4,6),giftTerms[r[4]]]));
    results('gift-results',rows,([id,en,th,tier,item,itemTh,source])=>{
      const c=card(itemTh||giftTerms[item]||item,item,null,[th+' · '+en,source]);
      c.prepend(make('span',['ของโปรด','ชอบ','ไม่ชอบ'][tier],'tag tier'+tier));
      c.append(link('ดูข้อมูลเพื่อนบ้าน','neighbors.html#'+id));
      return c;
    });
  }
  [query,tier].forEach(n=>n.addEventListener('input',render));
  render();
}
function calendar(){
  const month=$('month');month.add(new Option('ทุกเดือน',''));
  const months=new Intl.DateTimeFormat('th-TH',{month:'long',timeZone:'UTC'});
  for(let m=1;m<=12;m++)month.add(new Option(months.format(new Date(Date.UTC(2026,m-1,1))),m));
  const today=new Date(gameDay(Date.now(),'asia')+'T00:00:00Z');
  const birthdayOrder=[...birthdays].sort((a,b)=>a[3]-b[3]||a[4]-b[4]);
  const next=birthdayOrder.find(b=>b[3]*100+b[4]>=(today.getUTCMonth()+1)*100+today.getUTCDate())||birthdayOrder[0];
  function day(b){return b[4]+' '+months.format(new Date(Date.UTC(2026,b[3]-1,1)));}
  $('next-birthday').textContent=next?'วันเกิดถัดไป '+next[0]+' · '+day(next):'';
  function born(){
    const rows=birthdayOrder.filter(b=>!month.value||b[3]===+month.value);
    $('birthdays').replaceChildren(...(rows.length?rows.map(b=>{
      const c=card(b[0],b[1],b[5],[day(b)]);
      c.append(link('ดูของโปรด','planner.html?tab=gifts&neighbor='+encodeURIComponent(b[1])));
      return c;
    }):[make('p','เดือนนี้ยังไม่มีวันเกิดที่ระบุ')]));
  }
  function seasonal(){
    const season=$('season').value;
    const rows=animals.filter(a=>a[12].some(s=>s===season||(season==='autumn'&&s==='fall'))&&(!$('species').value||a[4]===$('species').value)&&matches($('season-query').value,[a[0],a[1],a[7]]));
    results('season-results',rows,animalCard);
  }
  month.addEventListener('input',born);
  ['season','species','season-query'].forEach(id=>$(id).addEventListener('input',seasonal));
  born();seasonal();
}
if(active==='items') items();
if(active==='daily') daily();
if(active==='gifts'){
  $('gift-query').value=params.get('neighbor')||'';
  if(params.has('neighbor'))$('gift-tier').value='0';
  giftSearch();
}
if(active==='calendar') calendar();
