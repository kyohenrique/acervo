/**
 * Gera os ícones do app (PWA), o apple-touch-icon e a imagem de prévia (og.png)
 * a partir do logo. O resultado vai para public/ e é versionado no git.
 *
 * Uso: npm run icones   (rode de novo depois de mudar o logo ou a lista de jogos)
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { jogos } from '../src/data/jogos.ts';
import { LEMA } from '../src/data/site.ts';

const PUBLIC = path.resolve(import.meta.dirname, '..', 'public');

const FUNDO = '#0b0b0c';
const CLARO = '#ededed';
const SUAVE = '#a1a1aa';
const AMBAR = '#f5a524';

/** As 4 peças do logo num quadrado de lado `lado`, a partir de (x, y). Mesma grade 24×24 do Logo.astro. */
function pecas(x, y, lado) {
  const u = lado / 24;
  const peca = (px, py, cor) =>
    `<rect x="${x + px * u}" y="${y + py * u}" width="${8 * u}" height="${8 * u}" rx="${2 * u}" fill="${cor}"/>`;
  return peca(3, 3, CLARO) + peca(13, 3, AMBAR) + peca(3, 13, CLARO) + peca(13, 13, CLARO);
}

/**
 * @param {number} tamanho  lado do ícone em px
 * @param {number} escala   fração do ícone ocupada pela grade do logo
 * @param {number} raio     arredondamento do fundo (fração do lado; 0 = fundo cheio)
 */
function iconeSvg(tamanho, escala, raio) {
  const lado = tamanho * escala;
  const inicio = (tamanho - lado) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${tamanho}" height="${tamanho}">
    <rect width="${tamanho}" height="${tamanho}" rx="${raio * tamanho}" fill="${FUNDO}"/>
    ${pecas(inicio, inicio, lado)}
  </svg>`;
}

const icones = [
  // "any": fundo arredondado, logo grande.
  { arquivo: 'icon-192.png', tamanho: 192, escala: 0.78, raio: 0.22 },
  { arquivo: 'icon-512.png', tamanho: 512, escala: 0.78, raio: 0.22 },
  // "maskable": fundo cheio e logo dentro da zona segura (círculo de 80% do lado).
  { arquivo: 'icon-maskable.png', tamanho: 512, escala: 0.62, raio: 0 },
  // iOS arredonda os cantos sozinho.
  { arquivo: 'apple-touch-icon.png', tamanho: 180, escala: 0.72, raio: 0 },
];

for (const { arquivo, tamanho, escala, raio } of icones) {
  await sharp(Buffer.from(iconeSvg(tamanho, escala, raio)))
    .png()
    .toFile(path.join(PUBLIC, arquivo));
  console.log(`✓ ${arquivo}`);
}

// ---------- og.png (prévia ao compartilhar o link) ----------
const LARGURA = 1200;
const ALTURA = 630;
const FONTE = "Geist, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif";

const tamIcone = 64;
const espaco = 20;
const imagensJogos = [];
for (const jogo of jogos) {
  try {
    const png = await readFile(path.join(PUBLIC, 'icones', `${jogo.id}.png`));
    imagensJogos.push(`data:image/png;base64,${png.toString('base64')}`);
  } catch {
    // Jogo sem ícone: fica de fora da prévia.
  }
}

const xIcones = 96;
const yIcones = 430;
const linhaDeIcones = imagensJogos
  .map((src, i) => {
    const x = xIcones + i * (tamIcone + espaco);
    return `<clipPath id="c${i}"><rect x="${x}" y="${yIcones}" width="${tamIcone}" height="${tamIcone}" rx="14"/></clipPath>
      <image href="${src}" x="${x}" y="${yIcones}" width="${tamIcone}" height="${tamIcone}" clip-path="url(#c${i})"/>`;
  })
  .join('');

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="${LARGURA}" height="${ALTURA}">
  <rect width="${LARGURA}" height="${ALTURA}" fill="${FUNDO}"/>
  ${pecas(88, 120, 132)}
  <text x="240" y="222" font-family="${FONTE}" font-size="112" font-weight="600" letter-spacing="-4" fill="${CLARO}">acervo</text>
  <text x="96" y="342" font-family="${FONTE}" font-size="40" fill="${SUAVE}">${LEMA}</text>
  ${linhaDeIcones}
  <rect x="0" y="${ALTURA - 8}" width="${LARGURA}" height="8" fill="${AMBAR}"/>
</svg>`;

await sharp(Buffer.from(og)).png().toFile(path.join(PUBLIC, 'og.png'));
console.log('✓ og.png');
