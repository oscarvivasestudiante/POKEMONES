// Funciones para mostrar la cadena de evoluciones

// Capitaliza una cadena
function capitalize(s) {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// Obtener el parámetro `species` de la query string
function getSpeciesFromQuery() {
  const params = new URLSearchParams(window.location.search);
  return params.get('species');
}

// Dado el objeto de chain, recorrer para extraer todas las especies en orden
function extractSpeciesFromChain(chain) {
  const species = [];
  function walk(node) {
    if (!node) return;
    species.push({ name: node.species.name, url: node.species.url });
    if (node.evolves_to && node.evolves_to.length > 0) {
      node.evolves_to.forEach(child => walk(child));
    }
  }
  walk(chain);
  return species;
}

// Extraer ID numérico desde una URL de recurso de la API (último segmento)
function getIdFromUrl(url) {
  const parts = url.split('/').filter(Boolean);
  return Number(parts[parts.length - 1]);
}

// Construir la tarjeta HTML para un Pokémon dado (usa imagen de official-artwork si disponible)
function buildPokemonCard(pokemon) {
  const div = document.createElement('div');
  div.className = 'poke-card evolution-card';
  const imgSrc = (pokemon.sprites && pokemon.sprites.other && pokemon.sprites.other['official-artwork'] && pokemon.sprites.other['official-artwork'].front_default) || pokemon.sprites.front_default || '';
  const id = pokemon.id;

  // Construir badges de tipo
  const typesHtml = (pokemon.types || []).map(t => {
    const typeName = t.type ? t.type.name : t;
    const cls = `type-${typeName}`;
    return `<span class="type ${cls}">${capitalize(typeName)}</span>`;
  }).join('');

  div.innerHTML = `
    <a class="list-link" href="detail.html?id=${id}">
      <div class="poke-image-wrap">
        <img src="${imgSrc}" alt="${capitalize(pokemon.name)}" />
      </div>
      <div class="poke-name">#${id} ${capitalize(pokemon.name)}</div>
      <div class="poke-id">ID: ${id}</div>
      <div class="type-badges">${typesHtml}</div>
    </a>
  `;
  return div;
}

async function loadEvolutions() {
  const speciesName = getSpeciesFromQuery();
  const container = document.getElementById('evolution-list');
  if (!speciesName) {
    container.innerText = 'No se indicó la especie.';
    return;
  }

  container.innerHTML = '<p>Cargando evoluciones...</p>';

  try {
    // 1) Obtener el recurso species para encontrar la URL de evolution_chain
    const speciesRes = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${encodeURIComponent(speciesName)}`);
    if (!speciesRes.ok) throw new Error('No se pudo obtener la especie');
    const speciesData = await speciesRes.json();

    if (!speciesData.evolution_chain || !speciesData.evolution_chain.url) {
      container.innerText = 'No hay cadena de evolución disponible para esta especie.';
      return;
    }

    // 2) Obtener la cadena de evoluciones
    const chainRes = await fetch(speciesData.evolution_chain.url);
    if (!chainRes.ok) throw new Error('No se pudo obtener la cadena de evoluciones');
    const chainData = await chainRes.json();

    // 3) Extraer especies en orden (simple)
    const speciesList = extractSpeciesFromChain(chainData.chain);
    container.innerHTML = '';

    // 4) Obtener /pokemon/{name} en paralelo (si falla, se ignora)
    const promises = speciesList.map(s => fetch(`https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(s.name)}`).then(r=>r.ok? r.json():null).catch(()=>null));
    const results = await Promise.all(promises);
    results.forEach((p, idx)=>{
      if(p){ container.appendChild(buildPokemonCard(p)); }
      else{ const s=speciesList[idx]; const id=getIdFromUrl(s.url); const el=document.createElement('div'); el.className='poke-card evolution-card'; el.innerHTML=`<a class="list-link" href="detail.html?id=${id}"><div class="poke-image-wrap"><img src="" alt="${capitalize(s.name)}"></div><div class="poke-name">#${id} ${capitalize(s.name)}</div></a>`; container.appendChild(el) }
    });

  } catch (err) {
    console.error(err);
    container.innerText = 'Error al cargar las evoluciones.';
  }
}

// Inicializar
document.addEventListener('DOMContentLoaded', loadEvolutions);
