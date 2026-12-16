const {animals, birthdays} = plannerData;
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
      c.append(link('ดูของโปรด','gifts.html?neighbor='+encodeURIComponent(b[2])));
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
calendar();
