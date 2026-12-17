const $ = (id) => document.getElementById(id);
const RECURSO = typeof GetParentResourceName === 'function' ? GetParentResourceName() : 'cloud_acao';

let dados = null;
let jogadores = [];
let marcados = new Set();
let refem = false;

const enviar = (rota, corpo) =>
    fetch(`https://${RECURSO}/${rota}`, { method: 'POST', body: JSON.stringify(corpo || {}) }).catch(() => {});

function limites() {
    return refem && dados.comRefem ? dados.comRefem : dados.semRefem;
}

function escapar(t) {
    const d = document.createElement('div');
    d.textContent = String(t);
    return d.innerHTML;
}

function desenhar() {
    const lim = limites();
    const total = marcados.size + 1;
    $('contagem').textContent = total;
    $('contagem').classList.toggle('ruim', total < lim.min || total > lim.max);
    $('minimo').textContent = lim.min;
    $('maximo').textContent = lim.max;
    $('policia').textContent = lim.policia;
    $('policiaMax').textContent = lim.policiaMax ?? lim.policia;
    $('raio').textContent = Math.round(dados.raio);

    const ul = $('lista');
    ul.innerHTML = '';
    $('vazio').classList.toggle('oculto', jogadores.length > 0);
    for (const j of jogadores) {
        const li = document.createElement('li');
        if (marcados.has(j.src)) li.classList.add('marcado');
        if (j.longe) li.classList.add('longe');
        li.innerHTML = `
            <span class="caixa">${marcados.has(j.src) ? '&#10003;' : ''}</span>
            <span class="nome">${escapar(j.nome)}<small>Passaporte ${escapar(j.passaporte)}${j.longe ? ' · fora do perímetro' : ''}</small></span>
            ${j.grupo ? '<span class="tag">Grupo</span>' : ''}
            <span class="metros">${j.metros} m</span>`;
        li.onclick = () => {
            if (j.longe) return;
            marcados.has(j.src) ? marcados.delete(j.src) : marcados.add(j.src);
            $('erro').textContent = '';
            desenhar();
        };
        ul.appendChild(li);
    }
}

function abrir(d, lista) {
    dados = d;
    jogadores = lista || [];
    marcados = new Set();
    refem = false;
    $('titulo').textContent = d.titulo;
    $('erro').textContent = '';
    $('modo').classList.toggle('oculto', !d.comRefem);
    document.querySelectorAll('#modo button').forEach((b) => b.classList.toggle('ativo', b.dataset.refem === '0'));
    $('tablet').classList.remove('oculto');
    desenhar();
}

function fechar() {
    $('tablet').classList.add('oculto');
    dados = null;
}

window.addEventListener('message', (e) => {
    const m = e.data || {};
    if (m.acao === 'abrir') abrir(m.dados, m.jogadores);
    else if (m.acao === 'fechar') fechar();
});

document.querySelectorAll('#modo button').forEach((b) => {
    b.onclick = () => {
        refem = b.dataset.refem === '1';
        document.querySelectorAll('#modo button').forEach((x) => x.classList.toggle('ativo', x === b));
        $('erro').textContent = '';
        desenhar();
    };
});

$('btnGrupo').onclick = () => {
    const doGrupo = jogadores.filter((j) => j.grupo);
    if (doGrupo.length === 0) {
        $('erro').textContent = 'Você não está em um grupo, ou ninguém do grupo está por perto.';
        return;
    }
    const longe = doGrupo.filter((j) => j.longe).length;
    doGrupo.filter((j) => !j.longe).forEach((j) => marcados.add(j.src));
    $('erro').textContent = longe === 1 ? '1 pessoa do grupo está fora do perímetro e ficou de fora.'
        : longe ? `${longe} pessoas do grupo estão fora do perímetro e ficaram de fora.` : '';
    desenhar();
};

$('btnLimpar').onclick = () => {
    marcados.clear();
    $('erro').textContent = '';
    desenhar();
};

$('btnConfirmar').onclick = () => {
    const lim = limites();
    const total = marcados.size + 1;
    if (total < lim.min) { $('erro').textContent = `Precisa de no mínimo ${lim.min} participantes (você conta).`; return; }
    if (total > lim.max) { $('erro').textContent = `No máximo ${lim.max} participantes (você conta).`; return; }
    enviar('confirmar', { participantes: [...marcados], refem });
};

$('btnCancelar').onclick = () => enviar('cancelar');
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && dados) enviar('cancelar');
});

// Fora do jogo (navegador): abre com dados de exemplo para ver a tela.
if (typeof GetParentResourceName !== 'function') {
    abrir(
        {
            titulo: 'Banco Fleeca',
            raio: 25,
            semRefem: { min: 2, max: 4, policia: 4, policiaMax: 6 },
            comRefem: { min: 3, max: 6, policia: 6, policiaMax: 8 },
        },
        [
            { src: 1, nome: 'Ana Paiva', passaporte: 12, metros: 3, grupo: true },
            { src: 2, nome: 'Bruno Lopes', passaporte: 27, metros: 8, grupo: true },
            { src: 3, nome: 'Kelly Souza', passaporte: 41, metros: 14, grupo: false },
            { src: 4, nome: 'Igor Matos', passaporte: 58, metros: 31, grupo: true, longe: true },
        ],
    );
}
