# quemSouEu_LIBRAS

Site educacional estático de apoio ao jogo físico de associação de cartões **Quem sou eu? — Arquitetura de Computadores**, voltado para estudantes surdos.

- **Site publicado (GitHub Pages):** `https://anadisigant.github.io/quemSouEu_LIBRAS/`
- **Repositório:** `https://github.com/anadisigant/quemSouEu_LIBRAS`

## Estrutura do projeto

- `index.html`: página principal com navegação (*Início*, *Como jogar*, *Vídeos em Libras*, *Sobre o projeto*, *Cartões 7 × 7 cm*, *QR Codes*), reprodutor focado via link direto/QR Code e widget complementar do VLibras.
- `cartoes.html`: página pronta para impressão dos cartões físicos em **7 cm × 7 cm** com os 30 QR Codes já incorporados, além de cartões de *Imagem*, *Categoria* e *Versos de conferência*.
- `professor.html` e `professor.js`: central para visualizar os 30 QR Codes, baixar individualmente (`nome-01.png`, `descricao-01.png`, `uso-01.png` ou `.svg`), baixar todos em `.zip`, imprimir etiquetas (`7 × 7 cm`) e atualizar `videos.js`.
- `qr_codes/`: pasta com os **30 QR Codes em PNG e SVG** já gerados para `https://anadisigant.github.io/quemSouEu_LIBRAS/?video=...`.
- `videos.js`: base centralizada com a URL pública padrão, os 10 componentes e os **30 vídeos em Libras** distribuídos em **Nome**, **Descrição** e **Uso**.
- `icons.js`: ilustrações SVG dos componentes, ícones do tabuleiro e utilitários de URLs e incorporação (`/preview`).
- `qr.js`: gerador local de QR Codes (SVG, PNG e pacote ZIP) sem dependências externas.
- `script.js`: filtros da biblioteca de vídeos, modal de QR Code e reprodução direta por URL.
- `style.css`: identidade visual alinhada ao tabuleiro físico, responsiva, acessível e configurada para impressão em `7 cm × 7 cm`.
- `gerar_qrs.py`: alternativa offline em Python (`pip install qrcode[pil]`) para gerar os 30 PNGs em `qr_codes/`.

## Links permanentes dos 30 QR Codes

Cada vídeo possui uma URL única e permanente baseada no identificador do grupo e do cartão (`01` a `10`):

- `?video=nome-01` a `?video=nome-10`
- `?video=descricao-01` a `?video=descricao-10`
- `?video=uso-01` a `?video=uso-10`

Links antigos no formato `?cartao=01&tipo=nome` e `?cartao=01&tipo=funcao` também permanecem compatíveis.

## Publicação e testes

1. Ative o **GitHub Pages** no repositório `anadisigant/quemSouEu_LIBRAS` (branch `main`, pasta `/ (root)`).
2. Ao testar em aba anônima no endereço publicado, confirme que todos os 30 vídeos do Google Drive estão liberados para *"Qualquer pessoa com o link pode visualizar"*.
3. Para imprimir os cartões ou etiquetas em **7 cm × 7 cm** a partir de `cartoes.html` ou `professor.html`, mantenha a escala da impressão em **100% (Tamanho real)**.
# quemSouEu_LIBRAS

## Reprodução rápida por QR Code

Os links permanentes existentes abrem o vídeo em um player que ocupa a área útil da janela, sem menu nem conteúdo extra. O botão Tela cheia ativa a tela cheia nativa quando suportada, pois navegadores exigem uma interação do usuário. O widget VLibras continua disponível nas páginas de navegação, mas não é carregado na rota de vídeo. A conexão com o Google Drive é iniciada antecipadamente. O tempo real de reprodução ainda depende do Drive, da conexão e das permissões. Não é necessário reimprimir os QR Codes se o domínio continuar o mesmo.

## Player local sem interface do Drive
Instale Python, FFmpeg (com ffprobe) e `python -m pip install gdown`. Execute `python baixar_videos.py` na raiz. O script usa os IDs originais de videos.js e gera 30 MP4 em midia/. Verifique permissões de compartilhamento e autorização para republicação. Confira os 30 vídeos antes de publicar. Não altere URLs dos QR Codes. Não publique arquivos maiores que 100 MiB no GitHub; se o volume ou tráfego for alto, use hospedagem de mídia dedicada. O botão de tela cheia requer interação do usuário. Os controles ficam fora do vídeo; a abertura do original é oferecida somente em caso de erro.
