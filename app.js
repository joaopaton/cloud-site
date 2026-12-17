const C = window.CLOUD;
const $ = (s) => document.querySelector(s);
const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const usd = (v) => '$' + v.toLocaleString('pt-BR');

// links
document.querySelectorAll('[data-discord]').forEach((a) => (a.href = C.discord));
$('#btnConnect').href = 'fivem://connect/' + C.connect;
$('#ipTxt').textContent = 'connect ' + C.connect;
$('#copy').onclick = (e) => {
  navigator.clipboard.writeText('connect ' + C.connect);
  e.target.textContent = 'Copiado!';
  setTimeout(() => (e.target.textContent = 'Copiar'), 1500);
};
$('#burger').onclick = () => $('#links').classList.toggle('open');
$('#links').onclick = () => $('#links').classList.remove('open');

// features (prints)
const tabs = $('#tabs');
function mostrar(i) {
  const f = C.features[i];
  tabs.querySelectorAll('button').forEach((b, j) => b.classList.toggle('on', i === j));
  const img = $('#scrImg');
  img.classList.add('fade');
  setTimeout(() => {
    img.src = 'assets/prints/' + f.img;
    img.alt = f.nome;
    img.onload = () => img.classList.remove('fade');
  }, 150);
  $('#scrTitle').textContent = f.nome;
  $('#scrDesc').textContent = f.desc;
}
C.features.forEach((f, i) => {
  const b = document.createElement('button');
  b.textContent = f.nome;
  b.onclick = () => { mostrar(i); clearInterval(auto); };
  tabs.appendChild(b);
});
let atual = 0;
mostrar(0);
const auto = setInterval(() => mostrar((atual = (atual + 1) % C.features.length)), 6000);
$('#scrImg').onclick = (e) => { $('#lb img').src = e.target.src; $('#lb').classList.add('on'); };
$('#lb').onclick = () => $('#lb').classList.remove('on');

// vips
$('#vips').innerHTML = C.vips.map((v) => `
  <div class="card vip reveal${v.destaque ? ' hot' : ''}">
    ${v.destaque ? '<span class="badge">Mais vendido</span>' : ''}
    <h3>${v.nome}</h3><p>${v.sub}</p>
    <div class="price">${brl(v.preco).replace(/,(\d+)$/, '<small>,$1/mês</small>')}</div>
    <ul><li>Salário VIP de <b>${usd(v.salario)}</b> / 30 min</li>${v.itens.map((i) => `<li>${i}</li>`).join('')}</ul>
    <a class="btn${v.destaque ? ' pri' : ''}" href="${C.discord}" target="_blank" rel="noopener">Assinar ${v.nome}</a>
  </div>`).join('');

// loja
$('#shop').innerHTML = C.produtos.map((p) => `
  <a href="${C.discord}" target="_blank" rel="noopener" class="card prod reveal">
    <div class="thumb">${p.emoji}</div>
    <div class="bd"><span class="cat">${p.cat}</span><h3>${p.nome}</h3>
      <div class="pr"><b>${brl(p.por)}</b>${p.de ? `<s>${brl(p.de)}</s>` : ''}</div>
      <div class="pix">À vista no Pix</div></div>
  </a>`).join('');

// facções
$('#facs').innerHTML = C.faccoes.map(([n, t]) => `<span class="chip ${t === 'legal' ? 'legal' : ''}">${n}<em>${t}</em></span>`).join('');

// status
function setPlayers(n, max) {
  $('#pl').textContent = n;
  $('#mx').textContent = max;
  $('#bar').style.width = Math.min(100, (n / max) * 100) + '%';
}
if (C.serverCode) {
  fetch('https://servers-frontend.fivem.net/api/servers/single/' + C.serverCode)
    .then((r) => r.json())
    .then((d) => setPlayers(d.Data.clients, d.Data.sv_maxclients))
    .catch(() => setPlayers(0, 512));
} else setPlayers(287, 512); // demonstração

// animações
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); }
}), { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
document.querySelectorAll('[data-count]').forEach((el) => {
  const end = +el.dataset.count, t0 = performance.now();
  (function tick(t) {
    const k = Math.min(1, (t - t0) / 1400);
    el.textContent = Math.floor(end * k * (2 - k)).toLocaleString('pt-BR') + (k === 1 && end > 1000 ? '+' : '');
    if (k < 1) requestAnimationFrame(tick);
  })(t0);
});
