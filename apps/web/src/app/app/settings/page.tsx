import { Badge, Panel } from "@bugloom/ui";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AccountSettingsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Account Settings
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Profile and local storage configuration.
        </p>
      </div>

      <Panel className="p-6 space-y-4">
        <dl className="divide-y divide-[var(--border-hairline)] text-xs">
          <div className="flex justify-between py-3">
            <dt className="text-[var(--text-secondary)]">Name</dt>
            <dd className="font-medium text-[var(--text-primary)]">{user.name}</dd>
          </div>
          <div className="flex justify-between py-3">
            <dt className="text-[var(--text-secondary)]">Email</dt>
            <dd className="font-mono text-[var(--text-primary)]">{user.email}</dd>
          </div>
          <div className="flex justify-between py-3">
            <dt className="text-[var(--text-secondary)]">Storage Mode</dt>
            <dd>
              <Badge tone="ice">{process.env.BUGLOOM_STORAGE_MODE || "local"}</Badge>
            </dd>
          </div>
        </dl>
      </Panel>
    </div>
  );
}
