/**
 * Real clinic photographs that several landing pages share, from the client's
 * sheet of 25 Nov 2026. In their own module because ./shoulder-pain.ts takes
 * them too, and ./build.ts already imports that file.
 */

/**
 * The radiofrequency ablation card on the seven pages the client's sheet of
 * 25 Nov 2026 asked to change. No RFA photograph came for any region (the
 * headache one shows a patient's face). Every procedure frame of the
 * Sadashivanagar shoot is the same doctor over the same draped patient, which
 * the card already showed, so a new crop of it read as the same picture
 * (review of 25 Nov 2026). This is another room: the empty Whitefield
 * procedure room, the table in front of the C-arm (DSC02425,
 * scripts/build-lp-rfa-room-nov25.mjs). No body region, so every page can
 * take it.
 */
export const RFA_PHOTO = {
  img: "/images/clinic/rfa-procedure-room-20261125-square.webp",
  alt: "A procedure room with a draped table beneath the arch of a C-arm X-ray machine",
};

/**
 * The Physical Examination step on the pages whose region the shoot never
 * examined (elbow, hand and wrist, neck, headache). The default shows a leg,
 * which the client flagged on the elbow and hand pages. Here the doctor's hand
 * rests on a seated patient's shoulder, so the step shows the upper body.
 * Cut below the RFA poster on the wall: its list of benefits is legible in the
 * full frame (SLN_3654).
 */
export const UPPER_BODY_EXAM_PHOTO = {
  img: "/images/clinic/diagnosis-upper-limb-exam-20261125-square.webp",
  alt: "A doctor with his hand on the shoulder of a seated patient as he examines her, an ultrasound machine beside them",
};

/**
 * The client's photos of 1 Dec 2026, one per slot it named, cut square by
 * scripts/build-lp-photos-dec01.mjs. Every landing page design that shows
 * one of these slots shows the same file in it.
 *
 * Headache, "Radiofrequency ablation": "RFA Headache". Cut above the
 * patient's eyebrow, so none of his face is in the frame.
 */
export const RFA_HEADACHE_PHOTO = {
  img: "/images/clinic/rfa-headache-square-20261201b.webp",
  alt: "A doctor in a mask and cap holding a radiofrequency needle at the head of a draped patient",
};

/**
 * Neck, "Special Tests": "Electromyography (EMG)", the photo of the myofascial
 * page's EMG part, cut square below the patient's chin.
 */
export const NECK_SPECIAL_TESTS_PHOTO = {
  img: "/images/clinic/emg-electrodes-square-20261201b.webp",
  alt: "A clinician places wired electrodes on a patient's bare chest",
};

/**
 * Hand and wrist, by the client's slot names. Three are photos of another
 * hospital's X-ray screen or film, cut inside the image so that no name, ID,
 * date or hospital is in the frame.
 */
export const HAND_PHOTOS = {
  /** "Ultrasound scanning", the first-visit slide. */
  scan: {
    img: "/images/clinic/wrist-xray-front-square-20261201b.webp",
    alt: "An X-ray of a wrist and hand from the front",
  },
  /** "Image guided injections", the treatment card. */
  injections: {
    img: "/images/clinic/wrist-xray-film-square-20261201b.webp",
    alt: "An X-ray film of a wrist from the front and from the side, on a light box",
  },
  /** "Physical examination", the first-visit step. */
  exam: {
    img: "/images/clinic/hand-wrist-xray-screen-square-20261201b.webp",
    alt: "An X-ray of a hand and wrist on a monitor",
  },
  /** "Special tests", the first-visit step. */
  tests: {
    img: "/images/clinic/wrist-fluoroscopy-needle-square-20261201b.webp",
    alt: "A C-arm X-ray of the wrist with a needle in place",
  },
};
