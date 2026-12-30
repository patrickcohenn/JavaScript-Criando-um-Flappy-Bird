# Voa, Nerd! [JavaScript]
Jogo de voar entre obstáculos, feito em JavaScript puro para fins de estudo.

A dificuldade sobe a cada fase:

| Fase | Obstáculos passados | O que muda |
|---|---|---|
| Biblioteca | 0 a 9 | Ritmo inicial |
| Cartuchos | 10 a 19 | Um pouco mais rápido |
| Servidores | 20 a 29 | Mais rápido e com passagem um pouco menor |
| Masmorra | 30 a 49 | O ritmo mais difícil |
| Aleatório | 50 em diante | A cada 10 obstáculos, sorteia o visual e o desafio: torres móveis ou passagem menor |

No modo aleatório, o visual pode ser o de qualquer fase ou uma mistura de todas.

O céu acompanha as fases: dia, tarde, anoitecer e noite. No modo aleatório, muda a cada trecho e pode ter também amanhecer, tempestade ou aurora.

Cada obstáculo vale 1 ponto. No caminho aparecem itens (livro, cartucho, pendrive e poção) que valem 1 ponto extra e não adiantam as fases.

**Medalhas:** bronze (10 pontos), prata (20), ouro (30), platina (40) e diamante (60).

## Como abrir
Baixe o projeto e abra o `index.html` no navegador. Não precisa instalar nada.

## Como jogar
- **Voar:** clique, toque, Espaço, seta para cima ou Enter
- **Pausa:** tecla P, Esc ou o botão no canto da tela; o jogo também pausa ao trocar de aba ou janela
- **Som:** tecla M liga e desliga tudo; em Configurações, efeitos e música têm volumes separados

## Arte e sons
- Personagem, obstáculos, chão e efeitos sonoros: criados para este jogo
- Coruja subindo, caindo e batendo, itens colecionáveis e brilho: imagens fornecidas pelo autor do projeto, reduzidas para o tamanho do jogo
- Medalhas e imagem de fundo: geradas por IA
- Músicas e ícone: fornecidos pelo autor do projeto
- Fonte: VT323, do Google Fonts

## Licença
[MIT](LICENSE)
