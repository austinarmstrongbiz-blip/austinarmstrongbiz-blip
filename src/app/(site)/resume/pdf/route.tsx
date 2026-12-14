import { renderToBuffer } from "@react-pdf/renderer";
import { getCVEntries } from "@/lib/notion";
import { RESUME_PDF_FILENAME, groupEntries } from "@/lib/resume";
import { ResumeDocument } from "./ResumeDocument";

// Built per request and cached at Vercel's edge for an hour, so it tracks the
// Notion CV like the page does. A failed Notion read is never cached.
export const dynamic = "force-dynamic";

export async function GET() {
  const groups = groupEntries(await getCVEntries());

  // getCVEntries() returns [] when Notion fails. Don't hand out a blank resume.
  if (groups.work.length === 0) {
    return new Response("The resume PDF is unavailable right now. Please try again shortly.", {
      status: 503,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "Retry-After": "300",
      },
    });
  }

  const pdf = await renderToBuffer(<ResumeDocument {...groups} />);

  // Inline opens in the phone's PDF viewer, where in-app browsers can still show it;
  // the page link's download attribute makes desktop browsers save the file.
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${RESUME_PDF_FILENAME}"`,
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
