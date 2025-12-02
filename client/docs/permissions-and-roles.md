# Permissions & Roles Guide

This guide covers how to manage permissions and roles through the in-app UI and how the frontend loads CASL abilities so you can gate new features without repeating logic.

## Admin: Users & Permissions

Navigate to **Admin → Users & Permissions**. Access is granted to anyone with at least one of the `users.*` permissions (read/create/update/delete/manage_roles).

### Updating user roles

1. Locate a user in the **Users** table (filter by name/email/role if needed).
2. Use the role dropdown. Changes call the `assign_user_role` RPC and are enforced by Supabase RLS.

### Creating new permissions

1. In the **Role Permissions** card, fill in the permission form (name, resource, action, optional description).
2. Submit to create the permission record. It immediately appears in the permission matrix; no SQL migration is required.

### Assigning/removing permissions per role

- Each permission row displays a checkbox per role. Toggling inserts/deletes from `role_permissions`.
- Use this to grant capabilities like `users.self_update` to specific roles.

### Deleting permissions

- Use the trash icon next to a permission to delete it. This removes the permission and all role associations. Be careful—this cannot be undone.

## Frontend Ability Usage

### Server components/actions

Use the shared helper to load the authenticated user and CASL ability in one call:

```ts
import { requireUserAbilityContext } from "@/lib/permissions/require-user-ability";

export default async function SomePage() {
  const { authContext, ability, isAdmin } = await requireUserAbilityContext();

  if (!ability.can("read", "reports")) {
    redirect("/unauthorized");
  }
  // ...
}
```

### Client components

All protected routes render inside `AbilityProvider` (configured in `src/app/(protected)/layout.tsx`). Use the hook to read the current ability and permissions:

```tsx
"use client";
import { useAbility } from "@/lib/permissions/ability-context";

export function ReportsButton() {
  const { ability } = useAbility();
  if (!ability.can("read", "reports")) return null;
  return <Link href="/reports">Reports</Link>;
}
```

The provider keeps the CASL ability synced with Supabase data, so you never need to rebuild abilities manually in each component.

## Tips

- Favor descriptive permission names (`profile.self_update`) and group them by resource so the UI stays organized.
- After creating a new permission, immediately assign it to the relevant roles to avoid confusion.
- Remember that Supabase RLS should enforce the same checks—CASL is your fast path for UX gating while the database remains the source of truth.
