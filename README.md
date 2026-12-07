# acervo

Os jogos diários da galera, num lugar só.

**[acervo-jet.vercel.app](https://acervo-jet.vercel.app)**

![Acervo: os jogos diários da galera, num lugar só](public/og.png)

Uma página com os links dos jogos diários que a gente joga junto.
Abriu um jogo, ele já fica marcado como feito no dia.

- **Checklist do dia**: zera à meia-noite e fica salvo só no seu navegador. Sem conta, sem backend.
- **Busca**: aperte `/` (ou `Ctrl+K`), digite e dê `Enter` para abrir. `↑` e `↓` navegam.
- **Grade ou lista**: escolha como ver os jogos; a escolha fica salva.
- **Tema claro e escuro**: segue o sistema, com botão para trocar.
- **Instalável**: dá para adicionar à tela inicial do celular como um app.

Feito com [Astro](https://astro.build), CSS puro e um pouquinho de TypeScript.

## Rodando localmente

Precisa do [Node](https://nodejs.org) 22.23.4 ou mais novo.

```sh
npm install
npm run dev      # http://localhost:4321
```

Para gerar o site estático em `dist/`, use `npm run build` (e `npm run preview` para conferir).

## Adicionando um jogo

1. Adicione uma entrada em [`src/data/jogos.ts`](src/data/jogos.ts):

   ```ts
   {
     id: 'wordle',          // único: vira o nome do ícone e a chave do checklist
     nome: 'Wordle',
     url: 'https://www.nytimes.com/games/wordle/',
     descricao: 'O clássico: a palavra do dia em 6 tentativas.',
     categoria: 'palavras', // palavras, lol, pokemon ou geografia
     diario: true,          // entra no checklist do dia
   },
   ```

   Categoria nova? Inclua na lista `categorias`, no mesmo arquivo.

2. Rode `npm run favicons` para baixar o ícone para `public/icones/<id>.png`.
   Se não der, o card mostra a inicial do jogo (ou coloque um PNG quadrado ali à mão).

3. Opcional: `npm run icones` atualiza a imagem de prévia do link com o jogo novo.

## Créditos e licença

Os jogos, nomes e ícones pertencem aos seus criadores; o Acervo só reúne os links.
O código está sob a licença [MIT](LICENSE).
