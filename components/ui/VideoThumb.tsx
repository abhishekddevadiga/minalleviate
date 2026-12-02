import { ImagePlaceholder } from "@/components/ui/Photo";
import { PlayIcon } from "@/components/icons";

/** Portrait video-testimonial thumbnail (280×340) with play overlay. */
export default function VideoThumb() {
  return (
    <div className="relative w-[280px] flex-[0_0_280px] overflow-hidden rounded-[16px] shadow-[0_12px_30px_rgba(35,70,84,.12)]">
      <ImagePlaceholder label="Patient video" className="w-[280px]" style={{ height: 340 }} />
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-gradient-to-b from-azure/0 to-azure/[.28]">
        <div className="flex h-[74px] w-[74px] items-center justify-center rounded-full border-[3px] border-white/90 bg-azure/[.22] backdrop-blur-[2px]">
          <PlayIcon size={26} />
        </div>
      </div>
    </div>
  );
}
