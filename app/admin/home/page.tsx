import HomeForm from "@/components/admin/HomeForm";
import { requirePage } from "@/lib/admin/guard";
import { listImages } from "@/lib/admin/images";
import { getBlogs, getHome } from "@/lib/admin/store";

export const metadata = { title: "Home page · Clinic admin" };

export default async function AdminHomePage() {
  await requirePage();
  const home = getHome();
  const posts = getBlogs();

  return (
    <div>
      <h1 className="admin-h1">Home page</h1>
      <p className="admin-lede">
        Copy, images and calls to action for the home page, plus the three featured
        articles. Saved to <code>data/cms/home.json</code> by{" "}
        {home.updatedBy === "Site import" ? "the site import" : home.updatedBy}.
      </p>

      <HomeForm home={home} posts={posts} images={listImages()} />
    </div>
  );
}
