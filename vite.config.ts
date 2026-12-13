import fs from 'node:fs'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

// Inlines the stylesheet (it is ~9 KiB, and a linked file blocks first paint)
// and preloads the Latin fonts, so they start downloading with the HTML
// instead of after the CSS has been fetched and parsed.
function inlineCssPreloadFonts(): Plugin {
  // Several pages share one stylesheet, so it is removed only after every page used it.
  const inlined = new Set<string>()
  return {
    name: 'inline-css-preload-fonts',
    apply: 'build',
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        for (const file of inlined) delete bundle[file]
      },
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const bundle = ctx.bundle
        if (!bundle) return html
        let out = html
        for (const [file, chunk] of Object.entries(bundle)) {
          if (chunk.type === 'asset' && file.endsWith('.css')) {
            const link = new RegExp(`<link[^>]*href="/${file}"[^>]*>`)
            if (link.test(out)) {
              out = out.replace(link, () => `<style>${chunk.source}</style>`)
              inlined.add(file)
            }
          }
        }
        const preloads = Object.keys(bundle)
          .filter((f) => /(geist|jetbrains-mono)-latin-wght-normal.*\.woff2$/.test(f))
          .map(
            (f) =>
              `<link rel="preload" as="font" type="font/woff2" href="/${f}" crossorigin />`,
          )
          .join('\n    ')
        return out.replace('</head>', `    ${preloads}\n  </head>`)
      },
    },
  }
}


const esc = (t: string) =>
  t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const read = (f: string) =>
  JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, 'src/data', f), 'utf-8'))

// Writes the profile and the project list into the home pages as plain HTML.
// Link previews, search engines and visitors without JavaScript see the work;
// React replaces this markup as soon as it loads.
function prerenderHome(): Plugin {
  const text = {
    en: { hi: (n: string) => `Hi, I'm ${n}.`, projects: 'Projects', contact: 'Got an idea, a team to join or a role to fill? Write to me:', stack: 'Stack', hidden: 'Name hidden until the project is finished', next: 'next' },
    es: { hi: (n: string) => `Hola, soy ${n}.`, projects: 'Proyectos', contact: '¿Tienes una idea, un equipo al que sumarme o un rol por cubrir? Escríbeme:', stack: 'Stack', hidden: 'Nombre oculto hasta que el proyecto esté terminado', next: 'siguiente' },
  }
  return {
    name: 'prerender-home',
    apply: 'build',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const rel = path.relative(import.meta.dirname, ctx.filename).replace(/\\/g, '/')
        const locale = rel === 'index.html' ? 'en' : rel === 'es/index.html' ? 'es' : null
        if (!locale) return html
        const t = text[locale]
        const en = read('profile.json')
        const profile = locale === 'es' ? { ...en, ...read('profile.es.json') } : en
        const projects = read('projects.json')
        const tr = locale === 'es' ? read('projects.es.json') : {}
        const items = projects
          .map((p: Record<string, any>) => {
            const x = { ...p, ...(tr[p.id] ?? {}) }
            const name = x.revealName
              ? x.url
                ? `<a href="${esc(x.url)}">${esc(x.name)}</a>`
                : esc(x.name)
              : `<em>${esc(t.hidden)}</em>`
            const next = x.next ? `<br><small>${t.next}: ${esc(x.next)}</small>` : ''
            const stack = x.stack?.length ? `<br><small>${esc(x.stack.join(' · '))}</small>` : ''
            return `<li><strong>${name}</strong> <small>(${esc(x.status)})</small><br>${esc(x.description)}${next}${stack}</li>`
          })
          .join('\n          ')
        const fallback = `<main style="font-family: system-ui, sans-serif; max-width: 40rem; margin: 3rem auto; padding: 0 1rem; color: #e6e8eb; background: #0b0d10">
        <h1>${esc(t.hi(profile.name))} ${esc(profile.headline)}</h1>
        <p>${esc(profile.chips.join(' · '))}</p>
        <p>${t.stack}: ${esc(profile.stack.join(' · '))}</p>
        <p>${t.contact} <a href="mailto:contact@kreanto.dev" style="color: #f5a524">contact@kreanto.dev</a> · <a href="https://github.com/ming-tsai" style="color: #f5a524">GitHub</a> · <a href="https://linkedin.com/in/ming-tsai" style="color: #f5a524">LinkedIn</a></p>
        ${profile.bio.map((b: string) => `<p>${esc(b)}</p>`).join('\n        ')}
        <h2>${t.projects}</h2>
        <ul>
          ${items}
        </ul>
      </main>`
        return html.replace(/<main style="font-family[\s\S]*?<\/main>/, () => fallback)
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), prerenderHome(), inlineCssPreloadFonts()],
  build: {
    // One HTML page per language and page; all load the same bundle.
    rollupOptions: {
      input: {
        main: path.resolve(import.meta.dirname, 'index.html'),
        es: path.resolve(import.meta.dirname, 'es/index.html'),
        support: path.resolve(import.meta.dirname, 'support/index.html'),
        esSupport: path.resolve(import.meta.dirname, 'es/support/index.html'),
        caseStudy: path.resolve(import.meta.dirname, 'case/me-alcanza/index.html'),
        privacy: path.resolve(import.meta.dirname, 'privacy/index.html'),
        esPrivacy: path.resolve(import.meta.dirname, 'es/privacy/index.html'),
        esCaseStudy: path.resolve(import.meta.dirname, 'es/case/me-alcanza/index.html'),
      },
    },
  },
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, './src') },
  },
})
