const actions=['click','type','scroll','select','waitElement','uploadFile'];
const types=['Button','Input','Textarea','Dropdown','Link','Container','Other'];
const validSelector=s=>typeof s==='string'&&!!s.trim()&&s.length<=2000;
function validFallbacks(a){return Array.isArray(a)&&a.length<=5&&a.every(validSelector);}
function validateElements(elements){
  if(!Array.isArray(elements)||elements.length>200)throw Error('Invalid element library');
  const ids=new Set();
  for(const e of elements){
    if(!e||typeof e.id!=='string'||!/^[0-9a-f-]{36}$/.test(e.id)||ids.has(e.id)||typeof e.name!=='string'||!e.name.trim()||e.name.length>150||!validSelector(e.selector)||!validFallbacks(e.fallbacks??[])||!types.includes(e.type)||typeof e.description!=='string'||e.description.length>1000||typeof e.module!=='string'||e.module.length>150||!Array.isArray(e.actions)||!e.actions.length||e.actions.some(a=>!actions.includes(a)))throw Error('Invalid library element');
    ids.add(e.id);
  }
}
async function resolveLocator(page,selector,fallbacks=[],timeout=10000){
  if(!fallbacks.length)return page.locator(selector);
  const candidates=[...new Set([selector,...fallbacks])].map(s=>page.locator(s));
  const deadline=Date.now()+timeout;
  do{
    for(const locator of candidates){
      // Never select an ambiguous match or retry an action that might already have fired.
      if(await locator.count()===1&&await locator.isVisible())return locator;
    }
    await page.waitForTimeout(Math.min(100,Math.max(1,deadline-Date.now())));
  }while(Date.now()<deadline);
  throw Error('No unique visible element found for primary or fallback selectors: '+selector);
}
module.exports={validateElements,validFallbacks,resolveLocator};
