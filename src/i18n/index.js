import { createI18n } from 'vue-i18n'

import en from '../locales/en.json'
import zh from '../locales/zh.json'
import ja from '../locales/ja.json'
import ru from '../locales/ru.json'
import ko from '../locales/ko.json'
import de from '../locales/de.json'
import fr from '../locales/fr.json'
import es from '../locales/es.json'
import pt from '../locales/pt.json'

const messages = { en, zh, ja, ru, ko, de, fr, es, pt }
export const supportedLanguages = Object.keys(messages)

// Each concurrent render owns its locale.
export const createSiteI18n = (locale) => createI18n({
  legacy: false,
  locale,
  fallbackLocale: 'en',
  messages,
  warnHtmlMessage: false,
  allowComposition: true
})
