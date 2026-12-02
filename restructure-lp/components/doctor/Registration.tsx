import Placeholder from "@/restructure-lp/components/ui/Placeholder";

/**
 * The SMC/NMR registration line that goes under a doctor's qualification.
 *
 * WHY one component: NMC rule 3.2 asks for the registration number wherever a
 * doctor's qualification is shown. The home, condition and landing templates
 * also print `quals` (owned by other areas). They can add
 * `<Registration value={d.registration} />` under it and need no other change.
 *
 * `value` undefined means "this person does not need one" (physiotherapists,
 * nutritionists), so nothing shows. An empty string means "needed, not yet
 * supplied" and shows the Placeholder. Anything else is the number.
 */
export default function Registration({ value, className = "" }: { value?: string; className?: string }) {
  if (value === undefined) return null;
  return (
    <p className={className || "mt-1 text-[13px] leading-[1.45] text-muted"}>
      {value ? `SMC/NMR registration no. ${value}` : <Placeholder label="SMC/NMR registration number" visible />}
    </p>
  );
}
