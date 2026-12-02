"use client";

import { useState } from "react";
import type { ClassicLandingPage } from "@/data/landingClassic";
import { ClassicHeading } from "./ClassicChrome";
import { TrackCarousel, CenteredCarousel } from "./ClassicCarousel";

/** "Our Treatment Process" — five numbered steps, five across on desktop. */
export function ClassicProcess({
  data,
}: {
  data: ClassicLandingPage["process"];
}) {
  return (
    <section
      className="how_it_work_section"
      style={{ backgroundImage: "url(/images/lp/form-bg.jpg)" }}
    >
      <div className="container">
        <ClassicHeading pill={data.pill} h2={data.h2} />
        <div className="how_it_work_inner">
          <TrackCarousel
            variant="cl-steps"
            count={data.steps.length}
            arrows
            ariaLabel="Treatment process"
          >
            {data.steps.map((step) => (
              <div key={step.num}>
                <div className="how_it_work_col">
                  <div className="how_it_work_col_inner">
                    <div className="how_it_work_icon">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img width={44} height={44} src={step.icon} alt="" />
                    </div>
                    <div className="how_it_work_number fs-56">
                      <span>{step.num}</span>
                    </div>
                  </div>
                  <div className="para_content fs-24">
                    <p>{step.title}</p>
                  </div>
                </div>
              </div>
            ))}
          </TrackCarousel>
        </div>
      </div>
    </section>
  );
}

/**
 * "Conditions We Treat" — flip cards. The reveal is CSS `:hover` on the
 * original, which means it has no touch equivalent; that is reproduced rather
 * than fixed, so the page behaves exactly as the live one does.
 */
export function ClassicConditions({
  data,
}: {
  data: ClassicLandingPage["conditions"];
}) {
  return (
    <section className="condition_treat_section" id="conditions_treated">
      <div className="container">
        <ClassicHeading pill={data.pill} h2={data.h2} />
        <div className="condition_treat_inner">
          <div className="condition_we_treat_sec">
            <TrackCarousel
              variant="cl-cards"
              count={data.items.length}
              dots
              ariaLabel="Conditions we treat"
            >
              {data.items.map((c) => (
                <div key={c.name}>
                  <div className="card">
                    <div className="card-inner">
                      <div className="card-front">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          width={200}
                          height={200}
                          src={c.img}
                          alt={c.name}
                        />
                        <div className="card-title">
                          <h2 className="fs-32">{c.name}</h2>
                        </div>
                      </div>
                      <div className="card-back">
                        <h2 className="fs-32">{c.name}</h2>
                        <p>{c.body}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </TrackCarousel>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * "Treatments Offered" — a vertical tab list beside a large image on desktop.
 * Below 991px the theme hides the list and turns the panels into a one-up
 * slider, each panel carrying its own heading; both layouts render from the
 * same markup, exactly as the original does.
 */
export function ClassicTreatments({
  data,
}: {
  data: ClassicLandingPage["treatments"];
}) {
  const [active, setActive] = useState(0);

  return (
    <section className="specialties_section">
      <div className="container">
        <ClassicHeading pill={data.pill} h2={data.h2} />
      </div>

      <div className="tab-specialties">
        <div className="specialties-menu">
          <ul>
            {data.items.map((t, i) => (
              <li key={t.name}>
                <div
                  className={`specialties-a${i === active ? " active" : ""}`}
                >
                  <div className="specialties_icon_orange">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img width={44} height={44} src={t.icon} alt="" />
                  </div>
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    aria-pressed={i === active}
                  >
                    <div className="specialties_icon">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img width={44} height={44} src={t.icon} alt="" />
                    </div>
                    <span>{t.name}</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="specialties_content">
          {/* Below 991px this strip becomes a one-up slider, so it needs a
              clipping viewport; above it the panels are stacked and hidden by
              `.specialties_detail`, and the wrapper does nothing. */}
          <div className="cl-specialties-viewport">
            <div
              className="specialties_slider_div cl-specialties"
              style={{ "--i": active } as React.CSSProperties}
            >
              {data.items.map((t, i) => (
                <div key={t.name}>
                  {/* Shown only below 991px, where the tab list is hidden and each
                    panel carries its own heading. Same shape as a desktop tab. */}
                  <div
                    className={`mobile_tab_specialties${i === active ? " active" : ""}`}
                  >
                    <div className="specialties_icon_orange">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img width={44} height={44} src={t.icon} alt="icon" />
                    </div>
                    <button type="button" onClick={() => setActive(i)}>
                      <div className="specialties_icon">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img width={44} height={44} src={t.icon} alt="" />
                      </div>
                      <span>{t.name}</span>
                    </button>
                  </div>
                  <div
                    className={`specialties specialties_detail${i === active ? " tab-active" : ""}`}
                  >
                    <div className="specialties_slider_img">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img width={1041} height={499} src={t.img} alt={t.name} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ClassicDoctors({
  data,
}: {
  data: ClassicLandingPage["doctors"];
}) {
  return (
    <section className="our_expert_section" id="treatments">
      <div className="container">
        <ClassicHeading pill={data.pill} h2={data.h2} />
        <div className="our_expert_inner">
          <TrackCarousel
            variant="cl-doctors"
            count={data.items.length}
            arrows
            /* Slick turns these on only at the 480px breakpoint; carousel.css
               hides them above it rather than the component branching on width. */
            dots
            ariaLabel="Our doctors"
          >
            {data.items.map((d) => (
              <div key={d.name}>
                <div className="our_expert_col">
                  <div className="doctor_image">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img width={270} height={270} src={d.img} alt={d.name} />
                  </div>
                  <div className="doctor_content">
                    <h3 className="fs-30">{d.name}</h3>
                    <h6 className="fs-18">{d.creds}</h6>
                  </div>
                </div>
              </div>
            ))}
          </TrackCarousel>
          {/* Inside `.our_expert_inner` on the original, not a sibling of it —
              which is where its 3.90625vw top margin comes from. */}
          {data.cta && (
            <div className="our_expert_btn">
              <a className="common_btn fs-20" href={data.cta.href}>
                <span className="call-number">{data.cta.label}</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/** Awards: a looping carousel; only the centred slide shows its caption. */
export function ClassicAwards({
  data,
}: {
  data: ClassicLandingPage["awards"];
}) {
  return (
    <section className="award_section_main">
      <div className="container">
        <ClassicHeading pill={data.pill} h2={data.h2} />
      </div>
      <CenteredCarousel
        className="award_slider"
        items={data.items}
        ariaLabel="Awards and recognition"
        renderItem={(i) => {
          const a = data.items[i];
          return (
            <>
              <div className="award_img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img width={859} height={516} src={a.img} alt={a.title} />
              </div>
              <div className="arward_cantent">{a.title}</div>
            </>
          );
        }}
      />
    </section>
  );
}

/**
 * FAQs. One item is open at a time and clicking the open item does not close
 * it — the original's handler clears `active` from every item then sets it on
 * the clicked one, with no toggle. Kept, so the page cannot end up in a state
 * the live one never reaches.
 */
export function ClassicFaqs({ data }: { data: ClassicLandingPage["faqs"] }) {
  const [open, setOpen] = useState(0);
  // The original ships every question in the markup and hides the overflow with
  // `.hidden-faq { display: none }`; "View More" reveals them and removes
  // itself. Keeping all of them in the DOM is deliberate — it is what puts the
  // answers in the page for crawlers and for in-page find.
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="faq_accordion_section">
      <div className="container">
        <ClassicHeading pill={data.pill} h2={data.h2} />
        <div className="faq_accordion_inner">
          {data.items.map((f, i) => (
            <div
              className={`faq_accordion-item${i === open ? " active" : ""}${f.hidden && !expanded ? " hidden-faq" : ""}`}
              key={f.q}
            >
              <div className="top_line" />
              <div className="faq_accordion-header">
                <h3 className="fs-28">
                  <button
                    type="button"
                    onClick={() => setOpen(i)}
                    aria-expanded={i === open}
                  >
                    {f.q}
                  </button>
                </h3>
              </div>
              <div className="faq_accordion-content">
                <div className="para_content fs-24">
                  <p>{f.a}</p>
                </div>
              </div>
              <div className="bottom_line" />
            </div>
          ))}
        </div>
        {data.moreLabel && !expanded && (
          <div className="faq_accordion_btn">
            <button
              type="button"
              className="common_btn fs-20"
              onClick={() => setExpanded(true)}
            >
              <span className="call-number">{data.moreLabel}</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
