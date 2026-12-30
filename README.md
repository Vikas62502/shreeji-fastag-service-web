# Shreeji FASTag

Bajaj FASTag registration website for Shreeji FASTag. The site uses the CBPL backend.

## Pages

- `/` Home
- `/login` Master sign-in with mandatory Privacy Policy and Terms consent
- `/buy` Create a Bajaj FASTag order without a customer ID
- `/bajaj/registration` Master Bajaj FASTag registration flow
- `/tag-status` Check Bajaj tag status with serial number and VRN
- `/orders` Track an order with order code and mobile, or view all orders as master
- `/wallet` Master wallet balance and transactions
- `/privacy-policy` Privacy Policy
- `/terms` Terms & Conditions

This site is customer-oriented and scoped to master `3097` (`MAS000025`). Customers place a Bajaj FASTag order directly. Tag issue, wallet debit, and transactions use that master ID.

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
