import type { QueuedAction } from '../db/database'
import type { CartItem } from '../types/cart'

export function mergeAndReplay(deviceAQueue: QueuedAction[], deviceBQueue: QueuedAction[]): CartItem[] {
  const allActions = [...deviceAQueue, ...deviceBQueue].sort((a, b) => a.timestamp - b.timestamp)

  let cart: CartItem[] = []

  for (const action of allActions) {
    const existing = cart.find(item => item.productId === action.productId)
    if (existing) {
      cart = cart.map(item =>
        item.productId === action.productId
          ? { ...item, quantity: item.quantity + action.quantity }
          : item
      )
    } else {
      cart = [...cart, {
        productId: action.productId,
        name: action.name,
        price: action.price,
        size: action.size,
        color: action.color,
        quantity: action.quantity,
      }]
    }
  }

  return cart
}