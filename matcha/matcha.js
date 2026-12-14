/* ============================================================
   ONLY REQUIRED EDIT: paste your deployed Apps Script /exec URL.
   The rest of this file handles loading, search, sorting, and details.
   ============================================================ */
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyS0iLJddnQFKVoxOOouNigSSnGxfFK8w_lR3Gw1JH8n-nL5qKTpaNs7qVIVRxyOsO6/exec?type=matcha";

const body = document.getElementById('coffee-body');
const status = document.getElementById('status');
const search = document.getElementById('search');
const sort = document.getElementById('sort');
let cafes = [];
const text = value => String(value ?? '');
const number = value => Number(text(value).replace(/[^\d.-]/g, '')) || 0;

function cell(value, className = '') {
  const td = document.createElement('td');
  td.textContent = text(value);
  if (className) td.className = className;
  return td;
}
function render() {
  const q = search.value.trim().toLowerCase();
  const filtered = cafes.filter(c => [c.name,c.order,c.address].some(v => text(v).toLowerCase().includes(q)));
  
/* ==========================================
   SORTING OPTIONS
   ========================================== */

// Position of each criterion in the details array
const criteria = {
  intensity: 0,
  flavor: 1,
  umami: 2,
  aftertaste: 3,
  freshness: 4,
  complexity: 5,
  aroma: 6,
  milk: 7,
  integration: 8,
  whisking: 9,
  dilution: 10,
  consistency: 11,
  visual: 12,
  experience: 13
};

filtered.sort((a, b) => {

  const selected = sort.value;

  // Sort alphabetically
  if (selected === "name") {
    return text(a.name).localeCompare(text(b.name));
  }

  // Sort by original ranking
  if (selected === "rank") {
    return number(a.rank) - number(b.rank);
  }

  // Sort by overall rating
  if (selected === "rating") {
    return number(b.rating) - number(a.rating);
  }

  // Sort by individual scoring criterion
  if (criteria[selected] !== undefined) {
    const index = criteria[selected];

    const scoreA = number(a.details?.[index]?.value);
    const scoreB = number(b.details?.[index]?.value);

    // Highest score first; original rank breaks ties
    return scoreB - scoreA ||
           number(a.rank) - number(b.rank);
  }

  return 0;
});

  body.replaceChildren();
  filtered.forEach(c => {
    const tr = document.createElement('tr');
    tr.append(cell(c.rank),cell(c.name),cell(c.order),cell(c.address,'desktop'),cell(c.price,'desktop'),cell(c.rating,'score'));
    const buttonCell = document.createElement('td');
    const button = document.createElement('button');
    button.className = 'details';button.type = 'button';button.textContent = 'Details';button.setAttribute('aria-expanded','false');
    buttonCell.append(button);tr.append(buttonCell);body.append(tr);
    const detailRow = document.createElement('tr');detailRow.className='detail-row';detailRow.hidden=true;
    const detailCell = document.createElement('td');detailCell.colSpan=7;
    const grid = document.createElement('div');grid.className='detail-grid';
    [{label:'Location',value:c.address},{label:'Price',value:c.price},...(c.details||[])].forEach(d => {
      const el=document.createElement('div');el.className='metric';
      const label=document.createElement('span');label.textContent=text(d.label);
      const value=document.createElement('strong');value.textContent=text(d.value);
      el.append(label,value);grid.append(el);
    });
    detailCell.append(grid);detailRow.append(detailCell);body.append(detailRow);
    button.addEventListener('click',()=>{detailRow.hidden=!detailRow.hidden;button.textContent=detailRow.hidden?'Details':'Hide';button.setAttribute('aria-expanded',String(!detailRow.hidden));});
  });
  status.textContent=`Showing ${filtered.length} of ${cafes.length} cafés`;
}
function loadData() {
  if (!SCRIPT_URL.startsWith('https://script.google.com/')) {
    status.textContent='Setup needed: paste your deployed Apps Script URL into coffee.js.';return;
  }
  const callback='coffeeData_'+Date.now();
  const script=document.createElement('script');
  const timer=setTimeout(()=>{status.textContent='Could not load ratings. Check the deployment URL and access permissions.';cleanup();},15000);
  function cleanup(){clearTimeout(timer);script.remove();delete window[callback];}
  window[callback]=data=>{
    cleanup();cafes=Array.isArray(data.cafes)?data.cafes:[];
    document.getElementById('total').textContent=cafes.length;
    document.getElementById('top-score').textContent=cafes.length?Math.max(...cafes.map(c=>number(c.rating))).toFixed(2):'—';
    render();
  };
  script.onerror=()=>{status.textContent='Unable to load the ratings. Check the Apps Script deployment.';cleanup();};
  script.src=SCRIPT_URL+(SCRIPT_URL.includes('?')?'&':'?')+'callback='+encodeURIComponent(callback);
  document.head.append(script);
}
search.addEventListener('input',render);
sort.addEventListener('change',render);
document.getElementById('year').textContent=new Date().getFullYear();
loadData();

