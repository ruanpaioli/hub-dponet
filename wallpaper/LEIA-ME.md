# Gerador de Wallpaper

Parte do Hub DPOnet. Página estática (HTML, CSS e JavaScript puros), sem backend, banco de dados ou build.

## Estrutura

- `index.html`: a página, com o código do editor. Usa `../styles/base.css` e `../styles/tokens.css` (fontes locais em `../assets/fonts`) e o logo em `../assets/img`.
- `assets/base_<setor>_claro.jpg` e `_escuro.jpg`: 16 fundos (8 setores, versões clara e escura), 1920×1080.
- `assets/card.png`: card de boas práticas (obrigatório).
- `assets/polaroid1.png` a `polaroid3.png`: molduras dos polaroids.
- `assets/notebook.png`, `coffee.png`, `plant.png`, `controller.png`, `dashes.png`: elementos opcionais.

Todos os caminhos são relativos, então a pasta funciona em qualquer subcaminho do site.

## Testar localmente

Sirva a pasta `src/` do repositório (precisa de Python):

```bash
cd src
python3 -m http.server 8080
```

Abra `http://localhost:8080/wallpaper/`.

## Pontos de atenção

- Precisa ser servido por HTTP/HTTPS. Abrir o arquivo com duplo clique (`file://`) bloqueia a geração do PNG.
- Sem requisições externas: fontes e imagens são locais.
- Privacidade: as fotos dos polaroids ficam só no navegador. Nada é enviado a servidor.
- Acessibilidade: na área de montagem, selecione um elemento e mova com as setas (Shift move mais rápido).

## Como atualizar

- Trocar um fundo: substitua o JPG em `assets/` com o mesmo nome e tamanho 1920×1080.
- Posição do nome de um setor: edite o bloco `SECTORS` no `index.html`.
- Novo elemento: adicione um PNG transparente em `assets/` e uma linha em `ELEMENTS`.
