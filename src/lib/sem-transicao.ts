/**
 * Aplica uma mudança visual de uma vez só, sem as transições de CSS animarem no meio
 * (ex.: trocar o tema ou o modo de visualização). Usa a classe .sem-transicao do global.css.
 */
export function semTransicao(mudar: () => void) {
  const raiz = document.documentElement;
  raiz.classList.add('sem-transicao');
  mudar();
  // Dois frames: o primeiro pinta o novo estado, o segundo devolve as transições.
  requestAnimationFrame(() => requestAnimationFrame(() => raiz.classList.remove('sem-transicao')));
}
