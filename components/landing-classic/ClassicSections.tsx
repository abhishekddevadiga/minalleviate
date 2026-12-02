import type { ClassicLandingPage } from "@/data/landingClassic";
import { ClassicHeading } from "./ClassicChrome";

/**
 * Static (non-interactive) sections of the replicated campaign pages, in page
 * order. Anything needing state — carousels, tabs, the accordion, the forms —
 * lives in its own client component.
 *
 * These use plain <img> rather than next/image throughout: the ported theme CSS
 * sizes every image with vw units and `width: 100%`, and next/image's wrapper
 * element and generated sizing would fight those rules for no benefit. The hero
 * art, which is what LCP actually turns on, is a CSS background on the original
 * and stays one here.
 */

export function ClassicHero({ hero }: { hero: ClassicLandingPage["hero"] }) {
  return (
    <section
      className="banner_section"
      style={{ backgroundImage: `url(${hero.bgDesktop})` }}
    >
      {/* Below 768px the theme drops the background image and shows this
          instead, so the subject stays visible on a narrow screen. */}
      <div className="monnile_banner">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img width={400} height={634} src={hero.bgMobile} alt="" />
      </div>

      <div className="banner_content_inner">
        <h1 className="fs-72">
          {hero.h1Lead} <span>{hero.h1Rest}</span>
        </h1>
        <div className="para_content fs-24">
          <p>{hero.sub}</p>
        </div>
        <div className="banner_btn flex">
          {hero.buttons.map((b, i) => (
            <a
              key={b.label}
              className={`common_btn fs-20${i > 0 ? " second_common_btn" : ""}`}
              href={b.href}
            >
              <span className="call-number">{b.label}</span>
            </a>
          ))}
        </div>
      </div>

      <div className="scroll_down_banner">
        <a href="#form_section">
          <h6 className="fs-20">{hero.scroll}</h6>
          <div className="scroll_arow">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              aria-hidden
            >
              <path
                d="M3.44531 6.6818L8.35945 12.4165C8.43866 12.5089 8.53692 12.583 8.64748 12.6339C8.75805 12.6847 8.8783 12.711 8.99999 12.711C9.12169 12.711 9.24194 12.6847 9.35251 12.6339C9.46307 12.583 9.56133 12.5089 9.64054 12.4165L14.5547 6.6818C15.0237 6.13441 14.6348 5.28891 13.9141 5.28891H4.08445C3.36374 5.28891 2.97492 6.13441 3.44531 6.6818Z"
                fill="white"
              />
            </svg>
          </div>
        </a>
      </div>
    </section>
  );
}

export function ClassicKeyFeatures({
  data,
}: {
  data: ClassicLandingPage["keyFeatures"];
}) {
  return (
    <section className="key_feature">
      <div className="container">
        <ClassicHeading pill={data.pill} h2={data.h2} />
        <div className="key_feature_inner">
          {data.items.map((item) => (
            <div className="key_feature_col" key={item.text}>
              <div className="circle">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img width={79} height={79} src={item.icon} alt="" />
              </div>
              <div className="para_content fs-24">
                <p>{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * "Our Approach": five labelled icons arranged around a lotus graphic. The
 * theme positions each `.different_data_part_left` absolutely, so the order
 * here is the order the layout expects, not a visual left-to-right reading.
 */
export function ClassicApproach({
  data,
}: {
  data: ClassicLandingPage["approach"];
}) {
  return (
    <section
      className="alleviate_different_section"
      id="alleviate_different_section"
    >
      <div className="container">
        <ClassicHeading pill={data.pill} h2={data.h2} />
        <div className="different_section_inr_main">
          <div className="different_data_part">
            {data.items.map((item) => (
              <div className="different_data_part_left" key={item.text}>
                <span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.icon} alt="" />
                </span>
                <h3 className="different_title">{item.text}</h3>
              </div>
            ))}
          </div>
          <div className="lutus_img_part">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/lp/lotus-img.png" alt="" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function ClassicContactInfo({
  email,
  phone,
}: {
  email: string;
  phone: string;
}) {
  return (
    <div className="direction_email_phone">
      <div className="email_col dep_col">
        <div className="icon">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden
          >
            <path
              d="M11.3333 13.6663H4.66668C2.66668 13.6663 1.33334 12.6663 1.33334 10.333V5.66634C1.33334 3.33301 2.66668 2.33301 4.66668 2.33301H11.3333C13.3333 2.33301 14.6667 3.33301 14.6667 5.66634V10.333C14.6667 12.6663 13.3333 13.6663 11.3333 13.6663Z"
              stroke="#1C2135"
              strokeWidth="1.2"
              strokeMiterlimit="10"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M11.3333 6L9.24665 7.66667C8.55999 8.21333 7.43332 8.21333 6.74665 7.66667L4.66666 6"
              stroke="#1C2135"
              strokeWidth="1.2"
              strokeMiterlimit="10"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div className="para_content fs-18">
          <p>Email</p>
          <p>{email}</p>
        </div>
      </div>

      <div className="phone_col dep_col">
        <div className="icon">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden
          >
            <path
              d="M11.6333 15.1663C10.88 15.1663 10.0867 14.9863 9.26667 14.6397C8.46667 14.2997 7.66 13.833 6.87334 13.2663C6.09334 12.693 5.34 12.053 4.62667 11.353C3.92 10.6397 3.28 9.88634 2.71334 9.11301C2.14 8.31301 1.68 7.51301 1.35334 6.73967C1.00667 5.91301 0.833336 5.11301 0.833336 4.35967C0.833336 3.83967 0.926669 3.34634 1.10667 2.88634C1.29334 2.41301 1.59334 1.97301 2 1.59301C2.51334 1.08634 3.1 0.833008 3.72667 0.833008C3.98667 0.833008 4.25334 0.893008 4.48 0.999674C4.74 1.11967 4.96 1.29967 5.12 1.53967L6.66667 3.71967C6.80667 3.91301 6.91334 4.09967 6.98667 4.28634C7.07334 4.48634 7.12 4.68634 7.12 4.87967C7.12 5.13301 7.04667 5.37967 6.90667 5.61301C6.80667 5.79301 6.65334 5.98634 6.46 6.17967L6.00667 6.65301C6.01334 6.67301 6.02 6.68634 6.02667 6.69967C6.10667 6.83967 6.26667 7.07967 6.57334 7.43967C6.9 7.81301 7.20667 8.15301 7.51334 8.46634C7.90667 8.85301 8.23334 9.15967 8.54 9.41301C8.92 9.73301 9.16667 9.89301 9.31334 9.96634L9.3 9.99967L9.78667 9.51967C9.99334 9.31301 10.1933 9.15967 10.3867 9.05967C10.7533 8.83301 11.22 8.79301 11.6867 8.98634C11.86 9.05967 12.0467 9.15967 12.2467 9.29967L14.46 10.873C14.7067 11.0397 14.8867 11.253 14.9933 11.5063C15.0933 11.7597 15.14 11.993 15.14 12.2263C15.14 12.5463 15.0667 12.8663 14.9267 13.1663C14.7867 13.4663 14.6133 13.7263 14.3933 13.9663C14.0133 14.3863 13.6 14.6863 13.12 14.8797C12.66 15.0663 12.16 15.1663 11.6333 15.1663ZM3.72667 1.83301C3.36 1.83301 3.02 1.99301 2.69334 2.31301C2.38667 2.59967 2.17334 2.91301 2.04 3.25301C1.9 3.59967 1.83334 3.96634 1.83334 4.35967C1.83334 4.97967 1.98 5.65301 2.27334 6.34634C2.57334 7.05301 2.99334 7.78634 3.52667 8.51967C4.06 9.25301 4.66667 9.96634 5.33334 10.6397C6 11.2997 6.72 11.913 7.46 12.453C8.18 12.9797 8.92 13.4063 9.65334 13.713C10.7933 14.1997 11.86 14.313 12.74 13.9463C13.08 13.8063 13.38 13.593 13.6533 13.2863C13.8067 13.1197 13.9267 12.9397 14.0267 12.7263C14.1067 12.5597 14.1467 12.3863 14.1467 12.213C14.1467 12.1063 14.1267 11.9997 14.0733 11.8797C14.0533 11.8397 14.0133 11.7663 13.8867 11.6797L11.6733 10.1063C11.54 10.013 11.42 9.94634 11.3067 9.89968C11.16 9.83967 11.1 9.77967 10.8733 9.91967C10.74 9.98634 10.62 10.0863 10.4867 10.2197L9.98 10.7197C9.72 10.973 9.32 11.033 9.01334 10.9197L8.83334 10.8397C8.56 10.693 8.24 10.4663 7.88667 10.1663C7.56667 9.89301 7.22 9.57301 6.8 9.15967C6.47334 8.82634 6.14667 8.47301 5.80667 8.07967C5.49334 7.71301 5.26667 7.39967 5.12667 7.13967L5.04667 6.93967C5.00667 6.78634 4.99334 6.69967 4.99334 6.60634C4.99334 6.36634 5.08 6.15301 5.24667 5.98634L5.74667 5.46634C5.88 5.33301 5.98 5.20634 6.04667 5.09301C6.1 5.00634 6.12 4.93301 6.12 4.86634C6.12 4.81301 6.1 4.73301 6.06667 4.65301C6.02 4.54634 5.94667 4.42634 5.85334 4.29967L4.30667 2.11301C4.24 2.01967 4.16 1.95301 4.06 1.90634C3.95334 1.85967 3.84 1.83301 3.72667 1.83301ZM9.3 10.0063L9.19334 10.4597L9.37334 9.99301C9.34 9.98634 9.31334 9.99301 9.3 10.0063Z"
              fill="#1C2135"
            />
          </svg>
        </div>
        <div className="para_content fs-18">
          <p>Phone</p>
          <p>{phone}</p>
        </div>
      </div>
    </div>
  );
}
