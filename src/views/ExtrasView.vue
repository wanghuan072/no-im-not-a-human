<template>
  <AppHeader />
  <main class="updates">
    <header class="hero">
      <img :src="item.imageUrl" :alt="copy.alt" />
      <div class="container">
        <div class="eyebrow">Steam / {{ copy.notes }}</div>
        <h1>No I'm Not a Human <span>{{ copy.title }}</span></h1>
        <p>{{ copy.intro }}</p>
        <div class="stamp">{{ copy.updated }}<time datetime="2026-12-25">{{ date.format(new Date('2026-12-25')) }}</time></div>
      </div>
    </header>
    <div class="container layout">
      <nav :aria-label="copy.timeline">
        <div class="eyebrow">{{ copy.timeline }}</div>
        <div class="entries">
          <a v-for="entry in updates" :key="entry.id" :href="'#' + entry.id"
             :aria-current="active === entry.id ? 'location' : undefined">
            <strong>{{ entry.label }}</strong>
            <small>{{ entry.topic }}</small>
          </a>
        </div>
      </nav>
      <div class="feed">
        <article v-for="entry in updates" :id="entry.id" :key="entry.id">
          <div class="meta">
            <b>{{ copy[entry.kind] }}</b>
            <strong v-if="entry.label.startsWith('v')">{{ entry.label }}</strong>
            <time :datetime="entry.date">{{ date.format(new Date(entry.date)) }}</time>
          </div>
          <h2>{{ entry.title }}</h2>
          <figure>
            <img :src="entry.image" :alt="entry.alt" />
          </figure>
          <div class="tip"><strong>{{ copy.tip }}</strong>{{ entry.tip }}</div>
          <p v-for="paragraph in entry.body" :key="paragraph">{{ paragraph }}</p>
          <aside v-if="entry.id === 'moonshine'" class="tip">
            <strong>{{ copy.Patch }} v1.4.9 · <time datetime="2026-12-18">{{ date.format(new Date('2026-12-18')) }}</time></strong>
            <h3>{{ copy.patch149.title }}</h3>
            {{ copy.patch149.body }}
            <a class="quiz-link" :href="prefix + '/moonshine#quiz'">{{ $t('fieldGuide.quiz') }} ↗</a>
          </aside>
        </article>
        <footer>
          <h2>{{ copy.plan }}</h2>
          <a :href="prefix + '/moonshine'">{{ $t('fieldGuide.title') }} ↗</a>
          <a :href="prefix + '/wiki'">{{ copy.wiki }} ↗</a>
          <a :href="prefix + '/visitors'">{{ copy.visitors }} ↗</a>
          <a :href="prefix + '/endings'">{{ copy.endings }} ↗</a>
        </footer>
      </div>
    </div>
  </main>
  <AppFooter hide-social-links />
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import AppHeader from '@/components/AppHeader.vue'
import AppFooter from '@/components/AppFooter.vue'
import releases from '@/data/updates'

const { item, lang } = useRoute().meta
const copy = item.copy
const prefix = lang === 'en' ? '' : '/' + lang
const updates = releases.map(entry => {
  const translated = copy.entries[entry.id]
  if (lang !== 'en' && !translated) throw new Error(`Missing update: ${lang}/${entry.id}`)
  return { ...entry, ...translated }
})
const date = new Intl.DateTimeFormat(lang === 'pt' ? 'pt-BR' : lang, { dateStyle: 'long', timeZone: 'UTC' })
const active = ref(updates[0].id)
let articles
function markCurrent() {
  const current = articles.findLast(section => section.getBoundingClientRect().top <= 145)
  active.value = current?.id ?? updates[0].id
}
onMounted(() => {
  articles = updates.map(entry => document.getElementById(entry.id))
  markCurrent()
  window.addEventListener('scroll', markCurrent, { passive: true })
})
onUnmounted(() => window.removeEventListener('scroll', markCurrent))
</script>

<style scoped>
.updates { --mint:#65e4c7; background:#080e0e; color:#eff4ed; padding-top:80px }
.hero { position:relative; isolation:isolate; background:#030706; overflow:hidden; border-bottom:1px solid #253a34 }
.hero img { position:absolute; z-index:-2; width:78%; height:100%; right:0; object-fit:cover; object-position:85% 38% }
.hero::after { content:''; position:absolute; z-index:-1; inset:0; background:linear-gradient(90deg,#030706 32%,#030706b0 46%,transparent 74%),linear-gradient(transparent 65%,#080e0e) }
.hero .container { padding-block:58px 50px }
.eyebrow,.meta,.stamp,.tip strong { font: bold 12px/1.5 monospace; letter-spacing:.12em; text-transform:uppercase; color:var(--mint) }
.eyebrow { display:flex; align-items:center; gap:12px }
.eyebrow::before { content:''; width:26px; height:2px; background:currentColor }
h1 { overflow-wrap:anywhere; max-width: 640px; font:bold clamp(40px,4.4vw,74px)/1.02 Georgia,serif; letter-spacing:-.05em; margin:18px 0 }
h1 span { display:block; font-style:italic; color:var(--mint) }
.hero p { max-width:445px; font-size:17px; color:#d3dfda }
.stamp { margin-top:24px; color:#9aafa7; letter-spacing:.04em }
.layout { padding-block:52px 88px; display:grid; grid-template-columns:230px minmax(0,810px); gap:7%; justify-content:center }
nav { position:sticky; top:115px; align-self:start }
.entries { margin-top:22px }
.entries a { display:block; position:relative; padding:13px 0 13px 24px; border-left:1px solid #36514b; color:#b3c4bf }
.entries a::before { content:''; position:absolute; top:21px; left:-5px; width:9px; height:9px; border-radius:50%; background:#49605a }
.entries a[aria-current]::before { background:var(--mint); box-shadow:0 0 14px #45ffc888 }
.entries a:hover,.entries a[aria-current],footer a { color:var(--mint) }
small { display:block; color:#97aba6; font-size:14px }
article { scroll-margin-top:112px; border-bottom:1px solid #293937; padding-bottom:40px; margin-bottom:46px }
.meta { display:flex; flex-wrap:wrap; align-items:center; gap:14px; letter-spacing:.06em }
.meta b { padding:4px 9px; background:#11332b; border:1px solid #245748; border-radius:3px }
.meta time { color:#a7b9b3; margin-left:auto; font-weight:400 }
h2 { font:bold clamp(27px,2.7vw,40px)/1.15 Georgia,serif; letter-spacing:-.025em; margin:16px 0 24px }
figure { background:black; border:1px solid #263f37; overflow:hidden; border-radius:6px 6px 0 0 }
figure img { display:block; width:100%; max-height:405px; object-fit:contain }
.tip { background:#10231f; padding:18px 24px; line-height:1.6; color:#e1eee7; border-left:3px solid var(--mint); margin-bottom:24px }
.quiz-link { display:block; color:var(--mint); margin-top:12px }
.tip strong { display:block; margin-bottom:5px }
article p { color:#c6d1cb; font-size:17px; line-height:1.8; margin-bottom:18px }
footer a { display:inline-block; font-weight:bold; font-size:15px; border-bottom:1px solid #377260 }
footer a { margin:0 24px 10px 0 }
a:hover { color:white }
@media(max-width:1140px){
  .updates { padding-top:60px }
  .layout { gap:4%; grid-template-columns:190px minmax(0,1fr) }
}
@media(max-width:760px){
  .hero img { top:0; right:0; width:100%; height:36%; object-position:center top }
  .hero::after { background:linear-gradient(transparent 15%,#030706 45%) }
  .hero .container { padding-block:clamp(120px,33vw,170px) 28px }
  h1 { font-size:clamp(31px,9.3vw,48px) }
  .hero p,article p { font-size:16px }
  .layout { display:block; padding-block:26px 48px }
  nav { position:static; margin-bottom:30px }
  .entries { display:flex; flex-wrap:wrap; gap:7px; margin-top:14px }
  .entries a { padding:6px 10px; border:1px solid #324841; border-radius:4px; font-size:14px }
  .entries a::before,small { display:none }
  article { scroll-margin-top:82px }
  .meta { gap:8px; font-size:11px; flex-wrap:wrap }
  .tip { padding:14px 16px }
}
</style>
