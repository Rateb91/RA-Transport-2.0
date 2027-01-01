# RA Transport 2.0

New repository for the RA Transport application migration.

## Migration approach

The current main branch runs the complete legacy-compatible application runtime copied from the old modular-preview branch. This restores the existing workflows first; the separate js/ component/module foundation remains in the repository for the next controlled extraction stages.

### Current runtime files

- index.html – full legacy application shell and all existing sections.
- assets/js/app.js – existing application runtime, including Supabase Auth and current business workflows.
- assets/css/app.css – original shared application styling.
- assets/css/features/pharmacy.css – pharmacy/tour-specific styling.
- js/components/ – reusable modular UI components (migration foundation).
- js/modules/ – modular section implementations (migration foundation).

## Data and database safety

- The application uses the existing Supabase project and its existing public publishable key.
- No database schema, table, row, policy, account, or production data was changed as part of this code migration.
- The production database was inspected read-only before enabling the legacy-compatible runtime.
- All 25 public tables inspected have Row Level Security enabled; 99 policies target the authenticated role and none target anon.
- Supabase security checks reported two warnings for authenticated execution of the existing SECURITY DEFINER helper functions is_ra_super_admin() and ra_has_permission(...), plus disabled leaked-password protection. These are existing project settings and were not changed during migration.
- Access remains governed by Supabase Auth and the existing RLS policies. Never add a service-role or secret key to browser code.

## Validation

GitHub Actions checks JavaScript syntax in both assets/js/ and js/.

## Next migration stages

Extract each legacy feature into independent modules without changing table names, field names, business rules, permissions, invoice calculations, PDF/print output, or existing route links. Compare each module against the legacy runtime before switching the active route to it. Finance remains the final functional extraction stage.
