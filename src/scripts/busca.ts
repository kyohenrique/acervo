/**
 * Busca e atalhos de teclado.
 *   /  ou  Ctrl+K   foca a busca
 *   Esc             limpa a busca (e sai dela se já estiver vazia)
 *   Enter           abre o primeiro resultado
 *   ↑ / ↓           navegam entre os jogos visíveis
 */
import { normalizar } from '../lib/texto';

const campo = document.querySelector<HTMLInputElement>('#busca');
const cards = [...document.querySelectorAll<HTMLElement>('.card')];
const secoes = [...document.querySelectorAll<HTMLElement>('.categoria')];
const mensagemVazia = document.querySelector<HTMLElement>('[data-busca-vazia]');

function linksVisiveis(): HTMLAnchorElement[] {
  return [...document.querySelectorAll<HTMLAnchorElement>('.card:not([hidden]) .card-link')];
}

function filtrar() {
  if (!campo) return;
  const termos = normalizar(campo.value).split(/\s+/).filter(Boolean);
  let visiveis = 0;

  for (const card of cards) {
    const texto = card.dataset.busca ?? '';
    const combina = termos.every((termo) => texto.includes(termo));
    card.hidden = !combina;
    if (combina) visiveis++;
  }

  for (const secao of secoes) {
    secao.hidden = !secao.querySelector('.card:not([hidden])');
  }

  if (mensagemVazia) mensagemVazia.hidden = visiveis > 0;
}

function limpar() {
  if (!campo) return;
  campo.value = '';
  filtrar();
}

function estaDigitando(alvo: EventTarget | null): boolean {
  return (
    alvo instanceof HTMLInputElement ||
    alvo instanceof HTMLTextAreaElement ||
    (alvo instanceof HTMLElement && alvo.isContentEditable)
  );
}

if (campo) {
  campo.addEventListener('input', filtrar);

  campo.addEventListener('keydown', (evento) => {
    if (evento.key === 'Enter') {
      const primeiro = linksVisiveis()[0];
      if (primeiro) {
        evento.preventDefault();
        // click() passa pelo checklist, que marca o jogo como jogado.
        primeiro.click();
      }
    } else if (evento.key === 'Escape') {
      evento.preventDefault();
      if (campo.value) limpar();
      else campo.blur();
    }
  });

  document.addEventListener('keydown', (evento) => {
    if (evento.defaultPrevented || evento.altKey) return;

    const focarBusca =
      (evento.key === '/' && !evento.ctrlKey && !evento.metaKey && !estaDigitando(evento.target)) ||
      (evento.key.toLowerCase() === 'k' && (evento.ctrlKey || evento.metaKey));

    if (focarBusca) {
      evento.preventDefault();
      campo.focus();
      campo.select();
      return;
    }

    if (evento.key !== 'ArrowDown' && evento.key !== 'ArrowUp') return;
    if (estaDigitando(evento.target) && evento.target !== campo) return;

    const links = linksVisiveis();
    if (links.length === 0) return;

    const atual = links.indexOf(document.activeElement as HTMLAnchorElement);
    const descendo = evento.key === 'ArrowDown';

    // Fora da lista (ex.: na busca): ↓ vai para o primeiro jogo. ↑ não faz nada.
    if (atual === -1) {
      if (!descendo) return;
      evento.preventDefault();
      links[0]?.focus();
      return;
    }

    evento.preventDefault();
    if (!descendo && atual === 0) {
      campo.focus();
      return;
    }
    const proximo = Math.min(Math.max(atual + (descendo ? 1 : -1), 0), links.length - 1);
    links[proximo]?.focus();
  });
}
