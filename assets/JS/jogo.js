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
/*-                          Criando Sprites                           */
/*---------------------------------------------------------------------*/
const sprites = new Image();
sprites.src= './assets/lib/img/sprites.png';

/*---------------------------------------------------------------------*/
/*-            Craindo Varaiavel para calcuçar frame                   */
/*---------------------------------------------------------------------*/
let frames = 0;


/*---------------------------------------------------------------------*/
/*-                         Definindo Canvas                           */
/*---------------------------------------------------------------------*/
const canvas = document.querySelector('canvas');  //Selecionando a Tag do Canvas.
const contexto = canvas.getContext('2d'); // Definido jogo como 2D.

function test(){
  contexto.drawImage(
    sprites, 161, 117, 33, 24, 10, 50, 34, 24)
}

/*---------------------------------------------------------------------*/
/*-                           Background                               */
/*-                         Criando Fundo                              */
/*---------------------------------------------------------------------*/
const planoDeFundo = {
  spriteX: 390, //(pronto inicial da imagem na PNG no exio X)
  spriteY: 0, //(pronto inicial da imagem na PNG no exio Y)
  largura: 276,
  altura: 204,
  x: 0, //(posicao no canvas)
  y: canvas.height - 204, //(posicao no canvas)
  desenha() {
    contexto.fillStyle = '#70c5ce';
    contexto.fillRect(0, 0, canvas.width, canvas.height);

    contexto.drawImage(
      sprites,
      planoDeFundo.spriteX, planoDeFundo.spriteY,
      planoDeFundo.largura, planoDeFundo.altura,
      planoDeFundo.x, planoDeFundo.y,
      planoDeFundo.largura, planoDeFundo.altura
    );

    //Duplicando fundo
    contexto.drawImage(
      sprites,
      planoDeFundo.spriteX, planoDeFundo.spriteY,
      planoDeFundo.largura, planoDeFundo.altura,
      (planoDeFundo.x+planoDeFundo.largura), planoDeFundo.y,
      planoDeFundo.largura, planoDeFundo.altura
    );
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
      som_PULO.play();

    },

    atualiza() {
      if(fazColisao(flappyBird, globais.chao)) {
        console.log("colisao");
        som_HIT.play();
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
          som_HIT.play();
          mudarParaTela(Telas.GAMER_OVER);
          return;
        }
        //Pontua uma unica vez, quando o passaro termina de passar pelo cano.
        if (!par.pontuado && canos.passouDoFlappyBird(par)){
          par.pontuado = true;
          globais.placar.pontuacao += 1;
          som_PONTO.play();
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
    score: 0,
    desenha() {
      contexto.font = '35px "VT323"';
      contexto.fillStyle = 'white'; 
      contexto.textAlign = 'right';
      contexto.fillText(`${placar.pontuacao}`, canvas.width-15, 35);
    },
    atualiza() {
      globais.placar.score = globais.placar.pontuacao;
     /* Forma antiga de calcular o pontos.
      const passouOIntervalo = frames % 120 === 0;
      if(passouOIntervalo){
        globais.placar.pontuacao += 1;
        if (globais.placar.score < globais.placar.pontuacao){
          globais.placar.score = globais.placar.pontuacao;
        };
      }*/
    },
  }
  return placar;
}

/*---------------------------------------------------------------------*/
/*-                           Background                               */
/*-                         Criando Medalha                            */
/*---------------------------------------------------------------------*/
const mensagemMedalha = {
    sX: 48,
    sY: 78,
    w: 44,
    h: 44,
    x: (((canvas.width/2) - 226/2) +27), //posicao no canvas eixo X
    y: 136,//posicao no canvas eixo y
    //nivelMedalha: 0,
    
    medalha: [ //Criando os spirtes da asa batando.
      {sX: 0,  sY: 78},//acima
      {sX: 48, sY: 78},//meio
      {sX: 0,  sY: 124},//baixo
      {sX: 48, sY: 124}//baixo
    ],

    atualizaMedalha(){//Mostrar nivel da medalha.
      mensagemMedalha.nivelMedalha = 1;
    },

    desenha() {

      mensagemMedalha.atualizaMedalha();
      const {sX, sY} = mensagemMedalha.medalha[mensagemMedalha.nivelMedalha]; 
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
    som_CAIU.play();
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
  INICIO:{
    inicializa() {
      globais.flappyBird = criaFlappyBird();
      globais.chao = criaChao();
      globais.canos = criaCanos();
      globais.placar = criaPlacar();
    },
    desenha() {
      globais.placar.desenha();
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
      globais.placar.atualiza();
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
    globais.chao.atualiza();
    globais.flappyBird.atualizaOFrameAtual();
    globais.flappyBird.atualiza();
    if (telaAtiva !== Telas.JOGO) return; //Bateu no chao, a partida acabou.
    globais.canos.atualiza();
    globais.placar.atualiza();
  }
};

/*---------------------------------------------------------------------*/
/*-                       Tela de Gamer Over                           */
/*---------------------------------------------------------------------*/
Telas.GAMER_OVER = {
  inicializa() {

  },
  desenha() {
    mensagemGameOver.desenha();
    mensagemMedalha.desenha();

  },
  click() {
    mudarParaTela(Telas.INICIO);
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
window.addEventListener("click", function() {
  if (telaAtiva.click){
    telaAtiva.click();
  }
});

/*--------------------------------------------------------------------
                        Inicio da Tela e Loop
--------------------------------------------------------------------*/
mudarParaTela(Telas.INICIO);

requestAnimationFrame(loop);