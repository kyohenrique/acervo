/**
 * Tema claro/escuro.
 * Sem escolha salva, segue o sistema (e acompanha se o sistema mudar).
 * O script inline no <head> (Base.astro) já aplicou o tema antes da pintura.
 */
import { semTransicao } from '../lib/sem-transicao';

type Tema = 'claro' | 'escuro';

const CHAVE = 'acervo:tema';
const COR_BARRA: Record<Tema, string> = { claro: '#fafaf9', escuro: '#0b0b0c' };

const raiz = document.documentElement;
const botao = document.querySelector<HTMLButtonElement>('[data-alternar-tema]');
const corBarra = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
const sistemaClaro = matchMedia('(prefers-color-scheme: light)');

function temaSalvo(): Tema | null {
  try {
    const tema = localStorage.getItem(CHAVE);
    return tema === 'claro' || tema === 'escuro' ? tema : null;
  } catch {
    return null;
  }
}

function aplicar(tema: Tema) {
  raiz.dataset.tema = tema;
  corBarra?.setAttribute('content', COR_BARRA[tema]);
  botao?.setAttribute(
    'aria-label',
    tema === 'claro' ? 'Mudar para o tema escuro' : 'Mudar para o tema claro',
  );
}

aplicar(temaSalvo() ?? (sistemaClaro.matches ? 'claro' : 'escuro'));

botao?.addEventListener('click', () => {
  const novo: Tema = raiz.dataset.tema === 'claro' ? 'escuro' : 'claro';
  // Troca tudo de uma vez: sem isso, os cards fazem a transição de cor depois do fundo.
  semTransicao(() => aplicar(novo));
  try {
    localStorage.setItem(CHAVE, novo);
  } catch {
    // Sem localStorage (ex.: modo privado restrito): o tema vale só nesta visita.
  }
});

sistemaClaro.addEventListener('change', (evento) => {
  if (!temaSalvo()) aplicar(evento.matches ? 'claro' : 'escuro');
});
