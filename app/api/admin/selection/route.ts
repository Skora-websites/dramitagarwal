import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isSignedIn } from "@/lib/admin-auth";
import { readFeaturedSlugs, saveFeaturedSlugs } from "@/lib/home-articles";

export async function GET() {
  if (!(await isSignedIn())) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }
  return NextResponse.json({ slugs: readFeaturedSlugs() });
}

export async function POST(request: Request) {
  if (!(await isSignedIn())) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as {
    slugs?: unknown;
  } | null;
  if (!Array.isArray(body?.slugs)) {
    return NextResponse.json({ error: "Expected a slugs array." }, { status: 400 });
  }

  const slugs = body.slugs.filter(
    (slug): slug is string => typeof slug === "string",
  );

  try {
    const saved = saveFeaturedSlugs(slugs);
    revalidatePath("/");
    return NextResponse.json({ ok: true, slugs: saved });
  } catch {
    return NextResponse.json(
      { error: "Could not save the selection — is the data/ folder writable?" },
      { status: 500 },
    );
  }
}
