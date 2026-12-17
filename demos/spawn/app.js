// cloud_spawn: menu "onde nascer". Selecionar um item pede a prévia (câmera); confirmar faz o spawn.
const ICONES = {
    metro: '<path d="M7 2h10a4 4 0 0 1 4 4v9a3 3 0 0 1-2.2 2.9L21 21h-2.5l-1.8-2.8H7.3L5.5 21H3l2.2-3.1A3 3 0 0 1 3 15V6a4 4 0 0 1 4-4zm-1 4v4h12V6H6zm1.5 7a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm9 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"/>',
    garagem: '<path d="M12 2 2 7v14h3V10h14v11h3V7L12 2zM7 12v2h10v-2H7zm0 4v2h10v-2H7zm0 4v1h10v-1H7z"/>',
    hospital: '<path d="M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm6 4v3H7v4h3v3h4v-3h3v-4h-3V7h-4z"/>',
    aviao: '<path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>',
    praca: '<path d="M12 2a5 5 0 0 0-1 9.9V15H7v2h4v5h2v-5h4v-2h-4v-3.1A5 5 0 0 0 12 2zM3 20h18v2H3z"/>',
    casa: '<path d="M12 3 2 12h3v9h5v-6h4v6h5v-9h3L12 3z"/>',
    pino: '<path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/>',
};

const painel = document.getElementById('painel');
const lista = document.getElementById('lista');
const botao = document.getElementById('confirmar');

let itens = [];
let atual = 0;
let enviado = false;
let timerPrevia = null;

const noJogo = typeof GetParentResourceName === 'function';

function post(nome, dados) {
    if (!noJogo) return Promise.resolve();
    return fetch(`https://${GetParentResourceName()}/${nome}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=UTF-8' },
        body: JSON.stringify(dados || {}),
    }).catch(() => {});
}

function selecionar(i) {
    if (!itens.length) return;
    atual = (i + itens.length) % itens.length;
    lista.querySelectorAll('li').forEach((li, n) => li.classList.toggle('ativo', n === atual));
    lista.children[atual].scrollIntoView({ block: 'nearest' });
    // segura um pouco para não disparar várias interpolações seguidas ao rolar a lista
    clearTimeout(timerPrevia);
    timerPrevia = setTimeout(() => post('previa', { acao: itens[atual].acao }), 180);
}

function confirmar(acao) {
    if (enviado) return;
    enviado = true;
    botao.disabled = true;
    painel.hidden = true;
    post('escolher', { acao: acao || itens[atual]?.acao || 'ultima' });
}

function abrir(novos) {
    itens = novos;
    enviado = false;
    botao.disabled = false;
    lista.textContent = '';
    itens.forEach((item, i) => {
        const li = document.createElement('li');
        li.setAttribute('role', 'option');
        if (item.destaque) li.classList.add('destaque');

        const icone = document.createElement('div');
        icone.className = 'icone';
        icone.innerHTML = `<svg viewBox="0 0 24 24">${ICONES[item.icone] || ICONES.pino}</svg>`;

        const texto = document.createElement('div');
        texto.className = 'texto';
        const nome = document.createElement('strong');
        nome.textContent = item.nome;          // nome de casa vem do banco: sempre texto puro
        const sub = document.createElement('span');
        sub.textContent = item.sub || '';
        texto.append(nome, sub);

        li.append(icone, texto);
        li.addEventListener('mouseenter', () => { if (atual !== i) selecionar(i); });
        li.addEventListener('click', () => selecionar(i));
        li.addEventListener('dblclick', () => confirmar(item.acao));
        lista.appendChild(li);
    });
    painel.hidden = false;
    selecionar(0);
}

botao.addEventListener('click', () => confirmar());

window.addEventListener('message', (e) => {
    const d = e.data || {};
    if (d.action === 'abrir') abrir(d.itens || []);
    else if (d.action === 'fechar') painel.hidden = true;
});

// Fora do FiveM (abrindo o index.html no navegador): mostra a tela com dados de exemplo
if (!noJogo) {
    document.body.style.background = '#0b2a45';
    abrir([
        { acao: 'ultima', nome: 'Última localização', sub: 'Onde você saiu', icone: 'pino', destaque: true },
        { acao: 'casa:1', nome: 'Casa Vinewood', sub: 'Sua propriedade', icone: 'casa' },
        { acao: 'local:1', nome: 'Praça', sub: 'Legion Square', icone: 'praca' },
        { acao: 'local:2', nome: 'Metrô', sub: 'Pillbox Hill', icone: 'metro' },
        { acao: 'local:3', nome: 'Hospital', sub: 'Pillbox Medical', icone: 'hospital' },
        { acao: 'local:4', nome: 'Aeroporto', sub: 'Los Santos Intl.', icone: 'aviao' },
        { acao: 'local:5', nome: 'Paleto Bay', sub: 'Norte do mapa', icone: 'garagem' },
    ]);
}

window.addEventListener('keydown', (e) => {
    if (painel.hidden) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); selecionar(atual + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); selecionar(atual - 1); }
    else if (e.key === 'Enter') confirmar();
    else if (e.key === 'Escape') confirmar('ultima');
});
