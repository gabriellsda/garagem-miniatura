import { jsonOk } from "@/lib/csrf";
import { requirePerson } from "@/lib/viewer";
import { upsertProfile } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const viewer = await requirePerson(request);
  if (viewer instanceof Response) return viewer;
  await upsertProfile(viewer);
  return jsonOk({
    name: viewer.name,
    email: viewer.email,
    simulated: viewer.simulated === true,
  });
}
