# Samajh Report — Understand Your Health Report

PromptWars × 7Blocks submission. Challenge: **"Understand Your Health Report" / AI-Powered Medical Report Explainer.**

Lab reports arrive full of abbreviations — Hb, TSH, LDL, SGPT. Samajh Report lets a patient paste their report text (or try a clearly labelled sample) and read, in plain English or Hindi:

- what each test actually measures, with abbreviations expanded,
- whether the value sits below, inside, or above the usual adult reference range — flagged calmly, never alarmist,
- unit conversions where they help (mg/dL ↔ mmol/L, ng/mL ↔ nmol/L, and more),
- a 3D "range landscape" (Three.js) where each parsed test is a bar whose height is the value's position against its usual-range band — green inside the band, amber outside — updating with every report or sample,
- a printable summary card, and
- a ready list of **questions to ask your doctor**, generated from the flagged results.

**Information only. This app does not diagnose anything and does not replace a doctor.** That disclaimer is on the page, in the summary, and in every AI prompt.

## How to run

No build step. Three.js loads from a CDN for the 3D view; if it cannot load, the page says so and every card still works.

```bash
# any static server works, or just open index.html in a browser
python3 -m http.server 8000
# then visit http://localhost:8000
```

Tests (Node 18+):

```bash
node --test tests/parser.test.js
```

## How it works

- `app.js` holds a dictionary of **40 common tests** (CBC, lipid profile, fasting/post-meal glucose, HbA1c, thyroid panel, LFT, KFT, electrolytes, vitamin D/B12, iron studies, ESR/CRP), each with aliases and abbreviations, a standard adult reference range, and a plain-language explanation written in English and Hindi.
- The parser reads one test per line (the common lab print format), matches the longest alias first (so "Total Cholesterol" and "Free T4" are not misread), normalises WBC/platelet counts printed per microlitre, and honestly lists lines it could not read instead of guessing.
- Explanations are **rule-based by default and labelled as such** on the page. An optional Gemini explanation is available if the user pastes **their own** API key into the page; the key is used only for that one request from the browser and is never stored in code, local storage, or anywhere else. AI output is labelled and the prompt forbids diagnosis and treatment advice.
- Nothing is uploaded: parsing happens entirely in the browser. The only network call the page can make is the optional Gemini request the user explicitly triggers with their own key.
- Sample reports are made up, labelled "SAMPLE REPORT (not a real patient)" in the text itself and in the footer.

## Reference-range sources

Ranges are the standard adult ranges most laboratories print, taken from published references:

- **MedlinePlus (U.S. National Library of Medicine)** — Lab Tests section: plain-language test descriptions and typical ranges for CBC, lipid panel, liver and kidney function tests, thyroid tests, vitamin D/B12.
- **Mayo Clinic** — test and procedure pages (e.g. CBC, lipid panel, HbA1c, TSH, liver function tests) for typical adult ranges.
- **American Diabetes Association, Standards of Care** — fasting glucose (70–99 mg/dL) and HbA1c normal range (below 5.7%) cut-offs.
- **National Heart, Lung, and Blood Institute (NHLBI)** — desirable cholesterol levels (total below 200, LDL below 100, HDL above 40, triglycerides below 150 mg/dL).

Ranges genuinely vary by laboratory, age, sex, and pregnancy; the app says so on the page and treats its range as "the usual adult range most labs print", not a verdict.

## Honest limits

- Text paste only — no photo/PDF OCR yet. One test per line parses best; dense multi-column report dumps may leave lines unread (those lines are shown back to the user, not silently dropped).
- 40 tests covered; specialised markers (hormones, tumour markers, cultures) are not in the dictionary yet.
- Adult ranges only; no paediatric or pregnancy-specific ranges.
- Hindi explanations are written in simple Roman Hindi for readability on any keyboard; Devanagari is used only in the language toggle label.
- The optional Gemini path needs the user's own key and a network connection; it was not live-tested with a real key during the build, and failure falls back to the rule-based explanations with an honest message.

## Prompts used

This project was built with AI assistance (Muse). The main prompts used:

1. "Build a complete polished single-page web app: paste a lab report or pick a sample; parse common tests (CBC, lipid profile, HbA1c, thyroid, LFT/KFT, vitamin D/B12) with values and units; compare against standard reference ranges; explain each result in plain simple language (English + Hindi toggle); flag low/normal/high with calm non-alarmist wording; expand abbreviations; unit conversion where relevant; generate a 'questions to ask your doctor' list; printable summary card."
2. "Honest medical disclaimer: information only, not diagnosis; see a doctor. No diagnosis claims anywhere. Reference ranges from standard published ranges, cited in README. Sample reports clearly labelled sample."
3. "Optional Gemini key field page-only for AI explanation; without key, rule-based explanations labelled honestly. Never store keys in code."
4. "Design: winner-quality first screen problem → solution → outcome, readable, layered, no dead controls, reduced-motion support."
5. "Tests for parser + range classification; report honestly."

The in-app Gemini prompt (sent only when a user supplies their own key) is:

> Explain these lab results in very simple English/Hindi for a patient. Information only, no diagnosis, no treatment advice, calm wording, tell them to discuss with their doctor. Results: …
