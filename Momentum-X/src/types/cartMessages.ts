import type { CartItem } from './cart'

export type CartWorkerMessage = 
  | { type: 'ADD_ITEM'; payload: CartItem }
  | { type: 'REMOVE_ITEM'; payload: { productId: string } }
  | { type: 'UPDATE_QUANTITY'; payload: { productId: string; quantity: number } }

export type CartWorkerResponse = 
  | { type: 'CART_UPDATED'; payload: {items: CartItem[]; total: number}}