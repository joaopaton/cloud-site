// cloud_party (NUI): painel de grupos. Só mostra e pede; quem decide é o servidor.

const $ = (id) => document.getElementById(id);
const noJogo = typeof GetParentResourceName === 'function';
const recurso = noJogo ? GetParentResourceName() : 'cloud_party';

let estado = { grupo: null, lista: [], convite: null, eu: 0 };
let opcoes = { nomes: true, contorno: true, blips: true };
let distancias = {};
let config = { max: 30, nomeMin: 3, nomeMax: 20, senhaMax: 16 };
let aba = 'explorar';
let senhaAberta = null; // id do grupo com o campo de senha aberto

const ICONES = {
    cadeado: '<svg viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    aberto: '<svg viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/></svg>',
    pessoas: '<svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>',
    seta: '<svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>',
    coroa: '<svg class="coroa" viewBox="0 0 24 24"><path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 12H5z"/></svg>',
    coroaBtn: '<svg viewBox="0 0 24 24"><path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 12H5z"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    caveira: '<svg viewBox="0 0 24 24"><circle cx="12" cy="10" r="7"/><path d="M9 17v4h6v-4"/><circle cx="9.5" cy="10" r="1.2"/><circle cx="14.5" cy="10" r="1.2"/></svg>',
};

// ------------------------------------------------------------- comunicação

async function post(nome, dados = {}) {
    if (!noJogo) return mock(nome, dados);
    try {
        const r = await fetch(`https://${recurso}/${nome}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=UTF-8' },
            body: JSON.stringify(dados),
        });
        return await r.json();
    } catch { return null; }
}

const acao = (tipo, dados) => post('acao', { tipo, dados });

window.addEventListener('message', ({ data }) => {
    switch (data.acao) {
        case 'abrir':
            if (data.config) config = data.config;
            receber(data);
            aba = estado.grupo ? 'meu' : 'explorar';
            $('painel').classList.remove('oculto');
            render();
            break;
        case 'estado':
            receber(data);
            render();
            break;
        case 'distancias':
            distancias = data.distancias || {};
            if (aba === 'meu') renderMembros();
            break;
        case 'fechar':
            $('painel').classList.add('oculto');
            break;
    }
});

function receber(data) {
    estado = data.estado || estado;
    if (data.opcoes) opcoes = data.opcoes;
    if (data.distancias) distancias = data.distancias;
}

function fechar() {
    $('painel').classList.add('oculto');
    post('fechar');
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') fechar();
});

// ------------------------------------------------------------- render

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function iniciais(nome) {
    const partes = String(nome).replace(/^#/, '').trim().split(/\s+/).filter(Boolean);
    if (partes.length === 0) return '?';
    if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
    return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
}

function render() {
    const g = estado.grupo;
    $('subtitulo').textContent = g ? `${g.nome} · ${g.membros.length} ${g.membros.length === 1 ? 'membro' : 'membros'}` : 'Sem grupo';
    $('nExplorar').textContent = estado.lista.length;
    $('nMeu').textContent = g ? g.membros.length : 0;

    document.querySelectorAll('.abas button').forEach((b) => b.classList.toggle('ativa', b.dataset.aba === aba));
    $('abaExplorar').classList.toggle('ativa', aba === 'explorar');
    $('abaMeu').classList.toggle('ativa', aba === 'meu');

    const c = estado.convite;
    $('convite').classList.toggle('oculto', !c);
    if (c) { $('conviteDe').textContent = c.de; $('conviteGrupo').textContent = c.grupo; }

    $('btnSair').classList.toggle('oculto', !(g && aba === 'meu'));
    $('dica').classList.toggle('oculto', !(g && aba === 'explorar'));

    renderLista();
    renderMeu();
}

function renderLista() {
    const busca = $('busca').value.trim().toLowerCase();
    const itens = estado.lista.filter((g) => g.nome.toLowerCase().includes(busca));
    $('nLista').textContent = itens.length;

    if (itens.length === 0) {
        $('lista').innerHTML = `<div class="listaVazia">${estado.lista.length ? 'Nenhum grupo com esse nome.' : 'Nenhum grupo aberto. Crie o primeiro!'}</div>`;
        return;
    }

    const meuId = estado.grupo && estado.grupo.id;
    $('lista').innerHTML = itens.map((g) => {
        const atual = g.id === meuId;
        const senha = senhaAberta === g.id ? `
            <form class="senhaLinha" data-senha="${g.id}" autocomplete="off">
                <input type="password" placeholder="Senha do grupo" maxlength="${config.senhaMax}" autofocus>
                <button class="btn principal" type="submit">Entrar</button>
            </form>` : '';
        return `
            <li class="${atual ? 'atual' : 'clicavel'}" data-grupo="${g.id}">
                <div class="avatar">${esc(iniciais(g.nome))}</div>
                <div class="info">
                    <b>${esc(g.nome)}${atual ? ' <span class="tag">SEU</span>' : ''}</b>
                    <small>${g.senha ? ICONES.cadeado + 'Protegido por senha' : ICONES.aberto + 'Aberto'}</small>
                </div>
                <div class="lado">
                    <span class="pilula">${ICONES.pessoas}${g.total}<span style="opacity:.5">/${g.max}</span></span>
                    ${atual ? '' : ICONES.seta}
                </div>
            </li>${senha}`;
    }).join('');

    const campo = document.querySelector('.senhaLinha input');
    if (campo) campo.focus();
}

function renderMeu() {
    const g = estado.grupo;
    $('semGrupo').classList.toggle('oculto', !!g);
    $('comGrupo').classList.toggle('oculto', !g);
    if (!g) return;

    const souLider = g.membros.some((m) => m.src === estado.eu && m.lider);
    const campo = $('convidarId');
    campo.disabled = !souLider;
    campo.placeholder = souLider ? 'Passaporte para convidar' : 'Só o líder pode convidar';
    document.querySelector('#formConvidar .mini').disabled = !souLider;

    document.querySelectorAll('[data-opcao]').forEach((el) => { el.checked = !!opcoes[el.dataset.opcao]; });
    $('nMembros').textContent = `${g.membros.length}/${g.max}`;
    renderMembros();
}

function renderMembros() {
    const g = estado.grupo;
    if (!g) return;
    const souLider = g.membros.some((m) => m.src === estado.eu && m.lider);

    $('membros').innerHTML = g.membros.map((m) => {
        const eu = m.src === estado.eu;
        const d = distancias[String(m.src)];
        let pilula = '';
        if (!eu) {
            if (d && d.caido) pilula = `<span class="pilula caido">${ICONES.caveira}caído</span>`;
            else if (d) pilula = `<span class="pilula perto">${d.metros >= 1000 ? (d.metros / 1000).toFixed(1) + 'km' : d.metros + 'm'}</span>`;
            else pilula = '<span class="pilula">longe</span>';
        }
        const acoes = souLider && !eu ? `
            <div class="acoes">
                <button class="coroa" data-lider="${m.src}" title="Passar liderança">${ICONES.coroaBtn}</button>
                <button class="remover" data-remover="${m.src}" title="Remover do grupo">${ICONES.x}</button>
            </div>` : '';
        return `
            <li class="${eu ? 'eu' : ''}">
                <div class="avatar">${esc(iniciais(m.nome))}${m.lider ? ICONES.coroa : ''}</div>
                <div class="info">
                    <b>${esc(m.nome)}${eu ? ' <span class="tag">VOCÊ</span>' : ''}</b>
                    <small>#${esc(m.passaporte)}${m.lider ? ' · Líder' : ''}</small>
                </div>
                <div class="lado">${acoes}${pilula}</div>
            </li>`;
    }).join('');
}

// ------------------------------------------------------------- ações

async function executar(botao, tipo, dados) {
    if (botao) botao.disabled = true;
    const r = await acao(tipo, dados);
    if (botao) botao.disabled = false;
    return r && r.ok;
}

document.querySelectorAll('.abas button').forEach((b) => b.addEventListener('click', () => { aba = b.dataset.aba; render(); }));
$('btnFechar').addEventListener('click', fechar);
$('btnIrExplorar').addEventListener('click', () => { aba = 'explorar'; render(); });
$('busca').addEventListener('input', renderLista);

$('btnNovo').addEventListener('click', () => {
    $('formCriar').classList.remove('oculto');
    $('btnNovo').classList.add('oculto');
    $('criarNome').maxLength = config.nomeMax;
    $('criarSenha').maxLength = config.senhaMax;
    $('criarNome').focus();
});
$('btnCancelarCriar').addEventListener('click', () => {
    $('formCriar').classList.add('oculto');
    $('btnNovo').classList.remove('oculto');
});
$('formCriar').addEventListener('submit', async (e) => {
    e.preventDefault();
    const ok = await executar(e.submitter, 'criar', { nome: $('criarNome').value, senha: $('criarSenha').value });
    if (ok) {
        $('criarNome').value = $('criarSenha').value = '';
        $('formCriar').classList.add('oculto');
        $('btnNovo').classList.remove('oculto');
        aba = 'meu';
        render();
    }
});

$('lista').addEventListener('click', async (e) => {
    const li = e.target.closest('li.clicavel');
    if (!li) return;
    const id = Number(li.dataset.grupo);
    const g = estado.lista.find((x) => x.id === id);
    if (!g) return;
    if (g.senha) {
        senhaAberta = senhaAberta === id ? null : id;
        renderLista();
        return;
    }
    if (await executar(null, 'entrar', { id })) { aba = 'meu'; render(); }
});

$('lista').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target.closest('[data-senha]');
    if (!form) return;
    const id = Number(form.dataset.senha);
    const ok = await executar(e.submitter, 'entrar', { id, senha: form.querySelector('input').value });
    if (ok) { senhaAberta = null; aba = 'meu'; render(); }
});

$('formConvidar').addEventListener('submit', async (e) => {
    e.preventDefault();
    const valor = $('convidarId').value.trim();
    if (!valor) return;
    if (await executar(e.submitter, 'convidar', { passaporte: valor })) $('convidarId').value = '';
});
$('convidarId').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, ''); });

$('membros').addEventListener('click', (e) => {
    const lider = e.target.closest('[data-lider]');
    const remover = e.target.closest('[data-remover]');
    if (lider) executar(lider, 'lider', { src: Number(lider.dataset.lider) });
    if (remover) executar(remover, 'expulsar', { src: Number(remover.dataset.remover) });
});

document.querySelectorAll('[data-opcao]').forEach((el) => el.addEventListener('change', () => {
    opcoes[el.dataset.opcao] = el.checked;
    post('opcao', { nome: el.dataset.opcao, valor: el.checked });
}));

$('btnSair').addEventListener('click', async (e) => {
    if (await executar(e.currentTarget, 'sair')) { aba = 'explorar'; render(); }
});
$('btnAceitar').addEventListener('click', async (e) => {
    if (await executar(e.currentTarget, 'aceitar')) { aba = 'meu'; render(); }
});
$('btnRecusar').addEventListener('click', async (e) => {
    await executar(e.currentTarget, 'recusar');
    estado.convite = null;
    render();
});

// ------------------------------------------------------------- navegador (sem FiveM)
// Abrindo o index.html direto no navegador, mostra dados de exemplo para ajustar o visual.

function mock(nome, dados) {
    if (nome !== 'acao') return { ok: true };
    const g = estado.grupo;
    if (dados.tipo === 'sair' && g) {
        estado.grupo = null;
        estado.lista = estado.lista.filter((x) => x.id !== g.id);
    } else if (dados.tipo === 'criar') {
        const novo = { id: 99, nome: dados.dados.nome || 'Novo', total: 1, max: 30, senha: !!dados.dados.senha };
        estado.lista.push(novo);
        estado.grupo = { id: 99, nome: novo.nome, senha: novo.senha, max: 30, membros: [{ src: 1, nome: 'Joao Frolov', passaporte: 25438, lider: true }] };
    } else if (dados.tipo === 'aceitar' || dados.tipo === 'recusar') {
        estado.convite = null;
    }
    setTimeout(render);
    return { ok: true };
}

if (!noJogo) {
    window.postMessage({
        acao: 'abrir',
        estado: {
            eu: 2,
            convite: { de: 'Capra', grupo: 'BENNYS' },
            lista: [
                { id: 1, nome: 'Coven', total: 9, max: 30, senha: true },
                { id: 2, nome: 'ALASKA', total: 8, max: 30, senha: true },
                { id: 3, nome: 'AVENUE', total: 13, max: 30, senha: false },
                { id: 4, nome: 'BENNYS', total: 14, max: 30, senha: false },
            ],
            grupo: {
                id: 1, nome: 'Coven', senha: true, max: 30,
                membros: [
                    { src: 1, nome: 'Darlene Bear', passaporte: 9528, lider: true },
                    { src: 2, nome: 'Joao Frolov', passaporte: 25438, lider: false },
                    { src: 3, nome: 'Valentina Problematica', passaporte: 3534, lider: false },
                    { src: 4, nome: 'Capra', passaporte: 4699, lider: false },
                ],
            },
        },
        distancias: { 1: { metros: 24, caido: false }, 3: { metros: 8, caido: true } },
    }, '*');
}
