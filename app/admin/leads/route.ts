import { isSignedIn } from "@/lib/adminAuth";
import { adminPage, html, seeOther } from "@/lib/adminHtml";
import { clinicToday } from "@/lib/booking";
import {
  CHOICES,
  COLUMNS,
  CRM_STATES,
  PAGE_SIZE,
  addDays,
  choiceValues,
  findLeads,
  leadCounts,
  parseFilters,
  queryString,
  showCrm,
  type Filters,
  type LeadRow,
} from "@/lib/leadQuery";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PATH = "/admin/leads/";

/** The quick date ranges above the table, as from/to pairs. */
function ranges(today: string): [string, string, string][] {
  return [
    ["Today", today, today],
    ["Yesterday", addDays(today, -1), addDays(today, -1)],
    ["Last 7 days", addDays(today, -6), today],
    ["Last 30 days", addDays(today, -29), today],
    ["This month", `${today.slice(0, 8)}01`, today],
    ["All time", "", ""],
  ];
}

/** One cell of the table. Most columns are plain text; a few get a link or a badge. */
function td(label: string, r: LeadRow, text: string) {
  if (!text) return html`<td></td>`;
  switch (label) {
    case "Phone":
      return html`<td class="mono"><a href="${`tel:${r.dial_code}${r.phone}`}">${text}</a></td>`;
    case "Email":
      return html`<td><a href="${`mailto:${r.email}`}">${text}</a></td>`;
    case "CRM": {
      const crm = showCrm(r);
      const kind = r.crm_ok === null ? "none" : r.crm_ok ? "sent" : "failed";
      return html`<td><span class="pill ${kind}" title="${crm.detail}">${crm.label}</span></td>`;
    }
    case "Notes":
      return html`<td class="notes" title="${text}">${text}</td>`;
    case "Lead ID":
      return html`<td class="mono">${text}</td>`;
    default:
      return html`<td>${text}</td>`;
  }
}

async function dashboard(f: Filters) {
  const today = clinicToday();
  const [counts, values, { rows, total }] = await Promise.all([leadCounts(), choiceValues(), findLeads(f)]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const first = (f.page - 1) * PAGE_SIZE;
  const cols = COLUMNS.filter((c) => c.table);
  const exportQs = queryString(f, { page: 1 });
  const exportHref = (format: string) => `${PATH}export/${exportQs}${exportQs ? "&" : "?"}format=${format}`;

  const sortHeader = (c: (typeof cols)[number]) => {
    if (!c.sort) return html`<th>${c.label}</th>`;
    const on = f.sort === c.sort;
    // The first click on a column sorts A to Z, except the time, which starts newest first.
    const next = on ? (f.dir === "asc" ? "desc" : "asc") : c.sort === "received" ? "desc" : "asc";
    const arrow = on ? (f.dir === "asc" ? " ▲" : " ▼") : "";
    return html`<th aria-sort="${on ? (f.dir === "asc" ? "ascending" : "descending") : "none"}"><a href="${PATH}${queryString(f, { sort: c.sort, dir: next, page: 1 })}">${c.label}${arrow}</a></th>`;
  };

  return html`<header class="bar">
  <h1>Leads</h1><span class="muted">Alleviate Pain Clinic</span>
  <span class="spacer"></span>
  <a class="btn" href="${exportHref("xlsx")}">Download Excel</a>
  <a class="btn" href="${exportHref("csv")}">Download CSV</a>
  <form method="post" action="/admin/logout/"><button class="btn ghost" type="submit">Sign out</button></form>
</header>
<main>
  <section class="stats">
    <a class="stat" href="${PATH}"><b>${counts.total}</b><span>All leads</span></a>
    <a class="stat" href="${PATH}${queryString(f, { from: today, to: today, page: 1 })}"><b>${counts.today}</b><span>Today</span></a>
    <a class="stat" href="${PATH}${queryString(f, { from: addDays(today, -6), to: today, page: 1 })}"><b>${counts.week}</b><span>Last 7 days</span></a>
    <a class="stat${counts.failed ? " bad" : ""}" href="${PATH}${queryString(f, { crm: "failed", page: 1 })}"><b>${counts.failed}</b><span>Not sent to CRM</span></a>
  </section>

  <form class="filters" method="get" action="${PATH}">
    <label>Search<input type="search" name="q" value="${f.q}" placeholder="Name, phone, email, notes or lead ID"></label>
    <label>From<input type="date" name="from" value="${f.from}" max="${today}"></label>
    <label>To<input type="date" name="to" value="${f.to}" max="${today}"></label>
    ${CHOICES.map(
      (c) => html`<label>${c.label}<select name="${c.key}" onchange="this.form.requestSubmit()">
      <option value="">All</option>
      ${values[c.key].map((v) => html`<option value="${v.value}"${v.value === f[c.key] ? html` selected` : ""}>${v.value} (${v.count})</option>`)}
      ${f[c.key] && !values[c.key].some((v) => v.value === f[c.key]) ? html`<option value="${f[c.key]}" selected>${f[c.key]} (0)</option>` : ""}
    </select></label>`,
    )}
    <label>CRM<select name="crm" onchange="this.form.requestSubmit()">
      <option value="">All</option>
      ${Object.entries(CRM_STATES).map(([k, label]) => html`<option value="${k}"${k === f.crm ? html` selected` : ""}>${label}</option>`)}
    </select></label>
    ${f.sort !== "received" ? html`<input type="hidden" name="sort" value="${f.sort}">` : ""}
    ${f.dir !== "desc" ? html`<input type="hidden" name="dir" value="${f.dir}">` : ""}
    <button class="btn primary" type="submit">Apply</button>
    <a class="btn" href="${PATH}">Clear</a>
  </form>

  <nav class="ranges" aria-label="Date range">
    ${ranges(today).map(
      ([label, from, to]) =>
        html`<a class="${f.from === from && f.to === to ? "on" : ""}" href="${PATH}${queryString(f, { from, to, page: 1 })}">${label}</a>`,
    )}
  </nav>

  ${total === 0
    ? html`<div class="empty">${counts.total === 0 ? "No leads yet." : html`No leads match these filters. <a href="${PATH}">Clear the filters</a>`}</div>`
    : html`<p class="count">Showing ${first + 1}–${first + rows.length} of ${total} lead${total === 1 ? "" : "s"}. Times are in IST.</p>
  <div class="sheet"><table>
    <thead><tr><th class="n">#</th>${cols.map(sortHeader)}</tr></thead>
    <tbody>${rows.map((r, i) => html`<tr><td class="n">${first + i + 1}</td>${cols.map((c) => td(c.label, r, c.text(r)))}</tr>`)}</tbody>
  </table></div>
  ${pages > 1
    ? html`<nav class="pager" aria-label="Pages">
    ${f.page > 1 ? html`<a class="btn" href="${PATH}${queryString(f, { page: f.page - 1 })}">← Previous</a>` : ""}
    <span>Page ${f.page} of ${pages}</span>
    ${f.page < pages ? html`<a class="btn" href="${PATH}${queryString(f, { page: f.page + 1 })}">Next →</a>` : ""}
  </nav>`
    : ""}`}
</main>`;
}

export async function GET(req: Request) {
  if (!isSignedIn(req)) return seeOther("/admin/login/");
  const f = parseFilters(new URL(req.url).searchParams);
  try {
    return adminPage("Leads", await dashboard(f));
  } catch (e) {
    console.error(`[admin] leads page ${e instanceof Error ? e.message : "unknown"}`);
    return adminPage("Leads", html`<main><div class="empty">The lead database could not be read. The server log has the cause.</div></main>`, 500);
  }
}
