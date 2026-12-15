import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { components } from './build/render.mjs';

// Replaces <!--@name--> tokens in the HTML pages with build-time rendered markup,
// so the menu, hours and structured data are real HTML (good for SEO) and always
// come from src/data/*.mjs.
function includes() {
  return {
    name: 'oddfellows-includes',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const pathname = ctx.path === '/index.html' ? '/' : ctx.path.replace(/index\.html$/, '');
        return html.replace(/<!--@(\w+)-->/g, (m, name) => {
          const fn = components[name];
          if (!fn) throw new Error(`Unknown include <!--@${name}-->`);
          return fn({ pathname });
        });
      },
    },
  };
}

// Preload the three Latin font files used above the fold (hashed names are only known at build time).
function preloadFonts() {
  return {
    name: 'oddfellows-preload-fonts',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        const files = Object.keys(ctx.bundle).filter((k) =>
          /(cormorant-garamond-latin-wght-(normal|italic)|manrope-latin-wght-normal)-[\w-]+\.woff2$/.test(k)
        );
        const tags = files
          .map((f) => `<link rel="preload" as="font" type="font/woff2" href="/${f}" crossorigin>`)
          .join('\n  ');
        return html.replace('</head>', `  ${tags}\n</head>`);
      },
    },
  };
}

export default defineConfig({
  base: '/',
  plugins: [includes(), preloadFonts()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    emptyOutDir: true,
    target: 'es2020',
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        menu: resolve(__dirname, 'menu/index.html'),
        book: resolve(__dirname, 'book/index.html'),
        notfound: resolve(__dirname, '404.html'),
      },
    },
  },
});
