import SettingsForm from "@/components/admin/SettingsForm";
import { requirePage } from "@/lib/admin/guard";
import { listImages } from "@/lib/admin/images";
import { getSettings } from "@/lib/admin/store";

export const metadata = { title: "Site settings · Clinic admin" };

export default async function AdminSettingsPage() {
  await requirePage();
  const settings = getSettings();
  // Deep-copy without the secret: this object is serialised into the RSC payload
  // that ships to the browser, so the password must be gone before it gets there.
  const { integrations, ...rest } = settings;
  const { smtpPassword: _secret, ...publicIntegrations } = integrations;
  const safeSettings = { ...rest, integrations: publicIntegrations };

  return (
    <div>
      <h1 className="admin-h1">Site settings</h1>
      <p className="admin-lede">
        Clinic identity, share metadata and integrations. Fields marked secret are
        kept on the server and never rendered into the browser bundle.
      </p>

      <SettingsForm
        settings={safeSettings}
        images={listImages()}
        hasSmtpPassword={Boolean(_secret)}
      />
    </div>
  );
}
