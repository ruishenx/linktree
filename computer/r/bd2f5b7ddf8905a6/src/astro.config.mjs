import { defineConfig } from 'astro/config';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import starlight from '@astrojs/starlight';
import { readFileSync } from 'node:fs';
const { sidebar, root } = JSON.parse(readFileSync(new URL('./src/build-nav.json', import.meta.url), 'utf8'));
const views = ['PageFrame','Header','TwoColumnContent','PageSidebar','SiteTitle','PageTitle','Footer'];
export default defineConfig({
  output: 'static',
  trailingSlash: 'always',
  markdown: { remarkPlugins:[remarkMath], rehypePlugins:[[rehypeKatex,{output:'mathml',throwOnError:true}]], shikiConfig: { themes: {light:'github-light',dark:'github-dark'},defaultColor:false } },
  integrations: [starlight({
    title: '计算机系统手册',
    defaultLocale: 'root',
    locales: {root:{label:'简体中文',lang:'zh-CN'}},
    sidebar, social: [],
    customCss: ['./src/styles/book.css','./src/styles/jb-content.css','./src/styles/jb-widgets.css','./src/styles/jb-home.css'],
    components: Object.fromEntries(views.map(name=>[name,'./src/components/'+name+'.astro'])),
    head: [{tag:'script', attrs:{type:'module',src:root+'/ui/activate.mjs'}}],
    pagination:true, expressiveCode:false,
    tableOfContents:{minHeadingLevel:2,maxHeadingLevel:3}
  })]
});
