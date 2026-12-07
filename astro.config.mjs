// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

export default defineConfig({
  // Endereço público, usado nas URLs absolutas (canonical e imagem de prévia).
  // Se o domínio mudar na Vercel, atualize aqui.
  site: 'https://acervo-jet.vercel.app',

  // Fontes baixadas no build e servidas junto com o site (sem depender do Google Fonts).
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Geist',
      cssVariable: '--fonte-geist',
      weights: ['100 900'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Geist Mono',
      cssVariable: '--fonte-geist-mono',
      weights: ['100 900'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['ui-monospace', 'monospace'],
    },
  ],
});
