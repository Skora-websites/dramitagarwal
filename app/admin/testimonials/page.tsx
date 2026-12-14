import { TestimonialForm } from "@/components/admin/ContentForms";
import { requirePage } from "@/lib/admin/guard";
import { getTestimonials } from "@/lib/admin/store";

export const metadata = { title: "Testimonials · Clinic admin" };

export default async function AdminTestimonialsPage() {
  await requirePage();
  const testimonials = getTestimonials();

  return (
    <div>
      <h1 className="admin-h1">Testimonials</h1>
      <p className="admin-lede">
        Patient stories from Google. One review leads the section in the big
        panel; the rest scroll underneath. Only published reviews reach the site.
      </p>

      <div className="admin-records">
        {testimonials.map((testimonial) => (
          <TestimonialForm key={testimonial.id} testimonial={testimonial} />
        ))}
        <TestimonialForm />
      </div>
    </div>
  );
}
