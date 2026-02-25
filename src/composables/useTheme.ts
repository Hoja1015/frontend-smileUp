import { ref, watchEffect } from 'vue'

const dark = ref(localStorage.getItem('theme') !== 'light')

export function useTheme() {
  function toggleTheme() {
    dark.value = !dark.value
    localStorage.setItem('theme', dark.value ? 'dark' : 'light')
  }

  watchEffect(() => {
    document.documentElement.setAttribute('data-theme', dark.value ? 'dark' : 'light')
    document.documentElement.classList.toggle('dark', dark.value)
  })

  return { dark, toggleTheme }
}