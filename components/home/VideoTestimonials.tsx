import ConditionVideos from "@/components/condition/ConditionVideos";
import { generalPatientVideos } from "@/data/generalVideos";

/**
 * The home page's patient reel. The mix itself lives in data/generalVideos.ts
 * because the branch hubs show the same spread.
 */
export default function VideoTestimonials() {
  return (
    <ConditionVideos
      label="Patient"
      videos={generalPatientVideos}
      title={
        <>
          <span className="text-teal">Happy</span>{" "}
          <span className="text-azure">Patients</span>
        </>
      }
    />
  );
}
