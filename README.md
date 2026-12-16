# SAINT LUX Marketplace — MVP Prototype

A mobile-first React + TypeScript + Vite marketplace prototype for the Zambia-first supplier-to-buyer connection model.

## What works in this prototype
- Responsive marketplace home page
- Search by product, supplier or location
- Category and location filters
- Supplier product listing form
- Local-device persistence for newly added demo listings
- WhatsApp enquiry link when a supplier contact number is provided
- Basic PWA manifest

## Important limitations
This is a frontend prototype, not a live marketplace. Listings are stored only in the current browser/device. The starter catalogue is illustrative sample data, not verified suppliers or real offers. There is no real registration, shared database, moderation, payment processing, order management, delivery integration or administrator authentication yet. Do not use this prototype to collect sensitive personal or payment information.

## Run locally
Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To create a production frontend build:

```bash
npm run build
```

## Planned next engineering stage
1. Add Supabase project configuration and database schema.
2. Implement secure buyer/supplier accounts and role-based access.
3. Add supplier verification and listing moderation.
4. Store product images securely.
5. Deploy the web app; then package the same frontend for Android with Capacitor.

Never commit secret service-role keys to frontend code. Use public client keys only where appropriate and enforce access with database policies.
