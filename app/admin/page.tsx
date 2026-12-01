import type { Metadata } from "next";
import AdminLogin from "@/components/admin/AdminLogin";
import AdminPanel from "@/components/admin/AdminPanel";
import { adminConfigured, isSignedIn } from "@/lib/admin-auth";
import { blogPostsFull, type BlogPostFull } from "@/lib/blog-content";
import { readFeaturedSlugs } from "@/lib/home-articles";
import "./admin.css";

export const metadata: Metadata = {
  title: "Admin | Dr. Amit Aggrawal",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const signedIn = await isSignedIn();

  const posts: BlogPostFull[] = blogPostsFull.map((post) => ({
    ...post,
    sections: [],
  }));

  return (
    <div className="admin-page">
      {signedIn ? (
        <AdminPanel posts={posts} initialSlugs={readFeaturedSlugs()} />
      ) : (
        <AdminLogin configured={adminConfigured()} />
      )}
    </div>
  );
}
