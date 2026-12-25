import { onMounted, ref } from 'vue'

const initialDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' })

// Render identical markup in all time zones, then keep the original browser formatter.
export function usePublishDate(formatLocalDate) {
  const mounted = ref(false)
  onMounted(() => { mounted.value = true })
  return value => mounted.value ? formatLocalDate(value) : initialDate.format(new Date(value))
}
