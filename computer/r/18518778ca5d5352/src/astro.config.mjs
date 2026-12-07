import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { readFileSync } from 'node:fs';
const {sidebar, root} = JSON.parse(readFileSync(new URL('./src/build-nav.json', import.meta.url), 'utf8'));
export default defineConfig({
  output: 'static',
  trailingSlash: 'always',
  integrations: [starlight({
    title: '计算机系统手册',
    defaultLocale: 'root',
    locales: {root:{label:'简体中文',lang:'zh-CN'}},
    sidebar,
    social: [],
    customCss: ['./src/styles/book.css'],
    components: {SiteTitle:'./src/components/SiteTitle.astro', PageTitle:'./src/components/PageTitle.astro'},
    head: [{tag:'script', attrs:{type:'module',src:root+'/ui/activate.mjs'}}],
    pagination:false, expressiveCode:false,
    tableOfContents:{minHeadingLevel:2,maxHeadingLevel:2}
  })]
});
