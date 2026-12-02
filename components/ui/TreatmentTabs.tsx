"use client";

import { useState } from "react";
import type { Treatment } from "@/data/conditionPages";
import { Photo } from "@/components/ui/Photo";

export default function TreatmentTabs({ treatments }: { treatments: Treatment[] }) {
  const [tab, setTab] = useState(0);
  const active = treatments[tab];

  return (
    <>
      <div className="mb-[34px] flex flex-wrap justify-center gap-[10px]">
        {treatments.map((t, i) => {
          const isActive = i === tab;
          return (
            <button
              key={t.label}
              type="button"
              onClick={() => setTab(i)}
              className={`press cursor-pointer rounded-full border px-5 py-[11px] font-sans text-[14.5px] font-bold ${
                isActive
                  ? "border-lime bg-lime text-azure"
                  : "border-[#d6d2c4] bg-white text-[#37474f]"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-[44px] rounded-[22px] border border-card-border bg-white p-[34px] shadow-[0_14px_34px_rgba(35,70,84,.07)]">
        <div className="min-w-[280px] flex-1 basis-[320px]">
          <h3 className="text-[26px] font-extrabold text-azure">{active.title}</h3>
          <p className="mt-[14px] text-[16.5px] leading-[1.75] text-body">
            {active.text}
          </p>
          <a
            href="#book"
            className="press mt-[22px] inline-block rounded-[10px] bg-azure px-[26px] py-[13px] font-sans text-[15px] font-bold text-white hover:bg-[#16303a]"
          >
            Discuss This Treatment
          </a>
        </div>
        <div className="min-w-[280px] flex-1 basis-[320px]">
          <Photo
            src={active.img}
            alt={active.title}
            label="Treatment photo"
            className="w-full rounded-[16px]"
            style={{ height: 300 }}
            sizes="(max-width: 900px) 100vw, 40vw"
          />
        </div>
      </div>
    </>
  );
}
