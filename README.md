# FundSaathi AI 2.0

A client-only mutual fund distributor workspace built with React, TypeScript and Vite. All investor identities, portfolio amounts, risk signals, payment records and AI responses are synthetic demo data.

## Run locally

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite. To validate or build for production:

```powershell
npm run typecheck
npm run build
npm run preview
```

## Demo modules

Overview, investor CRM, SIP risk intelligence, distributor copilot, task workflows, communication studio, onboarding, SIP payments and redemption follow-ups, investor education, analytics, notifications and workspace settings are available from the sidebar.

Changes are persisted in browser `localStorage`. Use **Settings → Export workspace data** to download a JSON backup, **Import workspace backup** to restore it, or **Reset demo** to recreate the original 500 investors and synthetic activity.

AI responses, messaging, KYC and mandate statuses, payment retries, receipts and redemption requests are simulated. A redemption request only creates a high-priority investor-linked task; it does not submit a transaction or move money. No live integrations, actual payment processing, identity verification or personalised investment recommendations are provided. Educational material is general information only; mutual fund investments are subject to market risks and returns are not guaranteed.

## Implementation notes

- Shared Zustand state keeps CRM, risk, tasks, communications, onboarding, payments and analytics consistent.
- React Router lazy-loads each product module.
- Local reusable UI primitives live in `src/components/ui.tsx`; screens are split by workflow under `src/pages`.
- Rollup is resolved through its Node WASM distribution for environments where Windows application-control policies block native Rollup modules.
