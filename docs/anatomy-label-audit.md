# Anatomy diagram label audit

Raised in client feedback 2026-07-30: *"Some anatomical images have incorrect
labelling."* All 10 anatomy assets (`anatomy.img` in `data/conditionPages.ts`)
were inspected at full resolution, label gutters cropped and upscaled.

## Round 1 — 2026-07-30, defects found

| # | File | Defect |
|---|------|--------|
| 1 | `knee-anatomy` | "ACL" appeared **twice** — two leader lines, both labelled ACL |
| 2 | `elbow-anatomy` | `Radius` / `Radial Head` **swapped** |
| 3 | `elbow-anatomy` | `Lateral` **and** `Medial` Collateral Ligament both labelled on the same visible side of one lateral view — anatomically impossible |
| 4 | `hw-anatomy` | Carpal inset: `Trapezoid` / `Trapezium` **swapped** |
| 5 | `hw-anatomy` | `Radius` and `Ulna` leader lines both terminated on the **same** forearm bone |
| 6 | `back-anatomy` | Both `Ligaments` lines fanned into paraspinal **muscle**; `Trapezius` pointed at the deltoid region |
| 7 | `shoulder-anatomy` | `Deltoid Muscle` pointed at **infraspinatus**; `Labrum` pointed outside the joint |
| 8 | `neck-anatomy` | `Intervertebral Discs` pointed at the **C1–C2** level, where no disc exists |

## Round 2 — 2026-07-30, client supplied replacements — ALL 8 FIXED

New set installed (all 10 anatomy diagrams + a new RFA treatment image),
converted to webp at native resolution (~1536px wide, q88). Verified fixes:

- **knee** — single `Anterior Cruciate Ligament (ACL)` plus distinct `PCL`, `MCL`,
  `LCL`, medial/lateral menisci. Duplicate gone.
- **elbow** — rebuilt with 16 numbered structures: `Radius`, `Radial Head`,
  `Radial Neck`, `Radial Tuberosity` now all distinct and correctly placed.
  Ligaments are now `RCL` / `LUCL` (both genuinely lateral) and `UCL` medial —
  the impossible same-side MCL+LCL pairing is gone. Capitulum and trochlea added.
- **hand & wrist** — now titled `DORSAL (POSTERIOR) VIEW`; carpal inset split
  into `Proximal Row (Lateral → Medial)` = Scaphoid, Lunate, Triquetrum, Pisiform
  and `Distal Row (Lateral → Medial)` = **Trapezium, Trapezoid**, Capitate,
  Hamate. Order corrected. Radius and Ulna now land on separate structures.
- **back & spine** — two views (posterior + lateral); vague `Ligaments` replaced
  with named structures (ligamentum flavum, ALL, PLL, interspinous,
  supraspinous, intertransverse). Trapezius and latissimus now correctly placed.
- **shoulder** — full rotator cuff correctly named (`Supraspinatus`,
  `Infraspinatus`, `Teres Minor`, `Subscapularis`); the muscle previously called
  "Deltoid" is now correctly `Infraspinatus`, and the deltoid is marked
  `(reflected)`. `Labrum` now points into the glenoid.
- **neck** — `Intervertebral Disc` moved to a mid-cervical level; `Atlas (C1)`
  and `Axis (C2)` called out separately with correct notes.
- **hip** — was an unlabelled photo, now a fully labelled anterolateral view.
- **foot & ankle**, **headache**, **chronic pain** — rebuilt far denser, labels
  check out (headache diagram correctly notes the cerebral cortex is
  pain-insensitive; chronic-pain notes the cord terminates at L1–L2).

## Round 3 — 2026-08-06, client supplied a new set — STYLE FIXED, 5 LABEL DEFECTS

All 10 diagrams replaced from `drive-download-20260806T054557Z-1-001.zip`,
converted to webp at native resolution (1672x941, except back & spine at
1448x1086), q88. Filenames unchanged, so no code change — total weight dropped
from ~2.6 MB to ~1.7 MB.

**The big win: legibility.** These are a completely different style — roughly
12 labels per diagram instead of 40+, set in large type. The round-2 note
("the fine label text is not readable at default desktop size") is resolved;
a lightbox is no longer needed to read them.

**Two round-2 residuals resolved:** the foot diagram no longer states a bone
count at all, so the 28-vs-26 contradiction with `conditionPages.ts:837,841`
is gone; and `hw-anatomy` is no longer orientation-ambiguous (thumb now left,
consistent with a dorsal view of the right hand).

### Confirmed defects in the round-3 set

| # | File | Defect |
|---|------|--------|
| 1 | `knee-anatomy` | `Tibia` and `Fibula` leaders **both terminate on the fibula** — the thin lateral bone. The tibia is the broad central bone and is unlabelled. **Regression** — this is round-2 residual #1, still unfixed. |
| 2 | `hw-anatomy` | `Radius` and `Ulna` leaders **both terminate on the same forearm bone** (the left one). **Regression of round-1 #5**, which round 2 had fixed. |
| 3 | `ch-anatomy` | `Intervertebral Disc` leader lands **on the elbow** of the figure's arm, nowhere near the spine. |
| 4 | `fa-anatomy` | `Deltoid Ligament` is labelled in the **lateral** view, with the leader landing on dorsal tarsal bone — no ligament is drawn there. The deltoid ligament is medial and *is* correctly labelled in the medial inset. |
| 5 | `neck-anatomy` | `Esophagus` and `Trachea` leaders **both point at the same ringed blue tube**. Only the trachea is drawn; the esophagus (which sits behind it) is not rendered separately. |

### Verify — lower confidence, leader routing is ambiguous

| File | Issue |
|---|------|
| `shoulder-anatomy` | `Labrum` leader appears to terminate on the **humeral shaft** rather than the glenoid rim. Would be a regression of round-1 #7. Leaders in this diagram have bends, so the dot may be a vertex rather than the terminus — worth a second look. |
| `hip-anatomy` | `Ischiofemoral Ligament` (10) is labelled on an **anterior** view. That ligament is posterior and would not be visible here. Same class as defect #4. |
| `hd-anatomy` | Densest of the set (18 labels). Spot-checked; several leaders (`Internal Carotid Artery`, `Internal Jugular Vein`, `Sphenoid Bone`) appear to land in soft tissue rather than on the named structure. Needs a full specialist pass. |

### Clean

`back-anatomy` and `elbow-anatomy` check out. The elbow is internally
consistent: radius, RCL and distal biceps tendon all on one side; ulna, UCL and
distal triceps tendon on the other.

**Recommended:** send defects 1–5 back to the designer for a round 4. They are
all leader-line placement errors, not redraws — cheap to fix.

**On deploy:** these overwrite existing filenames, and `/images/*` carries
`stale-while-revalidate=604800` (next.config.mjs), so a stale diagram can serve
for up to a week. Purge the Cloudflare cache after deploying, as
`scripts/deploy.sh` already prompts.

## Residual issues in the round-2 set

| Severity | File | Issue |
|---|------|-------|
| Confirmed | `knee-anatomy` | `Tibia` and `Fibula` leader lines terminate on the **same bone** (verified at 4x). The fibula is also drawn on the lateral side, which in this view is the opposite side from where the label points. Same class of defect as old #5. |
| Confirmed | `fa-anatomy` | Image says the foot has **28 bones**; the page copy on the same page says **26** twice (`conditionPages.ts:837,841`). 26 is the conventional figure — the image is the outlier. |
| Verify | `hw-anatomy` | Thumb is drawn on the right, so in a dorsal view the radius is the right-hand bone — but `Radius` labels the left one. Orientation may be inverted. |
| Verify | `fa-anatomy` | `Medial (Deltoid) Ligament` is labelled on the same side as the lateral ligament complex (ATFL/CFL/PTFL) in a lateral view. Worth confirming the leader reaches a genuinely visible medial structure. |
| Cosmetic | `treat-radiofrequency` | AI-generated scene; the RF generator faceplate reads "RRAAOFECELUCY" instead of "RADIOFREQUENCY", and the ultrasound screen and antiseptic bottle labels are garbled. Illegible at the ~500px render size, obvious if the file is opened full size. The `80°C` readout is clean and clinically correct. |

**Alternative available for the RFA image:** the clinic's own media library has a
real photograph of a lumbar medial-branch RFA (four RF cannulae in a prepped,
draped field) at `/wp-content/uploads/2025/10/radiofrequency.webp`. No garbled
text, but it is a clinical photo rather than a polished brand-styled scene.

**Note on legibility:** these are dense infographics (40+ labels on some) shown
in a roughly half-width column, so the fine label text is not readable at
default desktop size. Consider a click-to-enlarge / lightbox on the anatomy
image if the detail is meant to be read rather than skimmed.

## Round 4 — 2026-08-12, client asked us to verify shoulder + cervical

Client feedback on the Shoulder and Neck landing pages asked for the anatomy
and labelling on each to be verified. Both were re-examined at native
resolution with the leader termini magnified ~7x, which is what settles the
cases round 3 could not call.

### `shoulder-anatomy` — the round-3 "verify" item is a real defect

**`Labrum` points at the humeral shaft.** Magnified, the leader runs right from
the label and ends in a filled terminal dot on the mid-shaft of the humerus,
level with and well below the joint — it is a terminus, not a bend. The labrum
is the fibrocartilaginous rim of the glenoid, up at the socket.

This resolves the round-3 "leaders have bends, so the dot may be a vertex"
caveat: it is not a vertex. **Regression of round-1 #7**, which round 2 had
fixed, reintroduced by the round-3 set.

For contrast, in the same diagram `Glenoid` is correct — its leader has a
genuine bend, travels up to the socket, and terminates on the pale blue
articular surface. So the two labels are one structure apart: `Glenoid` lands
on the socket, `Labrum` should be on its rim but is on the arm bone instead.

Secondary, not worth a redraw on its own: the `Shoulder Joint` leader also ends
on bone (the humeral head/neck) rather than in the joint space. Acceptable for
a lay label.

Everything else on this diagram checks out — `Clavicle`, `Acromion`,
`Supraspinatus Tendon`, `Deltoid Muscle`, `Humerus`, and in the posterior inset
`Scapula` and `Rotator Cuff`.

### `neck-anatomy` — round-3 defect #5 confirmed, still unfixed

**`Esophagus` points at the trachea.** Magnified, its leader ends in a filled
dot in the middle of the same ringed blue tube that `Trachea` correctly labels
higher up. The oesophagus is a smooth, unsegmented tube lying *behind* the
trachea; it is not drawn separately in this illustration at all. Two labels,
one structure — exactly as logged in round 3, and not fixed since.

`Intervertebral Disc` is a near miss rather than a defect: its leader ends at
the anterior margin of a genuine disc, right on the boundary with the vertebral
artery. It reads correctly but would be cleaner moved a few pixels into the
disc.

The rest are correct: `Skull Base`, `Atlas (C1)`, `Axis (C2)`, the
`Cervical Spine (C3–C7)` bracket, `Vertebral Artery`, `Cervical Nerves`,
`Trachea`, and `Spinal Cord` (whose leader is ugly — it crosses the whole
mandible — but terminates correctly on the cord).

**Recommended:** two leader moves, both cheap. On the shoulder, `Labrum` to the
glenoid rim. On the neck, either move `Esophagus` to a separately drawn
oesophagus or drop the label — on a neck *pain* page neither trachea nor
oesophagus earns its place, so dropping both is the cleaner call.

## Round 5 — 2026-08-13, client replaced neck + back/spine — 3 DEFECTS LEFT

Client supplied `drive-download-20260813T093730Z-1-001.zip`: replacement anatomy
for the two spine pages (`Neck Anatomy (UD).png`, `Back & spine Anatomy (UD).png`,
both 1672x941) plus six procedure photographs. Anatomy converted to webp at
native resolution, q88, over the existing filenames — no code change needed.

**Both are a clear improvement.** The round-3/4 set was a dense illustration with
leaders that wandered; these are sparse (7–9 labels each), large-type, and every
*regional* label is right. `back-anatomy` in particular dropped from 166 KB to
104 KB and now answers the client's "replace it with a medically accurate one"
almost completely.

### Verified correct

- **back & spine** — `Cervical Spine (C1–C7)`, `Thoracic Spine (T1–T12)` and
  `Lumbar Spine (L1–L5)` brackets all span the right segments; `Sacrum` and
  `Coccyx` correct; in the lateral view `Spinal Cord` and `Intervertebral Disc`
  both land on the right structure, and the cord is drawn tapering into filaments
  over the lower lumbar rather than running to the sacrum as a cord.
- **neck** — `Skull Base`, `Cervical Spine (C3–C7)` bracket, `Vertebral Artery`,
  `Trachea`, `Cervical Nerves`, `Intervertebral Disc` and `Spinal Cord` all
  correct. The round-4 complaint that the `Spinal Cord` leader crosses the
  mandible is resolved-in-effect: it still crosses, but the crossing point is a
  vertex and the terminus is on the cord.

### Confirmed defects

| # | File | Defect |
|---|------|--------|
| 1 | `neck-anatomy` | **A disc is drawn between C1 and C2**, and the vertebra the `Atlas (C1)` leader lands on is drawn *with a vertebral body*. The atlas is a bodyless ring and there is no C1–C2 disc — the two articulate at the facets and around the odontoid peg. Verified at ~4x on the posterior view. This is round-1 #8 returning in a new form: not a stray leader this time, but the underlying drawing. |
| 2 | `neck-anatomy` | **`Esophagus` still does not point at an oesophagus.** Third round unfixed. At ~7x the leader's terminal dot (solid navy, matching the terminus style used elsewhere in the diagram) overshoots into undifferentiated paraspinal soft tissue. The two dots it passes through on the way — one on the ringed blue trachea, one on a smooth salmon tube — are lighter, translucent crossing vertices. Note the smooth tube it passes over *is* correctly positioned for the oesophagus (posterior to the trachea), so this is now a short leader move, not a redraw. |
| 3 | `back-anatomy` | **`Spinal Nerves` — all three leaders terminate on anterior vertebral bodies**, not on nerves. The nerves are drawn, in orange, well posterior to where the three dots land. Verified at 4x. |

Defect #1 is the one worth pressing: the client asked us specifically to verify
the cervical anatomy, and an atlas drawn with a body and a disc is the kind of
error a spine surgeon will notice on a cervical landing page. #2 and #3 are
leader moves and cheap.

### Procedure photographs — all six pass

Six new scenes, one per procedure per region, replacing the knee photos the
client flagged. Converted to webp at 1280px wide, q88 (~140–176 KB each):

| Source | Installed as |
|---|---|
| `Nerve Block (neck).png` | `treat-nerve-block-neck.webp` |
| `Prolotherpy (Neck).png` | `treat-prolotherapy-neck.webp` |
| `Radiofrequency Ablation (neck).png` | `treat-rfa-neck.webp` |
| `Nerve Block (Spine).png` | `treat-nerve-block-back.webp` |
| `Prolotherpy (Spine).png` | `treat-prolotherapy-back.webp` |
| `Radiofrequency Ablation (Spine).png` | `treat-rfa-back.webp` |

Every one is genuinely of its region — cervical scenes show the neck under a
C-arm with a lateral cervical film on the monitor, lumbar scenes show the low
back with lumbar models and posters. **The garbled-text problem is gone**: where
the round-2 RFA image read "RRAAOFECELUCY", these render clean, correct copy
("RADIOFREQUENCY TREATMENT / Targets the medial branch nerves…", "LUMBAR NERVE
BLOCK / Facet Joint / Spinal Nerve / Nerve Root / Target Area").

Two cosmetic notes, neither worth a reshoot: the neck RFA scene shows a
handheld probe rather than an RF cannula and no needle is visible; and the three
lumbar scenes are consultation/examination moments rather than procedures, so
the back page's tab images are less "procedural" than the neck page's.

This retires the round-3 note that nerve block and prolotherapy "have no spine
photo yet, so their image is dropped" — `spineTreatments` in
`data/conditionPages.ts` is now parameterised by region and every spine tab
carries a real image. `/images/treat-rfa-spine.webp` (the clinic's own
medial-branch photograph) is no longer referenced by any page.
