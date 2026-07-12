# Momentum-X — Offline-First Shoe E-Commerce Frontend

A frontend-only shoe store built for the Khizex Frontend Engineering Internship 1-Week Build Challenge. The core engineering focus is **offline-first architecture**: the app keeps working when the network drops, never blocks the UI thread during cart/pricing calculations, syncs correctly across multiple devices, and features interactive 3D shoe models.

---

## Tech Stack

- **Framework:** React + Vite, strict TypeScript throughout (`strict: true`, zero `any`)
- **Styling:** Tailwind CSS
- **Routing:** React Router
- **3D:** React Three Fiber (`@react-three/fiber`) + `@react-three/drei`
- **Concurrency:** Native Web Workers
- **Offline networking:** Hand-written Service Worker (no Workbox)
- **Local persistence:** IndexedDB (raw API in the Service Worker; Dexie.js wrapper on the main thread)
- **State/flow control:** XState (finite state machine for checkout)

---

## Architecture Overview

The app is split into three separate execution contexts that only communicate via typed message-passing — never by sharing variables directly:

1. **Main thread (React UI)** — renders the catalog, product pages, cart, and dispatches actions. Never performs cart math or network-failure handling itself.
2. **Web Worker (`src/workers/cartWorker.ts`)** — owns all cart state mutation and price calculation.
3. **Service Worker (`public/sw.js`)** — intercepts network requests, queues failed "Add to Cart" syncs in IndexedDB, caches static assets (product images, 3D models) for offline use, and auto-flushes the queue on reconnect.

This separation is what makes the app resilient: even if the network is completely down, the Web Worker keeps the cart fully interactive (it doesn't care about connectivity), while the Service Worker transparently handles hiding sync failures from the user and retrying later.

---

## Web Worker Message Protocol

All cart mutations and price/total calculations run inside `src/workers/cartWorker.ts`, never in React components. Communication uses a typed, discriminated-union message protocol (`src/types/cartMessages.ts`):

**Main thread → Worker (`CartWorkerMessage`):**
```typescript
type CartWorkerMessage =
  | { type: 'ADD_ITEM'; payload: CartItem }
  | { type: 'REMOVE_ITEM'; payload: { productId: string } }
  | { type: 'UPDATE_QUANTITY'; payload: { productId: string; quantity: number } }
```

**Worker → Main thread (`CartWorkerResponse`):**
```typescript
type CartWorkerResponse =
  | { type: 'CART_UPDATED'; payload: { items: CartItem[]; total: number } }
```

The main thread sends an action via `postMessage`; the Worker mutates its in-memory cart state, recalculates the total, and sends back the full updated cart. The discriminated union means TypeScript narrows `payload`'s shape automatically based on `type`, so each `case` in the Worker's `switch` statement is fully type-safe.

`ADD_ITEM` merges into an existing line item (matching by `productId`) by incrementing quantity, rather than creating duplicate entries — this same merge logic is reused by the multi-device replay strategy (see below).

The connection is managed via a custom hook (`src/hooks/useCartWorker.ts`) and exposed app-wide through React Context (`src/context/CartContext.tsx`), so any component can read cart state or dispatch actions without prop-drilling or creating a second, disconnected Worker instance.

---

## Service Worker: Offline Queueing Logic

`public/sw.js` is hand-written — no Workbox or similar abstraction.

**On `install`:** pre-caches a fixed list of static assets (product images, `.glb` 3D models) into Cache Storage, so they render correctly even when offline.

**On `fetch`:**
- Requests to `/api/cart/add` are intercepted by `handleAddToCartRequest`.
- Requests matching a cached static asset path are served cache-first, falling back to network.

**Offline "Add to Cart" flow:**
1. The UI calls `fetch('/api/cart/add', ...)` to simulate syncing the cart action to a server.
2. The Service Worker attempts the real request.
3. If it fails (no connectivity), the Service Worker:
   - Writes the action into IndexedDB (`offlineQueue` store), stamped with `Date.now()`.
   - Returns a **synthetic success response** (`{ queued: true }`) instead of surfacing an error — from the user's perspective, "Add to Cart" always appears to succeed.

**Auto-flush on reconnect:**
- The main thread listens for the browser's `online` event (more reliable there than inside the Service Worker itself) and posts a `FLUSH_QUEUE` message to the Service Worker.
- The Service Worker reads all queued actions from IndexedDB, retries each via `fetch`, and removes successfully-synced entries.
- Once the queue is fully empty, it notifies the main thread with a `QUEUE_FLUSHED` message, which the checkout state machine listens for to unblock checkout.

---

## IndexedDB Usage

IndexedDB is used instead of LocalStorage for two reasons required by the spec:
- **Asynchronous, non-blocking:** LocalStorage's synchronous API blocks the main thread on every read/write; IndexedDB does not.
- **Structured data support:** LocalStorage only stores strings, requiring manual JSON serialization for anything beyond primitives. IndexedDB natively stores structured objects/arrays.

Two tables are used:
- `offlineQueue` (raw IndexedDB API, inside the Service Worker) — stores queued sync actions with `id`, cart fields, and `timestamp`.
- `cartItems` (Dexie.js wrapper, main thread, `src/db/database.ts`) — available for persisting live cart state across sessions.

Both survive page refresh and browser close/reopen, verified manually via DevTools → Application → IndexedDB.

---

## Checkout State Machine

Modeled with XState (`src/machines/checkoutMachine.ts`). States:

- `idle` — no cart activity yet
- `hasItems` — cart has items, nothing pending offline sync → checkout allowed
- `pendingSync` — at least one action is queued offline, not yet synced → checkout **structurally blocked**
- `checkingOut` — checkout in progress

```
idle --(ITEM_ADDED)--> hasItems
hasItems --(ITEM_ADDED)--> hasItems
hasItems --(WENT_OFFLINE_QUEUED)--> pendingSync
hasItems --(CHECKOUT)--> checkingOut
pendingSync --(ITEM_ADDED)--> pendingSync
pendingSync --(WENT_OFFLINE_QUEUED)--> pendingSync
pendingSync --(SYNC_COMPLETE)--> hasItems
checkingOut --(CHECKOUT_COMPLETE)--> idle
```

**Why this is a structural block, not just a disabled button:** the `pendingSync` state's event map has no `CHECKOUT` transition defined at all. In XState, dispatching an event with no matching transition for the current state is a no-op — the state simply does not change. This means checkout cannot be triggered while `pendingSync` is active, regardless of how the `CHECKOUT` event is dispatched (button click, direct function call, or otherwise). The disabled/greyed-out Checkout button in the UI (`src/pages/Cart.tsx`) is an additional UX layer on top of this — the actual enforcement lives in the machine definition itself, not the button's `disabled` attribute.

The machine transitions to `pendingSync` when `ProductCard`'s `handleBuyNow` receives a `{ queued: true }` response from the Service Worker, and transitions back to `hasItems` when the Service Worker posts `QUEUE_FLUSHED` after a fully successful flush.

---

## Multi-Device Merge Strategy

**Chosen strategy: timestamp-ordered replay.**

**Alternatives considered and rejected:**
- **Union-merge with dedup** — combining unique items from both devices doesn't, by itself, correctly resolve quantity conflicts on the same item; it needs additional logic layered on top anyway.
- **Last-write-wins** — risks silently discarding a genuine user action. If Device A adds Item X and Device B (unaware of A's action) adds Item Y, last-write-wins style resolution can incorrectly overwrite/lose one device's contribution instead of preserving both.

**Why timestamp-ordered replay:** rather than treating this as merging two *final states*, it treats both devices' offline queues as one interleaved sequence of individual actions. Sorting the combined queue by `timestamp` and replaying each action through the same merge logic already used by the Web Worker (`ADD_ITEM` increments quantity on an existing line item, otherwise adds a new one) reconstructs exactly what would have happened had all actions occurred, in order, on a single device. No information is discarded, and quantity conflicts resolve correctly.

**Implementation:** `src/utils/mergeQueues.ts` — `mergeAndReplay(deviceAQueue, deviceBQueue)` combines, sorts by `timestamp`, and replays both queues into a single resulting cart.

**Demonstrated:** `/merge-demo` route (`src/pages/MergeDemo.tsx`) — simulates two hardcoded offline queues (Device A / Device B) with a genuine conflict (both devices queue an action for the same product at different timestamps with different quantities). Clicking "Simulate Reconnect & Merge" runs the real merge function and displays the correctly combined result (matching quantities are summed, not overwritten or duplicated).

---

## 3D Product Viewer

Built with React Three Fiber + drei. Per the spec's performance requirements:

- **Lazy-loaded:** the 3D viewer component is loaded via `React.lazy()` + dynamic `import()`, code-split from the initial bundle so it doesn't block first page load.
- **Paused off-screen:** `react-intersection-observer`'s `useInView` hook conditionally mounts/unmounts the `<Canvas>` — when scrolled out of view, rendering stops entirely and a lightweight placeholder is shown instead.
- **WebGL fallback:** `src/utils/checkWebGL.ts` detects WebGL support; if unavailable, the product's static image is shown instead of attempting to render the 3D canvas.
- Each product has its own `.glb` model path and tuned `scale` value (`modelPath` / `modelScale` fields on the `Product` type), so models can be swapped independently per shoe.

---

## Known Limitations / Simplifications

- `/api/cart/add` is a mock endpoint with no real backend — it always 404s. The Service Worker's `fetch` only treats *genuine network failures* (no connectivity) as a reason to queue, not HTTP error codes; a production version would also check `response.ok` and treat server errors as retry-worthy.
- All shoes currently share a small set of `.glb` models (not one fully unique model per product) due to asset-sourcing time constraints within the 1-week build.
- The multi-device merge is demonstrated with a hardcoded simulation (`/merge-demo`) rather than two live physical devices, since testing infrastructure for genuinely separate devices wasn't available — the underlying merge function operates on real `QueuedAction[]` data from IndexedDB and is not simulation-specific.

---

## Running Locally

```bash
npm install
npm run dev
```

Visit `http://localhost:5173`. To test offline behavior: DevTools → Network tab → set throttling to "Offline", then use "Add to Cart" and observe queueing behavior; switch back to "No throttling" to observe auto-flush.