import { isSignedIn } from "@/lib/adminAuth";
import { NO_STORE, seeOther } from "@/lib/adminHtml";
import { findLeads, leadsCsv, leadsXlsx, parseFilters } from "@/lib/leadQuery";
import { clinicToday } from "@/lib/booking";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Every lead that matches the filters on the page, not only the page shown. */
export async function GET(req: Request) {
  if (!isSignedIn(req)) return seeOther("/admin/login/");
  const sp = new URL(req.url).searchParams;
  const { rows } = await findLeads(parseFilters(sp), true);
  const name = `alleviate-leads-${clinicToday()}`;
  const headers = (type: string, ext: string) => ({
    ...NO_STORE,
    "content-type": type,
    "content-disposition": `attachment; filename="${name}.${ext}"`,
  });
  if (sp.get("format") === "csv") return new Response(leadsCsv(rows), { headers: headers("text/csv; charset=utf-8", "csv") });
  return new Response(new Uint8Array(leadsXlsx(rows)), {
    headers: headers("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "xlsx"),
  });
}
