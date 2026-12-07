/**
 * Fonte única de dados do Acervo.
 *
 * Para adicionar um jogo, inclua uma entrada em `jogos` e rode `npm run favicons`
 * para baixar o ícone dele para `public/icones/<id>.png`.
 */

/** Categorias na ordem em que aparecem na página. */
export const categorias = [
  { id: 'palavras', nome: 'Palavras' },
  { id: 'lol', nome: 'League of Legends' },
  { id: 'pokemon', nome: 'Pokémon' },
  { id: 'geografia', nome: 'Geografia' },
] as const;

export type Categoria = (typeof categorias)[number]['id'];

export interface Jogo {
  /** Identificador único: chave do checklist e nome do arquivo em `public/icones/`. */
  id: string;
  nome: string;
  url: string;
  /** Uma frase curta, em PT-BR. */
  descricao: string;
  categoria: Categoria;
  /** Jogos diários entram no checklist do dia (zera à meia-noite). */
  diario: boolean;
}

export const jogos: Jogo[] = [
  {
    id: 'termo',
    nome: 'Termo',
    url: 'https://term.ooo/',
    descricao: 'A palavra do dia em 6 tentativas. Tem Dueto e Quarteto.',
    categoria: 'palavras',
    diario: true,
  },
  {
    id: 'contexto',
    nome: 'Contexto',
    url: 'https://contexto.me/pt/',
    descricao: 'Ache a palavra secreta pela proximidade de significado.',
    categoria: 'palavras',
    diario: true,
  },
  {
    id: 'conexo',
    nome: 'Conexo',
    url: 'https://conexo.ws/pt/',
    descricao: 'Forme 4 grupos de 4 palavras que têm algo em comum.',
    categoria: 'palavras',
    diario: true,
  },
  {
    id: 'letroso',
    nome: 'Letroso',
    url: 'https://letroso.com/pt/',
    descricao: 'Descubra a palavra secreta do dia. Também tem modo ilimitado.',
    categoria: 'palavras',
    diario: true,
  },
  {
    id: 'expresso',
    nome: 'Expresso',
    url: 'https://expresso.ac/pt/',
    descricao: 'Descubra a expressão secreta do dia.',
    categoria: 'palavras',
    diario: true,
  },
  {
    id: 'loldle',
    nome: 'LoLdle',
    url: 'https://loldle.net/',
    descricao: 'Adivinhe o campeão do dia por pistas, falas, emojis e habilidades.',
    categoria: 'lol',
    diario: true,
  },
  {
    id: 'champdle',
    nome: 'Champdle',
    url: 'https://www.champdle.com/',
    descricao: 'Quiz diário: agrupe campeões e descubra quem usa cada build.',
    categoria: 'lol',
    diario: true,
  },
  {
    id: 'pokedle',
    nome: 'Pokédle',
    url: 'https://pokedle.net/',
    descricao: 'Adivinhe o Pokémon do dia por pistas, silhuetas e mais.',
    categoria: 'pokemon',
    diario: true,
  },
  {
    id: 'geoguessr',
    nome: 'GeoGuessr',
    url: 'https://www.geoguessr.com/pt/daily-challenges',
    descricao: '5 lugares por dia no Street View: descubra onde você está.',
    categoria: 'geografia',
    diario: true,
  },
];
