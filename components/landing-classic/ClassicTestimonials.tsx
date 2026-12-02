"use client";

import { useEffect, useState } from "react";
import type { ClassicLandingPage } from "@/data/landingClassic";
import { ClassicHeading } from "./ClassicChrome";
import { CenteredCarousel } from "./ClassicCarousel";

/**
 * Patient video testimonials: a looping carousel whose centred slide is scaled
 * up, with a lightbox for the clip itself.
 *
 * The original loaded every clip's poster eagerly and swapped a single <video>
 * element's source on click. Same shape here — one <video> mounted only while
 * the lightbox is open — so the page never downloads a clip nobody plays.
 */
export default function ClassicTestimonials({
  data,
}: {
  data: ClassicLandingPage["testimonials"];
}) {
  const [playing, setPlaying] = useState<string | null>(null);

  useEffect(() => {
    if (!playing) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPlaying(null);
    document.addEventListener("keydown", onKey);
    // The original sets overflow:hidden on <body> while the lightbox is up.
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [playing]);

  return (
    <section className="patient_testmonial">
      <div className="container">
        <ClassicHeading pill={data.pill} h2={data.h2} />

        {/* Inside the rail, unlike the awards carousel: the theme insets this
            one a further 7.8125vw either side of the container's own gutters. */}
        <CenteredCarousel
          className="Patient_slider"
          items={data.items}
          ariaLabel="Patient testimonials"
          renderItem={(i) => {
            const item = data.items[i];
            return (
              <div className="video_main">
                <div className="video_img_main">
                  <div className="video_bg">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img width={668} height={586} src={item.poster} alt="" />
                  </div>
                  <div className="video_icon">
                    <button
                      type="button"
                      className="vdo_btn"
                      onClick={() => setPlaying(item.video)}
                      aria-label={`Play: ${item.caption}`}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="122"
                        height="122"
                        viewBox="0 0 122 122"
                        fill="none"
                        aria-hidden
                      >
                        <path
                          d="M49 78.2122V43.7878C49.0015 43.6463 49.0398 43.5078 49.1109 43.3865C49.182 43.2652 49.2834 43.1655 49.4046 43.0976C49.5258 43.0297 49.6625 42.9962 49.8006 43.0003C49.9387 43.0045 50.0733 43.0463 50.1904 43.1214L76.6482 60.3336C76.7562 60.406 76.845 60.5049 76.9064 60.6212C76.9678 60.7376 77 60.8677 77 61C77 61.1323 76.9678 61.2624 76.9064 61.3788C76.845 61.4951 76.7562 61.594 76.6482 61.6664L50.1904 78.8786C50.0733 78.9537 49.9387 78.9955 49.8006 78.9997C49.6625 79.0038 49.5258 78.9703 49.4046 78.9024C49.2834 78.8345 49.182 78.7348 49.1109 78.6135C49.0398 78.4922 49.0015 78.3537 49 78.2122Z"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          d="M61 102C83.6437 102 102 83.6437 102 61C102 38.3563 83.6437 20 61 20C38.3563 20 20 38.3563 20 61C20 83.6437 38.3563 102 61 102Z"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
                <div className="video_cnt">{item.caption}</div>
              </div>
            );
          }}
        />
      </div>

      {playing && (
        <div
          className="popup is-open"
          onClick={() => setPlaying(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Patient testimonial video"
        >
          <div className="popup__content" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="close"
              onClick={() => setPlaying(null)}
              aria-label="Close video"
            >
              <span />
              <span />
            </button>
            <div className="video_popup">
              {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
              <video controls autoPlay playsInline src={playing} />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
