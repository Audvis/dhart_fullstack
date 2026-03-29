# Technical Debt

## High Priority

### Migrate `dhart_next` from Next 14 to a supported branch

**Status:** Pending

**Priority:** High

**Current state**

- Frontend is running on `next@14.2.35`
- `npm audit` still reports `1` high-severity vulnerability in `next`
- The remaining advisory is not removable with a normal `npm audit fix`
- `npm audit fix --force` would upgrade to `next@16.2.1`, which is a breaking change

**Why this matters**

- The unresolved issue is in the framework itself, not in a low-impact transitive dependency
- Staying on `Next 14` is acceptable only as a short-term compatibility decision
- Treating the project as fully hardened while this remains open would be inaccurate

**Scope**

- Upgrade `next` to a supported branch (`15` or `16`)
- Review compatibility of `middleware.ts`
- Review compatibility of `next.config.mjs`
- Validate `app` router behavior
- Validate image optimization and `images.remotePatterns`
- Validate metadata generation
- Validate authentication and protected routes

**Exit criteria**

- `npm audit` no longer reports the `next` vulnerability
- `npm run lint` passes
- `npm run format:check` passes
- `npm run build` passes
- Manual smoke tests pass for:
  - login
  - profile/session refresh
  - blog routes
  - shop routes
  - admin-protected routes

**Suggested execution notes**

- Do not apply the upgrade with `npm audit fix --force` directly on the main working branch
- Upgrade in a controlled branch and validate behavior before merging
- Re-check security headers, middleware behavior, and image handling after the migration

**Recorded on:** 2026-03-29
