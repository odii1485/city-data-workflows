const find = s => document.querySelector(s);
const body = find('tbody');
const rows = Array.from(body.rows);
const headers = Array.from(document.querySelectorAll('th'));
const search = find('input');
const collator = new Intl.Collator('en', { numeric:true, sensitivity:'base' });
const csv = find('#csv');
const full = csv.href;
let dataUrl;
function filter(){
  const keyword = search.value.trim().toLowerCase();
  const visible = [];
  for(const row of body.rows){
    row.hidden = !Array.from(row.cells).some(cell => (cell.textContent+' '+cell.dataset.value).toLowerCase().includes(keyword));
    if (!row.hidden) visible.push(row);
  }
  find('#count').textContent = visible.length+' of '+rows.length+' rows';
  find('#empty').hidden = visible.length>0;
  if(dataUrl) URL.revokeObjectURL(dataUrl);
  csv.hidden = !visible.length;
  if(!keyword && !headers.some(h=>h.ariaSort!=='none' && h.ariaSort!=null)){
    csv.href = full;
    csv.download = '';
    csv.textContent = 'Download CSV ↓';
    return;
  }
  const quote = s=>'"'+s.replaceAll('"','""')+'"';
  const lines=[headers.map(h=>h.querySelector('button').firstChild.textContent.trim()),...visible.map(r=>Array.from(r.cells,c=>c.dataset.value))];
  const blob = new Blob([lines.map(row=>row.map(quote).join(',')).join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'});
  dataUrl=URL.createObjectURL(blob);
  csv.href=dataUrl;
  csv.download='city-data-view.csv';
  csv.textContent='Export view ↓';
}
headers.forEach((head,i)=>head.querySelector('button').addEventListener('click',()=>{
  const ascending=head.getAttribute('aria-sort')!=='ascending';
  headers.forEach(h=>{h.setAttribute('aria-sort','none');h.querySelector('span').textContent='↕';});
  head.setAttribute('aria-sort',ascending?'ascending':'descending');
  head.querySelector('span').textContent=ascending?'↑':'↓';
  rows.sort((r,s)=>{
    const a=r.cells[i].dataset.value,b=s.cells[i].dataset.value;
    if(!a||!b)return Number(!a)-Number(!b);
    return (ascending?1:-1)*(Number.isFinite(+a)&&Number.isFinite(+b)?+a-+b:collator.compare(a,b));
  });
  body.append(...rows);
  filter();
}));
search.addEventListener('input',filter);
find('#reset').onclick=()=>{search.value='';filter();search.focus();};
find('#copy').onclick=async()=>{
  try{
    await navigator.clipboard.writeText(find('#json').textContent);
    find('#copy').textContent='Copied';
  }catch{
    const selected=window.getSelection();
    selected.removeAllRanges();
    selected.selectAllChildren(find('#json'));
    find('#copy').textContent='Text selected';
  }
  setTimeout(()=>find('#copy').textContent='Copy JSON',1800);
};
filter();
