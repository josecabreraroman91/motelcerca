/* MOTEL CERCA · © 2026 José Cabrera (orbepy). Software propietario. Huella: MC-B99959955768
   Mapa con los colores de la marca: MapLibre GL + OpenFreeMap.
   Si algo falla (sin WebGL, no baja el programa, no responde OpenFreeMap) avisa con alFallar() y la app usa el mapa de siempre. */
(() => {
  const VERSION = '5.24.2', CDN = `https://unpkg.com/maplibre-gl@${VERSION}/dist/`;
  const JS = [CDN + 'maplibre-gl.js', 'sha256-6ZgdNFWrBbxJPxG37BYUjURFM1ci3B9I7/uKvM+Jbbk='];
  const CSS = [CDN + 'maplibre-gl.css', 'sha256-qx5w1Z7EBGW65+cDDaLzzPKBM/1QLmK9WY7vut/XpzI='];
  const TESELAS = 'https://tiles.openfreemap.org/planet';
  const ESPERA = 12000; // si en este tiempo no se dibujó nada, va el mapa de siempre
  const simular = new URLSearchParams(location.search).get('falla'); // solo para probar el respaldo: webgl | programa | servidor

  const CLARO = { fondo:'#EDE6E1', barrio:'#E7DED8', verde:'#D5DECB', agua:'#BCCDD5', aguaTexto:'#5E7782', edificio:'#DDD2CB',
    calle:'#FFFFFF', calleBorde:'#D9CDC6', avenida:'#FFFFFF', avenidaBorde:'#CDBCB7', ruta:'#EBCBD2', rutaBorde:'#CF9FAB',
    tren:'#CDC2BD', limite:'#B9A6A8', texto:'#393336', texto2:'#6F6569', rutaTexto:'#842D43', halo:'#FBF8F6' };
  const OSCURO = { fondo:'#1B1518', barrio:'#211A1D', verde:'#212A22', agua:'#15262F', aguaTexto:'#7F9BA8', edificio:'#2A2125',
    calle:'#382D31', calleBorde:'#1B1518', avenida:'#493A40', avenidaBorde:'#1B1518', ruta:'#6E3040', rutaBorde:'#2A171C',
    tren:'#3B3034', limite:'#6B565C', texto:'#F3ECEE', texto2:'#B5A8AD', rutaTexto:'#F0A9BB', halo:'#171214' };

  const ancho = (...p) => ['interpolate', ['exponential', 1.5], ['zoom'], ...p];
  const NOMBRE = ['coalesce', ['get', 'name:es'], ['get', 'name']];
  const clase = (...c) => ['match', ['get', 'class'], c, true, false];
  const TXT = ['Outfit Medium', 'Outfit'], TXT_B = ['Outfit SemiBold', 'Outfit'];

  function estilo(oscuro){
    const c = oscuro ? OSCURO : CLARO;
    const capa = (id, type, source, paint, mas = {}) => ({ id, type, source: 'ofm', 'source-layer': source, paint, ...mas });
    const via = (id, filtro, color, w, min) => capa(id, 'line', 'transportation', { 'line-color': color, 'line-width': w }, { filter: filtro, minzoom: min, layout: { 'line-cap': 'round', 'line-join': 'round' } });
    const letra = (id, source, filtro, color, layout, mas) => capa(id, 'symbol', source, { 'text-color': color, 'text-halo-color': c.halo, 'text-halo-width': 1.4, 'text-halo-blur': .3 },
      { filter: filtro, layout: { 'text-field': NOMBRE, 'text-font': TXT, ...layout }, ...mas });
    const MENOR = clase('minor', 'service', 'track'), MEDIA = clase('secondary', 'tertiary'), RUTA = clase('motorway', 'trunk', 'primary');
    // Sin la capa "poi": no aparecen los nombres de otros negocios. Sin "glyphs": las letras se dibujan acá con Outfit.
    return { version: 8, name: oscuro ? 'Motel Cerca oscuro' : 'Motel Cerca claro',
      sources: { ofm: { type: 'vector', url: TESELAS } },
      layers: [
        { id: 'fondo', type: 'background', paint: { 'background-color': c.fondo } },
        capa('barrio', 'fill', 'landuse', { 'fill-color': c.barrio }, { filter: clase('residential', 'suburb', 'neighbourhood') }),
        capa('bosque', 'fill', 'landcover', { 'fill-color': c.verde, 'fill-opacity': .7 }, { filter: clase('wood', 'grass') }),
        capa('parque', 'fill', 'park', { 'fill-color': c.verde }),
        capa('agua', 'fill', 'water', { 'fill-color': c.agua }, { filter: ['!=', ['get', 'brunnel'], 'tunnel'] }),
        capa('arroyo', 'line', 'waterway', { 'line-color': c.agua, 'line-width': ancho(9, .5, 16, 3) }),
        capa('edificio', 'fill', 'building', { 'fill-color': c.edificio, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 14.5, 0, 15.5, 1] }, { minzoom: 14.5 }),
        capa('pista', 'line', 'aeroway', { 'line-color': c.calleBorde, 'line-width': ancho(11, 1, 16, 20) }, { minzoom: 11 }),
        capa('sendero', 'line', 'transportation', { 'line-color': c.calleBorde, 'line-width': 1, 'line-dasharray': [2, 2] }, { filter: clase('path'), minzoom: 15 }),
        capa('tren', 'line', 'transportation', { 'line-color': c.tren, 'line-width': 1, 'line-dasharray': [4, 2] }, { filter: clase('rail'), minzoom: 12 }),
        via('calle-borde', MENOR, c.calleBorde, ancho(13, 1.4, 16, 8, 19, 26), 13),
        via('avenida-borde', MEDIA, c.avenidaBorde, ancho(10, 1.2, 13, 3.6, 16, 12.5, 19, 36), 10),
        via('ruta-borde', RUTA, c.rutaBorde, ancho(7, 1.2, 12, 4.4, 16, 16, 19, 44), 7),
        via('calle', MENOR, c.calle, ancho(12, .5, 13, .8, 16, 6.4, 19, 23), 12),
        via('avenida', MEDIA, c.avenida, ancho(10, .7, 13, 2.5, 16, 10.5, 19, 32), 10),
        via('ruta', RUTA, c.ruta, ancho(7, .7, 12, 3, 16, 13.5, 19, 40), 7),
        capa('limite', 'line', 'boundary', { 'line-color': c.limite, 'line-width': 1.2, 'line-dasharray': [3, 2] }, { filter: ['all', ['==', ['get', 'admin_level'], 2], ['!=', ['get', 'maritime'], 1]] }),
        letra('agua-nombre', 'water_name', true, c.aguaTexto, { 'text-size': 13, 'text-letter-spacing': .05 }, {}),
        letra('calle-nombre', 'transportation_name', MENOR, c.texto2, { 'symbol-placement': 'line', 'text-size': ancho(15, 11, 19, 15) }, { minzoom: 14.5 }),
        letra('avenida-nombre', 'transportation_name', clase('primary', 'secondary', 'tertiary', 'trunk', 'motorway'), c.texto, { 'symbol-placement': 'line', 'text-size': ancho(12, 11, 18, 15) }, { minzoom: 12.5 }),
        letra('ruta-numero', 'transportation_name', ['all', RUTA, ['has', 'ref'], ['<=', ['get', 'ref_length'], 6]], c.rutaTexto,
          { 'text-field': ['get', 'ref'], 'text-font': TXT_B, 'symbol-placement': 'line', 'symbol-spacing': 420, 'text-size': 11, 'text-rotation-alignment': 'viewport' }, { minzoom: 9, maxzoom: 12.5 }),
        letra('barrio-nombre', 'place', clase('suburb', 'quarter', 'neighbourhood', 'hamlet', 'isolated_dwelling'), c.texto2, { 'text-size': ancho(12, 11.5, 16, 15), 'text-max-width': 7 }, { minzoom: 12 }),
        letra('pueblo-nombre', 'place', clase('village'), c.texto, { 'text-size': ancho(9, 11, 15, 17), 'text-max-width': 8 }, { minzoom: 9.5 }),
        letra('ciudad-nombre', 'place', clase('city', 'town'), c.texto, { 'text-font': TXT_B, 'text-size': ['interpolate', ['linear'], ['zoom'], 8, ['match', ['get', 'class'], 'city', 14, 11.5], 14, ['match', ['get', 'class'], 'city', 22, 18]], 'text-max-width': 8, 'symbol-sort-key': ['coalesce', ['get', 'rank'], 99] }, {})
      ] };
  }

  const esOscuro = () => document.documentElement.classList.contains('oscuro');
  function hayWebGL(){
    if(simular === 'webgl') return false;
    try{ const g = document.createElement('canvas').getContext('webgl2'); if(!g) return false; g.getExtension('WEBGL_lose_context')?.loseContext(); return true; }catch(e){ return false; }
  }
  let listo = null;
  const M = window.MCMapa = { estilo, disponible: true, motivo: '' };
  M.cargar = (bajar, bajarEstilo) => listo ||= (async () => {
    if(!hayWebGL()) throw new Error('este navegador no tiene WebGL');
    if(simular === 'programa') throw new Error('no bajó el programa del mapa');
    const tarde = new Promise((_, mal) => setTimeout(() => mal(new Error('el programa del mapa tardó demasiado')), ESPERA));
    await Promise.race([tarde, Promise.all([bajarEstilo(...CSS), bajar(...JS),
      // la letra tiene que estar antes de dibujar los nombres; si no llega en 3 s, sigue con la del sistema
      Promise.race([Promise.all(['500 24px Outfit', '600 24px Outfit'].map(f => document.fonts.load(f, 'Aañẽỹ'))), new Promise(r => setTimeout(r, 3000))]).catch(() => {})])]);
  })().catch(e => { listo = null; throw e; });

  const ATRIB = '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">© OpenMapTiles</a> · Datos de <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
  const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

  function base(caja, opciones, alFallar){
    const gl = window.maplibregl;
    const map = new gl.Map({ container: caja, style: estilo(esOscuro()), attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false, maxPitch: 0, minZoom: 6, maxZoom: 19, fadeDuration: 150,
      locale: { 'NavigationControl.ZoomIn': 'Acercar', 'NavigationControl.ZoomOut': 'Alejar', 'Map.Title': 'Mapa', 'Popup.Close': 'Cerrar', 'Marker.Title': 'Motel' },
      transformRequest: url => ({ url: simular === 'servidor' && url.includes('openfreemap') ? 'https://tiles.openfreemap.org/no-existe' : url }), ...opciones });
    map.touchZoomRotate.disableRotation(); map.keyboard.disableRotation();
    const firma = el(`<div class="mm-atrib">${ATRIB}</div>`); caja.appendChild(firma);
    let vivo = true, dibujado = false, seguidos = 0, reloj;
    const fallar = motivo => { if(!vivo) return; M.motivo = motivo; const k = map.getCenter(), vista = { lat: k.lat, lng: k.lng, z: map.getZoom(), dibujado }; console.info('Mapa nuevo no disponible (' + motivo + '): va el mapa de siempre.'); cerrar(); alFallar(motivo, vista); };
    const vigilar = () => { reloj = setTimeout(() => { if(dibujado || !vivo) return; document.hidden ? vigilar() : fallar('OpenFreeMap tardó demasiado'); }, ESPERA); };
    vigilar();
    map.on('sourcedata', e => { if(e.tile && e.tile.state === 'loaded') { dibujado = true; seguidos = 0; clearTimeout(reloj); } });
    map.on('error', e => { if(dibujado){ if(e.tile && navigator.onLine && ++seguidos >= 8) fallar('OpenFreeMap dejó de responder'); return; } // sin internet no se cambia: el otro mapa tampoco cargaría
      fallar('OpenFreeMap no respondió: ' + (e.error?.message || 'error')); });
    map.on('webglcontextlost', () => setTimeout(() => { if(vivo && map.getCanvas().getContext('webgl2')?.isContextLost()) fallar('se cortó WebGL'); }, 4000));
    const tema = new MutationObserver(() => { const o = esOscuro(); if(o !== oscuro){ oscuro = o; map.setStyle(estilo(o)); } }); let oscuro = esOscuro();
    tema.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    function cerrar(){ if(!vivo) return; vivo = false; clearTimeout(reloj); tema.disconnect(); try{ map.remove(); }catch(e){} firma.remove(); caja.classList.remove('maplibregl-map'); }
    return { map, cerrar };
  }

  /* Mapa grande. tarjeta(m) devuelve el HTML que se abre al tocar; alMarcar(id, on) resalta la tarjeta de la lista. */
  M.grande = (caja, { centro, pin, tarjeta, arriba = () => 0, alMarcar, alFallar }) => {
    const gl = window.maplibregl, { map, cerrar } = base(caja, { center: [centro.lng, centro.lat], zoom: 11 }, alFallar);
    map.addControl(new gl.NavigationControl({ showCompass: false }), 'bottom-right');
    let pines = {}, yo = null, globo = null, abierto = null;
    const cerrarGlobo = () => { globo?.remove(); };
    function abrir(m, teclado){
      cerrarGlobo();
      const g = new gl.Popup({ className: 'mm-globo', maxWidth: 'none', offset: 18, anchor: 'bottom', focusAfterOpen: !!teclado }).setLngLat([m.lng, m.lat]).setHTML(tarjeta(m));
      g.on('close', () => { if(teclado && (!document.activeElement || document.activeElement === document.body)) pines[m.id]?.raiz.firstElementChild.focus({ preventScroll: true }); pines[m.id]?.raiz.classList.remove('abierto'); if(abierto === m.id){ abierto = null; globo = null; } });
      globo = g; abierto = m.id; g.addTo(map); pines[m.id]?.raiz.classList.add('abierto');
      g.getElement().addEventListener('keydown', e => { if(e.key === 'Escape'){ e.stopPropagation(); g.remove(); } });
      // que la tarjeta entre completa en la pantalla
      const a = g.getElement().getBoundingClientRect(), b = caja.getBoundingClientRect(), aire = 12;
      const dx = a.left < b.left + aire ? a.left - b.left - aire : a.right > b.right - aire ? a.right - b.right + aire : 0;
      const dy = a.top < b.top + arriba() + aire ? a.top - b.top - arriba() - aire : 0;
      if(dx || dy) map.panBy([dx, dy], { duration: 250 });
    }
    // de lejos los precios se tapan entre sí: se ven los que entran (primero los más cercanos) y el resto queda como punto hasta acercarse
    let pedido = 0;
    function acomodar(){
      pedido = 0; const puestos = [];
      for(const p of Object.values(pines)) if(p.ancho){
        const q = map.project(p.donde), w = p.ancho + 2;
        const choca = puestos.some(r => Math.abs(r.x - q.x) < (r.w + w) / 2 && Math.abs(r.y - q.y) < 29);
        p.raiz.classList.toggle('chico', choca); if(!choca) puestos.push({ x: q.x, y: q.y, w });
      }
    }
    map.on('zoom', () => { pedido ||= requestAnimationFrame(acomodar); });
    map.on('zoomend', acomodar);
    return { nuevo: true, map,
      invalidateSize: () => map.resize(), stop: () => map.stop(), remove: cerrar,
      yo(p){ yo?.remove(); yo = new gl.Marker({ element: el('<div class="mm-raiz mm-yo"><div class="yo"></div></div>') }).setLngLat([p.lng, p.lat]).addTo(map); },
      pintar(lista, encuadre){
        cerrarGlobo(); Object.values(pines).forEach(p => p.mk.remove()); pines = {};
        lista.forEach(m => {
          const raiz = el(`<div class="mm-raiz${m.desde ? ' con-precio' : ''}">${pin(m)}</div>`), b = raiz.firstElementChild;
          b.addEventListener('click', e => { e.stopPropagation(); abierto === m.id ? cerrarGlobo() : abrir(m, e.detail === 0); });
          b.addEventListener('mouseenter', () => alMarcar(m.id, true)); b.addEventListener('mouseleave', () => alMarcar(m.id, false));
          pines[m.id] = { raiz, donde: [m.lng, m.lat], ancho: 0, mk: new gl.Marker({ element: raiz }).setLngLat([m.lng, m.lat]).addTo(map) };
        });
        if(encuadre.length){ const q = new gl.LngLatBounds(); encuadre.forEach(p => q.extend([p.lng, p.lat]));
          map.fitBounds(q, { padding: { top: 40 + arriba(), left: 40, right: 40, bottom: 50 }, maxZoom: 15, animate: false }); }
        lista.forEach(m => { if(m.desde) pines[m.id].ancho = pines[m.id].raiz.firstElementChild.offsetWidth; }); acomodar();
      },
      marcar(id, on){ pines[id]?.raiz.firstElementChild.classList.toggle('sel', on); pines[id]?.raiz.classList.toggle('arriba', on); } };
  };

  /* Mini mapa de la ficha: quieto, solo muestra dónde queda. */
  M.mini = (caja, m, pin, alFallar) => {
    const { map, cerrar } = base(caja, { center: [m.lng, m.lat], zoom: 15, interactive: false }, alFallar);
    new window.maplibregl.Marker({ element: el(`<div class="mm-raiz">${pin}</div>`) }).setLngLat([m.lng, m.lat]).addTo(map);
    return { map, remove: cerrar };
  };
})();
