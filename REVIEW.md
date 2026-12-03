# REVIEW — things to check

_Last updated: Phase 2 complete. Videos are verified, researched cues are added, and an independent verification pass has run (see §1)._

## 1. Research and videos: what was done, and what to watch

- **Videos (48/48):** every exercise has one YouTube video. Each was found by searching YouTube and then checked with YouTube's oEmbed endpoint, which confirms the video exists, can be embedded, and has the title and channel shown. One first pick (the curl-up) had embedding turned off, so it was replaced. Nothing was guessed. oEmbed **can't** check what's in the video, so please watch each one once.
- **Videos from channels that aren't physio clinics** (marked ⚠️ in the table): *Shift Human Performance – Coach Jen Kates* (weighted dead bug), *StrongStrides* (lying adductor pull-ins), *Injury Prevention* (curtsy lunge at the wall), *NCHPAD* (split-stance weight shifts; a US disability-health centre), *Restore Thrive* (higher lateral step-down), *Prime Health Co.* (McGill curl-up) and *The Active Life* (single-leg squat to box). They looked like the best matches, but check them first.
- **Researched cues (113):** each one comes from a page that was opened and saved, and the supporting quote appears on it word for word (checked by script). They're listed in `docs/sources.md` with the URL and quote. Most come from Hinge Health's physio-written articles, plus Physitrack, UMass Memorial Health, HealthLink BC, ColumbiaDoctors and The Prehab Guys. **Secondary** ones (Peloton, StrengthLog, Tom's Guide) are fitness publications; they cover the 90/90, bear hold, Copenhagen, Bulgarian split squat, pullover-style reach, single-leg RDL, banded march and curl-up.
- **Some cues are borrowed from a closely related exercise.** For example, "No push-off from the bottom foot" for the step-ups comes from a *lateral* step-up page, and "Neck relaxed, chin tucked, abs on" for the bench reach comes from a foam-roller page. The quote is always shown in `docs/sources.md`, so you can judge.
- **Independent check:** a separate agent re-fetched every page and re-ran every oEmbed lookup from scratch. Results: 48/48 videos match, 113/113 quotes were found verbatim on the live pages, and Secondary/Verified labels are consistent. It flagged 7 cues that stretched their source. I fixed 3 (re-quoted or reworded) and **removed** 4 rather than keep a weak source. So these exercises have only **2 cues**: overhead reach on the bench, lying adductor pull-ins, split-stance weight shifts and higher step-up. Your physio's cues for them would be the best fill.
- **Videos to watch first** (the title is a loose fit): *Dead Bug Toe Taps* for the toe tap with weighted arms overhead, which may only show the basic version; *Banded Hip Flexor March* for the standing banded march, which may be lying down; *Bench Lat Pullover* for the overhead reach on the bench.
- **Community cues: none.** Reddit and most forums refuse automated page fetches. Your brief says cues must come only from pages actually opened, so I didn't add any rather than use search snippets. If you have favourite Reddit threads, paste the links and I'll add up to 2 per exercise.
- **Your physio's cues always show first**, then yours, then researched ones.

## 2. Decisions I made that you should check

1. **Session length.** At default doses the estimate is a median of **9.6 min** for M+A+B+C. It's 12.1 min at the 90th percentile and **14.8 min** in the worst case. The worst cases come from the physio doses of 3 × 8 with 3 s holds on both sides (adductor pull-ins), which make the B slot alone about 5–6 min. I kept the physio doses because your brief says they override the default. Say if you'd like the app to suggest 2 rounds on short days.
2. **Hop-test "yes".** Besides showing the stop-and-see-a-doctor message at every session start, the app **leaves single-leg (C) cards out of the deal** until you clear the flag. The message says to stop single-leg loading, so this felt consistent. Say if you'd rather it only warns.
3. **A flare drops every slot you did that session.** Pain is logged for the whole session, so the app can't tell which slot caused it. A bad-day flare drops A and B only.
4. **Lower-level draws don't count toward a level-up.** A 25% "lighter day" draw at one level below doesn't add to the 2 qualifying sessions.
5. **The next-day check unlocks level-ups.** The "level up!" moment shows when you answer "did yesterday's pain settle?", not straight after the session. If you never answer, that session neither counts toward a level-up nor triggers a drop.
6. **Stakes only apply from the following Monday.** Setting a stake mid-week never makes that same week owed.
7. **Tiers:** 3+ sessions = up one tier (Diamond holds), 2 = hold, fewer than 2 = drop one. 4+ also earns a "bonus week" badge, and you can earn it any number of times.
8. **"Roll the top hip slightly forward"** (side-lying hip abduction) comes from your brief, so it's labelled as *your* cue, not the physio's.
9. **Second device:** paste the token and gist ID. The "pair device" QR code from the plan isn't built yet, because it needs a small QR library. Tell me if you want it.

## 3. Exercise interpretations to confirm with your physio

These are physio exercises I had to interpret for the diagram and the dose:

- **Lying adductor band pull-ins:** drawn lying on your back, with the band anchored out to the side and the leg pulled in to meet the other heel. If it's done side-lying, the diagram is wrong.
- **Banded toe taps:** drawn standing, with a band around the ankles and taps out to the side.
- **Overhead reach on the bench, 5 kg:** drawn lying on your back on the bench, taking the weight from above your chest back overhead.
- **Lat rocks / thread the needle "with the roller":** I guessed the setup (kneeling, hands on the roller, rocking back; and threading one arm under the body).
- **Puppy pose — middle and sides:** the dose is middle → left → right, 20–30 s each. The diagram only shows the middle.
- **Default doses** (2 × 8–10 or 20–30 s) are used wherever the physio didn't give one.

The diagrams I'm least happy with: **90/90 hip drill, Copenhagen planks, curtsy lunge at the wall, lateral step-downs, clamshells.** Those are hard to show in a 2D side or front view. They're readable, but tell me if any look wrong.

## 5. How-to steps and "where you should / shouldn't feel it" (added after your first session)

Every exercise now has numbered steps, a **You should feel** list and a **You shouldn't feel** list. Each area uses a plain name with where it is in brackets, e.g. *Side bum (the outer hip, just below the bony top rim of your pelvis)*. Each "shouldn't feel" item has a one-line fix.

- I **wrote** these from the saved source pages, your physio's cues and the videos. They aren't quoted, so they're not listed in `docs/sources.md`. Worth a look with your physio, especially for the adductor and Copenhagen work.
- Exercises where I had to assume the setup (as in §3): the lying adductor pull-ins (on your back, band anchored out to the side), banded toe taps (band round the ankles), the overhead reach (lying along the bench), lat rocks / thread the needle with the roller, and the Copenhagen tempo. I read "fast up, 3 s down, 2 s hold" as written, without guessing where the hold goes.
- In a session the steps sit in a collapsible "How to do it" panel above the cues. It stays open once you open it. In the Library they're always shown.

## 4. Summary: exercises × cues × video

| Slot | Level | Exercise | Source | Physio cues | Your cues | Researched | Community | ≥3 cues? | Video (oEmbed-verified) |
|---|---|---|---|---|---|---|---|---|---|
| M | – | Puppy pose — middle and sides | physio | 0 | 0 | 3 | 0 | ✅ | ✅ Solstice Physiotherapy |
| M | – | Half-kneeling hip flexor stretch | physio | 4 | 0 | 0 | 0 | ✅ | ✅ Cara Giusti, PT, DPT |
| M | – | Adductor rock-back | physio | 1 | 0 | 2 | 0 | ✅ | ✅ E3 Rehab Exercise Library |
| M | – | 90/90 hip drill with small weight | physio | 1 | 0 | 3 (3 secondary) | 0 | ✅ | ✅ Dr. Jacob |
| M | – | Lat rocks on the roller | physio | 0 | 0 | 3 | 0 | ✅ | ✅ 901 Physical Therapy |
| M | – | Thread the needle with the roller | physio | 0 | 0 | 3 | 0 | ✅ | ✅ Rehab My Patient |
| A | 1 | Core retraining breathing | physio | 6 | 0 | 0 | 0 | ✅ | ✅ LPI Physical Therapy |
| A | 1 | Heel slides | added | 0 | 0 | 3 | 0 | ✅ | ✅ Dr. Dawn Thomas Physical Therapy |
| A | 1 | Bent-knee fallouts | added | 0 | 0 | 3 | 0 | ✅ | ✅ The Physios Sheffield |
| A | 2 | Bent-knee leg lift | physio | 6 | 0 | 0 | 0 | ✅ | ✅ Rehab My Patient |
| A | 2 | Dead bug (legs only) | added | 0 | 0 | 3 | 0 | ✅ | ✅ Rehab My Patient |
| A | 2 | Curl-up with deep-core draw-in | added | 0 | 0 | 3 (2 secondary) | 0 | ✅ | ✅ Prime Health Co. ⚠️ |
| A | 3 | Leg extension | physio | 4 | 0 | 0 | 0 | ✅ | ✅ Mammoth Physio |
| A | 3 | Bent-knee toe tap with weighted arms overhead | physio | 3 | 0 | 0 | 0 | ✅ | ✅ The Physios Sheffield |
| A | 3 | Plank | physio | 1 | 0 | 3 | 0 | ✅ | ✅ Release Physical Therapy Washington DC |
| A | 3 | Full dead bug | added | 0 | 0 | 3 | 0 | ✅ | ✅ Hinge Health |
| A | 3 | Bird dog | added | 0 | 0 | 3 | 0 | ✅ | ✅ Hinge Health |
| A | 4 | Overhead reach on the bench, 5 kg | physio | 0 | 0 | 2 (1 secondary) | 0 | ❌ 2 | ✅ The Physio Fix |
| A | 4 | Weighted dead bug | added | 0 | 0 | 3 | 0 | ✅ | ✅ Shift Human Performance - Coach Jen Kates ⚠️ |
| A | 4 | Bear hold | added | 0 | 0 | 3 (3 secondary) | 0 | ✅ | ✅ In Motion PT NY |
| A | 4 | Banded Pallof press | added | 0 | 0 | 3 | 0 | ✅ | ✅ Hinge Health |
| B | 1 | Lying adductor band pull-ins | physio | 2 | 0 | 0 | 0 | ❌ 2 | ✅ StrongStrides ⚠️ |
| B | 1 | Side-lying hip abduction | added | 0 | 1 | 3 | 0 | ✅ | ✅ [P]rehab |
| B | 1 | Clamshell | added | 0 | 0 | 3 | 0 | ✅ | ✅ Hinge Health |
| B | 2 | Standing adductor band pull-ins | physio | 3 | 0 | 0 | 0 | ✅ | ✅ AskDoctorJo |
| B | 2 | Banded toe taps | physio | 1 | 0 | 2 | 0 | ✅ | ✅ Malvern Physiotherapy Clinic |
| B | 2 | Banded clamshell | added | 0 | 0 | 3 | 0 | ✅ | ✅ Rehab My Patient |
| B | 2 | Side plank from knees | added | 0 | 0 | 3 | 0 | ✅ | ✅ Dr. Carl Baird |
| B | 3 | Copenhagen plank, bent knee | physio | 1 | 0 | 2 (1 secondary) | 0 | ✅ | ✅ Physio Plus Fitness |
| B | 3 | Full side plank | added | 0 | 0 | 3 | 0 | ✅ | ✅ Hinge Health |
| B | 3 | Single-leg bridge | added | 0 | 1 | 3 | 0 | ✅ | ✅ Dr. Carl Baird |
| B | 4 | Side plank with top-leg lift | added | 0 | 0 | 3 | 0 | ✅ | ✅ Endurance Physio |
| B | 4 | Single-leg bridge with march | added | 0 | 1 | 3 | 0 | ✅ | ✅ Foundation Chiropractic + Physiotherapy |
| B | 4 | Long-lever Copenhagen | added | 0 | 0 | 3 (1 secondary) | 0 | ✅ | ✅ Physio Plus Fitness |
| C | 1 | Single-leg stand at a mirror | added | 0 | 0 | 3 | 0 | ✅ | ✅ Medbridge |
| C | 1 | Split-stance weight shifts | added | 0 | 0 | 2 | 0 | ❌ 2 | ✅ National Center on Health, Physical Activity and Disability (NCHPAD) ⚠️ |
| C | 1 | Low step-up | added | 0 | 0 | 3 | 0 | ✅ | ✅ Cornerstone Physiotherapy |
| C | 2 | Curtsy lunge using the wall | physio | 4 | 0 | 0 | 0 | ✅ | ✅ Injury Prevention ⚠️ |
| C | 2 | Higher step-up with 3 s lowering | added | 0 | 0 | 2 | 0 | ❌ 2 | ✅ Revo Physiotherapy and Sports Performance |
| C | 2 | Supported single-leg RDL | added | 0 | 1 | 3 (1 secondary) | 0 | ✅ | ✅ The Barbell Physio |
| C | 2 | Standing banded march | added | 0 | 0 | 3 (3 secondary) | 0 | ✅ | ✅ Resilience Physical Therapy and Wellness |
| C | 3 | Single-leg squat to box | added | 0 | 0 | 3 | 0 | ✅ | ✅ The Active Life ⚠️ |
| C | 3 | Slow reverse lunge | added | 0 | 0 | 3 | 0 | ✅ | ✅ Kyle Sela, Physical Therapist & Strength Coach |
| C | 3 | Lateral step-down | added | 0 | 0 | 3 | 0 | ✅ | ✅ E3 Rehab Exercise Library |
| C | 4 | Single-leg RDL with kettlebell | added | 0 | 1 | 3 (1 secondary) | 0 | ✅ | ✅ GRSMcentre |
| C | 4 | Bulgarian split squat | added | 0 | 0 | 3 (2 secondary) | 0 | ✅ | ✅ Pivotal Motion Physiotherapy - Physiotherapist Newmarket |
| C | 4 | Higher lateral step-down | added | 0 | 0 | 3 | 0 | ✅ | ✅ Restore Thrive ⚠️ |
| extra | – | Ts, Ys, Is with 3 kg | physio | 2 | 0 | 2 | 0 | ✅ | ✅ [P]rehab |
