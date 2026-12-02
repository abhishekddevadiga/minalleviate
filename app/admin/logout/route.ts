import { endSessionCookie } from "@/lib/adminAuth";
import { seeOther } from "@/lib/adminHtml";

export const dynamic = "force-dynamic";

// POST, not GET: a link or a prefetch must not sign anyone out.
export const POST = () => seeOther("/admin/login/", { "set-cookie": endSessionCookie() });
