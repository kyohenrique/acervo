/**
 * Alterna entre grade e lista.
 * A escolha fica salva no navegador; o script inline no <head> (Base.astro)
 * já aplicou o modo salvo antes da pintura, para a página não "pular".
 */
import { semTransicao } from '../lib/sem-transicao';

type Modo = 'grade' | 'lista';

const CHAVE = 'acervo:visualizacao';

const raiz = document.documentElement;
const botoes = [...document.querySelectorAll<HTMLButtonElement>('[data-visualizacao-opcao]')];

function modoDoBotao(botao: HTMLButtonElement): Modo {
  return botao.dataset.visualizacaoOpcao === 'lista' ? 'lista' : 'grade';
}

function modoSalvo(): Modo {
  try {
    return localStorage.getItem(CHAVE) === 'lista' ? 'lista' : 'grade';
  } catch {
    return 'grade';
  }
}

function aplicar(modo: Modo) {
  raiz.dataset.visualizacao = modo;
  for (const botao of botoes) {
    botao.setAttribute('aria-pressed', String(modoDoBotao(botao) === modo));
  }
}

aplicar(modoSalvo());

for (const botao of botoes) {
  botao.addEventListener('click', () => {
    const modo = modoDoBotao(botao);
    if (raiz.dataset.visualizacao === modo) return;
    semTransicao(() => aplicar(modo));
    try {
      localStorage.setItem(CHAVE, modo);
    } catch {
      // Sem localStorage: o modo vale só nesta visita.
    }
  });
}
