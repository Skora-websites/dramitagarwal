import GalleryManager from "@/components/admin/GalleryManager";
import { requirePage } from "@/lib/admin/guard";
import { listImages } from "@/lib/admin/images";
import { getGallery } from "@/lib/admin/store";

export const metadata = { title: "Gallery · Clinic admin" };

export default async function AdminGalleryPage() {
  await requirePage();
  const slides = getGallery();

  return (
    <div>
      <h1 className="admin-h1">Gallery</h1>
      <p className="admin-lede">
        The carousel inside the clinic section: add, edit, reorder, hide or remove
        slides. Images come from the site library or your own uploads.
      </p>

      <GalleryManager slides={slides} images={listImages()} />
    </div>
  );
}
