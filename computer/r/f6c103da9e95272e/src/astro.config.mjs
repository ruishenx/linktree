import { portableRuntime } from './tools/portable-runtime.mjs';
import { defineConfig } from 'astro/config';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import starlight from '@astrojs/starlight';
import rehypeBookLinks from './tools/rehype-book-links.mjs';
import { bookHref } from './src/components/book-url.mjs';
import { readFileSync } from 'node:fs';
const { sidebar, root } = JSON.parse(readFileSync(new URL('./src/build-nav.json', import.meta.url), 'utf8'));
const views = ['PageFrame','Header','TwoColumnContent','PageSidebar','SiteTitle','PageTitle','Footer'];
const base = (process.env.PAGES_BASE || '/').replace(/\/+$/, '') || '/';
export default defineConfig({
  base,
  ...(process.env.BOOK_PORTABLE === '1' ? { build: { assets: 'assets' }, vite: { plugins: [portableRuntime()] } } : {}),
  site: process.env.PAGES_ORIGIN || undefined,
  output: 'static',
  trailingSlash: 'always',
  markdown: { remarkPlugins:[remarkMath], rehypePlugins:[[rehypeKatex,{output:'mathml',throwOnError:true}],[rehypeBookLinks,{base}]], shikiConfig: { themes: {light:'github-light',dark:'github-dark'},defaultColor:false } },
  integrations: [starlight({
    title: process.env.BOOK_LANG==='en'?'The Computer Brochure':'计算机手册',
    defaultLocale: 'root',
    locales: {root:process.env.BOOK_LANG==='en'?{label:'English',lang:'en'}:{label:'简体中文',lang:'zh-CN'}},
    sidebar, social: [],
    customCss: ['./src/styles/book.css','./src/styles/jb-content.css','./src/styles/jb-widgets.css','./src/styles/jb-home.css'],
    components: Object.fromEntries(views.map(name=>[name,'./src/components/'+name+'.astro'])),
    head: [{tag:'script', attrs:{type:'module',src:bookHref(root+'/ui/activate.mjs',base)}}],
    pagination:true, expressiveCode:false,
    tableOfContents:{minHeadingLevel:2,maxHeadingLevel:3}
  })]
});
