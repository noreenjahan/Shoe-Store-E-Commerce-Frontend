import { createMachine } from 'xstate'

export const checkoutMachine = createMachine({
  id: 'checkout',
  initial: 'idle',
  states: {
    idle: {
      on: {
        ITEM_ADDED: 'hasItems',
      },
    },
    hasItems: {
      on: {
        ITEM_ADDED: 'hasItems',
        WENT_OFFLINE_QUEUED: 'pendingSync',
        CHECKOUT: 'checkingOut',
      },
    },
    pendingSync: {
      on: {
        ITEM_ADDED: 'pendingSync',
        WENT_OFFLINE_QUEUED: 'pendingSync',
        SYNC_COMPLETE: 'hasItems',
        // Notice: no CHECKOUT event defined here at all
      },
    },
    checkingOut: {
      on: {
        CHECKOUT_COMPLETE: 'idle',
      },
    },
  },
})