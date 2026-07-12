import { useEffect, useRef, useState } from 'react'
import type { CartItem } from '../types/cart'
import type { CartWorkerMessage, CartWorkerResponse } from '../types/cartMessages'

export function useCartWorker() {
  const workerRef = useRef<Worker | null>(null)
  const [items, setItems] = useState<CartItem[]>([])
  const [total, setTotal] = useState(0)

  useEffect(() => {
    const worker = new Worker(new URL('../workers/cartWorker.ts', import.meta.url), {
      type: 'module',
    })
    workerRef.current = worker

    worker.onmessage = (event: MessageEvent<CartWorkerResponse>) => {
      const response = event.data
      if (response.type === 'CART_UPDATED') {
        setItems(response.payload.items)
        setTotal(response.payload.total)
      }
    }

    return () => {
      worker.terminate()
    }
  }, [])

  const sendMessage = (message: CartWorkerMessage) => {
    workerRef.current?.postMessage(message)
  }

  return { items, total, sendMessage }
}