// Current read, straight from the public Bindie profile. If anything fails, the page keeps what it has.
(async()=>{
const api='https://xrnnebrfafpelumypnzv.supabase.co/rest/v1/',headers={apikey:'sb_publishable_yba5-w1WcoMM4ezzyyeJkw_vuV2s-qo'};// public key, read only under Bindie's row level security
const get=async q=>{const r=await fetch(api+q,{headers});if(!r.ok)throw 0;return r.json()};
const img=document.getElementById('cover'),title=document.getElementById('book-title'),by=document.getElementById('book-author');
try{
  const [me]=await get('profiles?handle=eq.maxwell_morris&select=currently_reading_title,currently_reading_author');
  if(!me)return;
  const t=me.currently_reading_title,a=me.currently_reading_author||'';
  if(!t){title.textContent='Between books';by.textContent='';img.hidden=true;return}
  if(t===title.textContent&&a===by.textContent)return;
  title.textContent=t;by.textContent=a;img.hidden=true;
  const like=encodeURIComponent(t.replace(/[\\%_]/g,'\\$&'));
  const found=await get('book_covers?select=author,cover_url&status=eq.ok&title=ilike.'+like);
  const last=s=>(s||'').trim().split(/\s+/).pop().toLowerCase();
  const hit=found.find(c=>c.cover_url&&last(c.author)===last(a));
  if(hit){img.onload=()=>img.hidden=false;img.alt='Cover of '+t;img.src=hit.cover_url.replace(/^http:/,'https:')}
}catch{}
})();
