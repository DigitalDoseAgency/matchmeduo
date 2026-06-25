# Project Context & Developer Reference

This document serves as the absolute single source of truth for **MatchMeDuo**, a full-stack MERN (MongoDB, Express, React, Node.js) web application designed for travel buddy matchmaking, community forum interaction, subscription billing, customer support, and B2B travel listings.

---

## 1. Project Overview

### Purpose
MatchMeDuo connects travelers seeking companionship for their journeys. It enables users to create detailed trip itineraries, discover matching travel buddies, engage in real-time chat, join community boards, purchase subscription plans, apply coupons, raise support tickets, and view B2B travel deals (Travel packages, Hotels, Restaurants, and Activities).

### Tech Stack
*   **Frontend**: 
    *   React (v19.2.0)
    *   Vite (v7.2.4)
    *   React Router (v7.12.0)
    *   Zustand (v5.0.10) for state management
    *   Tailwind CSS (v4.1.18) & DaisyUI (v5.5.14) for responsive styling
    *   Recharts (v3.8.0) for administration charts
    *   Socket.io-client (v4.8.3) for websocket-based messages
    *   Axios (v1.13.2) for API requests
*   **Backend**:
    *   Node.js (v18+)
    *   Express (v5.2.1)
    *   MongoDB with Mongoose (v9.1.2) for data persistence
    *   Socket.io (v4.8.3) for WebSockets
    *   Bcrypt (v6.0.0) for password hashing
    *   JSONWebToken (v9.0.3) for session authentication
    *   Multer (v2.0.2) for local parsing of uploads
*   **Third-Party Integrations**:
    *   Cloudinary (v2.8.0) for media hosting
    *   Twilio (v5.12.0) for mobile SMS OTP delivery
    *   Razorpay (v2.9.6) for INR transactions
    *   PayPal Server SDK (v2.2.0) & React PayPal SDK (v9.1.0) for USD transactions
    *   Nodemailer (v7.0.12) for Gmail-based system notifications

---

## 2. Architecture & Application Flow

```mermaid
graph TD
  A[React Client / Vite] <-->|HTTP REST / Cookies| B[Express Web Server]
  A <-->|WebSockets / Socket.io| C[WebSocket Server]
  B -->|Mongoose ODM| D[(MongoDB Atlas)]
  C -->|Mongoose ODM| D
  B -->|Media Uploads| E[Cloudinary Storage]
  B -->|SMS OTP| F[Twilio API]
  B -->|Emails| G[Nodemailer / Gmail]
  B -->|Payment Capture| H[Razorpay API]
  B -->|Payment Capture| I[PayPal API]
  C -->|Socket Messages| A
```

### Folder Structure

```
MatchMeDuo/
├── backend/
│   ├── src/
│   │   ├── controllers/      # Route logic handlers
│   │   ├── db/               # Connection setup and seed scripts
│   │   ├── middlewares/      # JWT, role enforcement, Multer
│   │   ├── models/           # Mongoose schemas
│   │   ├── routes/           # Express API endpoints mapping
│   │   ├── utils/            # Twilio, Nodemailer, Cloudinary wrappers
│   │   ├── app.js            # Express config & route mounting
│   │   ├── index.js          # HTTP server & websocket entrypoint
│   │   └── socket.js         # Socket.io listeners and events
│   ├── .env                  # Server environment configuration
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/       # Custom layouts, settings tabs, widgets
│   │   │   ├── Admin/        # Sidebar, ticket details, blogs panel
│   │   │   ├── User/         # Feed, leaderboards, settings sub-pages
│   │   │   └── shared/       # Reuse cards, modals, image carousels
│   │   ├── hooks/            # Socket hook (useSocket.js)
│   │   ├── pages/            # View pages (Auth, Admin dashboards, User screens)
│   │   ├── stores/           # Zustand stores (user-store.js, admin-store.js)
│   │   ├── utils/            # config.js, local guides static data
│   │   ├── AppAdmin.jsx      # Admin routing container
│   │   ├── AppClient.jsx     # User routing shell
│   │   ├── main.jsx          # Bootstrap and Route hierarchy definition
│   │   ├── index.css         # Tailwind directives & DaisyUI theme settings
│   │   └── ws.js             # WebSocket connection helper
│   ├── .env                  # Client environment configuration
│   └── package.json
└── context.md
```

### Application Flow
1.  **Bootstrapping**: The backend starts (`src/index.js`), connects to MongoDB Atlas using URI variables, runs Node-Cron tasks, and initiates the Socket.io WebSocket server on the same HTTP port.
2.  **Request Handling**: All routes map through `/api/v1`. Authentication check middleware (`verifyJWT` or `verifyAdminJWT`) parses cookies or the `Authorization` header. If passed, the validated user ID is bound to `req.user` or `req.admin`.
3.  **Media Lifecycle**: When uploads are made, files write temporarily to `backend/uploads/`. The controller uploads them to Cloudinary inside designated folders (`UserProfileImages/`, `Listings/Primary/`, `Listings/Rooms/`, `Listings/Gallery/`), deletes the local temp files, and writes the secure URLs to MongoDB.
4.  **WebSocket Handshake**: On load, `useSocket` initializes a WebSocket connection to the server, passing the current JWT token in `auth.token`. The backend verifies the token and maps `socket.id` to `userId` inside an active users map.

---

## 3. Frontend Details

### Route Hierarchy (`main.jsx`)
*   **Public Routing**:
    *   `/auth`: User registration (`Signup.jsx`) and login (`Login.jsx`).
    *   `/admin/auth`: Dedicated admin log-in portal (`AdminLogin.jsx`).
    *   `*`: Catch-all page (`NotFound.jsx`).
*   **User Protected Shell (`AppClient.jsx`)**: Contains the global `Navbar.jsx` and `Footer.jsx` wrapping:
    *   `/` (Home dashboard)
    *   `/discover` (Matching travel buddy grids)
    *   `/trips` (Filterable trip planner database)
    *   `/community` (Discussion board and leadership panel)
    *   `/notifications` (Broadcast alert lists)
    *   `/myprofile` (Gallery, trips overview, details editor)
    *   `/contactus` (Support inquiries)
    *   `/trip/new` and `/update-trip/:tripId` (Trip creation/updates)
    *   `/myTrips` (Manage personal itineraries)
    *   `/myBuddies` (Followers, following, and favorites list)
    *   `/users/:id` (Public user profile display)
    *   `/travelguide` (Static informational guides)
    *   `/blogs` / `/blog/:id` (Articles hub)
    *   `/userSetting` (Settings panel)
    *   `/subscriptions` (Plan tables)
    *   `/subscriptionPayment` (PayPal or Razorpay checkout)
    *   `/allbuddies` (A-Z friend search)
    *   `/traveldeals` / `/traveldeals/:id` (B2B listing directories)
    *   `/edit-registration/:id` (User signup revisions)
*   **User Socket Chat Shell**:
    *   `/chat` (Direct messaging panel)
*   **Admin Protected Shell (`AppAdmin.jsx`)**: Guarded by `ProtectedAdminRoute.jsx` check. Rendered with `AdminSidebar.jsx` and administration navbar:
    *   `/admin` (Admin overview metrics, B2B trends chart)
    *   `accounts` (User records grid, account toggles)
    *   `userdetails/:id` (Drill-down user summary, subscription history, message records)
    *   `kycverification` (KYC request queue and filters)
    *   `kycprofile/:id` (KYC validation interface)
    *   `settings` (Admin self profile editor)
    *   `community` (Posts overview)
    *   `community/post/:id` (Single post moderator tool)
    *   `websiteCMS` (Banners CMS, Featured Destinations)
    *   `support` (Support tickets inbox)
    *   `subscriptions` (Billed amounts log)
    *   `usersubscriptionlist` (Users currently subscribed)
    *   `subscriptionsplan` (Plan creator)
    *   `subscriptionplanform` (Plan details form)
    *   `addons` (Billing extensions editor)
    *   `coupons` (Coupons list, coupon statistics)
    *   `couponForm` (Coupon creator)
    *   `coupons/Usagelog` (Coupon usage logs)
    *   `b2b` (Partner profile directory)
    *   `listingForm` (B2B Listings form)

### State Management (Zustand)
*   **`admin-store.js`**:
    *   State: `admin` (object), `accessToken` (string), `isAuthenticated` (boolean).
    *   Actions: `login(admin, token)` (saves to `localStorage` as `adminData` and updates cookies), `logout()` (purges storage, resets state).
*   **`user-store.js`**:
    *   State: `user` (object), `accessToken` (string), `isAuthenticated` (boolean), `notifications` (array), `isValidating` (boolean).
    *   Actions: `login(user)` (saves to `localStorage` as `user`, loads token), `logout()` (clears storage, drops socket instance, resets state), `updateUser(userData)` (modifies details), `setNotifications(arr)`, `addNotification(item)`, `markRead(id)`, `markAllRead()`.

### Custom Hooks
*   **`useSocket.js`**: Handles connection setup, reconnect parameters, and cleanup.
    *   Exposes a singleton websocket instance using `connectionWS(accessToken)` from `frontend/src/ws.js`.
    *   Disconnects automatically when a user executes a `logout` action.

---

## 4. Backend Details & API Routes

### Middlewares
*   `verifyJWT` (`auth.middleware.js`): Parses and validates cookies (`req.cookies.accessToken`) or authorization header (`Bearer <token>`). Sets `req.user` with the matching User document.
*   `verifyAdminJWT` (`auth.middleware.js`): Checks token authentication against the Admin collection. Binds result to `req.admin`.
*   `verifyUserOrAdmin` (`auth.middleware.js`): Decodes JWT token and tests for matches in both User and Admin collections.
*   `upload` (`multer.middleware.js`): Configures local directory storage `./uploads` for temporary multipart parsing.

### Global Routes Mounting

| Endpoint Path | Route File Reference | Description | Auth Requirement |
| :--- | :--- | :--- | :--- |
| `/api/v1/users` | [user.route.js](file:///g:/Company%20DigitalDose/MatchMeDuo/backend/src/routes/user.route.js) | Core user profiles, registrations, settings, following | Mixed |
| `/api/v1/trips` | [trip.route.js](file:///g:/Company%20DigitalDose/MatchMeDuo/backend/src/routes/trip.route.js) | Creating, editing, and mapping user trip matches | User / Admin |
| `/api/v1/dashboard` | [dashboard.route.js](file:///g:/Company%20DigitalDose/MatchMeDuo/backend/src/routes/dashboard.route.js) | Dashboard summary endpoints for users and administration | Mixed |
| `/api/v1/tripRequests` | [tripRequest.route.js](file:///g:/Company%20DigitalDose/MatchMeDuo/backend/src/routes/tripRequest.route.js) | Join request handlers for travel buddies | User |
| `/api/v1/messages` | [messages.route.js](file:///g:/Company%20DigitalDose/MatchMeDuo/backend/src/routes/messages.route.js) | Direct socket-fallback message sending | User |
| `/api/v1/admin` | [admin.route.js](file:///g:/Company%20DigitalDose/MatchMeDuo/backend/src/routes/admin.route.js) | Administrator creation, sessions, updates | Admin |
| `/api/v1/communityPosts` | [communitypost.route.js](file:///g:/Company%20DigitalDose/MatchMeDuo/backend/src/routes/communitypost.route.js) | Community post operations, likes, shares, leaderboards | Mixed |
| `/api/v1/blog` | [blog.route.js](file:///g:/Company%20DigitalDose/MatchMeDuo/backend/src/routes/blog.route.js) | Portal blogs content editor | Mixed |
| `/api/v1/ticket` | [ticket.route.js](file:///g:/Company%20DigitalDose/MatchMeDuo/backend/src/routes/ticket.route.js) | Support system ticket logging and lifecycle | User / Admin |
| `/api/v1/ticketChat` | [ticketChat.route.js](file:///g:/Company%20DigitalDose/MatchMeDuo/backend/src/routes/ticketChat.route.js) | Support ticket media upload endpoints | User / Admin |
| `/api/v1/subscription` | [subscription.route.js](file:///g:/Company%20DigitalDose/MatchMeDuo/backend/src/routes/subscription.route.js) | Manage billing plan definitions | Admin |
| `/api/v1/addOns` | [addOns.route.js](file:///g:/Company%20DigitalDose/MatchMeDuo/backend/src/routes/addOns.route.js) | Manage extra plan additions | Admin |
| `/api/v1/coupon` | [coupon.route.js](file:///g:/Company%20DigitalDose/MatchMeDuo/backend/src/routes/coupon.route.js) | Create, retrieve, validate discount code logs | Mixed |
| `/api/v1/userRequest` | [userRequest.route.js](file:///g:/Company%20DigitalDose/MatchMeDuo/backend/src/routes/userRequest.route.js) | Buddy pairing / follow queries | User / Admin |
| `/api/v1/notification` | [notification.route.js](file:///g:/Company%20DigitalDose/MatchMeDuo/backend/src/routes/notification.route.js) | Broadcast or retrieve system updates | Admin |
| `/api/v1/gallery` | [gallery.route.js](file:///g:/Company%20DigitalDose/MatchMeDuo/backend/src/routes/gallery.route.js) | User profile grid collections | User |
| `/api/v1/userSubscriptions` | [userSubscriptions.route.js](file:///g:/Company%20DigitalDose/MatchMeDuo/backend/src/routes/userSubscriptions.route.js) | Razorpay/PayPal orders & capture validations | User / Admin |
| `/api/v1/heroCMS` | [heroCMS.route.js](file:///g:/Company%20DigitalDose/MatchMeDuo/backend/src/routes/heroCMS.route.js) | CMS header configurations | Public / Admin |
| `/api/v1/featuredDestination` | [featuredDestination.route.js](file:///g:/Company%20DigitalDose/MatchMeDuo/backend/src/routes/featuredDestination.route.js) | CMS home grids configurations | Public / Admin |
| `/api/v1/partners` | [partner.route.js](file:///g:/Company%20DigitalDose/MatchMeDuo/backend/src/routes/partner.route.js) | B2B partner administration | Admin |
| `/api/v1/listings` | [listing.route.js](file:///g:/Company%20DigitalDose/MatchMeDuo/backend/src/routes/listing.route.js) | Category-specific listings (hotels, travel, food) | Mixed |

---

## 5. Database Schema & Collections Reference

### User Schema (`models/user.model.js`)
*   `firstname`, `lastname` (String, required)
*   `email` (String, required, unique, lowercase, trimmed)
*   `password` (String, required, minlength: 6)
*   `number` (String, required) - Combined Country Code + Mobile
*   `age` (Number, required, min: 18, max: 100)
*   `gender` (String, required, enum: `["male", "female", "other"]`)
*   `country` (String, required)
*   `states` (String)
*   `idType` (String, conditional: required if country is `"India"`, enum: `["aadhaar", "pan", "voter_id", "driving_license"]`)
*   `idDoc` (String, secure document file path/URL, conditional: required if country is `"India"`)
*   `idDocVerified` (String, enum: `["pending", "verified", "rejected"]`, default: `"pending"`)
*   `passport` (String, required, secure document file path/URL)
*   `passportVerified` (String, enum: `["pending", "verified", "rejected"]`, default: `"pending"`)
*   `profilephoto` (String, required profile picture URL)
*   `shortbio` (String, required, max 150 characters)
*   `languages` (Array of Strings, required)
*   `interests` (Array of Strings, default: `[]`)
*   `travelFrequency` (String, required)
*   `aboutme` (String, max 500 characters)
*   `coverImage` (String, default: `""`)
*   `followers`, `following`, `favorites` (Arrays of ObjectIds, ref: `"User"`)
*   `profileVisibility` (String, enum: `["public", "private", "friends_only"]`, default: `"public"`)
*   `subscription` (ObjectId, ref: `"UserSubscriptions"`, default: `null`)
*   `active` (Boolean, default: `true` - account status toggle)
*   `verified` (String, overall KYC status, enum: `["pending", "verified", "rejected"]`, default: `"pending"`)

### Partner Schema (`models/partner.model.js`)
*   `partnerId` (String, unique, pre-save auto-generated format e.g. `"PT-1001"`)
*   `name` (String, required, trimmed)
*   `email` (String, required, unique, lowercase, trimmed)
*   `phone` (String, required)
*   `website` (String, default: `""`)
*   `status` (String, enum: `["Pending", "Verified"]`, default: `"Pending"`)
*   `listings` (Number, counter of active B2B listings, default: `0`)

### Unified Listing Schema (`models/listing.model.js`)
Contains sub-schemas mapping conditional categories:
*   `partnerId` (ObjectId, ref: `"Partner"`, required)
*   `category` (String, required, enum: `["travel", "hotel", "restaurant", "activity"]`)
*   `listingImage` (String, required, primary image URL)
*   `country`, `city`, `duration`, `overview` (Strings, required)
*   `rating` (Number, min: 0, max: 5, default: 0)
*   `price` (Number, required)
*   `offerPrice` (Number, must be $\le$ price)
*   `gallery` (Array of Strings, secondary image URLs)
*   **Category Details**:
    *   `travelDetails`:
        *   `itinerary`: Array of `{ id: Number, title: String, description: String }`
        *   `inclusions` (Array of Strings)
        *   `exclusions` (Array of Strings)
    *   `hotelDetails`:
        *   `amenities` (Array of Strings)
        *   `rooms`: Array of `{ type: String, price: Number, capacity: Number, description: String, image: String }`
    *   `restaurantDetails`:
        *   `openingHours`: Array of `{ days: String, slots: Array<{ open: String, close: String }> }`
        *   `menuHighlights`: Array of `{ name: String, items: Array<{ name: String, price: Number }> }`
    *   `activityDetails`:
        *   `itinerary`: Array of `{ id: Number, time: String, title: String, description: String, whatsIncluded: Array<String> }`

### Trip Schema (`models/trip.model.js`)
*   `tripName` (String, required)
*   `startCountry`, `destinationCountry`, `destinationState`, `modeOfTransport` (Strings, required)
*   `destinationCity` (String)
*   `departureDate`, `returnDate` (Date, required)
*   `travelBuddyGender`, `travelBuddyCommunity` (Strings, required)
*   `userBudget`, `buddyBudget`, `budgetRange` (Numbers, required)
*   `userId` (ObjectId, ref: `"User"`, required - host traveler)
*   `travelbuddy` (ObjectId, ref: `"User"`, default: `null` - matched companion)

### UserSubscriptions Schema (`models/userSubscriptions.model.js`)
*   `order_id`, `payment_id`, `signature`, `paymentMethod` (Strings, null default)
*   `amount` (Number, required)
*   `currency` (String, required)
*   `status` (String, required)
*   `user` (ObjectId, ref: `"User"`, required)
*   `subscriptions` (ObjectId, ref: `"Subscriptions"`)
*   `addOns` (Array of ObjectIds, ref: `"AddOns"`)
*   `coupon` (ObjectId, ref: `"Coupon"`)
*   `startDate`, `endDate` (Date, required)

---

## 6. Business Logic Flows

### User Registration & KYC Validation
1.  **Signup Form Submission**: The traveler uploads required documentation (Profile Photo, Passport, and an Indian document if residing in India). 
2.  **State Initialization**: Account status starts as `verified: "pending"`, `passportVerified: "pending"`, and `idDocVerified: "pending"`. Access to core app functionality is blocked at this point (email/password login enforces `user.verified === "verified"`).
3.  **Auditing**: Administrative users review requests on the `/admin/kycverification` layout.
4.  **Verification Action**: The administrator validates documents one by one:
    *   Updating `passportVerified` or `idDocVerified` via PUT requests.
    *   Sending a final PUT request to `updateUserVerified` setting status to `verified` or `rejected`.
5.  **Notifications**: Nodemailer delivers automated emails indicating validation approval or rejection reason.

### Travel Buddy Match-Making
1.  **Itinerary Posting**: A verified user publishes a travel plan via `TripForm.jsx`.
2.  **Connect Request**: A separate traveler views the plan and clicks "Connect", issuing a POST request to `/api/v1/tripRequests` with status set to `"pending"`.
3.  **Real-Time Alert**: The host receives a notification payload pushed over WebSockets.
4.  **Acceptance**: The host accepts the request. The controller updates the request status to `"accepted"`, updates the primary Trip record setting `travelbuddy` to the requester's user ID, and marks the requester as matched.
5.  **Connection**: The buddy match increments in overall admin statistics.

### Subscription Order Capture

```
User Selects Plan -> Evaluates Country Code
  ├─> Country is India (INR) ──> Create Razorpay Order ($ * 100) ──> Launch Razorpay Checkout
  └─> Country is NOT India (USD) ──> Create PayPal order (SDK) ──> Launch PayPal Buttons
```

1.  **Checkout Initialization**: The checkout script checks `user.country`. If not India, currency evaluates to `"USD"`.
2.  **Order Generation**: Creates transaction records on Razorpay or PayPal Server SDK depending on target currency.
3.  **Payment Verification**:
    *   *Razorpay*: Server validates signatures:
        $$\text{Signature} = \text{crypto.createHmac}(\text{"sha256"}, \text{RAZORPAY\_KEY\_SECRET}).\text{update}(\text{order\_id} + \text{"\|"} + \text{payment\_id}).\text{digest}(\text{"hex"})$$
    *   *PayPal*: Captures transaction using PayPal Orders Controller (`OrdersController.captureOrder`).
4.  **Activation**: Calculates `endDate` based on plan duration, creates `UserSubscriptions` log, references the subscription ObjectId to `user.subscription`, and increments stats.

### Support Ticket Lifecycle
1.  **Logging**: Users file tickets detailing issues and optional screenshots (handled through Multer arrays, uploaded to Cloudinary, saved under `Ticket`).
2.  **Assignment**: Tickets are logged as `status: "open"` and assigned to active Admins.
3.  **Real-Time Resolution**: Admin opens ticket workspace -> triggers Socket.io loaders (`ticket-messages:load` and `ticket-message:send`) -> client and manager communicate using websockets, logging messages directly inside `TicketChat`.
4.  **Resolution**: Admin marks ticket `status: "resolved"`. Users can reopen the ticket via `/reopen` endpoint (increments `reopencount`).

---

## 7. WebSockets (Socket.io) System & Event Reference

The websocket server (`backend/src/socket.js`) validates incoming connections using a middleware handshake. It decodes the JWT token from `socket.handshake.auth.token` using `ACCESS_TOKEN_SECRET` and stores the verified ID in `socket.data.user_id`.

```
  Event Name               Type      Direction          Payload Structure / Description
────────────────────────────────────────────────────────────────────────────────────────────────────────
  online_users             Emit      Server -> Client   Array of Active User IDs
  messages:load            Listen    Client -> Server   (otherUserId) - Initiates historical DM query
  messages:initial         Emit      Server -> Client   { res: Array<Message> } - Returns loaded chat logs
  chat-message:send        Listen    Client -> Server   { receiver_id, message } - Saves message, maps receiver
  chat-message:receive     Emit      Server -> Client   { id, sender_id, message, time } - Direct message push
  ticket-messages:load     Listen    Client -> Server   (otherUserId, ticketId) - Loads ticket logs
  ticket-messages:initial  Emit      Server -> Client   { res: Array<TicketChat> } - Sends loaded ticket logs
  ticket-message:send      Listen    Client -> Server   { receiver_id, message, ticket_id, imageUrl }
  ticket-message:receive   Emit      Server -> Client   { id, sender_id, ticketId, message, imageUrl, time }
  notifications:load       Listen    Client -> Server   Trigger historical user notifications payload
  notifications:initial    Emit      Server -> Client   Array<{ _id, type, message, meta, isRead, createdAt }>
  notifications:read       Listen    Client -> Server   (notificationId) - Adds user ID to readBy array
  notifications:read_all   Listen    Client -> Server   Marks all notifications for active user as read
  notification:new         Emit      Server -> Client   Pushes a real-time notification alert toast
  disconnect               Listen    System             Clears user from mapping, triggers updated online_users
```

---

## 8. Environment & Configuration Settings

### Backend Environment Configuration (`backend/.env`)

```ini
PORT=3000                                           # Application Server Port
MONGODB_URI=mongodb+srv://...                       # MongoDB Connection String URI
CORS_ORIGIN=*                                       # Allowed CORS origins
ACCESS_TOKEN_SECRET=...                             # JWT Access Token Secret Key
ACCESS_TOKEN_EXPIRY=1d                              # JWT Access Token lifespan (e.g. 1d)
REFRESH_TOKEN_SECRET=...                            # JWT Refresh Token Secret Key
REFRESH_TOKEN_EXPIRY=31d                            # JWT Refresh Token lifespan (e.g. 31d)
APP_EMAIL=matchmeduo@gmail.com                      # Nodemailer Gmail Address
APP_EMAIL_PASS=...                                  # Nodemailer Gmail App Password
CLOUDINARY_CLOUD_NAME=...                           # Cloudinary Storage Name
CLOUDINARY_API_KEY=...                              # Cloudinary API Authentication Key
CLOUDINARY_API_SECRET=...                           # Cloudinary API Authentication Secret Key
TWILIO_SID=...                                      # Twilio API User Account SID
TWILIO_AUTH_TOKEN=...                               # Twilio API Authentication Token
TWILIO_PHONE_NUMBER=...                             # Twilio Outgoing Virtual Phone Number
RAZORPAY_KEY_ID=rzp_test_...                        # Razorpay Public API Identifier Key
RAZORPAY_KEY_SECRET=...                             # Razorpay Secret Private API Key
PAYPAL_CLIENT_ID=...                                # PayPal API Client Identifier
PAYPAL_CLIENT_SECRET=...                            # PayPal API Secret Identifier
FRONTEND_URL=matchmeduo.com                         # Client Base URL Endpoint
```

### Frontend Environment Configuration (`frontend/.env`)

```ini
VITE_PAYPAL_CLIENT_ID=...                           # Client side PayPal SDK key
VITE_SERVER_HOST=localhost                          # API Endpoint Host Address
VITE_SERVER_PORT=3000                               # API Endpoint Port
```

---

## 9. Current Features Inventory

*   **Authentication & Accounts**:
    *   Hashed credential validations, logout procedures, cookies state persistence.
    *   Twilio mobile login OTP dispatching, fallback verifying.
    *   Account deactivation switches, profiles visibility levels controls (`public`, `private`, `friends_only`).
*   **Itinerary & Buddy Matching**:
    *   Trips database listing, transport methods filter, budget indicators search.
    *   Trip joining request dispatches, approvals, updates.
    *   Buddy followers list management, favorites list.
*   **B2B Integration**:
    *   B2B Partner registry updates, list counts tracker.
    *   Unified listings forms supporting Travel packages, Hotels (with Base64 room uploads), Restaurant opening slots, and Activity checklists.
*   **Engagement Systems**:
    *   Community blog posts, likes toggle.
    *   Engagement analytics, user stats leaderboard.
    *   Broadcasting notifications.
*   **CMS Module**:
    *   Page banners CMS updates (Hero CMS).
    *   Featured destinations listings.
*   **Payment Verification Portal**:
    *   Country checks (INR/USD) mapping payment methods.
    *   Applying flat or percentage discount coupons, add-on costs updates.
    *   Razorpay capture processes, PayPal buttons.
*   **Support & Ticketing**:
    *   Support tickets form submissions.
    *   Ticketing chats panel, ticket status workflows, reopen limits tracking.
