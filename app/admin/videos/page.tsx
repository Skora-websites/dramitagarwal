import { VideoForm } from "@/components/admin/ContentForms";
import { requirePage } from "@/lib/admin/guard";
import { listImages } from "@/lib/admin/images";
import { getVideos } from "@/lib/admin/store";

export const metadata = { title: "Videos · Clinic admin" };

export default async function AdminVideosPage() {
  await requirePage();
  const videos = getVideos();
  const images = listImages();

  return (
    <div>
      <h1 className="admin-h1">Video library</h1>
      <p className="admin-lede">
        YouTube videos shown on the home page. The first published video plays in
        the big panel; the next three sit in the list beside it. A visitor can
        click any card to move it into the panel.
      </p>

      <div className="admin-records">
        {videos.map((video) => (
          <VideoForm key={video.id} video={video} images={images} />
        ))}
        <VideoForm images={images} />
      </div>
    </div>
  );
}
