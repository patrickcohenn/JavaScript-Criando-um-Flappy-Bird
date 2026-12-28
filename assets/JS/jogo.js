console.log('[Patrick Cohenn] Voa, Nerd!'); //Mostrar o que esta acontecendo e mostra que iniciou.
console.log ('Siga @xnerdbrasil');


/*---------------------------------------------------------------------*/
/*-                     Criando efeito sonoro                          */
/*---------------------------------------------------------------------*/
const som_HIT =new Audio();
const som_PULO = new Audio();
const som_CAIU = new Audio();
const som_PONTO = new Audio();
const som_ITEM = new Audio();

som_HIT.src = './assets/lib/efeitos/hit.wav'     //som de hit
som_PULO.src = './assets/lib/efeitos/pulo.wav'   //som de Pulo
som_CAIU.src = './assets/lib/efeitos/caiu.wav'   //Som Caiu
som_PONTO.src = './assets/lib/efeitos/ponto.wav' //Som de ponto
som_ITEM.src = './assets/lib/efeitos/item.wav'   //Som ao pegar um item

/*---------------------------------------------------------------------*/
/*-          Dados salvos no navegador (recorde, som e volume)         */
/*---------------------------------------------------------------------*/
function leDado(chave) {
  try {
    return localStorage.getItem(chave);
  } catch (erro) {
    return null; //navegador com armazenamento bloqueado
  }
}

function salvaDado(chave, valor) {
  try {
    localStorage.setItem(chave, valor);
  } catch (erro) {
    //sem armazenamento, o valor vale so ate fechar a pagina
  }
}

let recorde = Number(leDado('voanerd-recorde')) || 0;
let somLigado = leDado('voanerd-som') !== 'desligado';

function salvaRecorde() {
  if (globais.placar.pontuacao <= recorde) return;
  recorde = globais.placar.pontuacao;
  salvaDado('voanerd-recorde', recorde);
}

function alternaSom() {
  somLigado = !somLigado;
  salvaDado('voanerd-som', somLigado ? 'ligado' : 'desligado');
}

//Volume de 0 a 10
const VOLUME_PADRAO = 7;
const volumeSalvo = parseInt(leDado('voanerd-volume'), 10);
let volume = volumeSalvo >= 0 && volumeSalvo <= 10 ? volumeSalvo : VOLUME_PADRAO;

function mudaVolume(novoVolume) {
  volume = Math.min(10, Math.max(0, novoVolume));
  salvaDado('voanerd-volume', volume);
  if (!somLigado) alternaSom(); //quem mexe no volume quer ouvir o jogo
  tocaSom(som_PONTO); //amostra do volume escolhido
}

const VOLUME_MUSICA_PADRAO = 5; //mais baixa que os efeitos
const volumeMusicaSalvo = parseInt(leDado('voanerd-volume-musica'), 10);
let volumeMusica = volumeMusicaSalvo >= 0 && volumeMusicaSalvo <= 10
  ? volumeMusicaSalvo
  : VOLUME_MUSICA_PADRAO;

function mudaVolumeMusica(novoVolume) {
  volumeMusica = Math.min(10, Math.max(0, novoVolume));
  salvaDado('voanerd-volume-musica', volumeMusica);
  if (!somLigado) alternaSom();
}

function tocaSom(som) {
  if (!somLigado) return;
  som.volume = volume / 10;
  som.currentTime = 0;
  som.play().catch(() => {}); //o navegador pode bloquear o som
}

/*---------------------------------------------------------------------*/
/*-                             Musica                                 */
/*---------------------------------------------------------------------*/
function criaFaixa(arquivo) {
  const audio = new Audio();
  audio.preload = 'none'; //so baixa quando for tocar
  audio.loop = true;
  audio.src = `./assets/lib/musicas/${arquivo}`;
  return {audio, forca: 0, pedindo: false, falhou: false}; //forca: 0 a 1
}

const musica = {
  faixas: {
    menu: criaFaixa('menu.mp3'),
    partida: criaFaixa('partida.mp3'),
    rapida: criaFaixa('rapida.mp3'),
  },
  obstaculosParaRapida: 20, //a partir dos Servidores
  passosDaTroca: 40, //uma faixa some enquanto a outra aparece
  liberada: false, //o navegador so deixa tocar depois de um clique ou tecla

  //null: silencio (pausa, contagem, queda e Fim de jogo)
  faixaDaTela() {
    const {faixas} = musica;
    if (!somLigado || volumeMusica === 0 || document.hidden) return null;
    if (telaAtiva === Telas.MENU || telaAtiva === Telas.CONFIGURACOES) return faixas.menu;
    if (telaAtiva === Telas.INICIO) return faixas.partida;
    if (telaAtiva === Telas.JOGO) {
      const rapida = globais.placar.passados >= musica.obstaculosParaRapida;
      return rapida ? faixas.rapida : faixas.partida;
    }
    return null;
  },

  toca(faixa) {
    if (!musica.liberada || faixa.pedindo || faixa.falhou || !faixa.audio.paused) return;
    faixa.pedindo = true;
    faixa.audio.volume = faixa.forca * volumeMusica / 10;
    faixa.audio.play().catch(erro => {
      if (erro.name === 'NotAllowedError') musica.liberada = false; //tenta no proximo toque
      else if (erro.name !== 'AbortError') faixa.falhou = true; //arquivo com problema
    }).then(() => {
      faixa.pedindo = false;
    });
  },

  //Cada faixa continua de onde parou, para o comeco nao repetir a cada partida.
  atualiza() {
    const escolhida = musica.faixaDaTela();
    for (const faixa of Object.values(musica.faixas)) {
      const mudanca = (faixa === escolhida ? 1 : -1) / musica.passosDaTroca;
      faixa.forca = Math.min(1, Math.max(0, faixa.forca + mudanca));
      faixa.audio.volume = faixa.forca * volumeMusica / 10;
      if (faixa === escolhida) musica.toca(faixa);
      else if (faixa.forca === 0 && !faixa.audio.paused) faixa.audio.pause();
    }
  },

  //Chamada em cada toque, porque alguns celulares so tocam dentro dele.
  libera() {
    musica.liberada = true;
    const escolhida = musica.faixaDaTela();
    if (escolhida) musica.toca(escolhida);
  },

  silencia() {
    for (const faixa of Object.values(musica.faixas)) {
      faixa.forca = 0;
      faixa.audio.pause();
    }
  },
};



/*---------------------------------------------------------------------*/
/*-                          Criando Sprites                           */
/*---------------------------------------------------------------------*/
const sprites = new Image();
sprites.src= './assets/lib/img/sprites.png';

const cenario = new Image();
cenario.src = './assets/lib/img/cenario.jpg';

//Quadros de 32x32: um item por fase e, depois, os 3 quadros do brilho.
const imagemItens = new Image();
imagemItens.src = './assets/lib/img/itens.png';

//Quadros de 144x144: uma linha para cada pose de POSES.
const imagemCoruja = new Image();
imagemCoruja.src = './assets/lib/img/coruja.png';

const imagemMedalhas = new Image();
imagemMedalhas.src = './assets/lib/img/medalhas.png';

/*---------------------------------------------------------------------*/
/*-            Craindo Varaiavel para calcuçar frame                   */
/*---------------------------------------------------------------------*/
let frames = 0;


/*---------------------------------------------------------------------*/
/*-                         Definindo Canvas                           */
/*---------------------------------------------------------------------*/
const canvas = document.querySelector('canvas');  //Selecionando a Tag do Canvas.
const contexto = canvas.getContext('2d'); // Definido jogo como 2D.

//O jogo inteiro usa medidas de 320x480. O desenho sai 3 vezes maior, para
//continuar nitido quando o CSS aumenta o jogo na tela.
const LARGURA = 320;
const ALTURA = 480;
const ESCALA = 3;
canvas.width = LARGURA * ESCALA;
canvas.height = ALTURA * ESCALA;
contexto.scale(ESCALA, ESCALA);
contexto.imageSmoothingEnabled = false; //pixel art sem borrar

/*---------------------------------------------------------------------*/
/*-            Ceu: a cor do cenario muda a cada trecho                */
/*---------------------------------------------------------------------*/
//multiplica: escurece o fundo com esta cor. veu: cor por cima, com transparencia.
//Cada um tem a cor do alto e a de baixo. estrelas: de 0 (sem) a 1.
const CLIMAS = {
  dia: {
    multiplica: [[255, 255, 255], [255, 255, 255]],
    veu: [[255, 190, 120, 0], [255, 190, 120, 0]], estrelas: 0,
  },
  tarde: {
    multiplica: [[255, 200, 175], [255, 220, 185]],
    veu: [[255, 120, 60, 0.6], [255, 185, 90, 0.22]], estrelas: 0,
  },
  anoitecer: {
    multiplica: [[165, 135, 215], [235, 165, 200]],
    veu: [[80, 45, 150, 0.45], [255, 110, 140, 0.25]], estrelas: 0.45,
  },
  noite: {
    multiplica: [[75, 90, 165], [105, 120, 190]],
    veu: [[15, 18, 70, 0.4], [30, 40, 110, 0.2]], estrelas: 1,
  },
  //Estes so aparecem no modo aleatorio.
  amanhecer: {
    multiplica: [[255, 225, 240], [255, 235, 215]],
    veu: [[255, 150, 190, 0.45], [255, 225, 130, 0.25]], estrelas: 0,
  },
  tempestade: {
    multiplica: [[135, 145, 165], [165, 175, 185]],
    veu: [[60, 70, 95, 0.4], [110, 120, 140, 0.2]], estrelas: 0,
  },
  aurora: {
    multiplica: [[80, 120, 165], [100, 140, 170]],
    veu: [[40, 220, 160, 0.38], [60, 30, 120, 0.25]], estrelas: 1,
  },
};

//Posicoes no cenario onde so ha ceu azul, para nao cair estrela em nuvem.
const ESTRELAS = [
  [6, 90], [7, 9], [23, 42], [30, 68], [48, 90], [49, 27], [72, 72], [76, 15], [85, 43],
  [105, 70], [111, 12], [129, 39], [157, 32], [202, 29], [239, 45], [292, 21], [309, 69], [318, 19],
  [337, 79], [339, 49], [364, 56], [374, 9], [385, 44], [399, 69], [421, 50], [427, 77], [464, 14],
  [468, 67], [474, 37], [502, 30], [503, 93], [523, 72], [541, 40], [568, 22], [585, 52], [601, 12],
  [635, 24], [640, 54], [700, 59], [702, 86], [708, 15], [723, 40], [728, 102], [742, 78], [751, 6],
  [752, 48], [766, 94], [789, 54], [795, 18], [810, 84], [829, 46], [853, 54], [906, 46], [910, 10],
  [938, 8], [953, 73], [957, 25], [974, 59], [976, 93], [995, 73], [1012, 9], [1015, 89], [1021, 60],
  [1027, 35], [1044, 52], [1045, 19], [1061, 72], [1073, 51], [1118, 38], [1119, 70], [1125, 15], [1143, 74],
  [1155, 9], [1168, 63], [1179, 27], [1220, 75], [1222, 26], [1241, 11], [1247, 44], [1303, 14], [1331, 9],
  [1344, 33], [1366, 21], [1367, 47], [1378, 74], [1396, 29], [1415, 66], [1439, 23], [1458, 52], [1461, 99],
];

const ceu = {
  passosDaTransicao: 120, //2 segundos
  origem: CLIMAS.dia,
  alvo: CLIMAS.dia,
  passo: 120,
  prontos: new Map(), //fundo ja pintado de cada clima em uso

  //De 0 (ainda o clima anterior) a 1 (clima novo completo).
  parte() {
    return ceu.passo / ceu.passosDaTransicao;
  },

  atualiza() {
    //Fora da partida e sempre dia.
    const clima = telaAtiva === Telas.JOGO
      ? globais.canos.trechos.doObstaculo(globais.placar.passados).clima
      : CLIMAS.dia;
    if (clima !== ceu.alvo) {
      ceu.origem = ceu.alvo;
      ceu.alvo = clima;
      ceu.passo = 0;
    }
    if (ceu.passo < ceu.passosDaTransicao) ceu.passo += 1;
  },

  //Pintar e lento, entao cada clima e pintado uma vez e depois so copiado.
  fundoPintado(clima) {
    if (clima === CLIMAS.dia) return cenario;
    if (ceu.prontos.has(clima)) return ceu.prontos.get(clima);
    //Guarda so os dois climas em uso, para nao encher a memoria.
    for (const guardado of ceu.prontos.keys()) {
      if (guardado !== ceu.origem && guardado !== ceu.alvo) ceu.prontos.delete(guardado);
    }
    const tela = document.createElement('canvas');
    tela.width = cenario.naturalWidth;
    tela.height = cenario.naturalHeight;
    const pincel = tela.getContext('2d');
    pincel.drawImage(cenario, 0, 0);
    const pinta = (operacao, cores) => {
      const degrade = pincel.createLinearGradient(0, 0, 0, tela.height);
      cores.forEach((cor, i) => {
        const [r, g, b, transparencia = 1] = cor;
        degrade.addColorStop(i, `rgba(${r}, ${g}, ${b}, ${transparencia})`);
      });
      pincel.globalCompositeOperation = operacao;
      pincel.fillStyle = degrade;
      pincel.fillRect(0, 0, tela.width, tela.height);
    };
    pinta('multiply', clima.multiplica);
    pinta('source-over', clima.veu);
    ceu.prontos.set(clima, tela);
    return tela;
  },

  desenha(x, largura, altura) {
    const copia = clima => {
      const fundo = ceu.fundoPintado(clima);
      contexto.drawImage(fundo, x, 0, largura, altura);
      //A segunda copia so e necessaria quando a primeira esta acabando.
      if (x + largura < LARGURA) contexto.drawImage(fundo, x + largura, 0, largura, altura);
    };
    const parte = ceu.parte();
    if (parte < 1) copia(ceu.origem);
    contexto.globalAlpha = parte;
    copia(ceu.alvo);
    contexto.globalAlpha = 1;
    ceu.desenhaEstrelas(x, largura);
  },

  desenhaEstrelas(xDoFundo, largura) {
    const {origem, alvo} = ceu;
    const forca = origem.estrelas + (alvo.estrelas - origem.estrelas) * ceu.parte();
    if (forca <= 0) return;
    contexto.fillStyle = '#fff7d6';
    ESTRELAS.forEach(([xEstrela, y], i) => {
      //O fundo se repete, entao a estrela pode estar na segunda copia.
      const x = (xEstrela + xDoFundo + largura) % largura;
      if (x > LARGURA) return;
      contexto.globalAlpha = forca * (0.7 + 0.3 * Math.sin(frames / 25 + i * 2)); //piscando
      const lado = i % 3 === 0 ? 3 : 2;
      contexto.fillRect(Math.round(x * ESCALA) / ESCALA, y, lado, lado);
    });
    contexto.globalAlpha = 1;
  },

  //O chao recebe so parte da cor, para continuar facil de ver.
  desenhaNoChao(y) {
    const [de, para] = [ceu.origem, ceu.alvo].map(clima => clima.multiplica[1]);
    const cor = de.map((valor, i) => {
      const atual = valor + (para[i] - valor) * ceu.parte();
      return Math.round(255 - (255 - atual) * 0.6);
    });
    if (cor.every(valor => valor === 255)) return; //de dia nao muda nada
    contexto.globalCompositeOperation = 'multiply';
    contexto.fillStyle = `rgb(${cor.join(', ')})`;
    contexto.fillRect(0, y, LARGURA, ALTURA - y);
    contexto.globalCompositeOperation = 'source-over';
  },
};

/*---------------------------------------------------------------------*/
/*-                           Background                               */
/*-                         Criando Fundo                              */
/*---------------------------------------------------------------------*/
const planoDeFundo = {
  x: 0, //(posicao no canvas)
  velocidade: 0.25, //bem mais lento que os canos, para dar profundidade
  largura: 1485, //a imagem e reduzida para caber acima do chao
  altura: 368,
  atualiza() {
    planoDeFundo.x = (planoDeFundo.x - planoDeFundo.velocidade) % planoDeFundo.largura;
    ceu.atualiza();
  },
  desenha() {
    contexto.fillStyle = '#58b7e5';
    contexto.fillRect(0, 0, LARGURA, ALTURA);
    if (!cenario.naturalWidth) return; //imagem ainda nao carregou

    //A imagem e espelhada, entao as pontas se encaixam ao repetir.
    const {largura, altura} = planoDeFundo;
    const x = Math.floor(planoDeFundo.x * ESCALA) / ESCALA;
    contexto.imageSmoothingEnabled = true;
    ceu.desenha(x, largura, altura);
    contexto.imageSmoothingEnabled = false;
  }
}

/*---------------------------------------------------------------------*/
/*-                         Criando o Chao                             */
/*---------------------------------------------------------------------*/
function criaChao() {
  const chao = {
    spriteX: 0, //(pronto inicial da imagem na PNGno exio X)
    spriteY: 452, //(pronto inicial da imagem na PNGno exio Y)
    largura: 336,
    altura: 112,
    x: 0, //(posicao no canvas)
    y: ALTURA-112, //(posicao no canvas)
    
    atualiza() {//funcao que cira movimento no chao.
      //console.log('vai chao!!');
      const movimentoDoCao = 1;
      const repeteEm = chao.largura; //determinado um fim para reiniar o chao
      const movimentacao = chao.x - movimentoDoCao; //Chao nao sai da tela
      chao.x = movimentacao % repeteEm; //movimentenado o chao.
      //console.log(chao.x);
    },
    desenha() {
      contexto.drawImage(
        sprites,
        chao.spriteX, chao.spriteY,
        chao.largura, chao.altura,
        chao.x, chao.y,
        chao.largura, chao.altura
      );
  
      contexto.drawImage(
        sprites,
        chao.spriteX, chao.spriteY,
        chao.largura, chao.altura,
        (chao.x+chao.largura), chao.y,
        chao.largura, chao.altura
      );
      ceu.desenhaNoChao(chao.y);
    }
  }
  return chao;
}

/*---------------------------------------------------------------------*/
/*-          Poses da coruja: subindo, caindo e depois de bater        */
/*---------------------------------------------------------------------*/
const POSES = {
  quadro: 144, //tamanho de cada quadro na imagem
  tamanho: 144 / ESCALA, //cada pixel da imagem vira um pixel do canvas
  //ajusteY: centraliza o desenho na area de colisao.
  subindo: {linha: 0, ajusteY: 0},
  caindo: {linha: 1, ajusteY: -3},
  bateu: {linha: 2, ajusteY: -4},
  sequenciaDaBatida: [0, 1, 2, 1, 2, 1, 2, 3], //susto, tontura e olhos em X
  passosPorQuadro: 14,
};

/*---------------------------------------------------------------------*/
/*-                    Funcao cria FlappyBird'                         */
/*---------------------------------------------------------------------*/
function criaFlappyBird() {

  /*---------------------------------------------------------------------*/
  /*                Criando uma estrutra do passarinho                   */
  /*---------------------------------------------------------------------*/
  const flappyBird = {
    spriteX: 0, //(pronto inicial da imagem na PNGno exio X)
    spriteY: 0, //(pronto inicial da imagem na PNGno exio Y)
    largura: 33,
    altura: 24,
    x: 12, //(posicao no canvas)
    y: 60, //(posicao no canvas)
    pulo: 4.8,
    gravidade: 0.19,//Gravidade do jogo (Faz o passaro cair)
    velocidade: 0,
    bateuEm: null, //passo da batida


    pula() {
      console.log('I believe I can fly')
      flappyBird.velocidade = -flappyBird.pulo;
      console.log(flappyBird.velocidade);
      tocaSom(som_PULO);

    },

    atualiza() {
      if(fazColisao(flappyBird, globais.chao)) {
        console.log("colisao");
        tocaSom(som_HIT);
        mudarParaTela(Telas.QUEDA);
        return;
      }
      flappyBird.velocidade = flappyBird.velocidade + flappyBird.gravidade; // Fazendo o passaro cair cada vez mais rapido.
      flappyBird.y = flappyBird.y + flappyBird.velocidade; //Criando movimento de queda do Bird
    },
    
    movimentos: [ //Quadros da asa e da capa.
      {spriteX: 0, spriteY: 0},//acima
      {spriteX: 52, spriteY: 0},//meio
      {spriteX: 104, spriteY: 0},//baixo
      {spriteX: 52, spriteY: 0},//meio
    ],
    //Devolve null quando a coruja esta quase parada no ar: vale o bater de asas.
    poseAtual() {
      const {sequenciaDaBatida, passosPorQuadro} = POSES;
      const ultimoQuadro = 3;
      if (flappyBird.bateuEm !== null) {
        const passou = Math.floor((frames - flappyBird.bateuEm) / passosPorQuadro);
        const indice = Math.min(passou, sequenciaDaBatida.length - 1);
        return {pose: POSES.bateu, quadro: sequenciaDaBatida[indice]};
      }
      const {velocidade, pulo} = flappyBird;
      if (velocidade < -1) {
        const subiu = (velocidade + pulo) / (pulo - 1); //0 no pulo, 1 no fim da subida
        const quadro = Math.max(0, Math.min(ultimoQuadro, Math.floor(subiu * 4)));
        return {pose: POSES.subindo, quadro};
      }
      if (velocidade > 2) {
        //Quanto mais rapido cai, mais ela mergulha.
        return {pose: POSES.caindo, quadro: Math.min(ultimoQuadro, Math.floor(velocidade - 2))};
      }
      return null;
    },
  frameAtual: 0,
  //Calculando o movimento repetitivo do bater de asa do bird.
  atualizaOFrameAtual(){
    //Limitando o frames.
    const itervaloDeFrames = 9;
    const passouOIntervalo = frames % itervaloDeFrames === 0;
    //if para saber quando mudar o frame.
    if(passouOIntervalo){
      const baseDoIncremento = 1;
      const incremento = baseDoIncremento+flappyBird.frameAtual;
      const baseRepeticao = flappyBird.movimentos.length;
      flappyBird.frameAtual = incremento % baseRepeticao;
    };
  },

    desenha() {
      const atual = flappyBird.poseAtual();
      if (atual) {
        const {pose, quadro} = atual;
        const y = flappyBird.y - 12 + pose.ajusteY;
        contexto.drawImage(
          imagemCoruja,
          quadro * POSES.quadro, pose.linha * POSES.quadro,
          POSES.quadro, POSES.quadro,
          //Arredonda para o pixel do canvas, para o desenho nao tremer.
          flappyBird.x - 9, Math.round(y * ESCALA) / ESCALA,
          POSES.tamanho, POSES.tamanho
        );
        return;
      }
      const {spriteX, spriteY} = flappyBird.movimentos[flappyBird.frameAtual];
      //Utilizando o maximo de parametros convorme os parametros.
      contexto.drawImage(
        sprites,/*image,*/
        spriteX, spriteY,
        48, 32,
        //O desenho e maior que a area de colisao: a capa e as orelhas nao contam.
        flappyBird.x - 11, flappyBird.y - 5,
        48, 32
      );
    }
  }
  return flappyBird;
}

/*---------------------------------------------------------------------*/
/*-            Fases: o obstaculo muda a cada 10 pontos                */
/*---------------------------------------------------------------------*/
const TORRES_Y = 48; //linha das torres na imagem
const FASES = [
  //quadros: posicao X da torre do chao na imagem; a do ceu fica 56px depois.
  //velocidade: pixels por passo. espaco: abertura entre as torres.
  {nome: 'Biblioteca', quadros: [0], velocidade: 2, espaco: 90, clima: CLIMAS.dia},
  {nome: 'Cartuchos', quadros: [112], velocidade: 2.2, espaco: 90, clima: CLIMAS.tarde},
  {nome: 'Servidores', quadros: [224, 336], velocidade: 2.4, espaco: 84, clima: CLIMAS.anoitecer}, //LEDs piscando
  {nome: 'Masmorra', quadros: [448, 560], velocidade: 2.6, espaco: 80, clima: CLIMAS.noite}, //chama das tochas
];

/*---------------------------------------------------------------------*/
/*-      Modo aleatorio: a cada 10 pontos, sorteia desafio e visual    */
/*---------------------------------------------------------------------*/
const OBSTACULOS_MODO_ALEATORIO = 50;
const VELOCIDADE_ALEATORIO = 2.4;
const MISTURA = FASES.length; //cada obstaculo com um visual diferente
//As torres nunca se movem com a passagem menor.
const DESAFIOS = [
  {nome: 'torres móveis', espaco: 90, balanco: 22}, //sobe e desce 22px
  {nome: 'passagem menor', espaco: 80, balanco: 0},
];
const PASSOS_DO_BALANCO = 180; //uma subida e descida completa em 3 segundos

function sorteia(opcoes) {
  return opcoes[Math.floor(Math.random() * opcoes.length)];
}

//Um trecho e um pedaco da partida com a mesma dificuldade.
//Cada partida tem os seus, porque os do modo aleatorio sao sorteados.
function criaTrechos() {
  const fixos = FASES.map((fase, visual) => ({
    aviso: `Fase ${visual + 1}: ${fase.nome}`,
    visual,
    velocidade: fase.velocidade,
    espaco: fase.espaco,
    balanco: 0,
    clima: fase.clima,
  }));
  const sorteados = [];

  function sorteiaTrecho() {
    const [penultimo, ultimo] = [undefined, undefined, ...sorteados].slice(-2);
    let desafio = DESAFIOS[0]; //o modo sempre comeca com as torres moveis
    if (ultimo) {
      //O mesmo desafio sai no maximo duas vezes seguidas.
      const repetiu = penultimo && penultimo.desafio === ultimo.desafio;
      desafio = sorteia(DESAFIOS.filter(d => !repetiu || d !== ultimo.desafio));
    }
    //O visual nunca repete o do trecho anterior (antes do modo vem a Masmorra).
    const visualAnterior = ultimo ? ultimo.visual : FASES.length - 1;
    const visual = sorteia([...FASES.keys(), MISTURA].filter(v => v !== visualAnterior));
    //O clima tambem nunca repete o anterior.
    const climaAnterior = ultimo ? ultimo.clima : fixos[fixos.length - 1].clima;
    const clima = sorteia(Object.values(CLIMAS).filter(c => c !== climaAnterior));
    const nome = visual === MISTURA ? 'Mistura' : FASES[visual].nome;
    return {
      aviso: `${nome}: ${desafio.nome}`,
      desafio,
      visual,
      velocidade: VELOCIDADE_ALEATORIO,
      espaco: desafio.espaco,
      balanco: desafio.balanco,
      clima,
    };
  }

  return {
    //A fase depende dos obstaculos passados; o ponto extra dos itens nao conta.
    doObstaculo(numero) {
      if (numero < OBSTACULOS_MODO_ALEATORIO) {
        return fixos[Math.min(Math.floor(numero / 10), fixos.length - 1)];
      }
      const indice = Math.floor((numero - OBSTACULOS_MODO_ALEATORIO) / 10);
      while (sorteados.length <= indice) sorteados.push(sorteiaTrecho());
      return sorteados[indice];
    },
  };
}

/*---------------------------------------------------------------------*/
/*-         Itens: valem 1 ponto extra e ficam entre dois canos        */
/*---------------------------------------------------------------------*/
const ITEM = {
  tamanho: 32,
  recuo: 74, //distancia do centro do item ate o cano seguinte
  alcance: 13, //metade da area em que a coruja pega o item
  passosPorQuadro: 9, //velocidade do brilho
  quadrosDoBrilho: 3,
};

function criaItem(centroAnterior, par) {
  //Na altura media entre as duas passagens, com um pequeno desvio.
  const meioDaPassagem = centro => centro + 400 + 45;
  const media = (meioDaPassagem(centroAnterior) + meioDaPassagem(par.centro)) / 2;
  const item = {
    y: media + (Math.random() - 0.5) * 40,
    visual: par.visual,
    passo: 0,
    pegoNoPasso: null,

    x() {
      return par.x - ITEM.recuo; //anda junto com o cano
    },

    encostaNoFlappyBird() {
      const {x, y, largura, altura} = globais.flappyBird;
      return x + largura >= item.x() - ITEM.alcance && x <= item.x() + ITEM.alcance
        && y + altura >= item.y - ITEM.alcance && y <= item.y + ITEM.alcance;
    },

    atualiza() {
      item.passo += 1;
      if (item.pegoNoPasso !== null || !item.encostaNoFlappyBird()) return;
      item.pegoNoPasso = item.passo;
      globais.placar.pontuacao += 1;
      tocaSom(som_ITEM);
    },

    desenhaQuadro(quadro, y) {
      const {tamanho} = ITEM;
      contexto.drawImage(
        imagemItens,
        quadro * tamanho, 0, tamanho, tamanho,
        item.x() - tamanho / 2, y - tamanho / 2, tamanho, tamanho
      );
    },

    //Fica na frente da coruja, por isso e desenhado depois dela.
    desenhaBrilho() {
      if (item.pegoNoPasso === null) return;
      const desdeQuePegou = item.passo - item.pegoNoPasso;
      const quadro = Math.floor(desdeQuePegou / ITEM.passosPorQuadro);
      if (quadro >= ITEM.quadrosDoBrilho) return;
      item.desenhaQuadro(FASES.length + quadro, item.y);
      desenhaTexto('+1', item.x(), item.y - 18 - desdeQuePegou / 2, 28, '#ffc107');
    },

    desenha() {
      if (item.pegoNoPasso !== null) return;
      const y = item.y + Math.sin(item.passo / 15) * 3; //flutuando
      const luz = contexto.createRadialGradient(item.x(), y, 4, item.x(), y, 25);
      luz.addColorStop(0, 'rgba(255, 244, 170, 0.95)');
      luz.addColorStop(1, 'rgba(255, 244, 170, 0)');
      contexto.fillStyle = luz;
      contexto.fillRect(item.x() - 25, y - 25, 50, 50);
      item.desenhaQuadro(item.visual, y);
    },
  };
  return item;
}

/*---------------------------------------------------------------------*/
/*-                       Funcao cria cano                             */
/*---------------------------------------------------------------------*/
function criaCanos() {
  const canos = {
      largura: 52,
      altura: 400,
     distancia: 200, //do inicio de um cano ao inicio do proximo
     velocidade: FASES[0].velocidade,
     trechos: criaTrechos(),
     desenha(){
       canos.pares.forEach(function(par){
        const fase = FASES[par.visual];
        const quadro = Math.floor(frames / 15) % fase.quadros.length;
        const spriteX = fase.quadros[quadro];
        const yRandom = par.y;
        //Desenho do Cano Ceu
        const canoCeuX = par.x;
        const canoCeuY = yRandom;
        
        contexto.drawImage(
           sprites,
           spriteX + 56, TORRES_Y, //torre do ceu
           canos.largura, canos.altura,
           canoCeuX, canoCeuY,
           canos.largura, canos.altura,
         )

         //Desenho Cano Chao
        const canoChaoX = par.x;
        const canoChaoY = canos.altura + par.espaco + yRandom;
        contexto.drawImage(
           sprites,
           spriteX, TORRES_Y, //torre do chao
           canos.largura, canos.altura,
           canoChaoX, canoChaoY,
           canos.largura, canos.altura,
        );
        if (par.item) par.item.desenha();
       });
    },

    desenhaBrilhos() {
      canos.pares.forEach(par => par.item && par.item.desenhaBrilho());
    },

    //O cano ja ficou para tras do passaro? (6px de tolerancia)
    passouDoFlappyBird(par){
      return par.x + canos.largura <= globais.flappyBird.x + 6;
    },

    temColisaoComOFlappyBird(par){
      const flappyBird = globais.flappyBird;
      const chegouNoCano = flappyBird.x + flappyBird.largura - 6 >= par.x;
      if (!chegouNoCano || canos.passouDoFlappyBird(par)){
        return false;
      }

      const fimDoCanoCeu = par.y + canos.altura;
      const inicioDoCanoChao = fimDoCanoCeu + par.espaco;
      const bateuACabeca = flappyBird.y <= fimDoCanoCeu - 5;
      const bateuOPe = flappyBird.y + flappyBird.altura >= inicioDoCanoChao + 5;
      return bateuACabeca || bateuOPe;
    },

    pares:[],
    criados: 0,
    proximoItem: 2 + Math.floor(Math.random() * 4), //numero do obstaculo que tem item antes dele
    
    criaPar(x) {
      const trecho = canos.trechos.doObstaculo(canos.criados);
      const {espaco, balanco} = trecho;
      //A altura e sorteada; quem balanca tem folga para nao sair da area do jogo.
      const centro = -150 - balanco - Math.random() * (150 - 2 * balanco);
      const par = {
        x,
        y: centro,
        centro,
        espaco,
        balanco,
        passo: Math.floor(Math.random() * PASSOS_DO_BALANCO), //ponto inicial do balanco
        visual: trecho.visual === MISTURA ? sorteia([...FASES.keys()]) : trecho.visual,
      };
      const anterior = canos.pares[canos.pares.length - 1];
      if (anterior && canos.criados >= canos.proximoItem) {
        par.item = criaItem(anterior.centro, par);
        canos.proximoItem = canos.criados + 4 + Math.floor(Math.random() * 3); //um a cada 5, em media
      }
      canos.criados += 1;
      return par;
    },

    move(par) {
      par.x -= canos.velocidade;
      par.passo += 1;
      par.y = par.centro + par.balanco * Math.sin(par.passo / PASSOS_DO_BALANCO * Math.PI * 2);
    },

    atualiza() {
      //A velocidade muda aos poucos, para a fase nova nao comecar com um tranco.
      const alvo = canos.trechos.doObstaculo(globais.placar.passados).velocidade;
      const diferenca = alvo - canos.velocidade;
      canos.velocidade += Math.max(-0.002, Math.min(0.002, diferenca));

      //Os canos nascem pela distancia, entao ela e igual em qualquer velocidade.
      const ultimo = canos.pares[canos.pares.length - 1];
      if (!ultimo) {
        canos.pares.push(canos.criaPar(LARGURA));
      } else if (ultimo.x <= LARGURA) {
        //Nasce um cano antes de aparecer, para o item ja entrar na tela pronto.
        canos.pares.push(canos.criaPar(ultimo.x + canos.distancia));
      }

      for (const par of canos.pares) {
        canos.move(par);
        if (par.item) par.item.atualiza();
        if (canos.temColisaoComOFlappyBird(par)){
          console.log('Tem colisao com o cano!');
          tocaSom(som_HIT);
          mudarParaTela(Telas.QUEDA);
          return;
        }
        //Pontua uma unica vez, quando o passaro termina de passar pelo cano.
        if (!par.pontuado && canos.passouDoFlappyBird(par)){
          par.pontuado = true;
          globais.placar.pontuacao += 1;
          globais.placar.passados += 1;
          tocaSom(som_PONTO);
          //Comecou um trecho novo: mostra o nome dele por 2 segundos.
          const {passados} = globais.placar;
          if (canos.trechos.doObstaculo(passados) !== canos.trechos.doObstaculo(passados - 1)) {
            globais.placar.avisoAte = frames + 120;
          }
        }
      }

      //Remove os canos que ja sairam da tela.
      canos.pares = canos.pares.filter(par => par.x + canos.largura > 0);
    }
  }
return canos;
}

/*---------------------------------------------------------------------*/
/*-                       Funcao cria Placar                           */
/*---------------------------------------------------------------------*/
function criaPlacar() {
  const placar = {
    pontuacao: 0,
    passados: 0, //obstaculos passados, sem os pontos extras dos itens
    avisoAte: 0,
    desenha() {
      desenhaTexto(`${placar.pontuacao}`, LARGURA / 2, 50, 48, 'white');
      if (frames < placar.avisoAte) {
        const {aviso} = globais.canos.trechos.doObstaculo(placar.passados);
        const tamanho = aviso.length > 21 ? 27 : 32; //os avisos longos precisam caber
        desenhaTexto(aviso, LARGURA / 2, 468, tamanho, '#ffc107');
      }
    },
  }
  return placar;
}

/*---------------------------------------------------------------------*/
/*-                           Background                               */
/*-                         Criando Medalha                            */
/*---------------------------------------------------------------------*/
const mensagemMedalha = {
    //Ex.: "Faltam 7 para o bronze"
    textoDaProxima(pontos) {
      const proxima = mensagemMedalha.medalha
        .filter(medalha => pontos < medalha.minimo)
        .pop(); //a lista vai da maior para a menor
      if (!proxima) return 'Medalha máxima!';
      const faltam = proxima.minimo - pontos;
      return `${faltam === 1 ? 'Falta' : 'Faltam'} ${faltam} para ${proxima.nome}`;
    },
    x: 96, //centro da medalha no canvas
    y: 158,
    tamanho: 128 / ESCALA, //cada pixel da imagem vira um pixel do canvas
    medalha: [
      //quadro: posicao da medalha na imagem, em blocos de 128x128
      {minimo: 60, nome: 'o diamante', quadro: 4},
      {minimo: 40, nome: 'a platina', quadro: 3},
      {minimo: 30, nome: 'o ouro', quadro: 2},
      {minimo: 20, nome: 'a prata', quadro: 1},
      {minimo: 10, nome: 'o bronze', quadro: 0},
    ],

    desenha() {
      const conquistada = mensagemMedalha.medalha.find(
        medalha => globais.placar.pontuacao >= medalha.minimo
      );
      if (!conquistada) return; //menos de 10 pontos nao ganha medalha
      const {x, y, tamanho} = mensagemMedalha;
      contexto.drawImage(
        imagemMedalhas,
        conquistada.quadro * 128, 0, 128, 128,
        x - tamanho / 2, y - tamanho / 2, tamanho, tamanho
      );
      
    },
} 

/*---------------------------------------------------------------------*/
/*-                      Fazendo a Colisao                             */
/*---------------------------------------------------------------------*/
function fazColisao (flappyBird, chao) {
  const flappyBirdY = flappyBird.y + flappyBird.altura;
  const chaoY = chao.y;
  if (flappyBirdY >= chaoY) {
    tocaSom(som_CAIU);
    return true;
  }
  return false;
}

/*---------------------------------------------------------------------*/
/*-                    Mensagem de 'Get REady'                         */
/*---------------------------------------------------------------------*/
const mensagemGetReady = {
  desenha() {
    const meio = LARGURA / 2;
    desenhaTexto('Prepare-se!', meio, 150, 56, '#ffc107');
    desenhaTexto('Clique, toque ou', meio, 205, 28, 'white');
    desenhaTexto('aperte Espaço para voar', meio, 233, 28, 'white');
  }
}

/*---------------------------------------------------------------------*/
/*-                    Mensagem de 'Gamer Over'                         */
/*---------------------------------------------------------------------*/
const mensagemGameOver = {
  x: 47, //posicao no canvas eixo X
  y: 50, //posicao no canvas eixo y
  w: 226,
  desenha() {
    const {x, y, w} = mensagemGameOver;
    desenhaTexto('Fim de jogo', LARGURA / 2, y + 28, 52, '#ffc107');
    contexto.fillStyle = '#1c1740';
    contexto.fillRect(x, y + 44, w, 138);
    contexto.fillStyle = '#635bff';
    contexto.fillRect(x + 3, y + 47, w - 6, 132);
    contexto.fillStyle = '#f3ecff';
    contexto.fillRect(x + 7, y + 51, w - 14, 124);
    contexto.fillStyle = '#d5cbf0'; //lugar da medalha
    contexto.beginPath();
    contexto.arc(x + 49, y + 108, 22, 0, Math.PI * 2);
    contexto.fill();
    contexto.font = '20px "VT323", monospace';
    contexto.fillStyle = '#4038c8';
    contexto.textAlign = 'center';
    contexto.fillText('MEDALHA', x + 49, y + 74);
    contexto.fillText(
      mensagemMedalha.textoDaProxima(globais.placar.pontuacao),
      LARGURA / 2, y + 168
    );
    contexto.textAlign = 'right';
    contexto.fillText('PONTOS', x + 204, y + 74);
    contexto.fillText('RECORDE', x + 204, y + 118);
  }
}

/*---------------------------------------------------------------------*/
/*-                       Textos e Botoes                              */
/*---------------------------------------------------------------------*/
function desenhaTexto(texto, x, y, tamanho, cor, alinhamento = 'center') {
  contexto.font = `${tamanho}px "VT323", monospace`;
  contexto.textAlign = alinhamento;
  contexto.lineJoin = 'round';
  contexto.lineWidth = Math.max(4, tamanho / 9);
  contexto.strokeStyle = '#1c1740';
  contexto.strokeText(texto, x, y);
  contexto.fillStyle = cor;
  contexto.fillText(texto, x, y);
}

function criaBotao({x, y, w, h, texto, cor, acao, invisivel}) {
  return {
    contem(ponto) {
      return ponto.x >= x && ponto.x <= x + w && ponto.y >= y && ponto.y <= y + h;
    },
    acao,
    desenha() {
      if (invisivel) return; //o desenho ja vem na sprite
      contexto.fillStyle = '#1c1740';
      contexto.fillRect(x, y, w, h);
      contexto.fillStyle = 'white';
      contexto.fillRect(x + 3, y + 3, w - 6, h - 6);
      contexto.fillStyle = cor;
      contexto.fillRect(x + 5, y + 5, w - 10, h - 10);
      contexto.font = `${h - 12}px "VT323", monospace`;
      contexto.textAlign = 'center';
      contexto.textBaseline = 'middle';
      contexto.fillStyle = 'white';
      contexto.fillText(texto(), x + w / 2, y + h / 2 + 1);
      contexto.textBaseline = 'alphabetic';
    },
  };
}

//Os botoes - e + e as dez barrinhas clicaveis de um volume.
function criaBotoesDeVolume(y, leVolume, muda) {
  return [
    criaBotao({
      x: 30, y, w: 40, h: 40, cor: '#e8364f',
      texto: () => '-',
      acao: () => muda(leVolume() - 1),
    }),
    criaBotao({
      x: 250, y, w: 40, h: 40, cor: '#e8364f',
      texto: () => '+',
      acao: () => muda(leVolume() + 1),
    }),
    ...Array.from({length: 10}, (_, i) => criaBotao({
      x: 80 + i * 16, y, w: 15, h: 40,
      invisivel: true,
      acao: () => muda(i + 1),
    })),
  ];
}

function desenhaBarrasDeVolume(y, valor) {
  const base = y + 40;
  for (let i = 0; i < 10; i++) {
    const altura = 13 + i * 3;
    const x = 81 + i * 16;
    contexto.fillStyle = '#1c1740';
    contexto.fillRect(x, base - altura, 14, altura);
    contexto.fillStyle = somLigado && i < valor ? '#ffc107' : '#cfd8dc';
    contexto.fillRect(x + 2, base + 2 - altura, 10, altura - 4);
  }
}

const globais = {};

/*---------------------------------------------------------------------*/
/*-                       Criando as Telas                             */
/*---------------------------------------------------------------------*/
let telaAtiva = {};

/*---------------------------------------------------------------------*/
/*-                    Funcao para mudar tela                          */
/*---------------------------------------------------------------------*/
function mudarParaTela(novaTela){
  telaAtiva = novaTela;

  if(telaAtiva.inicializa) { 
      telaAtiva.inicializa();
    
  }
} 

/*---------------------------------------------------------------------*/
/*-                        Tela Inicio                                 */
/*---------------------------------------------------------------------*/
const Telas = {
  MENU: {
    inicializa() {
      globais.flappyBird = criaFlappyBird();
      globais.flappyBird.x = (LARGURA - globais.flappyBird.largura) / 2;
      globais.chao = criaChao();
    },
    botoes: [
      criaBotao({
        x: 80, y: 215, w: 160, h: 44, cor: '#e8364f',
        texto: () => 'JOGAR',
        acao: () => mudarParaTela(Telas.INICIO),
      }),
      criaBotao({
        x: 80, y: 269, w: 160, h: 36, cor: '#2a65a5',
        texto: () => 'CONFIGURAÇÕES',
        acao: () => mudarParaTela(Telas.CONFIGURACOES),
      }),
    ],
    desenha() {
      planoDeFundo.desenha();
      globais.chao.desenha();
      desenhaTexto('Voa, Nerd!', LARGURA / 2, 95, 68, '#ffc107');
      globais.flappyBird.desenha();
      desenhaTexto(`Recorde: ${recorde}`, LARGURA / 2, 195, 30, 'white');
      Telas.MENU.botoes.forEach(botao => botao.desenha());
    },
    tecla() {
      mudarParaTela(Telas.INICIO);
    },
    atualiza() {
      planoDeFundo.atualiza();
      globais.chao.atualiza();
      globais.flappyBird.atualizaOFrameAtual();
      globais.flappyBird.y = 128 + Math.sin(frames / 15) * 5; //flutuando
    }
  },
  CONFIGURACOES: {
    botoes: [
      ...criaBotoesDeVolume(112, () => volume, mudaVolume),
      ...criaBotoesDeVolume(197, () => volumeMusica, mudaVolumeMusica),
      criaBotao({
        x: 90, y: 253, w: 140, h: 36, cor: '#2a65a5',
        texto: () => somLigado ? 'SOM: LIGADO' : 'SOM: DESLIGADO',
        acao: alternaSom,
      }),
      criaBotao({
        x: 90, y: 298, w: 140, h: 44, cor: '#e8364f',
        texto: () => 'VOLTAR',
        acao: () => mudarParaTela(Telas.MENU),
      }),
    ],
    desenha() {
      planoDeFundo.desenha();
      globais.chao.desenha();
      desenhaTexto('Configurações', LARGURA / 2, 58, 48, '#ffc107');
      desenhaTexto(`Efeitos: ${volume * 10}%`, LARGURA / 2, 100, 28, 'white');
      desenhaBarrasDeVolume(112, volume);
      desenhaTexto(`Música: ${volumeMusica * 10}%`, LARGURA / 2, 185, 28, 'white');
      desenhaBarrasDeVolume(197, volumeMusica);
      Telas.CONFIGURACOES.botoes.forEach(botao => botao.desenha());
    },
    tecla() {
      mudarParaTela(Telas.MENU);
    },
    teclas: {
      ArrowLeft: () => mudaVolume(volume - 1),
      ArrowRight: () => mudaVolume(volume + 1),
      ArrowDown: () => mudaVolumeMusica(volumeMusica - 1),
      ArrowUp: () => mudaVolumeMusica(volumeMusica + 1),
      Escape: () => mudarParaTela(Telas.MENU),
    },
    atualiza() {
      planoDeFundo.atualiza();
      globais.chao.atualiza();
    }
  },
  INICIO:{
    inicializa() {
      globais.flappyBird = criaFlappyBird();
      globais.chao = criaChao();
      globais.canos = criaCanos();
      globais.placar = criaPlacar();
    },
    desenha() {
      planoDeFundo.desenha(); /*Desenhado o plano de fundo*/
      //globais.canos.desenha();
      globais.chao.desenha();/*Desenhado o Chao*/
      globais.flappyBird.desenha(); /*Desenhado o Passaro*/
      mensagemGetReady.desenha();
      
    },
    click(){
      mudarParaTela(Telas.JOGO);
    },
    atualiza() {
      planoDeFundo.atualiza();
      globais.chao.atualiza();
      globais.flappyBird.atualizaOFrameAtual();
      //globais.canos.atualiza();
    }
  }
};

/*---------------------------------------------------------------------*/
/*-                        Tela de Jogos                               */
/*---------------------------------------------------------------------*/
Telas.JOGO = {
  inicializa(){
    globais.placar = criaPlacar();
  },
  
  botoes: [
    criaBotao({
      x: 280, y: 8, w: 32, h: 32, cor: '#2a65a5',
      texto: () => 'II',
      acao: () => mudarParaTela(Telas.PAUSA),
    }),
  ],
  desenhaCena() {
    planoDeFundo.desenha(); /*Desenhado o plano de fundo*/
    globais.canos.desenha();
    globais.chao.desenha();/*Desenhado o Chao*/
    globais.flappyBird.desenha(); /*Desenhado o Passaro*/
    globais.canos.desenhaBrilhos();
    globais.placar.desenha();
  },
  desenha() {
    Telas.JOGO.desenhaCena();
    Telas.JOGO.botoes.forEach(botao => botao.desenha());
  },
  teclas: {
    KeyP: () => mudarParaTela(Telas.PAUSA),
    Escape: () => mudarParaTela(Telas.PAUSA),
  },
  /*movimento de pular do Bird*/
  click(){
    globais.flappyBird.pula();
  },
  atualiza(){
    planoDeFundo.atualiza();
    globais.chao.atualiza();
    globais.flappyBird.atualizaOFrameAtual();
    globais.flappyBird.atualiza();
    if (telaAtiva !== Telas.JOGO) return; //Bateu no chao, a partida acabou.
    globais.canos.atualiza();
  }
};

/*---------------------------------------------------------------------*/
/*-                         Tela de Pausa                              */
/*---------------------------------------------------------------------*/
Telas.PAUSA = {
  botoes: [
    criaBotao({
      x: 80, y: 215, w: 160, h: 44, cor: '#e8364f',
      texto: () => 'CONTINUAR',
      acao: () => mudarParaTela(Telas.CONTAGEM),
    }),
    criaBotao({
      x: 100, y: 269, w: 120, h: 34, cor: '#2a65a5',
      texto: () => 'MENU',
      acao: () => {
        salvaRecorde(); //sair no meio da partida nao perde o recorde
        mudarParaTela(Telas.MENU);
      },
    }),
  ],
  desenha() {
    Telas.JOGO.desenhaCena();
    contexto.fillStyle = 'rgba(28, 23, 64, 0.55)';
    contexto.fillRect(0, 0, LARGURA, ALTURA);
    desenhaTexto('Pausa', LARGURA / 2, 170, 64, '#ffc107');
    Telas.PAUSA.botoes.forEach(botao => botao.desenha());
  },
  tecla() {
    mudarParaTela(Telas.CONTAGEM);
  },
  teclas: {
    KeyP: () => mudarParaTela(Telas.CONTAGEM),
    Escape: () => mudarParaTela(Telas.CONTAGEM),
  },
  atualiza() {
    globais.placar.avisoAte += 1; //o aviso da fase espera a partida voltar
  }
};

/*---------------------------------------------------------------------*/
/*-          Contagem 3, 2, 1 antes de a partida voltar                */
/*---------------------------------------------------------------------*/
const PASSOS_POR_NUMERO = 36; //0,6 segundo
Telas.CONTAGEM = {
  inicializa() {
    Telas.CONTAGEM.restante = PASSOS_POR_NUMERO * 3;
  },
  desenha() {
    Telas.JOGO.desenhaCena();
    const numero = Math.ceil(Telas.CONTAGEM.restante / PASSOS_POR_NUMERO);
    desenhaTexto(`${Math.max(1, numero)}`, LARGURA / 2, 200, 110, '#ffc107');
  },
  click() {}, //so volta quando a contagem acabar
  teclas: {
    KeyP: () => mudarParaTela(Telas.PAUSA),
    Escape: () => mudarParaTela(Telas.PAUSA),
  },
  atualiza() {
    globais.placar.avisoAte += 1;
    Telas.CONTAGEM.restante -= 1;
    //Sem mudarParaTela, que comecaria uma partida nova e zeraria os pontos.
    if (Telas.CONTAGEM.restante <= 0) telaAtiva = Telas.JOGO;
  }
};

//Pausa sozinho ao trocar de aba ou de janela.
function pausaSozinho() {
  if (telaAtiva === Telas.JOGO || telaAtiva === Telas.CONTAGEM) {
    mudarParaTela(Telas.PAUSA);
  }
}
window.addEventListener("blur", pausaSozinho);
document.addEventListener("visibilitychange", function() {
  if (!document.hidden) return;
  pausaSozinho();
  musica.silencia(); //o jogo para de rodar com a aba escondida
});

/*---------------------------------------------------------------------*/
/*-       Queda: a coruja cai tonta ate o chao antes do Fim de jogo    */
/*---------------------------------------------------------------------*/
Telas.QUEDA = {
  tranco: 2.5, //pulinho para cima ao bater na torre
  gravidade: 0.3, //um pouco maior que a do voo, para nao demorar
  esperaNoChao: 25, //passos parada no chao

  inicializa() {
    const flappyBird = globais.flappyBird;
    flappyBird.bateuEm = frames;
    flappyBird.velocidade = -Telas.QUEDA.tranco;
    Telas.QUEDA.noChao = 0;
    //Quem bateu direto no chao nao cai de novo.
    if (flappyBird.y >= Telas.QUEDA.alturaDoChao()) Telas.QUEDA.pousa();
  },
  alturaDoChao() {
    return globais.chao.y - globais.flappyBird.altura;
  },
  pousa() {
    globais.flappyBird.y = Telas.QUEDA.alturaDoChao();
    globais.flappyBird.velocidade = 0;
    Telas.QUEDA.noChao = 1;
  },
  desenha() {
    Telas.JOGO.desenhaCena();
  },
  click() {}, //os toques nao pulam mais
  atualiza() {
    //So a coruja se move: o cenario e as torres param na batida.
    const flappyBird = globais.flappyBird;
    if (Telas.QUEDA.noChao > 0) {
      Telas.QUEDA.noChao += 1;
      if (Telas.QUEDA.noChao > Telas.QUEDA.esperaNoChao) mudarParaTela(Telas.GAMER_OVER);
      return;
    }
    flappyBird.velocidade += Telas.QUEDA.gravidade;
    flappyBird.y += flappyBird.velocidade;
    if (flappyBird.y >= Telas.QUEDA.alturaDoChao()) {
      tocaSom(som_CAIU);
      Telas.QUEDA.pousa();
    }
  }
};

/*---------------------------------------------------------------------*/
/*-                       Tela de Gamer Over                           */
/*---------------------------------------------------------------------*/
Telas.GAMER_OVER = {
  inicializa() {
    Telas.GAMER_OVER.inicio = frames;
    salvaRecorde();
  },
  botoes: [
    criaBotao({
      x: 80, y: 242, w: 160, h: 40, cor: '#e8364f',
      texto: () => 'JOGAR DE NOVO',
      acao: () => mudarParaTela(Telas.INICIO),
    }),
    criaBotao({
      x: 100, y: 290, w: 120, h: 34,
      cor: '#2a65a5',
      texto: () => 'MENU',
      acao: () => mudarParaTela(Telas.MENU),
    }),
  ],
  desenha() {
    planoDeFundo.desenha();
    globais.canos.desenha();
    globais.chao.desenha();
    mensagemGameOver.desenha();
    globais.flappyBird.desenha(); //na frente do quadro, para a tontura aparecer
    mensagemMedalha.desenha();
    const direita = mensagemGameOver.x + 204;
    desenhaTexto(`${globais.placar.pontuacao}`, direita, 148, 28, 'white', 'right');
    desenhaTexto(`${recorde}`, direita, 192, 28, 'white', 'right');
    Telas.GAMER_OVER.botoes.forEach(botao => botao.desenha());
  },
  tecla() {
    //Meio segundo de espera, para quem ainda estava apertando para pular.
    if (frames - Telas.GAMER_OVER.inicio >= 30) {
      mudarParaTela(Telas.INICIO);
    }
  },
  atualiza() {
  }

}

/*---------------------------------------------------------------------*/
/*-       Criando uma funcao para gerar um loop continuo               */
/*-            que irar desenhar sem para a imagem.                    */
/*---------------------------------------------------------------------*/

//O jogo sempre avanca 60 passos por segundo, qualquer que seja a taxa do monitor.
const PASSO_MS = 1000 / 60;
const ATRASO_MAXIMO_MS = 100; //evita um salto ao voltar de outra aba
let ultimoTempo = null;
let tempoAcumulado = 0;

function loop(tempoAtual) {
  let decorrido = ultimoTempo === null ? PASSO_MS : tempoAtual - ultimoTempo;
  ultimoTempo = tempoAtual;

  //Em monitores de 60Hz o tempo oscila um pouco; arredondar evita tremidas.
  if (Math.abs(decorrido - PASSO_MS) < 1.5) {
    decorrido = PASSO_MS;
  }
  tempoAcumulado += Math.min(decorrido, ATRASO_MAXIMO_MS);

  //A folga de 0.001 compensa o arredondamento das somas.
  while (tempoAcumulado >= PASSO_MS - 0.001) {
    telaAtiva.atualiza();
    musica.atualiza();
    frames = frames+1; //atualizando os frames
    tempoAcumulado -= PASSO_MS;
  }
  telaAtiva.desenha();

  requestAnimationFrame(loop);
}

/*--------------------------------------------------------------------
                        Descobrindo onde o usuario
                        Esta clikc na tela
--------------------------------------------------------------------*/
function pontoNoCanvas(evento) {
  const area = canvas.getBoundingClientRect();
  return {
    x: (evento.clientX - area.left) * LARGURA / area.width,
    y: (evento.clientY - area.top) * ALTURA / area.height,
  };
}

function botaoNoPonto(evento) {
  const ponto = pontoNoCanvas(evento);
  return (telaAtiva.botoes || []).find(botao => botao.contem(ponto));
}

window.addEventListener("click", function(evento) {
  //O botao vem primeiro; fora dele, so algumas telas respondem ao clique.
  const botao = botaoNoPonto(evento);
  if (botao) {
    botao.acao();
  } else if (telaAtiva.click) {
    telaAtiva.click();
  }
});

window.addEventListener("mousemove", function(evento) {
  canvas.style.cursor = botaoNoPonto(evento) ? 'pointer' : 'default';
});

/*--------------------------------------------------------------------
        Teclado: Espaco, seta para cima ou Enter jogam; M liga o som.
        P ou Esc pausam a partida.
        Nas configuracoes, setas para os lados mudam os efeitos,
        para cima e para baixo mudam a musica, e Esc volta.
--------------------------------------------------------------------*/
window.addEventListener("keydown", function(evento) {
  if (evento.ctrlKey || evento.altKey || evento.metaKey) return;
  if (evento.code === 'KeyM' && !evento.repeat) {
    alternaSom();
    return;
  }
  const teclaDaTela = telaAtiva.teclas && telaAtiva.teclas[evento.code];
  if (teclaDaTela) {
    evento.preventDefault();
    //Segurar a tecla so vale para as setas do volume.
    if (evento.repeat && !evento.code.startsWith('Arrow')) return;
    teclaDaTela();
    return;
  }
  if (!['Space', 'ArrowUp', 'Enter'].includes(evento.code)) return;
  evento.preventDefault(); //nao rola a pagina
  if (evento.repeat) return; //segurar a tecla nao conta como varios pulos
  (telaAtiva.tecla || telaAtiva.click)();
});

//Depois dos outros eventos, para ja valer a tela nova.
window.addEventListener("click", musica.libera);
window.addEventListener("keydown", musica.libera);

/*--------------------------------------------------------------------
                        Inicio da Tela e Loop
--------------------------------------------------------------------*/
mudarParaTela(Telas.MENU);

requestAnimationFrame(loop);