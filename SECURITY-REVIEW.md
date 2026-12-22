# Project Health and Security Review

## Scope

Read-only audit of the Expo/React Native frontend, Express backend, MongoDB/Mongoose models, authentication and authorization, API routes, cart and checkout, orders, reservations, navigation, state, validation, configuration, and maintainability.

No credentials or environment-variable values are reproduced in this document. No application source files were intentionally changed during the audit. An automated Expo lint attempt was stopped after it began dependency setup; no ESLint result was produced.

## Security finding summary

| # | Severity | File | Lines | Vulnerability | Confidence |
|---|----------|------|-------|---------------|------------|
| 1 | 🔴 CRITICAL | server/controllers/reservationController.js | 8-18 | Reservation creation uses field names that do not exist in the Reservation model, preventing validation and persistence | 10/10 |
| 2 | 🟠 HIGH | app.json | 40-42; src/api/client.js | 6-10,20-25 | Cleartext HTTP and Android cleartext traffic expose bearer tokens on mobile networks | 9/10 |
| 3 | 🟠 HIGH | server/controllers/orderController.js | 6-18 | Order prices and totals are accepted from the client instead of being calculated server-side | 9/10 |
| 4 | 🟠 HIGH | server/controllers/orderController.js | 34-39 | Order lookup has no ownership check and can expose another user's order to an authenticated user | 9/10 |
| 5 | 🟠 HIGH | server/controllers/authController.js | 17-17 | Registration request body, including the password, is written to server logs | 9/10 |
| 6 | 🟠 HIGH | server/routes/menuRoutes.js | 4-7 | Menu create, update, and delete endpoints are public and have no authentication or role authorization | 9/10 |
| 7 | 🟠 HIGH | src/context/AuthContext.tsx; src/context/CartContext.tsx | 43-55,122-125 | Logout and authentication transitions do not clear in-memory cart and order state, or reload orders after login | 8/10 |
| 8 | 🟠 HIGH | app/checkout.tsx | 22-39,94-99 | The Card option is presented as usable but only stores the label as orderType; no Safepay payment verification exists | 9/10 |
| 9 | 🟠 HIGH | server/models/Order.js; server/controllers/orderController.js | 5-8,16-20 | Order totals and item pricing lack server-side integrity and currently permit inconsistent or duplicate total fields | 9/10 |
| 10 | 🟡 MEDIUM | server/controllers/reservationController.js | 34-35 | Reservation population requests `capacity`, but the Table model defines `seats` | 9/10 |
| 11 | 🟡 MEDIUM | server/controllers/authController.js; server/middleware/auth.js | 69-92,5-35 | Login has no rate limiting or account-lock protection, and long-lived JWT sessions have no refresh/revocation flow | 8/10 |
| 12 | 🟡 MEDIUM | src/context/AuthContext.tsx | 43-53 | Stored user/token values are trusted without validating the token or refreshing the profile; expired sessions can remain visibly logged in | 8/10 |
| 13 | 🟡 MEDIUM | server/controllers/orderController.js | 64-70 | Order status accepts any value because it has no status allowlist in the controller or model | 9/10 |
| 14 | 🟡 MEDIUM | server/controllers/authController.js | 19-22,69-75 | Authentication requests have incomplete server-side validation for email format, password length, and request shape | 8/10 |
| 15 | 🟡 MEDIUM | app/address.tsx; app/checkout.tsx | 39-69,62-69 | Saved delivery address is not loaded by checkout, and the checkout screen only displays placeholder address text | 9/10 |
| 16 | 🟡 MEDIUM | app/tabs/orders.tsx | 48-48 | Orders UI renders `item.emoji`, but the Order API item schema does not provide an emoji field | 9/10 |
| 17 | 🟡 MEDIUM | app/order-success.tsx | 37-38 | Order-success content hardcodes Spice Garden and an estimated delivery time instead of deriving it from the order/cart | 9/10 |
| 18 | 🟡 MEDIUM | src/hooks/useCart.ts; src/reducers/cartReducer.ts; src/components/ui/MenuItemCard.tsx | 2-2,1-1,9-9 | Several helper/legacy files use broken relative imports or reference missing modules | 9/10 |
| 19 | 🟡 MEDIUM | src/components; src/hooks/use-theme.ts | multiple | Legacy template components retain mismatched exports and theme APIs, and `npx tsc --noEmit` currently fails across these files | 9/10 |
| 20 | ⚪ LOW | server/server.js; server/controllers/*.js | 9-9, controller catch blocks | CORS is unrestricted and several handlers log or return internal error details; production hardening is missing | 7/10 |

## Critical and high findings

### 1. Reservation creation is broken

- **File/function:** `server/controllers/reservationController.js` — `createReservation`
- **Problem:** The controller reads `reservationDate` and `reservationTime`, then tries to save those fields. The `Reservation` model requires `date` and `time`, while Mongoose ignores unknown fields by default. The save will fail required-field validation and can reach a 500 response.
- **Severity:** Critical
- **Recommended fix:** Map request fields to `date` and `time`, validate a real table ID and guest count, verify table availability/seating if that behavior is desired, and add 400/404/409 handling.
- **Cross-feature impact:** Reservations, table management, and future reservation UI/API consumers are affected.

### 2. API traffic exposes credentials and tokens

- **Files/functions:** `app.json` Android cleartext configuration; `src/api/client.js` mobile and web `BASE_URL`, request interceptor
- **Problem:** Mobile requests use HTTP and Android is configured to permit cleartext traffic. The Axios interceptor sends the persisted JWT with those requests.
- **Severity:** High
- **Recommended fix:** Use HTTPS, remove the cleartext override, use environment/configuration-based API URLs, and retain HTTP only in a strictly isolated development setup.
- **Cross-feature impact:** Authentication, profile, cart, order, and reservation endpoints all use this transport.

### 3. Order prices and totals are not authoritative

- **Files/functions:** `server/controllers/orderController.js` — `addOrderItems`; `server/models/Order.js`; `src/context/CartContext.tsx` — `placeOrder`
- **Problem:** Submitted item names, prices, quantities, and totals are accepted directly. The frontend can modify them, and the server can store a self-consistent-looking but incorrect order. The model also allows both `total` and `totalAmount` and does not require either.
- **Severity:** High
- **Recommended fix:** Re-fetch every referenced MenuItem, verify it exists and is available, reject duplicates/invalid quantities, calculate the total and delivery pricing server-side, and keep one canonical total field.
- **Cross-feature impact:** Checkout, Safepay, order history, refunds, and future payment reconciliation.

### 4. Order lookup lacks ownership protection

- **File/function:** `server/controllers/orderController.js` — `getOrderById`
- **Problem:** Any authenticated user who knows or obtains another order ID can fetch it. The response populates the order owner's name and email.
- **Severity:** High
- **Recommended fix:** First match the order by `_id` and `user: req.user.id`, or use an explicit role-based manager/admin path.
- **Cross-feature impact:** Order tracking, customer privacy, and manager order views.

### 5. Registration password is logged

- **File/function:** `server/controllers/authController.js` — `registerUser`
- **Problem:** The entire registration body is logged. If it contains credentials, server logs capture the password.
- **Severity:** High
- **Recommended fix:** Remove request-body logging and log only non-sensitive events or redacted fields.
- **Cross-feature impact:** Authentication and operations/log monitoring.

### 6. Menu mutations are publicly writable

- **File/function:** `server/routes/menuRoutes.js`
- **Problem:** POST, PUT, and DELETE menu operations have no `protect` or manager/admin middleware.
- **Severity:** High
- **Recommended fix:** Apply JWT and role middleware, preferably manager/admin, and validate all mutation fields server-side.
- **Cross-feature impact:** Menu browsing, cart item metadata, orders, and Safepay item reconciliation.

### 7. Authentication transitions leave stale client state

- **Files/functions:** `AuthContext.tsx` `loadUser` and `logout`; `CartContext.tsx` `loadOrders`
- **Problem:** Cart and order state are provider-level in-memory state. They are not cleared on logout and order history is loaded only when the provider mounts. After login in an already-mounted app session, orders may remain empty.
- **Severity:** High
- **Recommended fix:** Reload orders and/or clear cart/orders when authentication state changes. Clear user-specific cart and order state on logout. Store cart persistence only as an explicit product decision.
- **Cross-feature impact:** Profile, login/logout, orders, cart, checkout, and Safepay.

### 8. Card payment is not implemented

- **File/function:** `app/checkout.tsx` — payment selection and `handlePlaceOrder`
- **Problem:** Selecting Card only changes local UI and is passed to `placeOrder(paymentMethod)`, ultimately becoming `orderType`. It does not initiate or verify a payment.
- **Severity:** High
- **Recommended fix:** Safepay implementation should require a separate checkout/payment state, server-side payment initialization and verification, and an order status tied to verified payment before successful fulfillment.
- **Cross-feature impact:** Checkout, order status, order success, and order history.

### 9. Order status and model integrity need server enforcement

- **Files/functions:** `server/controllers/orderController.js` — `updateOrderStatus`; `server/models/Order.js`
- **Problem:** Status is not constrained to a validated set, and order totals are optional and duplicated.
- **Severity:** High
- **Recommended fix:** Define canonical status/orderType enums and require values. Recalculate or require an authoritative server total.
- **Cross-feature impact:** Customer order history, manager updates, and payment reconciliation.

## Medium findings

### 10. Reservation population is inconsistent

- **File/function:** `server/controllers/reservationController.js` — `getMyReservations`
- **Problem:** It populates `capacity`, but `Table` defines `seats`.
- **Recommended fix:** Populate `seats` or add an intentional API alias. Keep a single field name across model/controller/frontend.
- **Cross-feature impact:** Reservation display and table availability.

### 11. Authentication hardening is absent

- **Problem:** Login has no rate limiting or lockout, JWT expiry is 30 days unless configured otherwise, and there is no refresh/revocation mechanism.
- **Recommended fix:** Add rate limiting, shorter-lived access tokens, secure refresh flow if required, and logout/session invalidation. Configure secrets outside source control.
- **Cross-feature impact:** Login, profile, orders, reservations, and all protected routes.

### 12. Stored authentication state is not validated

- **File/function:** `AuthContext.tsx` — `loadUser`
- **Problem:** AsyncStorage user and token values are trusted together. The app can show a logged-in state for an expired or revoked token until an API call fails.
- **Recommended fix:** Validate/refresh the session on startup using a protected profile endpoint and handle 401 centrally.
- **Cross-feature impact:** Startup routing and every protected API request.

### 13. Server-side input validation is incomplete

- **Files/functions:** auth, menu, order, and reservation controllers
- **Problem:** Email format, password length, object IDs, quantity bounds, enum values, and request shapes are inconsistently validated. Some invalid IDs fall through to generic 500 responses.
- **Recommended fix:** Normalize validation in controllers or middleware; distinguish 400, 401, 403, 404, 409, and 500 responses.
- **Cross-feature impact:** All API workflows.

### 14. Delivery address is not connected to checkout

- **Files/functions:** `app/address.tsx` `loadAddress`/`handleSave`; `app/checkout.tsx`
- **Problem:** Address is persisted locally but checkout never loads it.
- **Recommended fix:** Load the saved address at checkout or introduce a shared address context/provider. Keep delivery address consistent across profile, checkout, and order payloads.
- **Cross-feature impact:** Checkout and future address/payment workflows.

### 15. Order items omit emoji

- **File/function:** `app/tabs/orders.tsx`
- **Problem:** Order UI assumes `item.emoji`, but the backend order item schema only stores name, price, and quantity.
- **Recommended fix:** Either omit emoji from order history or populate it through MenuItem data. Do not rely on frontend-only fields.
- **Cross-feature impact:** Orders and future receipt/order-detail screens.

### 16. Order success uses hardcoded restaurant details

- **File/function:** `app/order-success.tsx`
- **Problem:** A single cart with any restaurant is shown as Spice Garden with a fixed delivery estimate.
- **Recommended fix:** Derive restaurant/order details from the placed order or navigation state. Add multi-restaurant cart handling if it is intended to support one order across restaurants.
- **Cross-feature impact:** Checkout and order success.

### 17. Several legacy and helper files do not typecheck

- **Files/functions:** `src/hooks/useCart.ts`, `src/reducers/cartReducer.ts`, `src/components/ui/MenuItemCard.tsx`, `src/components/app-tabs.tsx`, `src/components/app-tabs.web.tsx`, themed components, and `src/hooks/use-theme.ts`
- **Problem:** `npx tsc --noEmit` currently fails due to missing modules, missing theme exports, mismatched component exports, and stale spacing APIs.
- **Recommended fix:** Remove unused template/legacy files or repair imports, exports, and theme usage. Add CI enforcement for typecheck.
- **Cross-feature impact:** Web builds, future edits, IDE reliability, and maintainability.

## Low findings

### 18. CORS and error handling are too permissive

- **Files/functions:** `server/server.js` — CORS and global error handling; controller catch blocks
- **Problem:** CORS allows all origins, and several handlers return or log raw internal errors. Public menu mutations compound the CORS exposure.
- **Recommended fix:** Restrict CORS to known origins for web, add a consistent error-response helper, avoid exposing stack/error strings, and add request/security middleware.
- **Cross-feature impact:** All HTTP APIs and logging.

### 19. Static metadata is duplicated

- **Files/functions:** `app/tabs/index.tsx`, `app/explore.tsx`, `app/restaurant.tsx`, favorites state
- **Problem:** Restaurants, ratings, delivery estimates, cuisine names, and item counts are duplicated between screens and may drift.
- **Recommended fix:** Create one shared restaurant data source or add restaurant records to MongoDB and a public restaurant API.
- **Cross-feature impact:** Discovery, favorites, restaurant details, checkout, and order success.

### 20. Logging and maintainability

- **Files/functions:** Backend controllers and frontend API/context catch blocks
- **Problem:** Debug logs, Urdu comments, generic catch handling, and repeated UI/API patterns make failures hard to diagnose.
- **Recommended fix:** Introduce structured logging, a shared API error translator, consistent HTTP status handling, and focused test suites.
- **Cross-feature impact:** All features and future Safepay integration.

## Positive observations

- Active routes follow Expo Router and the active bottom-tab layout is identifiable.
- The route -> controller -> Mongoose model structure is present.
- Context providers centralize auth, cart, and favorites state.
- Protected order and reservation routes generally apply JWT middleware.
- Passwords are hashed through the User Mongoose model.
- Menu IDs, category queries, and ObjectId validation are preserved.
- Cart mutations use a dedicated reducer.
- AsyncStorage keys are consistent across their active usage.

## Prioritized repair plan

### Essential fixes

1. Use HTTPS and remove Android cleartext configuration.
2. Fix reservation field names and table population mismatches.
3. Protect menu mutations with JWT and manager/admin authorization.
4. Remove password and sensitive request logging; rotate exposed credentials if they have been used outside the intended environment.
5. Recalculate order totals and validate menu items/quantities server-side.
6. Enforce order ownership for order lookup.
7. Clear/reload cart and order state consistently across login and logout.
8. Repair the current `npx tsc --noEmit` failures or remove/disable stale legacy template code.
9. Implement server-side payment state and verification before enabling the Card/Safepay checkout option.
10. Standardize order status, orderType, and total fields.

### Important follow-up fixes

11. Load or share the saved delivery address in checkout.
12. Remove or populate the order item emoji mismatch.
13. Replace hardcoded order-success details with actual order data.
14. Add server-side auth, menu, order, reservation, and ID validation.
15. Validate/refresh stored sessions at startup and handle 401 responses centrally.
16. Add rate limiting and a token lifecycle strategy.
17. Add CORS restrictions and normalized error responses.

### Optional improvements

18. Consolidate duplicated restaurant metadata or add a Restaurant API model.
19. Remove legacy BottomNav/native-tabs/template code from active typechecking.
20. Add structured logging and a shared frontend error translator.
21. Add focused backend and frontend tests for auth, cart, orders, reservations, and Safepay.
22. Add CI checks for `npx tsc --noEmit`, Expo lint, backend syntax, and representative API tests.
