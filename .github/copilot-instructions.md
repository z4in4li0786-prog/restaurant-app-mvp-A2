# Copilot Project Instructions

## Project overview

- This is an Expo/React Native restaurant ordering app with an Express/MongoDB backend.
- Frontend: Expo SDK 57, React 19.2.3, React Native 0.86.3, Expo Router, React Navigation, Axios, and AsyncStorage.
- Backend: Node.js, Express 4, Mongoose 8, MongoDB, bcryptjs, JWT, CORS, and dotenv.
- The app and server run as separate processes. Frontend API calls target the Express server.

## Repository layout

- `app/`: Expo Router screens and navigators.
  - `app/_layout.tsx`: root Stack navigator and provider layout.
  - `app/tabs/_layout.tsx`: bottom-tab navigator.
  - `app/index.tsx`: startup redirect based on authentication state.
  - `app/login.tsx` and `app/signup.tsx`: authentication screens.
  - `app/tabs/index.tsx`: restaurant discovery and search.
  - `app/tabs/menu.tsx`: API-backed menu search and category filtering.
  - `app/tabs/cart.tsx`: cart quantity controls and order summary.
  - `app/tabs/orders.tsx`: current user's order history.
  - `app/tabs/favorites.tsx`: locally persisted favorite restaurants.
  - `app/tabs/profile.tsx`: profile actions, address, orders, favorites, and logout.
  - `app/restaurant.tsx`: restaurant details and restaurant-filtered menu items.
  - `app/checkout.tsx`: payment selection and order submission.
  - `app/order-success.tsx`: successful order confirmation.
  - `app/edit-profile.tsx`: profile update screen.
  - `app/address.tsx`: local delivery-address form.
  - `app/explore.tsx`: restaurant discovery screen.
- `src/api/client.js`: shared Axios instance and JWT/response interceptors.
- `src/hooks/useApi.ts`: API loading, error, and data wrapper.
- `src/hooks/useCart.ts`: derived cart convenience hook.
- `src/context/AuthContext.tsx`: authentication state and profile operations.
- `src/context/CartContext.tsx`: cart, order placement, and order history state.
- `src/context/FavoritesContext.tsx`: AsyncStorage-backed favorites state.
- `src/context/ThemeContext.tsx`: theme context that is present but not installed in the active root layout.
- `src/reducers/cartReducer.ts`: cart item quantity and removal transitions.
- `src/components/`: shared UI and navigation components.
- `src/constants/theme.ts`: shared colors, spacing, typography, radius, and shadow tokens.
- `server/server.js`: Express bootstrap, middleware, route registration, and error handling.
- `server/config/db.js`: Mongoose/MongoDB connection.
- `server/routes/`: Express route definitions.
- `server/controllers/`: HTTP and database operation handlers.
- `server/models/`: Mongoose schemas.
- `server/middleware/auth.js`: JWT validation and manager/admin authorization.
- `server/seed.js`: destructive development reset and seed script.
- `app.json`: Expo app configuration.
- `eas.json`: EAS build and submit configuration.
- `A2/`: SRS, diagrams, screenshots, and API test evidence.

## Architecture and communication

```text
Expo screen
  -> shared Context or useApi hook
  -> Axios client
  -> Express route
  -> controller
  -> Mongoose model
  -> MongoDB
```

The root layout wraps the app in `SafeAreaProvider`, `AuthProvider`, `CartProvider`, and `FavoritesProvider`. The active tab navigator is `app/tabs/_layout.tsx`.

Use Expo Router for navigation and `router.push`, `router.replace`, `router.back`, and `useLocalSearchParams` consistently with existing patterns.

### API client

- The web API base URL is `http://localhost:5000/api`.
- The mobile API base URL uses a hardcoded LAN IP with `http://<LAN-IP>:5000/api`.
- The Axios request interceptor reads `restaurantGoToken` from AsyncStorage and sends it as `Authorization: Bearer <token>`.
- `useApi.request(method, url, payload)` performs requests, tracks loading/error state, and returns `response.data`.
- API errors are thrown after updating hook error state, allowing calling components or contexts to handle or display them.

## Frontend state and persistence

### AuthContext

- Manages `user`, `isLoggedIn`, and `isLoading`.
- Restores `restaurantGoUser` and `restaurantGoToken` from AsyncStorage.
- `login` calls `POST /auth/login` and persists both values.
- `signup` calls `POST /auth/register` and persists both values.
- `updateProfile` calls `PUT /auth/profile` and replaces the stored user.
- `logout` removes the user and token and resets user state.
- The startup route redirects based on restored authentication state.

### CartContext

- Manages cart items and loaded order history.
- Cart mutations use `cartReducer` actions: `ADD_TO_CART`, `INCREASE_QUANTITY`, `DECREASE_QUANTITY`, `REMOVE_FROM_CART`, and `CLEAR_CART`.
- Cart contents are in memory and are not persisted with AsyncStorage.
- `loadOrders` calls `GET /orders`.
- `placeOrder` calls `POST /orders` with menu-item references, names, prices, quantities, total amount, and an order type value.
- Checkout currently passes its payment-method selection into `orderType`.
- Successful placement clears the cart and prepends the created order to state.

### FavoritesContext

- Stores `FavoriteRestaurant[]` under `restaurantGoFavorites` in AsyncStorage.
- Favorites are frontend-only restaurant objects and are not sent to or persisted by MongoDB.
- Static restaurant metadata is currently duplicated across frontend screens.

### Address storage

- `app/address.tsx` stores delivery-address data under `deliveryAddress` in AsyncStorage.
- It is not a backend API and is not represented by a MongoDB model.
- Checkout currently displays placeholder address text and does not read this saved address.

## Navigation and data flow

- Expo Router file paths define routes and route names.
- `_layout.tsx` is the root Stack layout.
- `tabs/_layout.tsx` owns Home, Favorites, Cart, Orders, and Profile tab routes. The Menu route is hidden from the tab bar.
- The Home screen opens restaurant details with an `id` route parameter.
- Restaurant detail and menu screens fetch menu items from `GET /menu`, optionally filter by category/search, and add selected items to cart state.
- Cart proceeds to a standalone checkout route.
- Checkout submits through CartContext and routes to order success on success.
- Order success and the Orders tab navigate back into the tab hierarchy.
- Profile links into edit profile, address, orders, and favorites routes.

## Backend routes

### Health

- `GET /api/health`: public health/status response.

### Authentication

- `POST /api/auth/register`: public registration.
- `POST /api/auth/login`: public login.
- `GET /api/auth/profile`: JWT protected profile retrieval.
- `PUT /api/auth/profile`: JWT protected profile update.

### Menu

- `GET /api/menu`: public list; supports `category` and `search` query parameters.
- `GET /api/menu/:id`: public item lookup; validates MongoDB ObjectId.
- `POST /api/menu`: public creation; currently no authentication or authorization middleware.
- `PUT /api/menu/:id`: public update; currently no authentication or authorization middleware.
- `DELETE /api/menu/:id`: public deletion; currently no authentication or authorization middleware.

### Orders

- `POST /api/orders`: JWT protected creation.
- `GET /api/orders`: JWT protected retrieval of the current user's orders.
- `GET /api/orders/:id`: JWT protected lookup; no ownership check is implemented by the controller.
- `PUT /api/orders/:id`: JWT protected plus manager/admin status update.

### Reservations

- `POST /api/reservations`: JWT protected creation.
- `GET /api/reservations`: JWT protected retrieval of the current user's reservations.
- `GET /api/reservations/all`: JWT protected plus manager/admin retrieval.
- `DELETE /api/reservations/:id`: JWT protected cancellation with a user-ownership check.

Unknown routes use a JSON 404 response. Most controllers return JSON server errors; menu mutations translate Mongoose validation errors to HTTP 400.

## Database models

### User

- Fields: `name`, `email`, `password`, `phone`, `role`.
- `role` values are `customer` and `manager`; the schema does not include `admin` even though auth middleware recognizes `admin` as a role.
- Password is required, hashed on save, hidden by default, and compared by `matchPassword`.

### MenuItem

- Fields: `name`, `description`, `price`, `emoji`, `category`, `restaurantId`, `available`.
- Categories are constrained to Rice, Mains, BBQ, Pizza, Burgers, Noodles, and Sides.

### Order

- Fields: `user`, `items`, `total`, `totalAmount`, `orderType`, `status`, timestamps.
- `items` contain menu-item references, optional name, price, and quantity.
- Default status is `Pending`.

### Reservation

- Fields: `user`, `table`, `date`, `time`, `guests`, `status`, timestamps.
- Status values are `Pending`, `Accepted`, and `Declined`.

### Table

- Fields: `tableNumber`, `seats`, `location`, timestamps.
- Location values are Indoor, Outdoor, and Rooftop.

## Coding patterns

- Keep React Native mobile-first and cross-platform.
- Use Expo Router rather than introducing a separate navigation package for app routes.
- Add route screens under `app/`; keep shared reusable code under `src/`.
- Use existing Context providers for shared global state and `useApi` for API calls.
- Use `StyleSheet.create` and centralized theme constants for screen styling.
- TypeScript screens use strict TypeScript configuration. Common backend code is JavaScript.
- Preserve existing `_id` MongoDB identifiers in frontend menu/order data.
- Preserve the existing route -> controller -> Mongoose model separation in backend changes.
- Preserve AsyncStorage keys and response shapes unless the task intentionally changes them everywhere.
- Do not silently swallow API or storage errors.
- Use existing error, loading, and navigation patterns when extending screens.

## Development commands

### Frontend

- `npm install`
- `npm start` or `npx expo start`
- `npm run android` or `npx expo start --android`
- `npm run ios` or `npx expo start --ios`
- `npm run web` or `npx expo start --web`
- `npm run lint` or `npx expo lint`
- `npx tsc --noEmit`
- `npx expo-doctor`
- `npx expo install <package>` for native SDK-compatible dependencies
- `npx expo install --fix` for dependency compatibility fixes

### Backend

- From `server/`: `npm install`
- `npm start` or `node server.js`
- `npm run dev` or `nodemon server.js`
- `npm run seed` or `node seed.js`

## Existing limitations and known inconsistencies

- The mobile API base URL is a hardcoded LAN IP and must be changed for different networks or devices.
- Menu mutations have no JWT or role middleware.
- The role enum only defines `customer` and `manager`, despite admin checks also recognizing `admin`.
- Reservation controller field names do not fully match the model: it reads `reservationDate`/`reservationTime` but the model declares `date`/`time`.
- The reservation controller also references `table.capacity`, while `Table` declares `seats`.
- Order lookup is protected but does not enforce ownership in the controller.
- Address and favorites are client-local only; their state is not synchronized with MongoDB.
- Cart state is not persisted and is lost on app remount/restart.
- Checkout order display uses `orderType` to carry the selected payment method.
- Checkout does not load the saved `deliveryAddress` before display.
- Restaurant discovery uses static frontend restaurant metadata while menu records come from MongoDB via `restaurantId`.
- `ThemeContext` exists but is not installed in the active root layout.
- `BottomNav.tsx` and unstable native-tabs components exist as alternative/legacy UI code and are not the active primary layout implementation.
- `server/seed.js` wipes all users, menu items, tables, reservations, and orders before seeding; run it only in development/test environments.
- The backend README and template documentation are not comprehensive project documentation.
