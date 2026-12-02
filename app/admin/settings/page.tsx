import SettingsForm from "@/components/admin/SettingsForm";
import { requirePage } from "@/lib/admin/guard";
import { listImages } from "@/lib/admin/images";
import { getSettings } from "@/lib/admin/store";

export const metadata = { title: "Site settings · Clinic admin" };

export default async function AdminSettingsPage() {
  await requirePage();
  const settings = getSettings();

  return (
    <div>
      <h1 className="admin-h1">Site settings</h1>
      <p className="admin-lede">
        Clinic identity, share metadata and integrations. There is deliberately no
        analytics or email-service field here: the site runs neither, and a control
        that stores an id nothing reads is a promise the site does not keep.
      </p>

      <SettingsForm settings={settings} images={listImages()} />
    </div>
  );
}
