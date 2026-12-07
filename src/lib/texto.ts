/** Minúsculas e sem acentos, para a busca: "Pokédle" e "pokedle" ficam iguais. */
export function normalizar(texto: string): string {
  // NFD separa a letra do acento (é → e + ´); \p{M} remove as marcas de acento.
  return texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}
