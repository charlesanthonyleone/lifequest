# LifeQuest — device & API research (checked 27 Nov 2026)

What shipping tech can actually detect today, and how it maps to LifeQuest skill trees.
Every capability claimed on the landing page traces to a line below. "Coming next" items are
labelled as such on the page; nothing here is a partnership — these are public products and APIs.

## Wrist and finger

| Source | What it really measures | Link |
|---|---|---|
| Apple Watch Series 12 / Ultra 4 (watchOS 27) | VO2 max estimate after runs; running power, cadence, stride length, ground contact time, vertical oscillation; HRV (up to every 5 min, recovery HRV vs baseline); sleep stages + sleep score; Readiness; Mindfulness app with State of Mind; pool/open-water swim with **automatic stroke detection**, SWOLF, kickboard detection, auto sets; Fall Detection, Crash Detection | https://support.apple.com/en-us/148589 · https://www.apple.com/newsroom/2026/09/introducing-apple-watch-series-12-with-the-all-new-health-sensing-system/ · https://www.apple.com/apple-watch-ultra-4/ |
| HealthKit State of Mind | HKStateOfMind is **self-reported** mood (iOS 18+), not a physiological stress score. HKMindfulSession logs mindful minutes. | https://developer.apple.com/documentation/healthkit/hkstateofmind |
| Garmin Connect Developer Program | Activity API (JSON + .FIT files), Health API, Training, Courses; consent-based, push delivery on Starter (≤1,000 users), more on Enterprise. Activity types include `bouldering`, `indoor_climbing`, `rock_climbing`, trail running, yoga, breathwork, surfing… Health API: stress (0–100, HRV-based), Body Battery, sleep stages and scores. | https://developerportal.garmin.com/developer-programs/connect-developer-api · https://developer.garmin.com/gc-developer-program/enterprise/activity-api/ · https://developer.garmin.com/gc-developer-program/enterprise/health-api/ · https://github.com/Dryusdan/garmin-to-fittrackee/issues/8 (activity type keys) |
| Oura API v2 | Sleep (stage durations, average HRV, HR series), daily readiness and contributors, daily stress (minutes in high stress / high recovery). OAuth2, per-data-type user consent; apps limited to 10 users until approved by Oura. | https://cloud.ouraring.com/v2/docs |
| WHOOP API v2 | Recovery score, resting HR, HRV (RMSSD), SpO2 + skin temp (4.0), cycle Strain, workout Strain, sleep stage durations. OAuth2 scopes, webhooks. | https://developer.whoop.com/api/ · https://developer.whoop.com/docs/developing/user-data/recovery/ |

## Eyes and hands (glasses / headsets)

| Source | Reality today | Link |
|---|---|---|
| Meta Ray-Ban Display + Neural Band | In-lens display; EMG wristband gestures; neural handwriting; live captions; walking directions. **Developer preview** (May 2026): Web Apps in HTML/CSS/JS deployed by URL, plus Wearables Device Access Toolkit — Meta itself lists "cooking guides" and "instrument practice" as example apps. | https://www.meta.com/blog/six-months-of-meta-ray-ban-display/ · https://www.meta.com/help/ai-glasses/764536076119235/ · https://www.meta.com/help/ai-glasses/866944989643926/ |
| Meta Live AI (Ray-Ban Meta) | Camera-based visual AI can see ingredients and suggest recipes / give hands-free guidance — but reviewers found it can miss what you actually did. So: glasses = *evidence*, not proof. | https://www.meta.com/ai-glasses/learn/food-and-cooking-tips/ · https://www.theverge.com/2025/1/26/24351264/live-ai-ray-ban-meta-smart-glasses-wearables |
| Snap Specs | Consumer standalone AR glasses launched 16 Sep 2026 at $2,195; preorders shipping, new orders early 2027. Lens Studio gesture APIs (pinch, grab, targeting). | https://newsroom.snap.com/specs-launch-date · https://investor.snap.com/news/news-details/2026/SPECS-Make-Computing-More-Human-with-New-Experiences-Partnerships-and-SPECS-Intelligence/default.aspx · https://vr.org/articles/snap-specs-starting-to-ship-preorders-new-orders-early-2027 · https://developers.snap.com/spectacles/about-spectacles-features/apis/gesture-module |
| Apple Vision Pro (visionOS 27) | ARKit hand tracking (HandTrackingProvider, Full Space, user authorization); object tracking improved in visionOS 27. **Apps cannot read raw eye-tracking/gaze data** — Apple keeps it system-side. So LifeQuest must not promise eye-tracking-based skills on Vision Pro. | https://www.apple.com/legal/privacy/data/en/eyes-hands/ · https://developer.apple.com/videos/play/wwdc2023/10082/ · https://developer.apple.com/videos/play/wwdc2026/283/ |

## Phone, kitchen, instruments, apps

| Source | What it gives | Link |
|---|---|---|
| Android Activity Recognition / Transition API | Detects IN_VEHICLE, ON_BICYCLE, RUNNING, WALKING, STILL with confidence; start/stop transitions. Basis for a Driving tree (miles, smoothness via motion sensors). | https://developers.google.com/location-context/activity-recognition |
| Android Health Connect | On-device hub for health & fitness records across apps (Android equivalent of HealthKit). | https://developer.android.com/health-and-fitness/guides/health-connect |
| MEATER Cloud API | Live probe internal/ambient temps, target temp, elapsed & remaining cook time. | https://github.com/apption-labs/meater-cloud-public-rest-api |
| Combustion predictive thermometer | Multi-sensor probe with physics-based doneness prediction. | https://thespoon.tech/combustion-releases-physics-based-prediction-engine-for-connected-thermometer/ |
| Web MIDI API | Browser reads note-on/off, velocity, timing from MIDI keyboards (Chrome, Edge, Firefox, Opera; **not Safari/iOS**; HTTPS + user permission). | https://developer.mozilla.org/en-US/docs/Web/API/Web_MIDI_API · https://caniuse.com/midi |
| Yousician (precedent) | Mic or audio-interface/MIDI input; detects pitch, timing, chords and compares with expected notes — proves acoustic-instrument verification works. | https://support.yousician.com/hc/en-us/articles/201723651-Choosing-your-setup-for-guitar |
| Azure AI Speech pronunciation assessment | Accuracy and fluency scores per phoneme/word for many locales (prosody en-US only). Basis for a Languages tree verified by speaking. | https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-pronunciation-assessment |
| Duolingo | **No official public API**; only an undocumented profile endpoint, and its terms forbid scraping. So: Duolingo progress = user-uploaded screenshot evidence, not a live integration. | https://cors.dev/guides/duolingo-api |
| GitHub REST API | Commits, PRs, reviews, languages per repo — with user OAuth. | https://docs.github.com/en/rest/commits/commits |
| WakaTime API | Editor-plugin coding time per language (`data.languages[].total_seconds`). | https://wakatime.com/developers/ |
| Strava API | Athlete activities with `activity:read`. **API Agreement (eff. 1 Jun 2026): Strava data may only be shown to the user who owns it**, no sharing without explicit consent, no competing apps. So Strava can feed your private tree but NOT your public Living Resume. | https://developers.strava.com/docs/reference/ · https://www.strava.com/legal/api |
| Spotify Web API | Recently played (`user-read-recently-played`, ≤50 items/request), top tracks/artists (`user-top-read`), playlists. Basis for Listening + Playlist Curation. | https://developer.spotify.com/documentation/web-api/reference/get-recently-played · https://developer.spotify.com/documentation/web-api/concepts/scopes |
| iNaturalist computer vision | Species suggestions from a photo + location + date. Basis for a Gardening / Naturalist tree. | https://github.com/inaturalist/inatVisionAPI/ |

## Design rules that fall out of this research
1. Each XP event stores *which sources agreed* (e.g. GPS + heart rate + cadence). Single-source or self-reported = journal XP, not resume-verified.
2. Never claim eye-tracking skills on Vision Pro; never claim a live Duolingo sync.
3. Strava-sourced XP stays private to the owner (their terms). The public resume uses sources the user can share. The same agreement bars apps that "compete with or replicate Strava functionality", so LifeQuest must not rebuild feeds, segments or leaderboards from Strava data; get Strava's written OK before launch.
4. Glasses features are Phase 3 and labelled "coming next": Meta's display SDK is a developer preview and Snap Specs are just shipping.
5. Health data (HRV, sleep, stress) is sensitive: per-source, per-data-type consent mirrors what Oura/WHOOP/Garmin already require.

## Open questions before any public launch
- Garmin, Oura and WHOOP all require approved developer access beyond small test caps (Garmin Starter: 1,000 users; Oura: 10 users until approval).
- Health data (HRV, sleep, cycle tracking) may fall under federal and state consumer and health-privacy laws (for example the FTC Health Breach Notification Rule, and state statutes such as the Washington My Health My Data Act). Needs a lawyer before collection at scale.
- Meta Ray-Ban Display third-party apps are a developer preview (May 2026); distribution terms are not final.
- Accuracy claims for AI verification must come from our own testing; no vendor claims are reused as ours.

## Flagship judging (watch & glasses)

These are the two devices the product is built around first. Claims on the landing page follow the lines below.

### The Watch — works today
Physical skills only, using sensors that already ship on Apple Watch Series 12 / Ultra 4, Garmin, WHOOP and Oura (see tables above):

- Workouts: running (including trail, power, cadence, stride), cycling, swimming with **automatic stroke detection**, SWOLF and auto sets, climbing / bouldering activity types (Garmin).
- Heart: heart rate, HRV (recovery HRV vs baseline; WHOOP RMSSD; Garmin stress / Body Battery; Oura daily stress).
- Fitness: VO2 max estimate after runs (Apple Watch).
- Sleep: stages and scores (Apple Watch, Garmin, Oura, WHOOP).

Safety features (fall detection, crash detection) are never used for XP.

### The Glasses — coming next
Two planned trees: **Cooking** and **Reading**. Nothing here is treated as a shipping, exclusive LifeQuest integration yet.

- **In-lens coaching and hidden lists.** Meta Ray-Ban Display has a private monocular display and, as of May 2026, a *developer preview* for Web Apps. Meta itself lists "cooking guides" as an example app. So: recipe steps on the lens, then hidden steps, then no list, is a product design on top of a preview SDK — tagged Coming next.
- **Visual result (the plate, the page).** Ray-Ban Meta Live AI can see ingredients and suggest recipes, but reviewers found it can miss what you actually did. LifeQuest treats a camera glance as **one piece of evidence, never as proof on its own**. It is always paired with a quiz, a thermometer or timer where relevant, and the cook's own feedback.
- **Quizzes** (method, comprehension) are a product feature and can run on a phone today. On glasses they become glanceable once the display SDK is out of preview.
- **Page-turn rate, genuine reading vs flipping.** This is a planned use of the glasses camera (with permission), not a public API that already returns a "reading quality" score. Rate is a hint; a short quiz is the other signal; rate alone is not enough to award verified Reading XP.
- **Challenge ladder.** Cooking: recipe visible → steps hidden → from memory → improvise. Reading: quiz per chapter → per book → synthesis (connect this book to others on your shelf). The ladder is how skills grow: the challenge is raised slowly. The same ladder can run on a phone today; glasses make the hiding of the list feel natural.

Snap Specs (consumer launch 16 Sep 2026) and Vision Pro (hand tracking; no app access to eye-tracking) are later glasses and headset options, still tagged Coming next. LifeQuest will not claim gaze-based reading skills on Vision Pro.


## Data-sale design (planned, not built)

The public site describes how LifeQuest is *designing* a data pipe. None of the techniques below are a claim that a live product already ships them. They are standard methods we are designing toward. The written data agreement and the terms are in legal review; this file is not legal advice and is not those terms.

- **Encryption in transit and at rest.** Transport Layer Security for data in motion is specified in NIST SP 800-52 Rev. 2, *Guidelines for the Selection, Configuration, and Use of Transport Layer Security (TLS) Implementations* (2020/2022). Storage encryption, as a design pattern for data at rest, is treated in NIST SP 800-111, *Guide to Storage Encryption Technologies for End User Devices*.
  https://csrc.nist.gov/pubs/sp/800/52/r2/final
  https://csrc.nist.gov/pubs/sp/800/111/final
- **Process a live stream on-device or in memory, then discard the raw video or audio.** This is data minimisation: keep only what the feature needs, and do not store the raw capture. It is a design choice, not a finished audit. A clear public statement of the same idea (process on the device, limit what leaves it) is Apple's *Platform Security* guide, “About App privacy and data use” / on-device processing discussion, and the ICO's data-minimisation principle under UK GDPR (the principle, not a claim that LifeQuest is in that regime).
  https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/data-protection-principles/a-guide-to-the-data-protection-principles/data-minimisation/
- **Sell only aggregated or de-identified statistics, never raw video, audio, location or biometric data from individuals.** De-identification as a technical program — and its limits — is described in NIST SP 800-188, *De-Identifying Government Datasets: Techniques and Governance* (2023). We use “de-identified” in that sense, and we do not treat de-identification as a guarantee against re-identification.
  https://csrc.nist.gov/pubs/sp/800/188/final
- **Differential privacy, or similar noise, to scramble a sale so it is a statistic rather than a portrait of one person.** The formal idea is Cynthia Dwork's work on differential privacy; a current practical reference for evaluating it is NIST SP 800-226, *Guidelines for Evaluating Differential Privacy Guarantees* (2025), and the U.S. Census Bureau's published use of differential privacy for the 2020 Census.
  https://csrc.nist.gov/pubs/sp/800/226/final
  https://www.census.gov/programs-surveys/decennial-census/decade/2020/planning-management/process/disclosure-avoidance.html
- **Short retention, and the ability to see, export, or delete your data.** Short retention follows the same minimisation idea as above. Access, export and deletion are ordinary consumer-privacy rights in several U.S. state laws (for example the California Consumer Privacy Act / CPRA). Citing them is not a claim that LifeQuest is already certified under any of them.
  https://cppa.ca.gov/regulations/pdf/cppa_regs.pdf

LifeQuest plans to sell some data, only if you opt in. Nothing is collected or sold yet. Selling will be off by default and the app is designed to work without it. If a sale happens, the public copy is that it would go only to vetted US buyers under a written data agreement that bans re-identification and resale, which is in legal review. What we plan to sell is only aggregated or de-identified statistics. We will never sell raw biometric, camera, audio, or precise location data about you.


## Ages and families (designed for COPPA compliance)

LifeQuest is designed for COPPA compliance. That is not a claim that the product is COPPA-certified, and it is not legal advice. The Children's Online Privacy Protection Act (15 U.S.C. §§ 6501–6506) and the FTC's COPPA Rule (16 C.F.R. part 312) require verifiable parental consent before collecting personal information from a child under 13, and they restrict what can be done with that information. The FTC's current COPPA guidance is the public reference we are designing toward:

https://www.ftc.gov/legal-library/browse/rules/childrens-online-privacy-protection-rule-coppa
https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions

The public site describes three planned tiers: under 13 (parent-managed accounts, verifiable parental consent, kids' data is not sold, all-time mode and the camera are off, parents can see and delete the data); 13–17 (full game, data selling permanently off, all-time mode locked); 18+ (full game, including an opt-in data sale that stays off by default). The written terms are in legal review.
