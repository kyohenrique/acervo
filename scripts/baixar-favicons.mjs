/**
 * Baixa o ícone de cada jogo direto do site dele e salva em public/icones/<id>.png (64×64).
 *
 * Uso:
 *   npm run favicons                 só os jogos que ainda não têm ícone
 *   npm run favicons -- termo pokedle só os ids informados
 *   npm run favicons -- --todos      baixa todos de novo
 *
 * Escolhe o melhor ícone que o site declara (apple-touch-icon, SVG ou o maior PNG)
 * e, se só houver favicon.ico, extrai a maior imagem de dentro dele.
 */
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { jogos } from '../src/data/jogos.ts';

const PASTA = path.resolve(import.meta.dirname, '..', 'public', 'icones');
const TAMANHO = 64;
const AGENTE = 'Mozilla/5.0 (compatible; acervo-favicons)';
const ASSINATURA_PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47]);

const argumentos = process.argv.slice(2);
const todos = argumentos.includes('--todos');
const idsPedidos = argumentos.filter((arg) => !arg.startsWith('--'));

const alvos = jogos.filter((jogo) => {
  if (idsPedidos.length > 0) return idsPedidos.includes(jogo.id);
  return todos || !existsSync(path.join(PASTA, `${jogo.id}.png`));
});

if (alvos.length === 0) {
  console.log('Todos os jogos já têm ícone. Use --todos para baixar de novo.');
  process.exit(0);
}

await mkdir(PASTA, { recursive: true });
let falhas = 0;

for (const jogo of alvos) {
  try {
    const origem = await salvarIcone(jogo);
    console.log(`✓ ${jogo.id.padEnd(12)} ${origem}`);
  } catch (erro) {
    falhas++;
    console.error(`✗ ${jogo.id.padEnd(12)} ${erro instanceof Error ? erro.message : erro}`);
  }
}

if (falhas > 0) {
  console.error(`\n${falhas} ícone(s) não baixado(s). Esses cards vão mostrar a inicial do jogo.`);
  process.exitCode = 1;
}

// ------------------------------------------------------------------

async function salvarIcone(jogo) {
  const pagina = await baixar(jogo.url);
  const html = pagina.buffer.toString('utf8');

  for (const candidato of candidatos(html, pagina.url)) {
    let arquivo;
    try {
      arquivo = await baixar(candidato);
    } catch {
      continue;
    }
    const imagem = abrirImagem(arquivo.buffer);
    if (!imagem) continue; // não era imagem (ex.: site que devolve o HTML para qualquer caminho)

    const { width = TAMANHO } = await imagem.metadata();
    await imagem
      .resize(TAMANHO, TAMANHO, {
        fit: 'contain',
        background: { r: 0, g: 0, b: 0, alpha: 0 },
        // Ícones pequenos (pixel art) ficam nítidos com "nearest"; os grandes, suaves com lanczos.
        kernel: width < TAMANHO ? 'nearest' : 'lanczos3',
      })
      .png()
      .toFile(path.join(PASTA, `${jogo.id}.png`));
    return candidato;
  }

  throw new Error('nenhum ícone encontrado');
}

async function baixar(url) {
  const resposta = await fetch(url, {
    headers: { 'user-agent': AGENTE },
    redirect: 'follow',
    signal: AbortSignal.timeout(15_000),
  });
  if (!resposta.ok) throw new Error(`HTTP ${resposta.status} em ${url}`);
  return { buffer: Buffer.from(await resposta.arrayBuffer()), url: resposta.url };
}

/** URLs de ícone declaradas na página, da melhor para a pior, com /favicon.ico no fim. */
function candidatos(html, base) {
  const lista = [];
  for (const [tag] of html.matchAll(/<link\b[^>]*>/gi)) {
    const rel = (atributo(tag, 'rel') ?? '').toLowerCase();
    const href = atributo(tag, 'href');
    if (!href || !/\bicon\b/.test(rel)) continue; // cobre icon, shortcut icon e apple-touch-icon

    const tamanhos = (atributo(tag, 'sizes') ?? '')
      .split(/\s+/)
      .map((s) => Number.parseInt(s, 10))
      .filter(Number.isFinite);
    const lado = Math.max(0, ...tamanhos) || (rel.includes('apple-touch-icon') ? 180 : 32);
    const caminho = href.split(/[?#]/)[0].toLowerCase();
    const nota = lado + (caminho.endsWith('.svg') ? 1000 : 0) - (caminho.endsWith('.ico') ? 16 : 0);

    lista.push({ url: new URL(href, base).href, nota });
  }

  const ordenadas = lista.sort((a, b) => b.nota - a.nota).map((c) => c.url);
  ordenadas.push(new URL('/favicon.ico', base).href);
  return [...new Set(ordenadas)];
}

function atributo(tag, nome) {
  const achado = tag.match(
    new RegExp(`\\b${nome}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'),
  );
  return achado ? (achado[1] ?? achado[2] ?? achado[3]) : undefined;
}

/** Abre o arquivo como imagem no sharp, ou devolve null se não for uma imagem conhecida. */
function abrirImagem(buffer) {
  if (buffer.length < 8) return null;
  if (buffer[0] === 0 && buffer[1] === 0 && buffer[2] === 1 && buffer[3] === 0)
    return abrirIco(buffer);

  const inicio = buffer.subarray(0, 512).toString('utf8').trimStart();
  if (inicio.startsWith('<svg') || (inicio.startsWith('<?xml') && inicio.includes('<svg'))) {
    return sharp(buffer, { density: 384 });
  }

  const ehPng = buffer.subarray(0, 4).equals(ASSINATURA_PNG);
  const ehJpeg = buffer[0] === 0xff && buffer[1] === 0xd8;
  const ehGif = buffer.subarray(0, 3).toString('ascii') === 'GIF';
  const ehWebp = buffer.subarray(8, 12).toString('ascii') === 'WEBP';
  return ehPng || ehJpeg || ehGif || ehWebp ? sharp(buffer) : null;
}

/** Extrai a maior imagem de um .ico (PNG embutido ou bitmap de 32 bits). */
function abrirIco(buffer) {
  const quantidade = buffer.readUInt16LE(4);
  let melhor = null;

  for (let i = 0; i < quantidade; i++) {
    const entrada = 6 + i * 16;
    const lado = buffer[entrada] || 256;
    const bits = buffer.readUInt16LE(entrada + 6);
    const tamanho = buffer.readUInt32LE(entrada + 8);
    const inicio = buffer.readUInt32LE(entrada + 12);
    if (!melhor || lado > melhor.lado || (lado === melhor.lado && bits > melhor.bits)) {
      melhor = { lado, bits, dados: buffer.subarray(inicio, inicio + tamanho) };
    }
  }
  if (!melhor) return null;
  if (melhor.dados.subarray(0, 4).equals(ASSINATURA_PNG)) return sharp(melhor.dados);

  // Bitmap (DIB) sem cabeçalho de arquivo; linhas de baixo para cima, pixels em BGRA.
  const dib = melhor.dados;
  const cabecalho = dib.readUInt32LE(0);
  const largura = dib.readInt32LE(4);
  const altura = Math.abs(dib.readInt32LE(8)) / 2; // a altura inclui a máscara AND
  const bitsPorPixel = dib.readUInt16LE(14);
  if (bitsPorPixel !== 32)
    throw new Error(`.ico de ${bitsPorPixel} bits por pixel não é suportado`);

  const rgba = Buffer.alloc(largura * altura * 4);
  let temAlfa = false;
  for (let y = 0; y < altura; y++) {
    const linha = cabecalho + (altura - 1 - y) * largura * 4;
    for (let x = 0; x < largura; x++) {
      const o = linha + x * 4;
      const d = (y * largura + x) * 4;
      rgba[d] = dib[o + 2];
      rgba[d + 1] = dib[o + 1];
      rgba[d + 2] = dib[o];
      rgba[d + 3] = dib[o + 3];
      if (dib[o + 3] !== 0) temAlfa = true;
    }
  }
  // Ícones antigos deixam o alfa zerado e usam só a máscara: nesse caso, tudo opaco.
  if (!temAlfa) for (let d = 3; d < rgba.length; d += 4) rgba[d] = 255;

  return sharp(rgba, { raw: { width: largura, height: altura, channels: 4 } });
}
