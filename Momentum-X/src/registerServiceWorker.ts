export function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          console.log('Service Worker registered:', registration.scope)
        })
        .catch((error) => {
          console.error('Service Worker registration failed:', error)
        })
    })

    window.addEventListener('online', () => {
      console.log('Browser back online — notifying Service Worker')
      navigator.serviceWorker.ready.then((registration) => {
        registration.active?.postMessage({ type: 'FLUSH_QUEUE' })
      })
    })
  } else {
    console.warn('Service Workers are not supported in this browser')
  }
}