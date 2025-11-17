document.addEventListener('DOMContentLoaded', () => {
  const listEl = document.getElementById('list-only');
  let pageSize = 50, offset = 0, loading = false, total = 0;

  function cap(s){ return s ? s[0].toUpperCase()+s.slice(1): s }
  function idFromUrl(u){ const m = u && u.match(/\/pokemon\/(\d+)\/?$/); return m?m[1]:null }

  async function loadMore(){
    if(loading) return; loading=true; listEl.insertAdjacentHTML('beforeend','<p class="loading">Cargando...</p>');
    try{
      const res = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=${pageSize}&offset=${offset}`);
      if(!res.ok) throw new Error('err');
      const d = await res.json(); total = d.count || total; const items = d.results||[];
      listEl.querySelectorAll('.loading').forEach(n=>n.remove());
      items.forEach(it=>{ const id = idFromUrl(it.url); const el = document.createElement('div'); el.className='all-pokemon-item'; el.innerHTML = id ? `<a class="list-link" href="detail.html?id=${id}">${cap(it.name)}</a>` : cap(it.name); listEl.appendChild(el)});
      offset += items.length; if(offset >= total) window.removeEventListener('scroll', onScroll);
    }catch(e){ listEl.querySelectorAll('.loading').forEach(n=>n.remove()); listEl.insertAdjacentHTML('beforeend','<p class="error">Error</p>'); }
    loading=false;
  }

  function onScroll(){ if((window.innerHeight+window.scrollY) >= document.body.offsetHeight-300) { if(!loading) loadMore() } }
  window.addEventListener('scroll', onScroll);
  loadMore();

  const scrollTopBtn = document.getElementById('scroll-top-btn');
  if(scrollTopBtn){ scrollTopBtn.addEventListener('click', ()=>window.scrollTo({top:0,behavior:'smooth'})); window.addEventListener('scroll', ()=>{ scrollTopBtn.style.display = window.scrollY>200 ? 'inline-block':'none' }) }
});
