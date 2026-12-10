import KineticText from "@/components/ui/kinetic-text";
import { galleryItems } from "@/lib/content";
import {
  SqueezeCarousel,
  type SqueezeSlide,
} from "@/components/ui/carousel-squeeze";

/** The gallery as the squeeze carousel wants it: caption up top, photo around. */
const slides: SqueezeSlide[] = galleryItems.map((item) => ({
  id: item.image,
  title: item.caption,
  image: item.image,
  imageAlt: item.alt,
}));

export default function GallerySection() {
  return (
    <section className="gallery-section" id="gallery" aria-label="Clinic gallery">
      <div className="container">
        <div className="page-vertical-padding">
          <div className="gallery-head">
            <div className="gallery-head-copy">
              <div className="gallery-label" data-cinema-reveal="caption">
                Gallery
              </div>
              <h2 className="gallery-heading">
                <KineticText text="Inside the clinic" mode="cinema" />
              </h2>
            </div>
          </div>

          <div data-cinema-reveal="wipe-right">
            <SqueezeCarousel
              slides={slides}
              label="Clinic gallery"
              height="clamp(160px, 40cqi, 420px)"
              gap={16}
              slatGap={6}
              slatWidth={12}
              maxSlats={2}
              radius={16}
              duration={1000}
              caption="inside"
              autoplay
              interval={4500}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
