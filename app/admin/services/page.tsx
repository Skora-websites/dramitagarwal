import { ServiceForm } from "@/components/admin/ContentForms";
import { requirePage } from "@/lib/admin/guard";
import { listImages } from "@/lib/admin/images";
import { getServices } from "@/lib/admin/store";

export const metadata = { title: "Services · Clinic admin" };

export default async function AdminServicesPage() {
  await requirePage();
  const services = getServices();
  const images = listImages();

  return (
    <div>
      <h1 className="admin-h1">Services</h1>
      <p className="admin-lede">
        The cards on the home page, in order. The first five are shown; each one
        carries the image, the care list and one real Google review.
      </p>

      <div className="admin-records">
        {services.map((service) => (
          <ServiceForm key={service.id} service={service} images={images} />
        ))}
        <ServiceForm images={images} />
      </div>
    </div>
  );
}
