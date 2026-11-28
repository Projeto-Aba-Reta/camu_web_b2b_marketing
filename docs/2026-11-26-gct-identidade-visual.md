pm run dev

# GCT · identidade visual (levantada do site e do Instagram, 26/11/2026)

Fonte primária: grupogct.com/med (Chrome, código da página) e @grupogct_ (vídeo do Método RODA de 26/10).

## Logo

- SVG do cabeçalho do site: "GCT" em traço grosso arredondado; o G é um anel aberto com um traço diagonal em degradê violeta. viewBox 21 21 475 158.
- Cores do traço: #7B3FC4 → #9B5CE0 → #C9A3F0 (o mesmo degradê do botão "Diagnóstico estratégico").
- O símbolo sozinho (anel + traço) é o avatar do Instagram.
- Arquivos na sessão: v4/marca/gct_logo.svg, gct_simbolo.svg e gct_logo.scad (logo convertida em polígonos para o OpenSCAD; a importação direta do SVG quebrava o CGAL).

## Tipografia

- Títulos: Archivo 700, largura 112% (font-stretch), espaçamento negativo.
- Destaque: Instrument Serif itálico, em violeta (ex.: "R$ 24 milhões").
- Texto corrido: Manrope.
- Para o OpenSCAD foi gerada uma instância fixa "Archivo GCT" (peso 700, largura 112%) a partir da Archivo variável do Google Fonts.

## Cores e recursos

- Fundo quase preto #0A070E, brilho violeta difuso, grade fina de linhas no fundo.
- Texto claro #F4F0F8.
- Vídeos (reels): "GRUPO / GCT" no alto à esquerda, @grupogct_ à direita, título em duas partes com a segunda em destaque ("Agenda cheia não é sorte. / É método."), letra dentro de um anel que se completa, "ETAPA n DE 4", título com ponto final, barra de progresso no rodapé.

## Aplicação na peça C (Roda do Método RODA, v3)

- Decisão do Marcos (26/11): para essa peça o importante é reconhecimento visual; a imagem da empresa deve estar bem caracterizada, com a logo evidente e outros recursos visuais da marca.
- Placa 128 x 208 mm no formato de quadro de reel: logo GCT 50 mm no alto, @grupogct_, janela com a etapa (anel, título com ponto, ETAPA n DE 4), seta circular "GIRE A RODA", "Agenda cheia não é sorte." + "É método." em serifa itálica, barra de progresso, grade fina em baixo-relevo.
- Botão: anel dentado que gira o disco; no centro, o G fixo (sempre em pé), onde fica o NFC.
- Arquivo: v4/roda/disco2.scad; painel_roda3.png.
- Pendente: travas de 90°, eixo fixo da tampinha central, suporte para ficar em pé, teste de legibilidade de @grupogct_ (4 mm) e ETAPA (3,6 mm).

## Decisões de 26/11 (manhã)

- **Preto e branco** nas peças (sem filamento violeta).
- Ficam só as opções **A** (negatoscópio com LED) e **C** (roda do Método RODA). A B (placa + suporte + cartão) saiu.
- A página "Agenda cheia é método" (artifact) mostra A e C animadas e traz um guia para o Felipe colocar no site.

## Pacote para o site (gct-site-pecas.zip, entregue 26/11)

- pagina-gct.html (A e C, sem o guia), cena-a.html e cena-c.html (uma cena por arquivo, para iframe, com aviso de altura via postMessage) e LEIAME.md.
- NFC: NTAG213/215 de 25 mm; URL por peça com utm_content=agenda (A) e utm_content=roda (C). O guia sugeria empresas.camu3d.com.br/gct, mas a página foi publicada em **b2b.camu3d.com.br/p/gct**: usar essa rota nas etiquetas.

## Inspeção do site publicado (26/11, b2b.camu3d.com.br/p/gct)

Implementação do Felipe (Next.js): página "GCT · Unboxing", "Duas caixas na mesa. Abra uma.", com A Roda e Raio-X da Agenda, passo a passo, tela final por peça com "Quero a peça física" (formulário de endereço que abre o WhatsApp) e "Conversar 15 minutos". As cenas são redesenhadas em canvas, não usam o SVG/imagens do pacote.
Funciona: fluxo das duas caixas, passos e textos iguais ao artefato, pausar/recomeçar, telas finais, celular (390 px) sem rolagem lateral, sem erro no console.
Divergências:

1. Roda sem a identidade da GCT: "GCT" e "G" em fonte genérica (Bricolage) no lugar da logo e do símbolo; sem grade; anel da etapa vazio (sem letra e sem arco que se completa).
2. Negatoscópio mostra calendário mensal ("AGENDA · NOVEMBRO") com barras laranja ao acender; a peça modelada é agenda semanal SEG–SEX 08–15 com blocos escuros em placa branca. Barra preta sem "GCT · AGENDA CHEIA / É MÉTODO.".
3. Promessas não combinadas na tela final do negatoscópio: "luminária e calendário" e "uma chapa nova por mês" (custo recorrente não orçado). Na Roda, "Monte as peças" e "Montada, a Roda..." sugerem montagem que não existe.
4. Nome "Raio-X da Agenda" mantido, embora a GCT tenha trocado "Raio-X" por "diagnóstico estratégico".
5. Na primeira abertura, título e caixas ficaram invisíveis (opacidade 0) por mais de 30 s; ao recarregar, apareceram. Intermitente.
6. Formulário "Para onde mando?": barra de rolagem lateral e campo UF cortado no desktop.
7. Endereço do celular de exemplo diz camu3d.com.br/gct; a página está em b2b.camu3d.com.br/p/gct.
8. Celular de exemplo usa miniatura genérica em vez da imagem da peça.
   Visual da moldura usa a paleta âmbar/marrom e fontes da Camu (Bricolage Grotesque, DM Sans): a confirmar se é intencional.
