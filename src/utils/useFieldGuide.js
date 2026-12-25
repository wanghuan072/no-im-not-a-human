import { useI18n } from 'vue-i18n'

export function useFieldGuide() {
  const { tm, locale } = useI18n()
  // Language changes use full document navigation.
  const lang = locale.value
  const guide = tm('fieldGuide')
  const prefix = lang === 'en' ? '' : '/' + lang
  const dateLabel = (number, night = false) => {
    const unit = night ? guide.night : guide.day
    if (lang === 'zh') return '第' + number + unit
    if (lang === 'ja') return number + unit
    if (lang === 'ko') return number + (night ? ' ' : '') + unit
    return unit + ' ' + number
  }
  return { guide, prefix, dateLabel }
}
