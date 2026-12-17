// cloud_banco (NUI): banco do Cloud. Só mostra e pede; quem confere tudo é o servidor.

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const noJogo = typeof GetParentResourceName === 'function';
const recurso = noJogo ? GetParentResourceName() : 'cloud_banco';

let d = null;           // dados da conta vindos do servidor
let aba = 'inicio';
let filtro = 'todos';
let ocupado = false;
let pendente = null;    // transferência esperando confirmação

const fmt = new Intl.NumberFormat('pt-BR');
const dinheiro = (n) => `$ ${fmt.format(Math.floor(n || 0))}`;
const digitos = (s) => Number(String(s || '').replace(/\D/g, '')) || 0;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dataHora = (t) => t ? new Date(t * 1000).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
const iniciais = (n) => String(n || '?').trim().split(/\s+/).map((p) => p[0]).slice(0, 2).join('').toUpperCase();

const ICO = {
    entrada: '<svg viewBox="0 0 24 24"><path d="M12 19V5M5 12l7 7 7-7"/></svg>',
    saida: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12l7-7 7 7"/></svg>',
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
    } catch { return false; }
}

async function acao(tipo, valor, extra = {}) {
    if (ocupado) return false;
    ocupado = true;
    $$('button[type=submit], #confOk').forEach((b) => { b.disabled = true; });
    const r = await post('acao', { tipo, valor, ...extra });
    ocupado = false;
    $$('button[type=submit], #confOk').forEach((b) => { b.disabled = false; });
    if (r) { d = r; render(); }
    return r && r.ok;
}

window.addEventListener('message', ({ data }) => {
    if (data.acao === 'abrir') {
        d = data.dados;
        aba = 'inicio';
        pendente = null;
        $('#banco').classList.remove('oculto');
        render();
    } else if (data.acao === 'fechar') {
        $('#banco').classList.add('oculto');
    }
});

function fechar() {
    $('#banco').classList.add('oculto');
    post('fechar');
}
document.addEventListener('keyup', (e) => { if (e.key === 'Escape') fechar(); });
$('#fechar').addEventListener('click', fechar);

// ------------------------------------------------------------- operação (sacar/depositar)

function podeDepositar() { return d.agencia || !d.depositoSoNaAgencia; }

function montarOperacao(form) {
    form.appendChild($('#tplOperacao').content.cloneNode(true));
    form.dataset.op = 'sacar';
    const input = form.querySelector('[name=valor]');

    form.querySelectorAll('[data-op]').forEach((b) => b.addEventListener('click', () => {
        if (b.disabled) return;
        form.dataset.op = b.dataset.op;
        atualizarOperacao(form);
    }));
    input.addEventListener('input', () => {
        const n = digitos(input.value);
        input.value = n ? dinheiro(n) : '';
    });
    form.querySelector('.rapidos').addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        const n = b.dataset.tudo ? limite(form) : Number(b.dataset.valor);
        input.value = n ? dinheiro(n) : '';
        input.focus();
    });
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const valor = digitos(input.value);
        if (!valor) return input.focus();
        const empresa = form.dataset.conta === 'empresa';
        const op = form.dataset.op;
        const tipo = empresa ? (op === 'sacar' ? 'empresaSacar' : 'empresaDepositar') : op;
        if (await acao(tipo, valor)) input.value = '';
    });
}

function limite(form) {
    const empresa = form.dataset.conta === 'empresa';
    if (form.dataset.op === 'depositar') return d.carteira;
    return empresa ? (d.empresa ? d.empresa.saldo : 0) : d.saldo;
}

function atualizarOperacao(form) {
    const deposito = form.querySelector('[data-op=depositar]');
    deposito.disabled = !podeDepositar();
    if (deposito.disabled && form.dataset.op === 'depositar') form.dataset.op = 'sacar';
    form.querySelectorAll('[data-op]').forEach((b) => b.classList.toggle('ativo', b.dataset.op === form.dataset.op));
    form.querySelector('.aviso').classList.toggle('oculto', podeDepositar());

    const rapidos = (d.valoresRapidos || []).slice(0, 5);
    form.querySelector('.rapidos').innerHTML =
        rapidos.map((v) => `<button type="button" data-valor="${v}">${dinheiro(v)}</button>`).join('') +
        '<button type="button" data-tudo="1">Tudo</button>';

    const empresa = form.dataset.conta === 'empresa';
    const texto = form.dataset.op === 'sacar' ? 'Sacar' : 'Depositar';
    form.querySelector('[type=submit]').textContent = empresa ? `${texto} na empresa` : texto;
}

$$('form.operacao').forEach(montarOperacao);

// ------------------------------------------------------------- render

function itemMovimento(m) {
    const quem = m.tipo === 'entrada' ? (m.de && m.de !== m.para ? `de ${m.de}` : '') : (m.para && m.para !== m.de ? `para ${m.para}` : '');
    return `
        <li>
            <div class="ico ${m.tipo}">${ICO[m.tipo]}</div>
            <div class="movInfo">
                <b>${esc(m.mensagem || m.titulo)}</b>
                <small>${esc(quem)}${quem ? ' · ' : ''}${dataHora(m.hora)}</small>
            </div>
            <span class="valor ${m.tipo}">${m.tipo === 'entrada' ? '+' : '−'} ${dinheiro(m.valor)}</span>
        </li>`;
}

function render() {
    if (!d) return;
    $('#local').textContent = d.agencia ? 'Agência' : 'Caixa eletrônico';
    $('#local').classList.toggle('caixa', !d.agencia);
    $('#nome').textContent = String(d.nome || '').toLowerCase();
    $('#passaporte').textContent = d.passaporte ?? '—';
    $('#saldo').textContent = dinheiro(d.saldo);
    $('#carteira').textContent = dinheiro(d.carteira);

    const temEmpresa = !!d.empresa;
    $('#abaEmpresaBtn').classList.toggle('oculto', !temEmpresa);
    if (!temEmpresa && aba === 'empresa') aba = 'inicio';

    $$('.abas button').forEach((b) => b.classList.toggle('ativa', b.dataset.aba === aba));
    $$('.aba').forEach((s) => s.classList.toggle('ativa', s.id === `aba-${aba}`));

    $$('form.operacao').forEach(atualizarOperacao);

    const ext = d.extrato || [];
    $('#ultimos').innerHTML = ext.length ? ext.slice(0, 5).map(itemMovimento).join('') : '<li class="vazio">Nenhuma movimentação ainda.</li>';
    renderExtrato();

    if (temEmpresa) {
        $('#empNome').textContent = d.empresa.nome;
        $('#empSaldo').textContent = dinheiro(d.empresa.saldo);
        const e = d.empresa.extrato || [];
        $('#empExtrato').innerHTML = e.length ? e.slice(0, 30).map(itemMovimento).join('') : '<li class="vazio">Nenhuma movimentação ainda.</li>';
    }

    $('#formTransferir').classList.toggle('oculto', !!pendente);
    $('#confirmar').classList.toggle('oculto', !pendente);
}

function renderExtrato() {
    const busca = $('#busca').value.trim().toLowerCase();
    const linhas = (d.extrato || []).filter((m) => {
        if (filtro !== 'todos' && m.tipo !== filtro) return false;
        if (!busca) return true;
        return [m.mensagem, m.titulo, m.de, m.para, String(m.valor)].some((x) => String(x || '').toLowerCase().includes(busca));
    });
    $('#extrato').innerHTML = linhas.length ? linhas.map((m) => {
        const quem = m.tipo === 'entrada' ? m.de : m.para;
        return `
            <div class="linhaExtrato">
                <span><i class="etiqueta ${m.tipo}">${m.tipo === 'entrada' ? 'Entrada' : 'Saída'}</i></span>
                <span>${esc(m.mensagem || m.titulo)}</span>
                <span class="apagado">${esc(quem || '—')}</span>
                <span class="valor ${m.tipo}">${m.tipo === 'entrada' ? '+' : '−'} ${dinheiro(m.valor)}</span>
                <span class="apagado">${dataHora(m.hora)}</span>
            </div>`;
    }).join('') : '<div class="vazio">Nada encontrado.</div>';
}

// ------------------------------------------------------------- navegação e filtros

$$('.abas button').forEach((b) => b.addEventListener('click', () => { aba = b.dataset.aba; render(); }));
$$('[data-ir]').forEach((b) => b.addEventListener('click', () => { aba = b.dataset.ir; render(); }));
$('#busca').addEventListener('input', renderExtrato);
$$('#filtroTipo button').forEach((b) => b.addEventListener('click', () => {
    filtro = b.dataset.filtro;
    $$('#filtroTipo button').forEach((x) => x.classList.toggle('ativo', x === b));
    renderExtrato();
}));

// ------------------------------------------------------------- transferir

const formT = $('#formTransferir');
formT.passaporte.addEventListener('input', () => { formT.passaporte.value = formT.passaporte.value.replace(/\D/g, ''); });
formT.valor.addEventListener('input', () => {
    const n = digitos(formT.valor.value);
    formT.valor.value = n ? dinheiro(n) : '';
});

formT.addEventListener('submit', async (e) => {
    e.preventDefault();
    const passaporte = formT.passaporte.value.trim();
    const valor = digitos(formT.valor.value);
    if (!passaporte) return formT.passaporte.focus();
    if (!valor) return formT.valor.focus();
    const quem = await post('quem', { passaporte });
    if (!quem) {
        formT.passaporte.focus();
        formT.passaporte.select();
        return;
    }
    pendente = { passaporte, valor, descricao: formT.descricao.value.trim(), quem };
    $('#confValor').textContent = dinheiro(valor);
    $('#confNome').textContent = String(quem.nome).toLowerCase();
    $('#confIniciais').textContent = iniciais(quem.nome);
    $('#confPass').textContent = quem.passaporte;
    $('#confStatus').innerHTML = quem.online ? '<span class="online">na cidade</span>' : 'fora da cidade';
    render();
});

$('#confVoltar').addEventListener('click', () => { pendente = null; render(); });
$('#confOk').addEventListener('click', async () => {
    if (!pendente) return;
    const p = pendente;
    const ok = await acao('transferir', p.valor, { passaporte: p.passaporte, descricao: p.descricao });
    if (ok) { pendente = null; formT.reset(); render(); }
});

// ------------------------------------------------------------- navegador (sem FiveM)
// Abrindo direto no navegador mostra dados de exemplo para ajustar o visual.

function mock(nome, dados) {
    if (nome === 'quem') return { nome: 'Capra Silva', passaporte: Number(dados.passaporte), online: false };
    if (nome !== 'acao') return true;
    const v = Number(dados.valor);
    const agora = Math.floor(Date.now() / 1000);
    const novo = (tipo, msg, de, para) => d.extrato.unshift({ tipo, mensagem: msg, de, para, valor: v, hora: agora });
    if (dados.tipo === 'sacar') { d.saldo -= v; d.carteira += v; novo('saida', 'Saque', d.nome, d.nome); }
    if (dados.tipo === 'depositar') { d.saldo += v; d.carteira -= v; novo('entrada', 'Depósito', d.nome, d.nome); }
    if (dados.tipo === 'transferir') { d.saldo -= v; novo('saida', dados.descricao || 'Transferência', d.nome, 'Capra Silva'); }
    if (dados.tipo === 'empresaSacar') { d.empresa.saldo -= v; d.carteira += v; }
    if (dados.tipo === 'empresaDepositar') { d.empresa.saldo += v; d.carteira -= v; }
    return { ...d, ok: true };
}

if (!noJogo) {
    const h = Math.floor(Date.now() / 1000);
    window.postMessage({
        acao: 'abrir',
        dados: {
            nome: 'Jr Cloud', passaporte: 25438, saldo: 114050, carteira: 500,
            agencia: true, depositoSoNaAgencia: true, valoresRapidos: [100, 500, 1000, 5000, 10000], maximo: 100000000,
            extrato: [
                { tipo: 'entrada', mensagem: 'Salário', de: 'Polícia', para: 'Jr Cloud', valor: 4500, hora: h - 600 },
                { tipo: 'saida', mensagem: 'Aluguel', de: 'Jr Cloud', para: 'Yuuki Yookai', valor: 12000, hora: h - 7200 },
                { tipo: 'entrada', mensagem: 'Depósito', de: 'Jr Cloud', para: 'Jr Cloud', valor: 30000, hora: h - 86400 },
                { tipo: 'saida', mensagem: 'Saque', de: 'Jr Cloud', para: 'Jr Cloud', valor: 2000, hora: h - 90000 },
                { tipo: 'entrada', mensagem: 'Transferência', de: 'Valentina Problematica', para: 'Jr Cloud', valor: 2600000, hora: h - 172800 },
                { tipo: 'saida', mensagem: 'Saque', de: 'Jr Cloud', para: 'Jr Cloud', valor: 1, hora: h - 200000 },
            ],
            empresa: {
                conta: 'police', nome: 'Polícia', saldo: 158861999,
                extrato: [
                    { tipo: 'entrada', mensagem: 'Multa', de: 'Levi Deltass', para: 'Polícia', valor: 5000, hora: h - 3000 },
                    { tipo: 'saida', mensagem: 'Saque', de: 'Polícia', para: 'Jr Cloud', valor: 400000, hora: h - 9000 },
                ],
            },
        },
    }, '*');
}
