const {gifts} = plannerData;
const giftTerms={Bamboo:'ไม้ไผ่ (วัสดุ)',Stone:'หิน',Headwear:'เครื่องประดับศีรษะ',Slippers:'รองเท้าแตะ',Pepper:'พริก',Brown:'สีน้ำตาล',Drink:'เครื่องดื่ม',Multicolor:'หลายสี',Yarn:'ไหมพรม','Tree Fruit':'ผลไม้จากต้น','Study Supplies':'อุปกรณ์การเรียน','Water Feature':'ของตกแต่งทางน้ำ','Broken Seashell':'เปลือกหอยแตก',Artistic:'แนวศิลปะ',Apple:'แอปเปิล',Avocado:'อะโวคาโด','Bamboo Log':'ท่อนไม้ไผ่','Bamboo (Material)':'ไม้ไผ่ (วัสดุ)','Farm Decor':'ของตกแต่งฟาร์ม',Green:'สีเขียว',Red:'สีแดง',Black:'สีดำ',White:'สีขาว',Blue:'สีฟ้า',Yellow:'สีเหลือง',Orange:'สีส้ม',Purple:'สีม่วง',Teal:'สีเขียวอมฟ้า',Fertilizer:'ปุ๋ย',Plastic:'พลาสติก',Metal:'โลหะ',Wood:'ไม้',Flower:'ดอกไม้',Butterfly:'ผีเสื้อ',Beetle:'ด้วง',Dessert:'ของหวาน',Stew:'สตู',Fridge:'ตู้เย็น',Glass:'แก้ว',Glasses:'แว่นตา',Laptop:'แล็ปท็อป',Classic:'คลาสสิก',Sporty:'สปอร์ต',Romantic:'โรแมนติก',Bathtub:'อ่างอาบน้ำ',Shower:'ฝักบัว',Plushie:'ตุ๊กตาผ้า',Dress:'ชุดเดรส',Clock:'นาฬิกา',Desk:'โต๊ะทำงาน',Bookshelf:'ชั้นหนังสือ','Contains Fruit':'มีผลไม้','Contains Tomato':'มีมะเขือเทศ','Contains Fish':'มีปลา','Contains Seafood':'มีอาหารทะเล','Street Decor':'ของตกแต่งถนน','Outdoor Decor':'ของตกแต่งกลางแจ้ง','Grilled Dish':'อาหารย่าง','Natural Fiber':'เส้นใยธรรมชาติ','Aquatic Creature':'สัตว์น้ำ','Shore-Dweller':'สัตว์ชายฝั่ง','Meat Dish':'อาหารเนื้อสัตว์',Veggie:'อาหารผัก'};
const giftColors={Red:'#d94b3d',Orange:'#f08a2c',Yellow:'#f2cf3a',Green:'#4f9d4a',Teal:'#2a9d8f',Blue:'#3d7dd8',Purple:'#8b5cc7',Brown:'#8a5a35',Black:'#222',White:'#fff',Multicolor:'conic-gradient(#d94b3d,#f2cf3a,#4f9d4a,#3d7dd8,#8b5cc7,#d94b3d)'};
const giftEmoji={Bamboo:'🎋',Stone:'🪨',Headwear:'🎩',Slippers:'🩴',Pepper:'🌶️',Drink:'🥤',Yarn:'🧶','Tree Fruit':'🍎','Study Supplies':'✏️','Water Feature':'⛲','Broken Seashell':'🐚',Artistic:'🎨','Farm Decor':'🌾',Fertilizer:'🌱',Plastic:'🧴',Metal:'⚙️',Wood:'🪵',Flower:'🌸',Butterfly:'🦋',Beetle:'🪲',Dessert:'🍰',Stew:'🍲',Fridge:'🧊',Glass:'🥛',Glasses:'👓',Classic:'🎻',Sporty:'⚽',Romantic:'💕',Bathtub:'🛁',Shower:'🚿',Plushie:'🧸',Dress:'👗',Clock:'⏰',Desk:'🪑',Bookshelf:'📚','Contains Fruit':'🍓','Contains Tomato':'🍅','Contains Fish':'🐟','Contains Seafood':'🦐','Street Decor':'🚏','Outdoor Decor':'🏡','Grilled Dish':'🍢','Natural Fiber':'🌿','Aquatic Creature':'🐠','Shore-Dweller':'🦀','Meat Dish':'🍖',Veggie:'🥦'};
function giftArt(item){
  const box=make('span','','art art-alt');
  box.setAttribute('aria-hidden','true');
  if(giftColors[item]){box.classList.add('swatch');box.style.background=giftColors[item];}
  else box.textContent=giftEmoji[item]||'🎁';
  return box;
}
function giftSearch(){
  const query=$('gift-query'), tier=$('gift-tier'), who=$('gift-neighbor');
  const people=[...new Map(gifts.map(r=>[r[0],r])).values()].sort((a,b)=>a[1].localeCompare(b[1]));
  for(const r of people) who.add(new Option(r[2]+' · '+r[1], r[0]));
  const wanted=normalize(params.get('neighbor')||'');
  const hit=people.find(r=>[r[0],r[1],r[2]].some(v=>normalize(v)===wanted));
  if(hit){who.value=hit[0]; tier.value='0';}
  function render(){
    const rows=gifts.filter(r=>(!who.value||r[0]===who.value)&&(tier.value===''||+tier.value===r[3])&&matches(query.value,[...r.slice(1,3),...r.slice(4,6),giftTerms[r[4]]]));
    const url=new URL(location.href);
    who.value?url.searchParams.set('neighbor',who.value):url.searchParams.delete('neighbor');
    history.replaceState(null,'',url);
    results('gift-results',rows,([id,en,th,t,item,itemTh,source])=>{
      const icon=giftImages[item];
      const c=card(itemTh||giftTerms[item]||item,item,icon,[th+' · '+en,source]);
      if(!icon) c.querySelector('.card-head').prepend(giftArt(item));
      c.prepend(make('span',['ของโปรด','ชอบ','ไม่ชอบ'][t],'tag tier'+t));
      c.append(link('ดูข้อมูลเพื่อนบ้าน','neighbors.html#'+id));
      return c;
    });
  }
  [query,tier,who].forEach(n=>n.addEventListener('input',render));
  render();
}
giftSearch();
