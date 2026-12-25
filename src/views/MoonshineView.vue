<template>
  <AppHeader />
  <main class="moon">
    <header class="cover">
      <img src="/images/updates/moonshine.jpg" alt="" />
      <div class="intro">
        <span>No I'm Not a Human / v1.4.11</span>
        <h1>{{ guide.title }}</h1>
        <p>{{ guide.intro }}</p>
        <nav>
          <a href="#quiz">{{ guide.quiz }}</a>
          <a href="#recipe">{{ guide.recipe }}</a>
          <a href="#routes">{{ guide.endings }}</a>
          <a href="#help">{{ copy.help }}</a>
        </nav>
      </div>
    </header>
    <section id="quiz">
      <span>01 / {{ guide.community }}</span>
      <h2>{{ guide.quiz }}</h2>
      <div class="brief">
        <div>
          <h3>{{ copy.plan }}</h3>
          <p>{{ copy.before }}</p>
        </div>
        <p>{{ copy.phone }}</p>
      </div>
      <div class="meter">
        <progress :value="completed.length" max="3" :aria-label="guide.done"></progress>
        <output>{{ completed.length }} / 3</output>
        <button type="button" @click="reset">{{ guide.reset }}</button>
      </div>
      <div class="tiles" :key="round">
        <article v-for="(call, index) in calls" :key="call.day">
          <h3>{{ dateLabel(call.day) }}</h3>
          <h4>{{ copy.questions[index] }}</h4>
          <p>{{ call.hint }}</p>
          <details>
            <summary>{{ guide.reveal }}</summary>
            <strong>{{ call.answer }}</strong>
          </details>
          <label><input v-model="completed" type="checkbox" :value="call.day" /> {{ guide.done }}</label>
        </article>
      </div>
      <aside>{{ guide.fix }} <a :href="prefix + '/updates#v-1.4.11'">v1.4.11 ↗</a></aside>
    </section>
    <section id="recipe">
      <span>02 / Moonshine</span>
      <h2>{{ guide.recipe }}</h2>
      <h3>{{ copy.delivery }}</h3>
      <p>{{ copy.arrival }}</p>
      <ol class="tiles">
        <li v-for="(ingredient, index) in ingredients" :key="ingredient">
          <span>0{{ index + 1 }}</span> {{ ingredient }}
        </li>
      </ol>
      <p>{{ copy.start }}</p>
      <div class="brew">
        <div>
          <label for="brew-day">{{ copy.started }}</label>
          <select id="brew-day" v-model="startDay">
            <option v-for="day in [9, 10, 11, 12, 13]" :key="day" :value="day">{{ dateLabel(day) }}</option>
          </select>
        </div>
        <div>
          <span>{{ copy.ready }}</span>
          <output for="brew-day">{{ dateLabel(startDay + 2) }}</output>
          <p>{{ startDay >= 12 ? copy.late : copy.wait }}</p>
        </div>
      </div>
      <h3>{{ copy.achievements }}</h3>
      <div class="awards">
        <article>
          <h4>AND THE WINNER IS...</h4>
          <p>{{ copy.winner }}</p>
        </article>
        <article>
          <h4>Moonshiner</h4>
          <p>{{ copy.bottle }}</p>
        </article>
      </div>
    </section>
    <section id="routes">
      <span>03 / {{ guide.community }}</span>
      <h2>{{ guide.endings }}</h2>
      <div class="paths">
        <article v-for="route in routes" :id="route.key" :key="route.key">
          <div class="portrait">
            <img :src="'/images/visitors/visitors-0' + route.image + '.webp'" :alt="$t('VisitorsPage.guestCharacters.' + route.person + '.name')" />
            <a :href="prefix + '/visitors#guest-' + route.image">{{ guide.details }} ↗</a>
          </div>
          <div>
            <span>{{ $t('VisitorsPage.guestCharacters.' + route.person + '.name') }}</span>
            <h3>{{ route.title }}</h3>
            <p>{{ $t('EndingsPage.mainEndings.routes.' + route.key) }}</p>
            <h4>{{ copy.checkpoints }}</h4>
            <ol>
              <li v-for="step in copy.routes[route.key]" :key="step">{{ step }}</li>
            </ol>
          </div>
        </article>
      </div>
    </section>
    <section id="help">
      <span>04 / v1.4.11</span>
      <h2>{{ copy.help }}</h2>
      <details v-for="item in copy.faq" :key="item.question">
        <summary>{{ item.question }}</summary>
        <p>{{ item.answer }}</p>
      </details>
      <nav>
        <a :href="prefix + '/guides#daily'">{{ guide.daily }} ↗</a>
        <a :href="prefix + '/endings'">{{ $t('nav.endings') }} ↗</a>
        <a :href="prefix + '/updates#moonshine'">{{ $t('nav.updateHistory') }} ↗</a>
      </nav>
    </section>
  </main>
  <AppFooter hide-social-links />
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import AppHeader from '@/components/AppHeader.vue'
import AppFooter from '@/components/AppFooter.vue'
import { useFieldGuide } from '@/utils/useFieldGuide'

const { guide, prefix, dateLabel } = useFieldGuide()
const { locale } = useI18n()
const translations = import.meta.glob('../data/moonshine/*.json', { eager: true, import: 'default' })
const copy = translations[`../data/moonshine/${locale.value}.json`]
const startDay = ref(9)
const calls = [
  { day: 4, hint: guide.first, answer: guide.lonely },
  { day: 6, hint: guide.second, answer: '6:28' },
  { day: 8, hint: guide.third, answer: guide.virus },
]
const ingredients = [guide.potato, guide.sugar, guide.yeast]
const routes = [
  { key: 'void', image: 7, person: 'char5', title: 'The Void' },
  { key: 'house', image: 4, person: 'girlNextDoor', title: 'House With No Future' },
  { key: 'love', image: 6, person: 'cashier', title: 'Never Leave the Ones You Love' },
]
const completed = ref([])
const round = ref(0)
function reset() {
  completed.value = []
  round.value++
}
</script>

<style scoped>
.moon { --mint:#76e6bf; background:#080f10; color:#f4f5ed; padding:104px 5% 60px; overflow-wrap:anywhere }
.cover, section { max-width:1120px; margin:auto }
.cover { position:relative; isolation:isolate; background:#101c1a; overflow:hidden; border:1px solid #34443e }
.cover img { position:absolute; right:0; height:100%; width:73%; object-fit:cover; z-index:-2 }
.cover::after { content:''; position:absolute; inset:0; background:linear-gradient(90deg,#071110 40%,#071110ed 56%,transparent 81%); z-index:-1 }
.intro { padding:6% 5%; max-width:660px }
span,output { font:700 13px/1.6 monospace; color:var(--mint); letter-spacing:.09em; text-transform:uppercase }
h1 { font-size:clamp(36px,5vw,68px); line-height:1.07; margin:18px 0 }
h2 { font-size:clamp(26px,3vw,40px); margin:9px 0 18px }
h3 { font-size:22px; margin:0 0 12px }
p,aside { color:#c3d2cd; line-height:1.72; font-size:17px; max-width:80ch }
section { padding-top:52px; scroll-margin-top:65px }
nav,.meter,label { display:flex; flex-wrap:wrap; gap:12px; align-items:center }
nav { margin-top:28px }
a,summary,button { color:var(--mint); cursor:pointer; font-weight:600 }
a:hover,summary:hover,button:hover { color:white }
nav a,button { padding:10px 14px; border:1px solid #497467; background:#0c211e; border-radius:5px; text-decoration:none }
.tiles { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:16px; padding:0; margin:20px 0; list-style:none }
article,li { background:#111d1e; border:1px solid #29403d; padding:24px; border-radius:8px }
article { display:flex; flex-direction:column; align-items:flex-start }
article p { margin-bottom:20px }
article img { width:100%; height:195px; object-fit:contain; margin-bottom:18px; background:#080d0d }
article a,details { margin-top:auto }
details { width:100%; border-top:1px solid #355149; padding:15px 0 }
strong { display:block; margin-top:10px; color:#ffdb96; font-size:21px }
input,progress { accent-color:var(--mint) }
input { width:18px; height:18px }
progress { flex:1; min-width:60px }
aside { border-left:3px solid #efa954; background:#211d16; padding:14px 22px; max-width:none }
li { font-size:20px; font-weight:bold }
li span { margin-right:10px }
h4 { margin:0 0 12px; font-size:18px; line-height:1.5; color:#fff1cf }
.brief,.brew,.awards { display:grid; grid-template-columns:1fr 1fr; gap:22px }
.brief,.brew { background:#102222; border-left:3px solid var(--mint); padding:24px; align-items:center; margin:22px 0 28px }
.brew { grid-template-columns:1fr 2fr }
.brew label { font-weight:600 }
.brew select { margin-top:12px; background:#081313; border:1px solid #548876; color:white; border-radius:6px; font:inherit; padding:10px 14px; width:100%; max-width:240px }
.brew output { display:block; font-size:24px; color:#ffdb96; letter-spacing:normal; text-transform:none }
.awards article { border-top:2px solid #b89756 }
.awards p { margin:0 }
.paths { display:grid; gap:18px }
.paths article { display:grid; grid-template-columns: minmax(150px,23%) 1fr; gap:28px; scroll-margin-top:100px }
.paths h3 { margin-top:6px; font-size:26px }
.paths .portrait { text-align:center }
.paths ol { padding-left:22px }
.paths li { font-size:16px; line-height:1.7; font-weight:400; background:transparent; border:none; padding:0 0 8px 4px; color:#d5e4df }
.paths li::marker { color:var(--mint); font-weight:700 }
#help summary { font-size:18px; padding:6px 0 }
#help p { margin-top:10px }
@media(max-width:760px){
  .paths article,.brief,.brew,.awards { grid-template-columns:1fr; gap:16px }
  .paths article,.brief,.brew { padding:18px }
  .moon { padding-top:75px }
  .tiles { grid-template-columns:1fr }
  .cover img { width:100%; height:220px; top:0 }
  .cover::after { background:linear-gradient(transparent 45px,#071110 220px) }
  .intro { padding:175px 20px 25px }
  li { padding:15px }
}
</style>
