/* Buscador general: videos, cursos, proyectos y repositorios de código. */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const C = window.CURSOS || CURSOS, P = window.PROYECTOS || PROYECTOS, R = window.REPOS || REPOS;
  const grupoDe = {};
  C.grupos.forEach((g) => g.cursos.forEach((c) => (grupoDe[c] = g.nombre)));

  // Índice
  const videos = [], cursos = [], proyectos = [], repos = [];
  for (const [slug, c] of Object.entries(C.cursos)) {
    cursos.push({ slug, t: c.titulo, d: c.desc, n: c.videos.length, g: grupoDe[slug], k: norm(c.titulo + ' ' + grupoDe[slug]), kd: norm(c.desc) });
    for (const v of c.videos) videos.push({ ...v, slug, curso: c.titulo, k: norm(v.t), kd: norm(v.d + ' ' + c.titulo + ' ' + (grupoDe[slug] || '') + ' ' + (v.m || []).join(' ') + ' ' + (v.g || []).join(' ')) });
  }
  for (const p of P) proyectos.push({ ...p, k: norm(p.titulo), kd: norm(p.texto + ' ' + p.tags.join(' ') + ' ' + p.area) });
  for (const r of R.repos) repos.push({ ...r, k: norm(r.t + ' ' + r.n), kd: norm(r.c + ' ' + r.v.map((x) => x[1]).join(' ')) });

  function puntuar(item, terms) {
    let s = 0;
    for (const t of terms) {
      if (item.k.includes(t)) s += 3;
      else if (item.kd.includes(t)) s += 1;
      else return 0;
    }
    return s;
  }
  const buscarEn = (lista, terms) => lista.map((x) => [puntuar(x, terms), x]).filter((a) => a[0] > 0).sort((a, b) => b[0] - a[0]).map((a) => a[1]);

  const AREAS = { naval: 'Naval y defensa', industria: 'Industria e IoT', biomedica: 'Biomédica', aula: 'Con mis estudiantes' };
  let limiteVideos = 24, ultimo = '';

  // Tarjeta de video igual a la de cursos.js (mismos botones y orden) + "Ver el curso".
  const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const fecha = (f) => { if (!f) return ''; const [y, m, d] = f.split('-'); return `${+d} ${MESES[+m - 1]} ${y}`; };
  function textoCodigo(u) {
    if (/CODIGOS_LIBSTOCK/i.test(u)) return 'Libstock';
    if (/github\.com/.test(u)) return 'Código en GitHub';
    if (/libstock/.test(u)) return 'Código en Libstock';
    if (/drive\.google/.test(u)) return 'Programas en Drive';
    if (/wokwi/.test(u)) return 'Abrir en Wokwi';
    return 'Descargar código';
  }
  function tVideo(v) {
    const insignia = v.n ? `Clase ${v.n}` : v.f ? fecha(v.f) : '';
    const etiquetas = [v.curso, ...(v.g || []), ...(v.m || []).filter((m) => m !== 'General')];
    const enl = (v.c || []).slice(0, 2);
    const nombres = enl.map((u, i) => (i && /_2026\b/i.test(u) ? 'Código_2026' : textoCodigo(u)));
    if (nombres.length === 2 && nombres[0] === nombres[1]) { nombres[0] += ' 1'; nombres[1] += ' 2'; }
    const codigos = enl.map((u, i) => `<a class="btn-mini btn-codigo" href="${esc(u)}" target="_blank" rel="noopener">${nombres[i]}</a>`).join('');
    const pasos = window.PASOS && window.PASOS[v.id];
    return `<article class="clase">
      <a class="clase-img" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener" aria-label="Ver video: ${esc(v.t)}">
        <span class="clase-fallback" aria-hidden="true"><span>${esc(grupoDe[v.slug] || '')}</span></span>
        <img src="${(window.MINIATURAS && window.MINIATURAS[v.id]) || `img/cursos/${v.id}.jpg`}" alt="" loading="lazy" onerror="if(!this.dataset.r){this.dataset.r=1;this.src='https://i.ytimg.com/vi/${v.id}/mqdefault.jpg'}else{this.remove()}">
        <span class="play" aria-hidden="true"></span>
        ${pasos ? '<span class="insignia-pasos">Paso a paso</span>' : ''}
        ${insignia ? `<span class="insignia">${insignia}</span>` : ''}
      </a>
      <div class="clase-cuerpo">
        ${etiquetas.length ? `<ul class="tags">${etiquetas.map((e) => `<li>${esc(e)}</li>`).join('')}</ul>` : ''}
        <h3>${esc(v.t)}</h3>
        ${v.d ? `<p>${esc(v.d)}</p>` : ''}
        <div class="clase-acciones">
          ${pasos ? `<a class="btn-mini btn-pasos" href="pasos/${v.id}/">Ver paso-paso</a>` : ''}
          <a class="btn-mini btn-video" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">Ver video</a>
          ${codigos}
          ${v.a ? `<a class="btn-mini btn-codigo" href="${esc(v.a)}" target="_blank" rel="noopener">Descargar archivos</a>` : ''}
          <a class="btn-mini btn-codigo" href="cursos.html#${v.slug}">Ver el curso</a>
        </div>
      </div>
    </article>`;
  }
  const tCurso = (c) => `<a class="res-item" href="cursos.html#${c.slug}"><span class="area">${esc(c.g)} · ${c.n} clases</span><h3>${esc(c.t)}</h3><p>${esc(c.d)}</p></a>`;
  const tProy = (p) => `<a class="res-item res-proy" href="trayectoria.html#proyectos"><img src="img/${p.img}" alt="" loading="lazy"><div><span class="area">${AREAS[p.area] || ''}${p.anio ? ' · ' + esc(p.anio) : ''}</span><h3>${esc(p.titulo)}</h3><p>${esc(p.texto)}</p></div></a>`;
  const tRepo = (r) => `<a class="res-item" href="https://github.com/alcidesramos/${esc(r.n)}" target="_blank" rel="noopener"><span class="area">${esc(r.c)}${r.v.length ? ' · ' + r.v.length + (r.v.length === 1 ? ' video' : ' videos') : ''}</span><h3><code>${esc(r.n)}</code></h3><p>${esc(r.t)}</p></a>`;

  function bloque(id, titulo, items, plantilla, clase, extra) {
    if (!items.length) return '';
    return `<section class="res-grupo" id="${id}"><h2>${titulo} <small>${items.length}</small></h2><div class="${clase}">${items.map(plantilla).join('')}</div>${extra || ''}</section>`;
  }

  function buscar(q, empujar, llevar) {
    q = q.trim();
    clearInterval(cuenta); turnoGH++;
    const terms = norm(q).split(/\s+/).filter((t) => t.length > 1 || /\d/.test(t));
    if (q !== ultimo) limiteVideos = 24;
    ultimo = q;
    if (empujar) history.replaceState(null, '', q ? '?q=' + encodeURIComponent(q) : location.pathname);
    if (!terms.length) { $('resultados').innerHTML = ''; $('res-resumen').textContent = ''; $('sugerencias').hidden = false; return; }
    $('sugerencias').hidden = true;
    const rv = buscarEn(videos, terms), rc = buscarEn(cursos, terms), rp = buscarEn(proyectos, terms), rr = buscarEn(repos, terms);
    const total = rv.length + rc.length + rp.length + rr.length;
    $('res-resumen').innerHTML = total
      ? `${total} resultados para <strong>${esc(q)}</strong>: ` + [[rv, 'videos', 'r-videos'], [rc, 'cursos', 'r-cursos'], [rp, 'proyectos', 'r-proyectos'], [rr, 'repositorios', 'r-codigo']].filter((a) => a[0].length).map((a) => `<a href="#${a[2]}">${a[0].length} ${a[1]}</a>`).join(' · ') + `<br><button class="btn btn-sec btn-gh" type="button" id="btn-gh">🔎 Buscar también en mi GitHub (librerías y código)</button>`
      : `No encontré nada para <strong>${esc(q)}</strong> en la página. Ahora lo busco en mi GitHub…`;
    const mas = rv.length > limiteVideos ? `<p style="text-align:center;margin-top:22px"><button class="btn btn-sec" id="mas-videos" type="button">Ver más videos (${rv.length - limiteVideos})</button></p>` : '';
    $('resultados').innerHTML =
      bloque('r-cursos', 'Cursos', rc, tCurso, 'res-lista') +
      bloque('r-proyectos', 'Proyectos', rp, tProy, 'res-lista') +
      bloque('r-videos', 'Videos', rv.slice(0, limiteVideos), tVideo, 'grid-clases', mas).replace(/<small>\d+<\/small>/, `<small>${rv.length}</small>`) +
      bloque('r-codigo', 'Código en GitHub', rr, tRepo, 'res-lista');
    const b = $('mas-videos');
    if (b) b.onclick = () => { limiteVideos += 48; buscar($('q').value, false); };
    const bg = $('btn-gh');
    if (bg) bg.onclick = () => { bg.disabled = true; buscarGitHub(q, terms, false, true); };
    clearTimeout(esperaGH);
    if (!total) esperaGH = setTimeout(() => buscarGitHub(q, terms, llevar), llevar ? 0 : 700);
  }

  /* Si en la página no hay nada, busco en mis repositorios públicos de GitHub (sin token). */
  const USUARIO = 'alcidesramos', LIBSTOCK = 'CODIGOS_LIBSTOCK';
  let esperaGH, cuenta, turnoGH = 0;
  function guardado(clave, fn) {
    try { const v = sessionStorage.getItem(clave); if (v) return Promise.resolve(JSON.parse(v)); } catch (e) {}
    return fn().then((v) => { try { sessionStorage.setItem(clave, JSON.stringify(v)); } catch (e) {} return v; });
  }
  const pedir = (url) => fetch(url, { headers: { Accept: 'application/vnd.github+json' } }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
  const reposGH = (q) => guardado('gh-r:' + norm(q), () =>
    pedir('https://api.github.com/search/repositories?per_page=12&q=' + encodeURIComponent(q + ' user:' + USUARIO + ' in:name,description,readme,topics'))
      .then((d) => d.items.map((x) => ({ n: x.name, d: x.description || '', u: x.html_url }))));
  const carpetasGH = () => guardado('gh-libstock', () =>
    pedir(`https://api.github.com/repos/${USUARIO}/${LIBSTOCK}/git/trees/HEAD`)
      .then((d) => d.tree.filter((x) => x.type === 'tree').map((x) => x.path)));
  const bonito = (n) => n.replace(/^\d+-|^drive-/, '').replace(/[-_]+/g, ' ');

  function buscarGitHub(q, terms, llevar, extra) {
    const turno = ++turnoGH;
    const enlaceGH = `https://github.com/search?type=code&q=${encodeURIComponent('user:' + USUARIO + ' ' + q)}`;
    const pintar = (html) => {
      if (!extra) { $('resultados').innerHTML = html; return; }
      let caja = $('gh-extra');
      if (!caja) { caja = document.createElement('div'); caja.id = 'gh-extra'; $('resultados').prepend(caja); }
      caja.innerHTML = html;
      caja.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    pintar(`<p class="res-gh-estado">Buscando <strong>${esc(q)}</strong> en mi GitHub…</p>`);
    Promise.all([reposGH(q).catch(() => null), carpetasGH().catch(() => null)]).then(([rs, cs]) => {
      if (turno !== turnoGH) return;
      const vistos = new Set();
      const items = [];
      (rs || []).forEach((r) => { if (r.n !== LIBSTOCK) { vistos.add(r.n); items.push({ t: r.n, d: r.d, u: r.u, a: 'Repositorio' }); } });
      (cs || []).map((c) => [puntuar({ k: norm(bonito(c)), kd: norm(c) }, terms), c]).filter((a) => a[0] > 0).sort((a, b) => b[0] - a[0]).slice(0, 30)
        .forEach(([, c]) => items.push({ t: bonito(c), d: 'Proyecto descargable de la colección ' + LIBSTOCK, u: `https://github.com/${USUARIO}/${LIBSTOCK}/tree/HEAD/${encodeURIComponent(c)}`, a: 'Código' }));
      const fallo = rs === null || cs === null;
      if (!items.length) {
        pintar(`<p class="res-gh-estado">${fallo ? 'No pude consultar GitHub en este momento.' : 'Tampoco encontré repositorios con ese nombre en mi GitHub.'}
          <a href="${enlaceGH}" target="_blank" rel="noopener">Buscar «${esc(q)}» dentro del código en GitHub</a></p>`);
        return;
      }
      if (!extra) $('res-resumen').innerHTML = `No estaba en la página, pero encontré <strong>${items.length}</strong> ${items.length === 1 ? 'resultado' : 'resultados'} para <strong>${esc(q)}</strong> en mi GitHub.`;
      const top = items[0];
      pintar(
        (llevar ? `<div class="res-gh-llevar" id="gh-llevar">Te llevo a <strong>${esc(top.t)}</strong> en <span id="gh-seg">4</span> s…
          <a class="btn-mini btn-video" href="${esc(top.u)}">Ir ahora</a> <button class="btn-mini btn-codigo" type="button" id="gh-quedar">Quedarme aquí</button></div>` : '') +
        `<section class="res-grupo" id="r-github"><h2>Encontrado en GitHub <small>${items.length}</small></h2><div class="res-lista">` +
        items.map((x) => `<a class="res-item" href="${esc(x.u)}" target="_blank" rel="noopener"><span class="area">${x.a}</span><h3><code>${esc(x.t)}</code></h3><p>${esc(x.d)}</p></a>`).join('') +
        `</div><p style="margin-top:18px"><a href="${enlaceGH}" target="_blank" rel="noopener">Buscar también dentro del código en GitHub</a></p></section>`);
      clearInterval(cuenta);
      if (llevar) {
        let s = 4;
        cuenta = setInterval(() => { s -= 1; const e = $('gh-seg'); if (!e) return clearInterval(cuenta); e.textContent = s; if (s <= 0) { clearInterval(cuenta); location.href = top.u; } }, 1000);
        $('gh-quedar').onclick = () => { clearInterval(cuenta); $('gh-llevar').remove(); };
      }
    });
  }

  let espera;
  $('q').addEventListener('input', () => { clearTimeout(espera); espera = setTimeout(() => buscar($('q').value, true), 180); });
  $('form-buscar').addEventListener('submit', (e) => { e.preventDefault(); clearTimeout(espera); buscar($('q').value, true, true); });
  document.querySelectorAll('[data-q]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); $('q').value = a.dataset.q; buscar(a.dataset.q, true); }));
  $('res-total').textContent = `${videos.length} videos, ${cursos.length} cursos, ${proyectos.length} proyectos y ${repos.length} repositorios`;
  const q0 = new URLSearchParams(location.search).get('q') || '';
  $('q').value = q0;
  buscar(q0, false, !!q0);
})();
