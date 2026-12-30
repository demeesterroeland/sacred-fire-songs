import { updateSession } from "@/lib/supabase/proxy";
import { type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
  /*
   * Match all request paths except real static files:
   * - _next/static (static files), _next/image (image optimization files)
   * - favicon.ico, manifest.webmanifest, sw.js, offline.html
   * - images in public/: root-level files and everything below icons/ and images/
   * A path that merely ENDS in an image extension is not a static file: `/songs/x.png` is the song page and
   * `/supabase-api/…/user%3Fx=.png` an API call, so they must pass the suspension and password checks (#719).
   * Add a new public/ folder with images to the list below.
   */
  "/((?!_next/static|_next/image|favicon.ico|manifest\\.webmanifest|sw\\.js|offline\\.html|(?:icons|images)/.+\\.(?:svg|png|jpg|jpeg|gif|webp)$|[^/]+\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
