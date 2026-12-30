# Shreeji FASTag

Bajaj FASTag registration website for Shreeji FASTag. The site uses the CBPL backend.

## Pages

- `/` Home
- `/login` Customer or master sign-in with mandatory Privacy Policy and Terms consent
- `/signup` Create a customer ID with address
- `/buy` Create a Bajaj order, select quantity, add address, and pay
- `/my-orders` Customer Bajaj orders
- `/tag-status` Check Bajaj tag status with serial number and VRN
- `/bajaj/registration` Bajaj FASTag registration flow
- `/orders` Bajaj FASTag orders, customer orders, and registration history
- `/wallet` Master wallet balance and transactions
- `/privacy-policy` Privacy Policy
- `/terms` Terms & Conditions

This site is scoped to master `3097` (`MAS000025`). Customer orders, tag issue, wallet debit, and transactions all use that master ID. The order bank is Bajaj.

## Backend

1. Start the CBPL backend from `C:\Users\vikas\OneDrive\Documents\GitHub\CBPL_Backend\cbpl-backend` on port `3001`.
2. Copy `.env.example` to `.env.local` and set `BACKEND_URL`, `SECRET_KEY`, and `MASTER_PASSWORD` so public tag-status checks can call the backend.
3. Start this site on another port, for example `3002`, because the backend uses `3001`.

```bash
npm run dev -- --port 3002
```

Open [http://localhost:3002](http://localhost:3002).

## Company details

Published legal name, address, privacy email, phone, and grievance officer details are configured in `src/lib/company.ts`. Leave a field as `null` until the business team confirms it.

## Checks

```bash
npm run typecheck
npm run build
```
# shreeji-fastag-service-web
