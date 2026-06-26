export function useDarkMode() {
  const isDark = useState('dark-mode', () => false)

  function applyTheme(dark: boolean) {
    if (import.meta.client) {
      document.documentElement.classList.toggle('dark', dark)
      localStorage.setItem('futurepath-theme', dark ? 'dark' : 'light')
    }
  }

  function toggle() {
    isDark.value = !isDark.value
    applyTheme(isDark.value)
  }

  function init() {
    if (import.meta.client) {
      const stored = localStorage.getItem('futurepath-theme')
      if (stored === 'dark') {
        isDark.value = true
      } else if (stored === 'light') {
        isDark.value = false
      } else {
        isDark.value = window.matchMedia('(prefers-color-scheme: dark)').matches
      }
      applyTheme(isDark.value)
    }
  }

  return { isDark, toggle, init }
}
