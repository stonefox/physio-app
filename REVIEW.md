# REVIEW — things for Cat to check

_Last updated: Phase 2 (offline part). The web research and video verification have **not** run yet._

## 1. Blocked: cue research and video verification

The cloud session this was built in can't open web pages: YouTube, Reddit and the physio sites are blocked by its network policy. Web search worked, but your brief says cues must come only from pages actually opened, never from search snippets, and every video must be checked with YouTube's oEmbed endpoint. So:

- **No researched or community cues have been added yet.** 41 of 48 exercises still have fewer than 3 cues.
- **Every `video` is `null`.** No link was guessed.
- `docs/sources.md` is set up, but its table is empty.

To unblock it, allow these in the environment's network settings: `www.youtube.com`, `www.reddit.com`, `old.reddit.com` and the physio sites (or use the broader access level). Or run Claude Code on your laptop, which has open internet. Either way, the next step is to fill in cues and videos, then do an independent verification pass with a separate agent.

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

## 4. Summary: exercises × cues × video

| Slot | Level | Exercise | Source | Physio cues | Your cues | Researched | Community | ≥3 cues? | Video |
|---|---|---|---|---|---|---|---|---|---|
| M | – | Puppy pose — middle and sides | physio | 0 | 0 | 0 | 0 | ❌ 0 | ⏳ not yet verified |
| M | – | Half-kneeling hip flexor stretch | physio | 4 | 0 | 0 | 0 | ✅ | ⏳ not yet verified |
| M | – | Adductor rock-back | physio | 1 | 0 | 0 | 0 | ❌ 1 | ⏳ not yet verified |
| M | – | 90/90 hip drill with small weight | physio | 1 | 0 | 0 | 0 | ❌ 1 | ⏳ not yet verified |
| M | – | Lat rocks on the roller | physio | 0 | 0 | 0 | 0 | ❌ 0 | ⏳ not yet verified |
| M | – | Thread the needle with the roller | physio | 0 | 0 | 0 | 0 | ❌ 0 | ⏳ not yet verified |
| A | 1 | Core retraining breathing | physio | 6 | 0 | 0 | 0 | ✅ | ⏳ not yet verified |
| A | 1 | Heel slides | added | 0 | 0 | 0 | 0 | ❌ 0 | ⏳ not yet verified |
| A | 1 | Bent-knee fallouts | added | 0 | 0 | 0 | 0 | ❌ 0 | ⏳ not yet verified |
| A | 2 | Bent-knee leg lift | physio | 6 | 0 | 0 | 0 | ✅ | ⏳ not yet verified |
| A | 2 | Dead bug (legs only) | added | 0 | 0 | 0 | 0 | ❌ 0 | ⏳ not yet verified |
| A | 2 | Curl-up with deep-core draw-in | added | 0 | 0 | 0 | 0 | ❌ 0 | ⏳ not yet verified |
| A | 3 | Leg extension | physio | 4 | 0 | 0 | 0 | ✅ | ⏳ not yet verified |
| A | 3 | Bent-knee toe tap with weighted arms overhead | physio | 3 | 0 | 0 | 0 | ✅ | ⏳ not yet verified |
| A | 3 | Plank | physio | 1 | 0 | 0 | 0 | ❌ 1 | ⏳ not yet verified |
| A | 3 | Full dead bug | added | 0 | 0 | 0 | 0 | ❌ 0 | ⏳ not yet verified |
| A | 3 | Bird dog | added | 0 | 0 | 0 | 0 | ❌ 0 | ⏳ not yet verified |
| A | 4 | Overhead reach on the bench, 5 kg | physio | 0 | 0 | 0 | 0 | ❌ 0 | ⏳ not yet verified |
| A | 4 | Weighted dead bug | added | 0 | 0 | 0 | 0 | ❌ 0 | ⏳ not yet verified |
| A | 4 | Bear hold | added | 0 | 0 | 0 | 0 | ❌ 0 | ⏳ not yet verified |
| A | 4 | Banded Pallof press | added | 0 | 0 | 0 | 0 | ❌ 0 | ⏳ not yet verified |
| B | 1 | Lying adductor band pull-ins | physio | 2 | 0 | 0 | 0 | ❌ 2 | ⏳ not yet verified |
| B | 1 | Side-lying hip abduction | added | 0 | 1 | 0 | 0 | ❌ 1 | ⏳ not yet verified |
| B | 1 | Clamshell | added | 0 | 0 | 0 | 0 | ❌ 0 | ⏳ not yet verified |
| B | 2 | Standing adductor band pull-ins | physio | 3 | 0 | 0 | 0 | ✅ | ⏳ not yet verified |
| B | 2 | Banded toe taps | physio | 1 | 0 | 0 | 0 | ❌ 1 | ⏳ not yet verified |
| B | 2 | Banded clamshell | added | 0 | 0 | 0 | 0 | ❌ 0 | ⏳ not yet verified |
| B | 2 | Side plank from knees | added | 0 | 0 | 0 | 0 | ❌ 0 | ⏳ not yet verified |
| B | 3 | Copenhagen plank, bent knee | physio | 1 | 0 | 0 | 0 | ❌ 1 | ⏳ not yet verified |
| B | 3 | Full side plank | added | 0 | 0 | 0 | 0 | ❌ 0 | ⏳ not yet verified |
| B | 3 | Single-leg bridge | added | 0 | 1 | 0 | 0 | ❌ 1 | ⏳ not yet verified |
| B | 4 | Side plank with top-leg lift | added | 0 | 0 | 0 | 0 | ❌ 0 | ⏳ not yet verified |
| B | 4 | Single-leg bridge with march | added | 0 | 1 | 0 | 0 | ❌ 1 | ⏳ not yet verified |
| B | 4 | Long-lever Copenhagen | added | 0 | 0 | 0 | 0 | ❌ 0 | ⏳ not yet verified |
| C | 1 | Single-leg stand at a mirror | added | 0 | 0 | 0 | 0 | ❌ 0 | ⏳ not yet verified |
| C | 1 | Split-stance weight shifts | added | 0 | 0 | 0 | 0 | ❌ 0 | ⏳ not yet verified |
| C | 1 | Low step-up | added | 0 | 0 | 0 | 0 | ❌ 0 | ⏳ not yet verified |
| C | 2 | Curtsy lunge using the wall | physio | 4 | 0 | 0 | 0 | ✅ | ⏳ not yet verified |
| C | 2 | Higher step-up with 3 s lowering | added | 0 | 0 | 0 | 0 | ❌ 0 | ⏳ not yet verified |
| C | 2 | Supported single-leg RDL | added | 0 | 1 | 0 | 0 | ❌ 1 | ⏳ not yet verified |
| C | 2 | Standing banded march | added | 0 | 0 | 0 | 0 | ❌ 0 | ⏳ not yet verified |
| C | 3 | Single-leg squat to box | added | 0 | 0 | 0 | 0 | ❌ 0 | ⏳ not yet verified |
| C | 3 | Slow reverse lunge | added | 0 | 0 | 0 | 0 | ❌ 0 | ⏳ not yet verified |
| C | 3 | Lateral step-down | added | 0 | 0 | 0 | 0 | ❌ 0 | ⏳ not yet verified |
| C | 4 | Single-leg RDL with kettlebell | added | 0 | 1 | 0 | 0 | ❌ 1 | ⏳ not yet verified |
| C | 4 | Bulgarian split squat | added | 0 | 0 | 0 | 0 | ❌ 0 | ⏳ not yet verified |
| C | 4 | Higher lateral step-down | added | 0 | 0 | 0 | 0 | ❌ 0 | ⏳ not yet verified |
| extra | – | Ts, Ys, Is with 3 kg | physio | 2 | 0 | 0 | 0 | ❌ 2 | ⏳ not yet verified |
