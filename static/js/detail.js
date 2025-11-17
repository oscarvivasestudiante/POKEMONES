document.addEventListener('DOMContentLoaded', () => {
  const detailEl = document.getElementById('detail');
  function cap(s){ return s? s[0].toUpperCase()+s.slice(1):s }
  function getParam(n){ const p=new URLSearchParams(window.location.search); return p.get(n) }

  async function load(id){
    if(!id){ detailEl.innerHTML='ID no proporcionado.'; return }
    detailEl.innerHTML='Cargando...';
    try{
      const r = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`); if(!r.ok) throw null; const p = await r.json();
      const img = (p.sprites && p.sprites.other && p.sprites.other['official-artwork'] && p.sprites.other['official-artwork'].front_default) || (p.sprites && p.sprites.front_default) || '';
      const types = (p.types||[]).map(t=>cap(t.type.name)).join(', ');
      detailEl.innerHTML = `<div class="detail-container"><h2>${cap(p.name)} #${p.id}</h2><div style="display:flex;gap:12px;align-items:center"><div><img src="${img}" alt="${p.name}" style="max-width:200px"></div><div><p><strong>Tipos:</strong> ${types||'—'}</p><p><strong>Altura:</strong> ${p.height}</p><p><strong>Peso:</strong> ${p.weight}</p></div></div></div>`;
      const vb = document.getElementById('view-evolutions-btn'); if(vb && p.species && p.species.name) vb.href = `evoluciones.html?species=${encodeURIComponent(p.species.name)}`;
    }catch(e){ detailEl.innerHTML='Error al cargar detalle.'; console.error(e) }
  }

  load(getParam('id'));
});
