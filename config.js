// ============================================================
//  Cloud Evolution — tudo que muda com frequência fica aqui.
// ============================================================
window.CLOUD = {
  connect: 'cfx.re/join/xxxxxx',          // TODO: código real do servidor
  serverCode: '',                          // ex: 'xxxxxx' -> mostra jogadores online de verdade
  discord: 'https://discord.gg/CloudEvolution',

  // Prints em assets/prints/ (tirados das NUIs com dados de exemplo)
  features: [
    { id: 'banco', nome: 'Banco', img: 'banco.png', desc: 'Saldo, saque, depósito, transferências entre jogadores, extrato completo e conta da empresa.' },
    { id: 'pausemenu', nome: 'Menu de pausa', img: 'pausemenu.png', desc: 'Seu personagem, emprego, facção e dinheiro num só lugar — e quantas pessoas estão na cidade.' },
    { id: 'party', nome: 'Grupos', img: 'party.png', desc: 'Monte grupo com os amigos: nomes na tela, contorno pelas paredes e blip no mapa.' },
    { id: 'garagens', nome: 'Garagens', img: 'garagens.png', desc: 'Veja motor, lataria e gasolina de cada veículo, retire, guarde ou libere no pátio.' },
    { id: 'spawn', nome: 'Spawn', img: 'spawn.png', desc: 'Escolha onde nascer com prévia da câmera: última localização, casa, praça, metrô, hospital, aeroporto, Sandy Shores ou Paleto Bay.' },
    { id: 'tablet-faccao', nome: 'Tablet de facção', img: 'tablet-faccao.png', desc: 'Mural, banco, estoque de farm e craft, membros, recrutamento, disciplina e registros da facção.' },
    { id: 'tablet-policia', nome: 'Tablet policial', img: 'tablet-policia.png', desc: 'Ocorrências, multas e prisões, efetivo por patente, recrutamento, disciplina e registros.' },
    { id: 'policia', nome: 'Arsenal policial', img: 'policia.png', desc: 'Armamento e kits liberados conforme a patente do policial.' },
  ],

  // Salários vêm do cloud_config (Config.vips). Preços são TODO.
  vips: [
    { nome: 'Hire', sub: 'Para começar com o pé direito.', preco: 29.9, salario: 1000,
      itens: ['Tag Hire no Discord', 'Prioridade na fila', '1 troca de placa'] },
    { nome: 'Advanced', sub: 'O equilíbrio ideal.', preco: 59.9, salario: 2000, destaque: true,
      itens: ['Tag Advanced no Discord', 'Prioridade alta na fila', '1 veículo exclusivo', 'Troca de nome e placa'] },
    { nome: 'Cloud', sub: 'A experiência completa.', preco: 99.9, salario: 4000,
      itens: ['Tag Cloud no Discord', 'Prioridade máxima na fila', '2 veículos exclusivos', 'Casa VIP + garagem extra'] },
  ],

  produtos: [
    { cat: 'Veículo', nome: 'Lamborghini Urus', emoji: '🏎️', de: 699, por: 629 },
    { cat: 'Casa', nome: 'Mansão Vinewood', emoji: '🏠', de: 349, por: 299 },
    { cat: 'Dinheiro', nome: 'Pacote $500.000', emoji: '💰', de: 89.9, por: 79.9 },
    { cat: 'Extra', nome: 'Troca de nome', emoji: '🪪', por: 24.9 },
  ],

  // Do cloud_config (facções) + orgs legais
  faccoes: [
    ['Italiana', 'munições'], ['Russa', 'munições'], ['Playboy', 'lavagem'], ['Lifeinvader', 'lavagem'],
    ['Scorpions', 'lavagem'], ['Native', 'ilegal'], ['Drift', 'ilegal'],
    ['Polícia', 'legal'], ['Hospital', 'legal'], ['Mecânica', 'legal'],
  ],
};
