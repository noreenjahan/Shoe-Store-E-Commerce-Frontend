import Dexie, {type Table} from 'dexie'
import type { CartItem } from '../types/cart'

export interface QueuedAction {
  id?: number
  productId: string
  name: string
  price: number
  size: number
  color: string
  quantity: number
  timestamp: number
}

export class NikeDatabase extends Dexie {
    cartItems!: Table<CartItem>
    offlineQueue!: Table<QueuedAction>


constructor() {
    super('NikeDB')
    this.version(1).stores({
      cartItems: 'productId',
      offlineQueue: '++id, productId, timestamp',
    })
  }
}

export const db = new NikeDatabase()