# Test Credentials (Seeded Accounts)

The repository includes a database seed used for local development and testing. The seed creates three test user accounts: an admin, a nurse, and a patient.

> Note: These accounts are for local development only. Do NOT use these credentials in production.

Credentials (from `prisma/seed.ts`):

- **Admin**
  - Email: `admin@test.com`
  - Password: `password`

- **Nurse**
  - Email: `nurse@test.com`
  - Password: `password`

- **Patient**
  - Email: `patient@test.com`
  - Password: `password`

How these are created

- See `prisma/seed.ts` — the seed creates users with `passwordHash: "password"` for convenience in development.
- To re-seed the database, run your project's seed command (example):

```bash
# Example (may vary depending on your setup)
pnpm prisma db seed
# or
node prisma/seed.ts
```

Security recommendations

- Immediately change these passwords if you ever use real data in the same environment.
- Use strong, unique passwords for all real accounts.
- Remove or guard seed scripts in any shared/production environments.

If you want, I can also:

- Add these credentials to the main `README.md` under a "Development" section.
- Mask them behind an environment variable and update the seed to read from env when present.

