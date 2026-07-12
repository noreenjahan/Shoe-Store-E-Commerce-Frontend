const QUEUE_NAME = 'offline-cart-queue'
const DB_NAME = 'NikeDB'
const DB_VERSION = 1
const STORE_NAME = 'offlineQueue'
const CACHE_NAME = 'khizex-static-v1'

const STATIC_ASSETS = [
  '/images/gray-shoe-1.webp',
  '/images/orange-shoe-2.webp',
  '/images/pink-shoe-3.avif',
  '/images/red-shoe-04.webp',
  '/images/white-shoe-5.jpg',
  '/models/nike_black.glb',
  '/models/nike_orange.glb',
  '/models/nike_pink.glb',
  '/models/nike_air_max.glb',
  '/models/shoe.glb',
]
self.addEventListener('install', (event) => {
  console.log('Service Worker installed')
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('Caching static assets')
      return cache.addAll(STATIC_ASSETS)
    })
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  console.log('Service Worker activated')
  event.waitUntil(self.clients.claim())
})

self.addEventListener('message', (event) => {
  if (event.data?.type === 'FLUSH_QUEUE') {
    console.log('Received flush request from main thread')
    flushQueue()
  }
})

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url)

  if (url.pathname === '/api/cart/add' && event.request.method === 'POST') {
    event.respondWith(handleAddToCartRequest(event.request))
    return
  }

  if (STATIC_ASSETS.includes(url.pathname)) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        return cached || fetch(event.request)
      })
    )
  }
})

async function handleAddToCartRequest(request) {
  try {
    const response = await fetch(request.clone())
    return response
  } catch (error) {
    console.log('Network failed — queueing action for later:', error)
    const requestData = await request.clone().json()
    await queueFailedAction(requestData)
    return new Response(
      JSON.stringify({ queued: true, message: 'Added locally, will sync when online' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )
  }
}

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = (event) => {
      const db = event.target.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function queueFailedAction(data) {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    store.add({ ...data, timestamp: Date.now() })
    tx.oncomplete = () => {
      console.log('Successfully queued to IndexedDB:', data)
      resolve()
    }
    tx.onerror = () => reject(tx.error)
  })
}

async function removeFromQueue(id) {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    store.delete(id)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

async function getQueueCount() {
  const db = await openDB()
  const tx = db.transaction(STORE_NAME, 'readonly')
  const store = tx.objectStore(STORE_NAME)
  return new Promise((resolve, reject) => {
    const request = store.count()
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function flushQueue() {
  const db = await openDB()
  const tx = db.transaction(STORE_NAME, 'readonly')
  const store = tx.objectStore(STORE_NAME)
  const allItems = await new Promise((resolve, reject) => {
    const request = store.getAll()
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })

  console.log(`Flushing ${allItems.length} queued actions`)

  for (const item of allItems) {
    try {
      await fetch('/api/cart/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      })
      await removeFromQueue(item.id)
      console.log('Synced and removed:', item.productId)
    } catch (error) {
      console.log('Still failing, will retry next time:', item.productId)
    }
  }

  const remaining = await getQueueCount()
  if (remaining === 0) {
    const clients = await self.clients.matchAll()
    clients.forEach((client) => client.postMessage({ type: 'QUEUE_FLUSHED' }))
  }
}