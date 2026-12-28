This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.


## Data and security foundation

- `database/schema.sql` defines the initial PostgreSQL data model for users/roles, employees, private document metadata, attendance, leave approvals, designation salary rates, advances, monthly payroll snapshots, partial salary payments, salary email logs, and audit history.
- `.env.example` lists configuration names only. Copy it to `.env.local` and fill secrets on the deployment machine. Never commit secrets.
- `.local-preview/` contains local demonstration records and is intentionally excluded from Git. It is not a production database.
- Production launch is blocked until a real PostgreSQL instance, authentication/session enforcement, role checks on every private API, private document storage, backups, and payment/email providers are configured and tested.

### Payroll policy encoded in the blueprint

Monthly fixed salary uses a 30-day basis. Approved paid leave is payable. Unpaid leave and absence are deductions; half-day is half a day. Weekly offs and holidays are not automatically deducted. Overtime, advance adjustment, partial payments, and mid-month joining/leaving require configured and reviewed calculation rules before live payroll is enabled.
