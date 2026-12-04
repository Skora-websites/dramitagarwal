import Hero from "@/components/Hero";
import ScrollBurnText from "@/components/ui/scroll-burn-text";
import AboutSection from "@/components/arden/AboutSection";
import ArticlesSection from "@/components/arden/ArticlesSection";
import CarePathway from "@/components/arden/CarePathway";
import FaqSection from "@/components/arden/FaqSection";
import GallerySection from "@/components/arden/GallerySection";
import ReviewsSection from "@/components/arden/ReviewsSection";
import RevealAnimations from "@/components/arden/RevealAnimations";
import ServicesSection from "@/components/arden/ServicesSection";
import { getHomeArticles } from "@/lib/home-articles";

export default async function HomePage() {
  const homeArticles = getHomeArticles();

  return (
    <>
      <Hero />
      <ScrollBurnText
        hint="scroll"
        sections={BURN_SECTIONS}
        images={BURN_IMAGES}
      />
      <div className="main-wrapper">
        <AboutSection />
        <ServicesSection />
        <CarePathway />
        <ReviewsSection />
        <ArticlesSection posts={homeArticles} />
        <GallerySection />
        <FaqSection />
      </div>
      <RevealAnimations />
    </>
  );
}

const BURN_SECTIONS = [
  "Pain is a language. It names the joint you favour, the step you avoid, the night you did not sleep. Listening to it carefully is most of the diagnosis — the scans only confirm what your body has been saying for months.",
  "An honest opinion is the first treatment. Sometimes the right answer is an operation; more often it is strength, timing, and a plan you can actually keep. Either way, you leave this clinic knowing exactly what is wrong and what it will take.",
  "Surgery is a craft of restraint. The best operation is the smallest one that solves the problem — done precisely, closed cleanly, and followed by a rehabilitation plan written the same day, not treated as an afterthought.",
  "Motion is memory. The knee you run on, the back that carries your children, the shoulder that lets you sleep — we do not stop at painless. We aim at the life you were living before the pain arrived.",
];

/**
 * One picture per block, in the same order: the X-ray conversation for the
 * diagnosis, the consultation for the honest opinion, the theatre for the
 * operation, the run for the life after it. They sit behind the copy, opening
 * small and growing to fill the frame as each block is read.
 */
const BURN_IMAGES = [
  "/images/stock/xray-explaining.jpg",
  "/images/stock/consult-tablet.jpg",
  "/images/stock/or-surgery-closeup.jpg",
  "/images/stock/runner-legs.jpg",
];
