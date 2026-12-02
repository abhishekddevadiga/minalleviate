import Link from "next/link";
import { Photo } from "@/components/ui/Photo";
import { personBySlug } from "@/data/team";
import { ArrowUpRight } from "@/components/icons";

/**
 * Portrait card for a clinician, resolved from a roster slug.
 *
 * Used by /about-us (founders, specialists) and /fellowship (faculty) — the
 * three places the old site showed the same people as photo cards. Taking a
 * slug rather than a name and image means these pages can't end up showing a
 * qualification line the roster has since corrected, which is exactly how the
 * live About page came to print Dr. Pramodh's degrees on Dr. Junaid's card.
 */
export default function PersonCard({ slug, priority = false }: { slug: string; priority?: boolean }) {
  const person = personBySlug(slug);
  if (!person) return null;

  return (
    <Link
      href={person.href}
      className="group flex h-full flex-col overflow-hidden rounded-[18px] border border-card-border bg-white transition-colors hover:border-teal"
    >
      <Photo
        src={person.img}
        alt={person.name}
        label={person.name}
        className="h-[290px] w-full shrink-0 bg-mint-2"
        imgClassName="object-top transition-transform duration-300 group-hover:scale-[1.03]"
        sizes="(max-width: 900px) 100vw, 320px"
        priority={priority}
      />
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-[18px] font-bold leading-[1.3] text-azure">{person.name}</h3>
        {person.quals && (
          <p className="mt-[6px] text-[13px] leading-[1.5] text-muted">{person.quals}</p>
        )}
        <span className="mt-auto pt-4 inline-flex items-center gap-1 text-[14.5px] font-bold text-teal">
          View profile
          <ArrowUpRight size={15} />
        </span>
      </div>
    </Link>
  );
}
