import { classicSite } from "@/data/landingClassic";

/**
 * The pill + heading pair that opens almost every section on these pages.
 * `.fs-56` is the original's class for the heading; it resolves to 2.91667vw
 * (42px at 1440, 72px at 1920) via the ported scale in classic.css.
 */
export function ClassicHeading({ pill, h2 }: { pill: string; h2: string }) {
  return (
    <div className="common_heading">
      <div className="sub_heading fs-20">{pill}</div>
      <h2 className="fs-56">{h2}</h2>
    </div>
  );
}

function PhoneIcon() {
  return (
    // width/height stay on the element: CSS overrides the width, but the height
    // attribute is what keeps the icon 26px tall, which sets the button's height.
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="25"
      height="26"
      viewBox="0 0 25 26"
      fill="none"
      aria-hidden
    >
      <path
        d="M24.7407 18.6282C24.5387 18.1793 24.2148 17.796 23.806 17.5218L19.9386 14.777C19.6331 14.5623 19.3056 14.3805 18.9618 14.2346C18.6003 14.0727 18.2052 13.9998 17.8096 14.0222C17.4141 14.0446 17.0297 14.1615 16.6887 14.3631C16.3011 14.5769 15.9481 14.8479 15.6414 15.167C15.142 15.6319 14.3881 15.7308 13.8501 15.3113C13.7148 15.2058 13.5829 15.0959 13.4547 14.9817C12.9237 14.5314 12.3505 14.0015 11.6626 13.325C11.1247 12.7769 10.5845 12.1891 10.0171 11.5319C9.66519 11.1345 9.3486 10.7071 9.07095 10.2547C9.06646 10.2474 9.06326 10.2407 9.06042 10.2326C9.04588 10.1911 9.0541 10.1438 9.08455 10.1122L9.82836 9.33855C10.1308 9.0446 10.3931 8.71198 10.6084 8.34932C10.8493 7.96511 10.978 7.5213 10.9803 7.06787C10.9752 6.70894 10.8979 6.35471 10.7528 6.02634C10.6057 5.67514 10.4167 5.34299 10.19 5.03711L7.49381 1.23597C7.21134 0.827224 6.82406 0.502028 6.3726 0.294503C5.96026 0.0995697 5.50965 -0.00103333 5.05355 8.00227e-06C4.48648 0.00926549 3.927 0.131945 3.40809 0.360815C2.88918 0.589684 2.42134 0.920113 2.03216 1.33262C1.35464 1.95992 0.825224 2.73012 0.482307 3.58738C0.158898 4.40607 -0.00478063 5.2791 0.000106285 6.15933C0.0232349 7.58934 0.331743 9.00034 0.907532 10.3095C1.54738 11.7726 2.34547 13.1613 3.28756 14.4506C4.30144 15.8375 5.41823 17.1462 6.62846 18.3655C7.85027 19.5762 9.16045 20.6943 10.5482 21.7106C11.8454 22.6666 13.247 23.4722 14.726 24.1121C16.029 24.6953 17.4366 25.0086 18.864 25.033C19.7563 25.0376 20.6406 24.8653 21.4658 24.5259C22.3195 24.1702 23.0807 23.6242 23.6912 22.9295C24.0711 22.5122 24.3858 22.0399 24.6248 21.5287C24.8708 21.0162 24.999 20.4552 25 19.8868C24.9968 19.4543 24.9087 19.0267 24.7407 18.6282Z"
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * Header: logo left, phone CTA right. The original also renders an empty <nav>
 * — these are standalone campaign pages with no site navigation — which is
 * dropped here rather than reproduced as an empty list.
 */
export function ClassicHeader() {
  return (
    <header className="header-menu">
      <div className="container">
        <div className="header-menu-inner">
          <div className="logo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              width={327}
              height={50}
              src={classicSite.logo}
              alt="Alleviate logo"
            />
          </div>
          <a className="common_btn fs-20" href={classicSite.phoneHref}>
            <span className="call-icon">
              <PhoneIcon />
            </span>
            {classicSite.phone}
          </a>
        </div>
      </div>
    </header>
  );
}

function LocationPin() {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img width={32} height={32} src="/images/lp/location-icon.svg" alt="" />
  );
}

/**
 * `blurb` is per page rather than part of `classicSite`: the live shoulder page
 * carries the form section's copy here instead of the standard two lines. It
 * looks like a CMS slip, but it is what that page shows, so it is reproduced.
 */
export function ClassicFooter({ blurb }: { blurb: readonly string[] }) {
  return (
    <section className="footer_section">
      <div className="container">
        <div className="footer_container">
          <div className="footer_left_col logo_col">
            <div className="logo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                width={327}
                height={50}
                src={classicSite.logo}
                alt="Alleviate logo"
              />
            </div>
            <div className="para_content fs-20">
              <p>
                {blurb.map((line, i) => (
                  <span key={line}>
                    {line}
                    {i < blurb.length - 1 && <br />}
                  </span>
                ))}
              </p>
            </div>
          </div>

          <div className="footer_right_col logo_col">
            <h4 className="fs-28">{classicSite.locateHeading}</h4>
            <div className="footer_col branch_col fs-24">
              {classicSite.branchColumns.map((column, i) => (
                <ul className="branch_list" key={i}>
                  {column.map((branch) => (
                    <li key={branch}>
                      <span className="icon">
                        <LocationPin />
                      </span>
                      {branch}
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </div>

        {/* Plain text on the original, not links — reproduced as-is. */}
        <div className="footer_bottom fs-24">
          {classicSite.footerLegal.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
