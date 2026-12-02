/**
 * What a consultation includes, scrolling under the landing-page header.
 *
 * Paid traffic lands mid-page and skims, so the items ride a ticker inside the
 * sticky stack rather than sitting in a section that scrolls away unseen.
 *
 * No "free": the NMC advertising guidelines of 6 Oct 2026, clause 8.1(x), ban
 * free procedures as an inducement. The client asked for the word to go and
 * the items to stay (call of 13 Oct 2026).
 */

const SCAN_OFFER = "Ultrasound scanning";
const OFFERS = [SCAN_OFFER, "Body Composition Analysis and Body Mass Index Assessment"];

/** How many items one run holds, whatever the list: three passes of two offers. */
const RUN_ITEMS = 6;

/**
 * One pass of the offer list. Repeated a few times so the strip still spans a
 * wide desktop viewport — a track narrower than the screen would leave a bare
 * gap trailing the last item as it slides away.
 */
function Run({ offers, hidden }: { offers: string[]; hidden?: boolean }) {
  return (
    <div className="flex shrink-0 items-center" aria-hidden={hidden}>
      {Array.from({ length: RUN_ITEMS / offers.length }).map((_, run) =>
        offers.map((offer) => (
          <span key={`${run}-${offer}`} className="flex items-center">
            <span className="px-[18px] max-[600px]:px-[13px]">{offer}</span>
            <span aria-hidden className="text-ink/30">|</span>
          </span>
        )),
      )}
    </div>
  );
}

export default function LeadMagnetTicker({
  scan = true,
}: {
  /**
   * False on a page whose first consultation has no ultrasound scan (back,
   * neck): the strip must not promise what the page's own hero takes out.
   */
  scan?: boolean;
}) {
  const offers = scan ? OFFERS : OFFERS.filter((o) => o !== SCAN_OFFER);
  return (
    <div
      className="apc-ticker relative overflow-hidden bg-lime py-[7px] font-sans text-[13.5px] font-semibold text-ink max-[600px]:py-[6px] max-[600px]:text-[12.5px]"
    >
      <div className="apc-ticker-track">
        {/* Two identical runs: the animation slides the track by half its width,
            so the second run is exactly where the first started when it loops.
            Only the first is read aloud — the copy is decoration. */}
        <Run offers={offers} />
        <Run offers={offers} hidden />
      </div>
      {/* No pause button, at the request of 22 Oct 2026. A
          hover stops the strip, and on a phone a tap does the same. With
          reduced motion the strip does not move. */}
    </div>
  );
}
