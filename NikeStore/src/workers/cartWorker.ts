import type { CartItem } from '../types/cart'
import type { CartWorkerMessage, CartWorkerResponse } from '../types/cartMessages'

let cartItems: CartItem[] = []

export function calculateTotal(items: CartItem[]): number {
  return items.reduce((total, item) => total + item.price * item.quantity, 0)
}
self.onmessage = (event: MessageEvent<CartWorkerMessage>) => {
  const message = event.data

  switch (message.type) {
    case 'ADD_ITEM': {
      const existingItem = cartItems.find(item => item.productId === message.payload.productId)
      if (existingItem) {
        cartItems = cartItems.map(item =>
          item.productId === message.payload.productId
            ? { ...item, quantity: item.quantity + message.payload.quantity }
            : item
        )
      } else {
        cartItems = [...cartItems, message.payload]
      }
      break
    }
    case 'REMOVE_ITEM': {
      cartItems = cartItems.filter(item => item.productId !== message.payload.productId)
      break
    }
    case 'UPDATE_QUANTITY': {
      cartItems = cartItems.map(item =>
        item.productId === message.payload.productId
          ? { ...item, quantity: message.payload.quantity }
          : item
      )
      break
    }
  }

  const response: CartWorkerResponse = {
    type: 'CART_UPDATED',
    payload: {
      items: cartItems,
      total: calculateTotal(cartItems),
    },
  }

  self.postMessage(response)
}
