// จับคู่ช่องวัตถุดิบในสูตรกับสัตว์และพืชจาก planner-data.js
const itemGrades = {Common:1,Uncommon:2,Rare:3,Stellar:4};
function fitsAnimal(a, slot) {
  if (slot === 'Fish') return a[4]==='fish';
  if (['Freshwater Fish','Saltwater Fish'].includes(slot)) return a[5]===slot;
  if (a[4]!=='critter') return false;
  if (slot==='Seafood') return ['Crab','Crayfish','Hermit Crab','Lobster','Shellfish','Shrimp','Sea Urchin'].includes(a[5]);
  if (slot==='Lobster') return a[5]==='Lobster'||(a[5]==='Crayfish'&&/lobster/i.test(a[1]));
  return a[5]===slot.replace(' (Type)','');
}
function matchingItems(slotName, grade) {
  const terms = slotName.split(' / ');
  const valid = value => !grade || (itemGrades[value]||0) >= itemGrades[grade];
  const wildlife = plannerData.animals.filter(a=>valid(a[6])&&terms.some(t=>fitsAnimal(a,t)));
  const crops = plannerData.plants.filter(p=>valid(p[5])&&terms.some(t=>p[1]===t||p[4].includes(t)));
  return [...crops.map(p=>({th:p[0],en:p[1],grade:p[5],note:p[6]})),
          ...wildlife.map(a=>({th:a[0],en:a[1],grade:a[6],note:[a[7],a[8]].filter(Boolean).join(' · ')}))];
}
