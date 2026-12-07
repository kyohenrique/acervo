/**
 * Checklist do dia.
 * Abrir um jogo diário marca ele como jogado; o botão de check alterna à mão.
 * Tudo fica no localStorage e vale só para o dia (hora local): virou o dia, zera.
 */
const CHAVE = 'acervo:jogados';

interface Estado {
  data: string;
  ids: string[];
}

const cards = [...document.querySelectorAll<HTMLElement>('.card[data-diario]')];
const progresso = document.querySelector<HTMLElement>('[data-progresso]');
const progressoFeitos = progresso?.querySelector('[data-progresso-feitos]');

/** Data local no formato AAAA-MM-DD. */
function hoje(): string {
  const agora = new Date();
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  return `${agora.getFullYear()}-${mes}-${dia}`;
}

function lerJogados(): Set<string> {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (!bruto) return new Set();
    const estado = JSON.parse(bruto) as Partial<Estado>;
    if (estado.data !== hoje() || !Array.isArray(estado.ids)) return new Set();
    return new Set(estado.ids.filter((id) => typeof id === 'string'));
  } catch {
    return new Set();
  }
}

function salvarJogados(jogados: Set<string>) {
  const estado: Estado = { data: hoje(), ids: [...jogados] };
  try {
    localStorage.setItem(CHAVE, JSON.stringify(estado));
  } catch {
    // Sem localStorage: o check funciona só enquanto a página estiver aberta.
  }
}

function render() {
  const jogados = lerJogados();
  let feitos = 0;

  for (const card of cards) {
    const jogado = jogados.has(card.dataset.jogo ?? '');
    if (jogado) feitos++;
    card.toggleAttribute('data-jogado', jogado);
    card.querySelector('.check')?.setAttribute('aria-pressed', String(jogado));
  }

  if (progresso && progressoFeitos) {
    progressoFeitos.textContent = String(feitos);
    progresso.style.setProperty('--progresso', String(cards.length ? feitos / cards.length : 0));
    progresso.toggleAttribute('data-completo', cards.length > 0 && feitos === cards.length);
  }
}

function marcar(id: string, jogado: boolean) {
  const jogados = lerJogados();
  if (jogado) jogados.add(id);
  else jogados.delete(id);
  salvarJogados(jogados);
  render();
}

/** Card diário (ou nada) a partir do alvo de um evento. */
function cardDiario(alvo: EventTarget | null): HTMLElement | null {
  return alvo instanceof Element ? alvo.closest<HTMLElement>('.card[data-diario]') : null;
}

document.addEventListener('click', (evento) => {
  const card = cardDiario(evento.target);
  const id = card?.dataset.jogo;
  if (!card || !id) return;

  const alvo = evento.target as Element;
  if (alvo.closest('.check')) {
    marcar(id, !card.hasAttribute('data-jogado'));
  } else if (alvo.closest('.card-link')) {
    // Clique normal, Ctrl+clique ou Enter no link: abriu o jogo, então conta como jogado.
    marcar(id, true);
  }
});

// Clique com o botão do meio (abrir em nova aba) também conta.
document.addEventListener('auxclick', (evento) => {
  if (evento.button !== 1) return;
  const card = cardDiario(evento.target);
  const id = card?.dataset.jogo;
  if (id && (evento.target as Element).closest('.card-link')) marcar(id, true);
});

// Mantém tudo em dia: ao voltar para a aba, quando outra aba muda o estado e à meia-noite.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') render();
});
window.addEventListener('focus', render);
window.addEventListener('storage', (evento) => {
  if (evento.key === CHAVE) render();
});

function agendarVirada() {
  const agora = new Date();
  const meiaNoite = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + 1);
  setTimeout(
    () => {
      render();
      agendarVirada();
    },
    meiaNoite.getTime() - agora.getTime() + 1000,
  );
}

render();
agendarVirada();

// Torna o arquivo um módulo (escopo próprio), sem vazar variáveis para o global.
export {};
