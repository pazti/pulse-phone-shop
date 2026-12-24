# Pulse Phone Shop

Actual phone shop website in the Pulse demo pattern: dark premium store,
light product tiles, hero carousel, product rails, configurator, cart bottom
sheet, checkout and admin. Restrained animations only.

Catalogue starts empty. Demo products and sample orders were removed.
Admin adds real products, prices, stock and manages orders.

## Backend and database: Rizzbase

State is encrypted server side with AES 256 GCM and stored as one opaque
object in a Rizzbase Cloud project through api.rizzbase.tech, so Rizzbase
holds ciphertext only. Set these in Vercel environment variables:

- RIZZBASE_CLOUD_API_KEY
- RIZZBASE_PROJECT_ID
- STORE_PASSPHRASE
- ADMIN_PASSWORD

Without the Rizzbase variables the API runs in memory only and admin says so.
Checkout is demo mode, no real payment is taken until a payment provider is
configured.
