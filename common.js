// ฟังก์ชันที่ใช้ร่วมกันของหน้าปฏิทินและหน้าของขวัญ
const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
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
  if (icon?.startsWith('https://cdn.miracleparade.com/') || icon?.startsWith('dish-icons/')) {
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
const offsets = {asia:8,tw:8,eu:1,us:-5};
function gameDay(now,server) { return new Date(now+(offsets[server]-6)*3600000).toISOString().slice(0,10); }
