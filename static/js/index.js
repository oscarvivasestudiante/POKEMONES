document.addEventListener('DOMContentLoaded', () => {
  const listEl = document.getElementById('pokemon-list');
  const refreshBtn = document.getElementById('refresh-btn');

  function cap(s){ return s ? s[0].toUpperCase()+s.slice(1) : s }

  async function getTotal(){
	try{ const r = await fetch('https://pokeapi.co/api/v2/pokemon?limit=1'); const d = await r.json(); return d.count || 1010 }catch(e){return 1010}
  }

  function randIds(n,max){ const s=new Set(); while(s.size<n) s.add(Math.floor(Math.random()*max)+1); return [...s] }

  async function fetchP(id){
	const r = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
	if(!r.ok) return null;
	return r.json();
  }

  async function load(){
	listEl.innerHTML = 'Cargando...';
	try{
	  const total = await getTotal();
	  const ids = randIds(6, total);
	  const results = await Promise.all(ids.map(fetchP));
	  const pokes = results.filter(Boolean).slice(0,6);
	  listEl.innerHTML = '';
	  pokes.forEach(p=>{
		const img = (p.sprites && p.sprites.other && p.sprites.other['official-artwork'] && p.sprites.other['official-artwork'].front_default) || (p.sprites && p.sprites.front_default) || '';
		const d = document.createElement('div'); d.className='poke-card';
		d.innerHTML = `<a href="detail.html?id=${p.id}"><div class="poke-image-wrap"><img src="${img}" alt="${p.name}"></div><div class="poke-name">${cap(p.name)}</div></a>`;
		listEl.appendChild(d);
	  });
	}catch(e){ listEl.innerHTML = 'Error'; console.error(e) }
  }

  refreshBtn.addEventListener('click', load);
  load();
});

