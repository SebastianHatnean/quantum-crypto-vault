// Module Federation remote type declarations.
// These tell TypeScript about the modules exposed by remote apps.
// The actual runtime modules are provided by the remote's remoteEntry.js.

declare module "vault_app/VaultApp" {
  import type { ComponentType } from "react";
  interface VaultAppProps {
    accessToken: string | null;
  }
  const VaultApp: ComponentType<VaultAppProps>;
  export default VaultApp;
}

declare module "admin_app/AdminApp" {
  import type { ComponentType } from "react";
  interface AdminAppProps {
    accessToken: string | null;
  }
  const AdminApp: ComponentType<AdminAppProps>;
  export default AdminApp;
}

declare module "security_center/SecurityCenter" {
  import type { ComponentType } from "react";
  const SecurityCenter: ComponentType<Record<string, never>>;
  export default SecurityCenter;
}
