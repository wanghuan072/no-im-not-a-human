<template>
  <div class="visitors-page">
    <AppHeader />

    <!-- Hero Section -->
    <section class="section hero">
      <div class="container">
        <div class="hero-content">
          <h1 class="hero-title" v-html="$t('VisitorsPage.hero.title', {}, { raw: true })"></h1>
          <p class="hero-subtitle" v-html="$t('VisitorsPage.hero.subtitle', {}, { raw: true })"></p>
          <div
            class="hero-description"
            v-html="$t('VisitorsPage.hero.description', {}, { raw: true })"
          ></div>
        </div>
      </div>
    </section>

    <div class="container filters">
      <input v-model="query" type="search" :placeholder="guide.search" :aria-label="guide.search" />
      <select v-model="group" :aria-label="$t('nav.visitors')">
        <option value="">{{ guide.all }}</option>
        <option v-for="section in sections" :key="section.key" :value="section.key">
          {{ $t('VisitorsPage.' + section.key + '.title') }}
        </option>
      </select>
      <button type="button" @click="reset">{{ guide.reset }}</button>
      <div class="statuses">
        <button v-for="type in types" :key="type" type="button" :aria-pressed="status === type"
          @click="status = type">{{ guide[type] }}</button>
        <output>{{ matches.length }} / {{ roster.length }}</output>
      </div>
      <p>{{ guide.caution }}</p>
      <p v-if="!matches.length" role="status">{{ guide.empty }}</p>
    </div>

    <section v-for="section in visibleSections" :id="section.id" :key="section.id"
      class="section" :class="section.id">
      <div class="container">
        <div class="content-wrapper">
          <h2 class="section-title">{{ $t('VisitorsPage.' + section.key + '.title') }}</h2>
          <div class="character-grid">
            <div v-for="person in section.people" :id="'guest-' + person.id" :key="person.id"
              class="character-card" :class="person.style">
              <div v-if="person.image" class="character-image">
                <img :src="'/images/visitors/visitors-' + person.image + '.webp'" :alt="person.copy.name" />
              </div>
              <div class="character-info">
                <h3>{{ person.copy.name }}</h3>
                <p class="character-role">{{ person.copy.role }}</p>
                <p v-for="line in person.lines" :key="line" v-html="line"></p>
                <details>
                  <summary>{{ guide.details }}</summary>
                  <p>{{ guide[person.status || 'unknown'] }}
                    <template v-if="person.night"> · {{ dateLabel(person.night, true) }}</template>
                  </p>
                  <template v-if="person.ending">
                    <p>{{ $t('EndingsPage.mainEndings.routes.' + person.ending) }}</p>
                    <a :href="prefix + '/moonshine#routes'">{{ guide.endings }} ↗</a>
                  </template>
                  <a v-else-if="person.id === 25 || person.id === 53" :href="prefix + '/endings'">
                    {{ $t('EndingsPage.mainEndings.ending4.title') }} ↗
                  </a>
                  <a v-else-if="person.night" :href="prefix + '/guides#daily'">{{ guide.daily }} ↗</a>
                  <a v-else :href="'#guest-' + person.id">#{{ person.id }} · {{ person.copy.name }}</a>
                </details>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <AppFooter />
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import AppHeader from '../components/AppHeader.vue'
import AppFooter from '../components/AppFooter.vue'
import { useFieldGuide } from '@/utils/useFieldGuide'
import { roster } from '@/data/roster'
import '@/assets/css/public.css'

const { tm } = useI18n()
const { guide, prefix, dateLabel } = useFieldGuide()
const sections = [
  { id: 'main-characters', key: 'mainCharacters' },
  { id: 'neighbors', key: 'guestCharacters' },
  { id: 'special-characters', key: 'specialCharacters' },
  { id: 'tv-characters', key: 'tvCharacters' },
]
const types = ['all', 'human', 'visitor', 'random', 'unknown']
const query = ref('')
const group = ref('')
const status = ref('all')
function reset() {
  query.value = ''
  group.value = ''
  status.value = 'all'
}
const normalize = text => text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
const people = roster.map(person => {
  const copy = tm('VisitorsPage.' + person.key)
  const lines = [copy.description, copy.description1, copy.description2, copy.desc1, copy.desc2].filter(Boolean)
  return { ...person, copy, lines, search: normalize([copy.name, copy.role, person.alias].join(' ')) }
})
const matches = computed(() => {
  const term = normalize(query.value.trim())
  return people.filter(person => (!group.value || person.key.startsWith(group.value + '.'))
    && (status.value === 'all' || (person.status || 'unknown') === status.value)
    && person.search.includes(term))
})
const visibleSections = computed(() => sections.map(section => ({
  ...section, people: matches.value.filter(person => person.key.startsWith(section.key + '.')),
})).filter(section => section.people.length))
</script>

<style scoped>
.filters,.statuses { display:flex; flex-wrap:wrap; align-items:center; gap:12px }
.filters { padding-block:28px; color:#c5d9cf; line-height:1.6 }
.filters input,.filters select,.filters button { padding:12px 15px; border:1px solid #467164; border-radius:7px; background:#0d1918; color:white; font:inherit; max-width:100% }
.filters input { flex:1 1 260px; min-width:0 }
.filters button,summary,.filters select { cursor:pointer }
.statuses { width:100% }
.filters button[aria-pressed=true] { background:#78e6bd; color:#071610 }
.character-card { scroll-margin-top:105px }
.character-card:target { border-color:#78e6bd }
summary { margin-top:14px; color:#78e6bd }

/* Hero Section */
.section.hero {
  padding: 100px 0 40px 0;
  background: #000;
  position: relative;
  overflow: hidden;
}

.section.hero::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: url('/images/about-img.webp');
  background-size: cover;
  background-position: right center;
  background-repeat: no-repeat;
  z-index: 1;
  opacity: 0.8;
}

.section.hero::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(
    to right,
    rgba(0, 0, 0, 1) 0%,
    rgba(0, 0, 0, 1) 40%,
    rgba(0, 0, 0, 0.8) 55%,
    rgba(0, 0, 0, 0.4) 70%,
    rgba(0, 0, 0, 0.1) 85%,
    rgba(0, 0, 0, 0) 100%
  );
  z-index: 2;
}

.section.hero .container {
  position: relative;
  z-index: 3;
}

.hero-title {
  font-size: 64px;
  font-weight: bold;
  margin-bottom: 24px;
  color: white;
  text-align: center;
}

.hero-title .highlight {
  font-family: 'Creepster', cursive;
  color: #00ff88;
  text-shadow: 0 0 10px #00ff88;
  font-weight: normal;
}

.highlight-text {
  color: #00ff88;
  font-weight: bold;
  text-shadow: 0 0 5px rgba(0, 255, 136, 0.3);
}

.hero-subtitle {
  font-size: 20px;
  color: #ccc;
  text-align: center;
  margin-bottom: 40px;
  font-style: italic;
}

.hero-description p {
  font-size: 16px;
  color: #fff;
  line-height: 1.8;
  margin-bottom: 20px;
  text-align: justify;
}

.hero-description strong {
  color: #00ff88;
  font-weight: bold;
}

/* Section Styling */
.section {
  padding: 80px 0;
  position: relative;
}

.section.main-characters {
  background: linear-gradient(135deg, #0d1b0d 0%, #0a0a0a 50%, #0d1b0d 100%);
}

.section.neighbors {
  background: linear-gradient(135deg, #0d0d1a 0%, #111111 50%, #0d0d1a 100%);
}

.section.fixed-guests {
  background: linear-gradient(135deg, #1a0d0d 0%, #0a0a0a 50%, #1a0d0d 100%);
}

.section.random-guests {
  background: linear-gradient(135deg, #0d0d1a 0%, #111111 50%, #0d0d1a 100%);
}

.section.special-characters {
  background: linear-gradient(135deg, #1a0d0d 0%, #0a0a0a 50%, #1a0d0d 100%);
}

.section.more-guests {
  background: linear-gradient(135deg, #0d0d1a 0%, #111111 50%, #0d0d1a 100%);
}

.section.tv-characters {
  background: linear-gradient(135deg, #0d1b0d 0%, #0a0a0a 50%, #0d1b0d 100%);
}

.section-title {
  font-family: 'Creepster', cursive;
  font-size: 48px;
  text-align: center;
  color: #00ff88;
  margin-bottom: 60px;
  text-shadow: 0 0 20px rgba(0, 255, 136, 0.5);
}

/* Character List Layout */
.character-grid {
  display: flex;
  flex-direction: column;
  gap: 40px;
  margin-bottom: 60px;
}

.character-card {
  display: flex;
  gap: 30px;
  align-items: flex-start;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  border: 1px solid rgba(0, 255, 136, 0.2);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
  padding: 30px;
  transition: all 0.3s ease;
}

.character-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.7), 0 0 20px rgba(0, 255, 136, 0.2);
  border-color: rgba(0, 255, 136, 0.4);
}

.character-card.main-character {
  border-color: rgba(0, 255, 136, 0.4);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5), 0 0 15px rgba(0, 255, 136, 0.3);
}

.character-card.human {
  border-color: rgba(0, 150, 255, 0.3);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(0, 150, 255, 0.1);
}

.character-card.human:hover {
  border-color: rgba(0, 150, 255, 0.5);
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.7), 0 0 20px rgba(0, 150, 255, 0.3);
}

.character-card.visitor {
  border-color: rgba(255, 0, 0, 0.3);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 0, 0, 0.1);
}

.character-card.visitor:hover {
  border-color: rgba(255, 0, 0, 0.5);
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.7), 0 0 20px rgba(255, 0, 0, 0.3);
}

.character-image {
  flex: 0 0 200px;
  aspect-ratio: 2/3;
  border-radius: 10px;
  overflow: hidden;
}

.character-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.character-card:hover .character-image img {
  transform: scale(1.05);
}

.character-info {
  flex: 1;
  padding: 0;
}

.character-info h3 {
  color: #00ff88;
  font-size: 24px;
  margin-bottom: 10px;
  font-weight: bold;
  text-shadow: 0 0 10px rgba(0, 255, 136, 0.3);
}

.character-role {
  color: #888;
  font-size: 14px;
  font-style: italic;
  margin-bottom: 15px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.character-info p {
  color: #e0e0e0;
  font-size: 16px;
  line-height: 1.8;
  margin-bottom: 15px;
  text-align: justify;
}

.character-info strong {
  color: #00ff88;
  font-weight: bold;
  text-shadow: 0 0 5px rgba(0, 255, 136, 0.3);
}

/* Link Styles */
a {
  color: #00ff88;
  text-decoration: underline;
  text-decoration-color: #00ff88;
  text-underline-offset: 3px;
  transition: all 0.3s ease;
  font-weight: 600;
}

a:hover {
  color: #00cc66;
  text-decoration-color: #00cc66;
  text-shadow: 0 0 8px rgba(0, 255, 136, 0.4);
}

/* Special styling for links in different contexts */
.hero-description a,
.character-info a {
  color: #00ff88;
  text-decoration: underline;
  text-decoration-color: #00ff88;
  text-underline-offset: 3px;
  transition: all 0.3s ease;
  font-weight: 600;
}

.hero-description a:hover,
.character-info a:hover {
  color: #00cc66;
  text-decoration-color: #00cc66;
  text-shadow: 0 0 8px rgba(0, 255, 136, 0.4);
}

/* Responsive Design */
@media (max-width: 1024px) {
  .character-card {
    flex-direction: column;
    gap: 20px;
  }
}

@media (max-width: 768px) {
  .section {
    padding: 20px 0;
  }

  .section.hero {
    padding: 70px 0 20px 0;
  }

  .hero-title {
    font-size: 24px;
    margin-bottom: 10px;
  }

  .hero-description p {
    font-size: 12px;
    line-height: 1.5;
    margin-bottom: 10px;
  }

  .hero-subtitle {
    font-size: 12px;
    margin-bottom: 10px;
  }

  .section-title {
    font-size: 20px;
    margin-bottom: 10px;
  }

  .character-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
    margin-bottom: 10px;
  }

  .character-card {
    padding: 10px;
    gap: 10px;
  }

  .character-image {
    flex: none;
    width: 100%;
    aspect-ratio: 2/3;
  }

  .character-info h3 {
    font-size: 16px;
    margin-bottom: 8px;
  }

  .character-role {
    font-size: 12px;
    margin-bottom: 10px;
  }

  .character-info p {
    font-size: 12px;
    line-height: 1.5;
    margin-bottom: 8px;
  }
}
</style>