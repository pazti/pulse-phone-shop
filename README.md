# Cyber Trust Phone Shop

Actual Cyber Trust phone shop website in the approved demo pattern: dark premium store,
light product tiles, hero carousel, product rails, configurator, cart bottom
sheet, checkout and admin. Restrained animations only.

Shop location: Hong Main Market, Hong, Adamawa State.
Delivery is local to Hong, Adamawa State. Delivery timing is confirmed
with each customer by phone or WhatsApp.

Catalogue is seeded with editable products and no sample orders.
Admin adds and edits real products, prices, stock and manages orders.

## Backend and database: Rizzbase

State is encrypted server side with AES 256 GCM and stored as one opaque
object in a Rizzbase Cloud project through api.rizzbase.tech, so Rizzbase
holds ciphertext only. Set these in Vercel environment variables:

- RIZZBASE_CLOUD_API_KEY
- RIZZBASE_PROJECT_ID
- STORE_PASSPHRASE
- ADMIN_PASSWORD

Without the Rizzbase variables the API runs in memory only and admin says so.
Payment gateway is coming soon. Card checkout is disabled and clearly labelled.
Orders can be placed for transfer confirmation or pay on delivery.

## Admin

Open `/admin` on the live site, or tap Admin in the bottom navigation.
Sign in with the `ADMIN_PASSWORD` set in Vercel environment variables.
Admin manages products, prices, stock, visibility and order status.

## Checkout contact and payment

Checkout collects the customer name, email, phone number, WhatsApp number,
preferred contact method and delivery address. At least one reachable phone
or WhatsApp number is required. The admin Orders section shows those contact
details with tap to call and WhatsApp links so the shop can confirm the order.

The online payment gateway is coming soon. Card checkout stays disabled.
Customers place an order for transfer confirmation or pay on delivery.

## Account separation

Cyber Trust is separate from Rizzbase. The
cybertrustenterprise.store domain and its DNS live in the Cyber Trust
Cloudflare account. The Rizzbase backend lives in the separate Rizzbase
Cloudflare account behind api.rizzbase.tech. This repository contains no
Cloudflare credentials, DNS settings or account identifiers for either
account. It only calls the Rizzbase API with the project key supplied through
Vercel environment variables. Do not move Cyber Trust DNS into the Rizzbase
Cloudflare account, and do not use Rizzbase Cloudflare credentials for Cyber Trust.
