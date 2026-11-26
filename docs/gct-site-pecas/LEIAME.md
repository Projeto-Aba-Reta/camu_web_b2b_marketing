# Peças GCT no site · guia para o Felipe

As duas cenas (A: negatoscópio da agenda; C: roda do Método RODA) são HTML, SVG e JavaScript puros, sem biblioteca nem build. As imagens das placas já vão dentro dos arquivos. Única dependência externa: Google Fonts (Archivo e Instrument Serif).

## Arquivos
- `pagina-gct.html`: página com A e C, pronta para publicar inteira.
- `cena-a.html`, `cena-c.html`: uma cena por arquivo, fundo transparente, para iframe. Cada uma avisa a própria altura para a página que a embute.

## Caminho 1 · publicar a página inteira
1. Criar a rota `/gct` (ex.: `empresas.camu3d.com.br/gct`) e servir `pagina-gct.html` como `index.html`.
2. Testar no celular e no computador. As animações começam sozinhas; quem pede menos movimento vê os passos parados.
3. Cerca de 160 KB, sem cookie nem coleta de dado.

## Caminho 2 · embutir numa página existente
Subir `cena-a.html` e `cena-c.html` para `/gct/` e colar:

```html
<iframe data-gct src="/gct/cena-c.html" title="Roda do Método RODA"
  loading="lazy" style="width:100%;max-width:460px;height:1100px;border:0"></iframe>

<script>
  // ajusta a altura de cada iframe da GCT ao conteúdo
  addEventListener('message', e => {
    if (!e.data || !e.data.gctAltura) return;
    document.querySelectorAll('iframe[data-gct]').forEach(f => {
      if (f.contentWindow === e.source) f.style.height = e.data.gctAltura + 'px';
    });
  });
</script>
```

## Caminho 3 · React ou Next.js
```jsx
// React / Next.js: carregue a cena num iframe (mais simples e isolado)
export function CenaGCT({ arquivo = "/gct/cena-c.html", titulo = "Roda do Método RODA" }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const ouvir = e => {
      if (e.data?.gctAltura && ref.current?.contentWindow === e.source)
        ref.current.style.height = e.data.gctAltura + "px";
    };
    addEventListener("message", ouvir);
    return () => removeEventListener("message", ouvir);
  }, []);
  return <iframe ref={ref} src={arquivo} title={titulo} loading="lazy"
    style={{ width: "100%", maxWidth: 460, height: 1100, border: 0 }} />;
}
```

## O que dá para mudar sem quebrar
- Textos dos passos: os `<li>` de cada `<ol class="steps">`.
- Tempo de cada passo: `const DUR` no script, em ms (A tem 4 passos, C tem 5).
- Tela do celular: é exemplo; trocar o texto de `<g class="phone">` pelo que a página de destino mostrar.
- Não mudar os ids `A`, `C`, `disco` e `botao`.

## NFC das peças
1. Etiqueta NTAG213/215 adesiva, 25 mm. A: atrás da barra preta. C: sob o G do centro. Até 3 mm de PLA na frente não atrapalha. Longe de metal.
2. Gravar registro de URL com o app NFC Tools, um endereço por peça:
```
https://empresas.camu3d.com.br/gct?utm_source=nfc&utm_medium=peca&utm_campaign=gct&utm_content=agenda
https://empresas.camu3d.com.br/gct?utm_source=nfc&utm_medium=peca&utm_campaign=gct&utm_content=roda
```
3. Testar em iPhone e Android antes de colar; só depois bloquear a etiqueta (não tem volta).
4. Trocar o domínio se a rota for outra; mudar só o `utm_content` entre as peças.

## A página que o celular abre
Ainda não existe. Mínimo: título "Ideias de peças para os clientes da GCT", abas Médicos / Advogados / Outros, um cartão por ideia (A e C como primeiras de Médicos) e um único botão "Quero uma amostra" que abre o WhatsApp da Camu com a mensagem pronta.

## Antes de publicar
- Testar em 390 px e no Safari do iPhone.
- Conferir que o Google Fonts carrega (sem ele a roda perde a cara da GCT).
- Página para a GCT ver: fora do menu público.
