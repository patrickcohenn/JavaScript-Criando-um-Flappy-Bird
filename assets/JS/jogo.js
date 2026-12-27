console.log('[Patrick Cohenn] Flappy Bird'); //Mostrar o que esta acontecendo e mostra que iniciou.
console.log ('Siga @xnerdbrasil');


/*---------------------------------------------------------------------*/
/*-                     Criando efeito sonoro                          */
/*---------------------------------------------------------------------*/
const som_HIT =new Audio();
const som_PULO = new Audio();
const som_CAIU = new Audio();
const som_PONTO = new Audio();

som_HIT.src = './assets/lib/efeitos/hit.wav'     //som de hit
som_PULO.src = './assets/lib/efeitos/pulo.wav'   //som de Pulo
som_CAIU.src = './assets/lib/efeitos/caiu.wav'   //Som Caiu
som_PONTO.src = './assets/lib/efeitos/ponto.wav' //Som de ponto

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

let recorde = Number(leDado('flappy-recorde')) || 0;
let somLigado = leDado('flappy-som') !== 'desligado';

function alternaSom() {
  somLigado = !somLigado;
  salvaDado('flappy-som', somLigado ? 'ligado' : 'desligado');
}

//Volume de 0 a 10
const VOLUME_PADRAO = 7;
const volumeSalvo = parseInt(leDado('flappy-volume'), 10);
let volume = volumeSalvo >= 0 && volumeSalvo <= 10 ? volumeSalvo : VOLUME_PADRAO;

function mudaVolume(novoVolume) {
  volume = Math.min(10, Math.max(0, novoVolume));
  salvaDado('flappy-volume', volume);
  if (!somLigado) alternaSom(); //quem mexe no volume quer ouvir o jogo
  tocaSom(som_PONTO); //amostra do volume escolhido
}

function tocaSom(som) {
  if (!somLigado) return;
  som.volume = volume / 10;
  som.currentTime = 0;
  som.play().catch(() => {}); //o navegador pode bloquear o som
}



/*---------------------------------------------------------------------*/
/*-                          Criando Sprites                           */
/*---------------------------------------------------------------------*/
const sprites = new Image();
sprites.src= './assets/lib/img/sprites.png';

const cenario = new Image();
cenario.src = './assets/lib/img/cenario.jpg';

/*---------------------------------------------------------------------*/
/*-            Craindo Varaiavel para calcuçar frame                   */
/*---------------------------------------------------------------------*/
let frames = 0;


/*---------------------------------------------------------------------*/
/*-                         Definindo Canvas                           */
/*---------------------------------------------------------------------*/
const canvas = document.querySelector('canvas');  //Selecionando a Tag do Canvas.
const contexto = canvas.getContext('2d'); // Definido jogo como 2D.

/*---------------------------------------------------------------------*/
/*-                           Background                               */
/*-                         Criando Fundo                              */
/*---------------------------------------------------------------------*/
const planoDeFundo = {
  x: 0, //(posicao no canvas)
  velocidade: 0.25, //bem mais lento que os canos, para dar profundidade
  atualiza() {
    if (!cenario.naturalWidth) return;
    planoDeFundo.x = (planoDeFundo.x - planoDeFundo.velocidade) % cenario.naturalWidth;
  },
  desenha() {
    contexto.fillStyle = '#58b7e5';
    contexto.fillRect(0, 0, canvas.width, canvas.height);
    if (!cenario.naturalWidth) return; //imagem ainda nao carregou

    //A imagem e espelhada, entao as pontas se encaixam ao repetir.
    const x = Math.floor(planoDeFundo.x);
    contexto.drawImage(cenario, x, 0);
    contexto.drawImage(cenario, x + cenario.naturalWidth, 0);
  }
}

/*---------------------------------------------------------------------*/
/*-                         Criando o Chao                             */
/*---------------------------------------------------------------------*/
function criaChao() {
  const chao = {
    spriteX: 0, //(pronto inicial da imagem na PNGno exio X)
    spriteY: 610, //(pronto inicial da imagem na PNGno exio Y)
    largura: 224,
    altura: 112,
    x: 0, //(posicao no canvas)
    y: canvas.height-112, //(posicao no canvas)
    
    atualiza() {//funcao que cira movimento no chao.
      //console.log('vai chao!!');
      const movimentoDoCao = 1;
      const repeteEm = chao.largura/2; //determinado um fim para reiniar o chao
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
    }
  }
  return chao;
}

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
    x: 10, //(posicao no canvas)
    y: 60, //(posicao no canvas)
    pulo: 4.8,
    gravidade: 0.19,//Gravidade do jogo (Faz o passaro cair)
    velocidade: 0,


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
        mudarParaTela(Telas.GAMER_OVER);
        return;
      }
      flappyBird.velocidade = flappyBird.velocidade + flappyBird.gravidade; // Fazendo o passaro cair cada vez mais rapido.
      flappyBird.y = flappyBird.y + flappyBird.velocidade; //Criando movimento de queda do Bird
    },
    
    movimentos: [ //Criando os spirtes da asa batando.
      {spriteX: 0, spriteY: 0},//acima
      {spriteX: 0, spriteY: 26},//meio
      {spriteX: 0, spriteY: 52},//baixo
    ],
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
      const {spriteX, spriteY} = flappyBird.movimentos[flappyBird.frameAtual];
      //Utilizando o maximo de parametros convorme os parametros.
      contexto.drawImage(
        sprites,/*image,*/
        spriteX, spriteY,
        //flappyBird.spriteX, flappyBird.spriteY,/*sx, sy, Sprite x e Y (Coordenada onde esta o passaro na imagem).*/
        flappyBird.largura, flappyBird.altura,/*sWidth, sHeight,(Tamanho do recorte na Sprite )*/
        flappyBird.x, flappyBird.y,/*dx, dy, (Onde vamos densenha no Canvas)*/
        flappyBird.largura, flappyBird.altura/*dWidth, dHeight (Tamanho do Bird)*/
      );
    }
  }
  return flappyBird;
}

/*---------------------------------------------------------------------*/
/*-                       Funcao cria cano                             */
/*---------------------------------------------------------------------*/
function criaCanos() {
  const canos = {
      largura: 52,
      altura: 400,
      chao: {
        spriteX: 0,
        spriteY: 169,
      },
     ceu: {
        spriteX: 52,
        spriteY: 169,
      },
     espaco: 90, //abertura entre o cano do ceu e o do chao
     desenha(){
       canos.pares.forEach(function(par){
        const yRandom = par.y;
        //Desenho do Cano Ceu
        const canoCeuX = par.x;
        const canoCeuY = yRandom;
        
        contexto.drawImage(
           sprites,
           canos.ceu.spriteX, canos.ceu.spriteY,
           canos.largura, canos.altura,
           canoCeuX, canoCeuY,
           canos.largura, canos.altura,
         )

         //Desenho Cano Chao
        const canoChaoX = par.x;
        const canoChaoY = canos.altura + canos.espaco + yRandom;
        contexto.drawImage(
           sprites,
           canos.chao.spriteX, canos.chao.spriteY,
           canos.largura, canos.altura,
           canoChaoX, canoChaoY,
           canos.largura, canos.altura,
        );
       });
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
      const inicioDoCanoChao = fimDoCanoCeu + canos.espaco;
      const bateuACabeca = flappyBird.y <= fimDoCanoCeu - 5;
      const bateuOPe = flappyBird.y + flappyBird.altura >= inicioDoCanoChao + 5;
      return bateuACabeca || bateuOPe;
    },

    pares:[],
    
    atualiza() {
      const passou100Frames = frames % 100 === 0;
      if (passou100Frames){
        //console.log('Desenha canos!');
        //Deixando a variacao dos canos aleatorio.
        canos.pares.push({
          //Iniclizando o cano no inico da tela
          x: canvas.width,
          y: -150 * (Math.random() + 1),
        });
      }

      for (const par of canos.pares) {
        par.x = par.x - 2;
        if (canos.temColisaoComOFlappyBird(par)){
          console.log('Tem colisao com o cano!');
          tocaSom(som_HIT);
          mudarParaTela(Telas.GAMER_OVER);
          return;
        }
        //Pontua uma unica vez, quando o passaro termina de passar pelo cano.
        if (!par.pontuado && canos.passouDoFlappyBird(par)){
          par.pontuado = true;
          globais.placar.pontuacao += 1;
          tocaSom(som_PONTO);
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
    desenha() {
      desenhaTexto(`${placar.pontuacao}`, canvas.width / 2, 50, 48, 'white');
    },
  }
  return placar;
}

/*---------------------------------------------------------------------*/
/*-                           Background                               */
/*-                         Criando Medalha                            */
/*---------------------------------------------------------------------*/
const mensagemMedalha = {
    w: 44,
    h: 44,
    x: (((canvas.width/2) - 226/2) +27), //posicao no canvas eixo X
    y: 136,//posicao no canvas eixo y
    medalha: [
      {minimo: 40, sX: 0,  sY: 78},//platina
      {minimo: 30, sX: 0,  sY: 124},//ouro
      {minimo: 20, sX: 48, sY: 78},//prata
      {minimo: 10, sX: 48, sY: 124}//bronze
    ],

    desenha() {
      const conquistada = mensagemMedalha.medalha.find(
        medalha => globais.placar.pontuacao >= medalha.minimo
      );
      if (!conquistada) return; //menos de 10 pontos nao ganha medalha
      const {sX, sY} = conquistada;
      contexto.drawImage (
        sprites,
        sX, sY,
        mensagemMedalha.w, mensagemMedalha.h,
        mensagemMedalha.x, mensagemMedalha.y,
        mensagemMedalha.w, mensagemMedalha.h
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
  sX: 134,
  sY: 0,
  w: 174,
  h: 152,
  x: ((canvas.width/2) - 174/2),//posicao no canvas eixo X
  y: 50,//posicao no canvas eixo y
  desenha() {
    contexto.drawImage (
      sprites,
      mensagemGetReady.sX, mensagemGetReady.sY,
      mensagemGetReady.w, mensagemGetReady.h,
      mensagemGetReady.x, mensagemGetReady.y,
      mensagemGetReady.w, mensagemGetReady.h
    );
  }
}

/*---------------------------------------------------------------------*/
/*-                    Mensagem de 'Gamer Over'                         */
/*---------------------------------------------------------------------*/
const mensagemGameOver = {
  sX: 134,
  sY: 153,
  w: 226,
  h: 200,
  x: ((canvas.width/2) - 226/2), //posicao no canvas eixo X
  y: 50,//posicao no canvas eixo y
  desenha() {
    contexto.drawImage (
      sprites,
      mensagemGameOver.sX, mensagemGameOver.sY,
      mensagemGameOver.w, mensagemGameOver.h,
      mensagemGameOver.x, mensagemGameOver.y,
      mensagemGameOver.w, mensagemGameOver.h
    );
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
  contexto.strokeStyle = '#543847';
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
      contexto.fillStyle = '#543847';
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
      globais.flappyBird.x = (canvas.width - globais.flappyBird.largura) / 2;
      globais.chao = criaChao();
    },
    botoes: [
      criaBotao({
        x: 80, y: 215, w: 160, h: 44, cor: '#e54d00',
        texto: () => 'JOGAR',
        acao: () => mudarParaTela(Telas.INICIO),
      }),
      criaBotao({
        x: 80, y: 269, w: 160, h: 36, cor: '#4c9a2a',
        texto: () => 'CONFIGURAÇÕES',
        acao: () => mudarParaTela(Telas.CONFIGURACOES),
      }),
    ],
    desenha() {
      planoDeFundo.desenha();
      globais.chao.desenha();
      desenhaTexto('Flappy Bird', canvas.width / 2, 95, 64, '#fca311');
      globais.flappyBird.desenha();
      desenhaTexto(`Recorde: ${recorde}`, canvas.width / 2, 195, 30, 'white');
      Telas.MENU.botoes.forEach(botao => botao.desenha());
    },
    tecla() {
      mudarParaTela(Telas.INICIO);
    },
    atualiza() {
      planoDeFundo.atualiza();
      globais.chao.atualiza();
      globais.flappyBird.atualizaOFrameAtual();
      globais.flappyBird.y = 125 + Math.sin(frames / 15) * 5; //flutuando
    }
  },
  CONFIGURACOES: {
    botoes: [
      criaBotao({
        x: 30, y: 163, w: 40, h: 40, cor: '#e54d00',
        texto: () => '-',
        acao: () => mudaVolume(volume - 1),
      }),
      criaBotao({
        x: 250, y: 163, w: 40, h: 40, cor: '#e54d00',
        texto: () => '+',
        acao: () => mudaVolume(volume + 1),
      }),
      criaBotao({
        x: 90, y: 222, w: 140, h: 36, cor: '#4c9a2a',
        texto: () => somLigado ? 'SOM: LIGADO' : 'SOM: DESLIGADO',
        acao: alternaSom,
      }),
      criaBotao({
        x: 90, y: 270, w: 140, h: 44, cor: '#e54d00',
        texto: () => 'VOLTAR',
        acao: () => mudarParaTela(Telas.MENU),
      }),
      //Cada barrinha do volume tambem pode ser clicada.
      ...Array.from({length: 10}, (_, i) => criaBotao({
        x: 80 + i * 16, y: 163, w: 15, h: 40,
        invisivel: true,
        acao: () => mudaVolume(i + 1),
      })),
    ],
    desenha() {
      planoDeFundo.desenha();
      globais.chao.desenha();
      desenhaTexto('Configurações', canvas.width / 2, 85, 48, '#fca311');
      desenhaTexto(`Volume: ${volume * 10}%`, canvas.width / 2, 145, 30, 'white');
      for (let i = 0; i < 10; i++) {
        const altura = 13 + i * 3;
        const x = 81 + i * 16;
        contexto.fillStyle = '#543847';
        contexto.fillRect(x, 203 - altura, 14, altura);
        contexto.fillStyle = somLigado && i < volume ? '#fca311' : '#cfd8dc';
        contexto.fillRect(x + 2, 205 - altura, 10, altura - 4);
      }
      Telas.CONFIGURACOES.botoes.forEach(botao => botao.desenha());
    },
    tecla() {
      mudarParaTela(Telas.MENU);
    },
    teclas: {
      ArrowLeft: () => mudaVolume(volume - 1),
      ArrowRight: () => mudaVolume(volume + 1),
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
  
  desenha() {
    
    planoDeFundo.desenha(); /*Desenhado o plano de fundo*/
    globais.canos.desenha();
    globais.chao.desenha();/*Desenhado o Chao*/
    globais.flappyBird.desenha(); /*Desenhado o Passaro*/
    globais.placar.desenha();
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
/*-                       Tela de Gamer Over                           */
/*---------------------------------------------------------------------*/
Telas.GAMER_OVER = {
  inicializa() {
    Telas.GAMER_OVER.inicio = frames;
    if (globais.placar.pontuacao > recorde) {
      recorde = globais.placar.pontuacao;
      salvaDado('flappy-recorde', recorde);
    }
  },
  botoes: [
    //O botao START ja vem desenhado junto da mensagem de Game Over.
    criaBotao({
      x: mensagemGameOver.x + 72, y: mensagemGameOver.y + 172, w: 82, h: 28,
      invisivel: true,
      acao: () => mudarParaTela(Telas.INICIO),
    }),
    criaBotao({
      x: mensagemGameOver.x + 72, y: mensagemGameOver.y + 206, w: 82, h: 28,
      cor: '#4c9a2a',
      texto: () => 'MENU',
      acao: () => mudarParaTela(Telas.MENU),
    }),
  ],
  desenha() {
    planoDeFundo.desenha();
    globais.canos.desenha();
    globais.chao.desenha();
    globais.flappyBird.desenha();
    mensagemGameOver.desenha();
    mensagemMedalha.desenha();
    const direita = mensagemGameOver.x + 204;
    desenhaTexto(`${globais.placar.pontuacao}`, direita, 141, 26, 'white', 'right');
    desenhaTexto(`${recorde}`, direita, 183, 26, 'white', 'right');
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
    x: (evento.clientX - area.left) * canvas.width / area.width,
    y: (evento.clientY - area.top) * canvas.height / area.height,
  };
}

function botaoNoPonto(evento) {
  const ponto = pontoNoCanvas(evento);
  return (telaAtiva.botoes || []).find(botao => botao.contem(ponto));
}

window.addEventListener("click", function(evento) {
  //Telas com botoes so respondem nos botoes; nas outras vale a pagina toda.
  if (telaAtiva.botoes) {
    const botao = botaoNoPonto(evento);
    if (botao) botao.acao();
  } else {
    telaAtiva.click();
  }
});

window.addEventListener("mousemove", function(evento) {
  canvas.style.cursor = botaoNoPonto(evento) ? 'pointer' : 'default';
});

/*--------------------------------------------------------------------
        Teclado: Espaco, seta para cima ou Enter jogam; M liga o som.
        Nas configuracoes, setas para os lados mudam o volume e Esc volta.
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
    teclaDaTela();
    return;
  }
  if (!['Space', 'ArrowUp', 'Enter'].includes(evento.code)) return;
  evento.preventDefault(); //nao rola a pagina
  if (evento.repeat) return; //segurar a tecla nao conta como varios pulos
  (telaAtiva.tecla || telaAtiva.click)();
});

/*--------------------------------------------------------------------
                        Inicio da Tela e Loop
--------------------------------------------------------------------*/
mudarParaTela(Telas.MENU);

requestAnimationFrame(loop);