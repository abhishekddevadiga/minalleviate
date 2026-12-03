import { Fragment } from "react";
import { runs } from "@/lib/cms";

/**
 * Renders a line of editor copy (see `runs` in lib/cms.ts): `*word*` in the
 * accent style the section uses, `**word**` bold, a new line as <br>.
 */
export default function Rich({
  text,
  accent = "",
  bold = "font-bold",
}: {
  text: string;
  accent?: string;
  bold?: string;
}) {
  return (
    <>
      {runs(text).map((r, i) =>
        r.br ? (
          <br key={i} />
        ) : r.accent ? (
          <span key={i} className={accent}>
            {r.text}
          </span>
        ) : r.bold ? (
          <strong key={i} className={bold}>
            {r.text}
          </strong>
        ) : (
          <Fragment key={i}>{r.text}</Fragment>
        ),
      )}
    </>
  );
}
