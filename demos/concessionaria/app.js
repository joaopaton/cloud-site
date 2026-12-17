// cloud_concessionaria: tela da concessionária. Cards com a foto e o preço de cada veículo.
const painel = document.getElementById('painel');
const grade = document.getElementById('grade');
const nav = document.getElementById('abas');
const busca = document.getElementById('busca');
const ordem = document.getElementById('ordem');
const faixa = document.getElementById('faixa');
const contagem = document.getElementById('contagem');

const porNome = (a, b) => a.nome.localeCompare(b.nome, 'pt-BR');
const ORDENS = {
    'preco-asc': (a, b) => a.preco - b.preco || porNome(a, b),
    'preco-desc': (a, b) => b.preco - a.preco || porNome(a, b),
    'nome-asc': porNome,
    'nome-desc': (a, b) => porNome(b, a),
};

let abas = [];
let veiculos = [];
let aba = null;
let comprando = false;

const noJogo = typeof GetParentResourceName === 'function';
// Foto: as fotos da garagem do Cloud, depois o acervo da FiveM, por fim um ícone.
const FOTOS = ['nui://cloud_garagens/html/fotos/{m}.png', 'https://docs.fivem.net/vehicles/{m}.webp'];
const ICONE = '<svg viewBox="0 0 24 24"><path d="M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11a2 2 0 0 1 2 2v4h-2v2h-3v-2H8v2H5v-2H3v-4a2 2 0 0 1 2-2z"/></svg>';

function el(tag, classe, texto) {
    const e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto !== undefined) e.textContent = texto;
    return e;
}

function foto(modelo) {
    const box = el('div', 'foto');
    box.innerHTML = ICONE;
    let n = 0;
    const img = new Image();
    img.alt = '';
    img.onload = () => { box.textContent = ''; box.appendChild(img); box.classList.add('com-foto'); };
    img.onerror = () => { if (++n < FOTOS.length) img.src = FOTOS[n].replace('{m}', modelo); };
    img.src = FOTOS[0].replace('{m}', modelo);
    return box;
}

function post(nome, corpo) {
    if (!noJogo) return Promise.resolve(false);
    return fetch(`https://${GetParentResourceName()}/${nome}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=UTF-8' },
        body: JSON.stringify(corpo || {}),
    }).then((r) => r.json()).catch(() => false);
}

const dinheiro = (n) => '$ ' + Number(n).toLocaleString('pt-BR');

async function comprar(v) {
    if (comprando) return;
    comprando = true;
    await post('comprar', { modelo: v.modelo });
    comprando = false;
}

function card(v) {
    const c = el('button', 'card');
    c.append(foto(v.modelo), el('strong', null, v.nome));
    c.append(el('span', 'preco', dinheiro(v.preco)));
    c.append(el('span', 'info', 'Clique para comprar'));
    c.addEventListener('click', () => comprar(v));
    return c;
}

function render() {
    nav.querySelectorAll('button').forEach((b) => b.classList.toggle('ativa', b.dataset.aba === aba));
    const termo = busca.value.trim().toLowerCase();
    const [min, max] = faixa.value.split('-').map(Number);
    grade.textContent = '';
    const daAba = veiculos.filter((v) => v.tipo === aba);
    const lista = daAba
        .filter((v) => !termo || v.nome.toLowerCase().includes(termo) || v.modelo.includes(termo))
        .filter((v) => v.preco >= min && v.preco <= max)
        .sort(ORDENS[ordem.value] || ORDENS['preco-asc']);
    contagem.textContent = `${lista.length} de ${daAba.length} veículo(s)`;
    if (!lista.length) grade.appendChild(el('p', 'vazio', 'Nenhum veículo com esses filtros.'));
    lista.forEach((v) => grade.appendChild(card(v)));
}

function montarAbas() {
    nav.textContent = '';
    for (const a of abas) {
        const b = el('button', null, a.nome);
        b.dataset.aba = a.id;
        b.addEventListener('click', () => { aba = a.id; render(); });
        nav.appendChild(b);
    }
}

busca.addEventListener('input', render);
ordem.addEventListener('change', render);
faixa.addEventListener('change', render);
document.getElementById('fechar').addEventListener('click', fechar);

function fechar() {
    painel.hidden = true;
    post('fechar');
}

window.addEventListener('message', ({ data }) => {
    if (data.action === 'abrir') {
        abas = data.abas || [];
        veiculos = data.veiculos || [];
        aba = abas[0] && abas[0].id;
        busca.value = '';
        ordem.value = 'preco-asc';
        faixa.value = '0-Infinity';
        montarAbas();
        render();
        painel.hidden = false;
    } else if (data.action === 'fechar') {
        painel.hidden = true;
    }
});

// Fora do jogo (navegador): abre com veículos de exemplo para ver a tela.
if (!noJogo) {
    document.body.style.background = 'linear-gradient(135deg, #2a3a4a, #556)';
    const ex = (modelo, nome, tipo, preco) => ({ modelo, nome, tipo, preco });
    window.postMessage({
        action: 'abrir',
        abas: [{ id: 'carros', nome: 'Carros' }, { id: 'motos', nome: 'Motos' }, { id: 'import', nome: 'Importados' }],
        veiculos: [
            ex('blista', 'Blista', 'carros', 51000), ex('panto', 'Panto', 'carros', 4250),
            ex('felon', 'Felon', 'carros', 59500), ex('sultan', 'Sultan', 'carros', 85000),
            ex('brioso', 'Brioso', 'carros', 29750), ex('exemplar', 'Exemplar', 'carros', 68000),
            ex('jackal', 'Jackal', 'carros', 51000), ex('ingot', 'Ingot', 'carros', 136000),
            ex('bati', 'Bati', 'motos', 40000), ex('akuma', 'Akuma', 'motos', 60000),
            ex('t20', 'T20', 'import', 850000), ex('zentorno', 'Zentorno', 'import', 620000),
        ],
    }, '*');
}

window.addEventListener('keydown', (e) => {
    if (painel.hidden) return;
    if (e.key === 'Escape' || (e.key === 'Backspace' && document.activeElement !== busca)) fechar();
});
