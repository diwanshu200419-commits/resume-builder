import type { MCQQuestion } from "./mcq-bank";

export const MULTI_FIELD_MCQ_BANK: MCQQuestion[] = [
  // =========================================================================
  // DEVOPS & CLOUD INFRASTRUCTURE (ADDITIONAL REAL SCENARIOS)
  // =========================================================================
  {
    id: "mcq-devops-03",
    roleCategory: "software_engineering",
    subRole: "devops",
    difficulty: "hard",
    category: "system_design",
    scenario:
      "You need to rename an actively queried column in a zero-downtime production PostgreSQL table serving blue/green Kubernetes pods simultaneously. Which migration pattern avoids breaking in-flight pods?",
    options: [
      "Run ALTER TABLE RENAME COLUMN directly during peak traffic and restart all pods simultaneously",
      "Use the Expand-Contract (Parallel Change) pattern: add the new column + backfill + dual-write in v1, switch reads to new column in v2, and drop the legacy column only after old pods retire",
      "Export the table to CSV, drop the table, and re-import manually",
      "Disable foreign keys and truncate production rows",
    ],
    correctIndex: 1,
    explanation:
      "During rolling or blue-green deployments, old and new application code run concurrently against the same schema. Expand-Contract guarantees backward/forward schema compatibility at every rollout stage without downtime or query exceptions.",
    tags: ["devops", "zero-downtime", "migrations", "postgresql"],
  },
  {
    id: "mcq-devops-04",
    roleCategory: "software_engineering",
    subRole: "devops",
    difficulty: "medium",
    category: "technical",
    scenario:
      "Why should CI/CD pipelines (GitHub Actions deploying to AWS/GCP) authenticate using OIDC short-lived federated tokens instead of storing long-lived static AWS IAM Access Keys in repository secrets?",
    options: [
      "OIDC tokens bypass all IAM permission policies automatically",
      "OIDC issues ephemeral, workflow-scoped credentials dynamically per job run, eliminating static leaked-secret blast radius and manual key rotation",
      "Static IAM keys cannot run Terraform commands",
      "OIDC disables HTTPS encryption during deployment",
    ],
    correctIndex: 1,
    explanation:
      "OpenID Connect (OIDC) federation eliminates long-lived secrets at rest by minting short-lived tokens bound strictly to trusted repo/branch claims and least-privilege cloud IAM roles.",
    tags: ["devops", "cloud-security", "oidc", "iam", "ci-cd"],
  },

  // =========================================================================
  // QA / SOFTWARE TESTING & AUTOMATION
  // =========================================================================
  {
    id: "mcq-qa-01",
    roleCategory: "software_engineering",
    subRole: "qa_testing",
    difficulty: "medium",
    category: "technical",
    scenario:
      "An automated Playwright end-to-end checkout test fails intermittently (flaky ~20% of CI runs) immediately after clicking 'Apply Coupon' because it asserts the discounted total before the async pricing API finishes updating the DOM. What is the most reliable fix?",
    options: [
      "Add await page.waitForTimeout(5000) after clicking Apply Coupon",
      "Wait on a web-first auto-retrying assertion (e.g., await expect(totalLocator).toContainText(...)) synchronized with the pricing API response",
      "Disable the test in CI and run it only manually before releases",
      "Increase test retries from 1 to 10 in playwright.config.ts without fixing the race condition",
    ],
    correctIndex: 1,
    explanation:
      "Hardcoded sleeps (waitForTimeout) slow down builds while still failing on slower CI runners. Web-first auto-retrying assertions (toContainText/toHaveText) paired with network response guards synchronize deterministically with actual UI state.",
    tags: ["qa", "playwright", "flaky-tests", "automation"],
  },
  {
    id: "mcq-qa-02",
    roleCategory: "software_engineering",
    subRole: "qa_testing",
    difficulty: "easy",
    category: "technical",
    scenario:
      "According to the ISTQB & Agile Testing Pyramid, why should unit and integration tests vastly outnumber full browser UI end-to-end tests in a CI/CD pipeline?",
    options: [
      "Unit tests run in milliseconds with isolated determinism and narrow failure localization, whereas E2E browser suites are slow, costly, and brittle to minor UI tweaks",
      "Browser tests cannot test JavaScript frontend code",
      "Integration tests do not require any test assertions",
      "Unit tests automatically verify production SSL certificates and CDN headers",
    ],
    correctIndex: 0,
    explanation:
      "A healthy testing pyramid relies on fast, deterministic unit tests at the base, API/contract integration tests in the middle, and selective E2E tests for critical revenue/user journeys at the top to keep CI feedback under a few minutes.",
    tags: ["qa", "testing-pyramid", "ci-cd", "istqb"],
  },
  {
    id: "mcq-qa-03",
    roleCategory: "software_engineering",
    subRole: "qa_testing",
    difficulty: "hard",
    category: "situational",
    scenario:
      "A payment API accepts numeric refund amounts from 1 to 50000 INR. Which test input set applies Boundary Value Analysis (BVA) and Equivalence Partitioning most effectively?",
    options: [
      "100, 200, 300, 400, 500",
      "0, 1, 2, 49999, 50000, 50001, plus invalid negative/non-numeric strings",
      "Only 25000 because it represents the middle of the valid partition",
      "Random UUID strings generated 10 times",
    ],
    correctIndex: 1,
    explanation:
      "Bugs disproportionately cluster at exact boundary edges (< vs <= off-by-one checks). Testing valid edges (1, 50000), just inside (2, 49999), and immediately outside (0, 50001, negative/malformed) covers both equivalence classes and edge errors with minimal cases.",
    tags: ["qa", "boundary-value-analysis", "api-testing", "test-design"],
  },

  // =========================================================================
  // PRODUCT MANAGEMENT (ADDITIONAL REAL SCENARIOS)
  // =========================================================================
  {
    id: "mcq-pm-02",
    roleCategory: "product_management",
    subRole: "prioritization",
    difficulty: "medium",
    category: "technical",
    scenario:
      "A B2B SaaS PM must pick between two roadmap bets: Feature A reaches 1,000 accounts with High Impact (2.0), Confidence 80%, and Effort 4 person-months. Feature B reaches 200 accounts with Massive Impact (3.0), Confidence 50%, and Effort 1 person-month. Using the RICE formula ((Reach * Impact * Confidence) / Effort), which scores higher?",
    options: [
      "Feature B scores higher (300 vs 400)",
      "Feature A scores 400 and Feature B scores 300, so Feature A ranks higher on RICE",
      "Both tie at exactly 350",
      "Feature B automatically wins because lower Effort ignores Reach",
    ],
    correctIndex: 1,
    explanation:
      "Feature A: (1000 * 2.0 * 0.80) / 4 = 400. Feature B: (200 * 3.0 * 0.50) / 1 = 300. RICE prevents vocal low-reach requests or unvalidated bets (50% confidence) from crowding out higher-leverage product work.",
    tags: ["product-management", "rice", "prioritization", "roadmap"],
  },
  {
    id: "mcq-pm-03",
    roleCategory: "product_management",
    subRole: "metrics",
    difficulty: "hard",
    category: "situational",
    scenario:
      "Your food delivery marketplace introduces a 'Free Delivery above ₹299' banner. Average Order Value (AOV) jumps 18% immediately, yet Net Contribution Margin per order drops 9% overall. What is the best diagnostic step?",
    options: [
      "Celebrate the AOV surge and expand the discount globally",
      "Segment cohorts to inspect whether low-margin orders merely padded cart size with subsidized delivery fees exceeding gross margin gained",
      "Delete AOV from company dashboards immediately",
      "Raise app font sizes to drive higher click rates",
    ],
    correctIndex: 1,
    explanation:
      "AOV is a vanity metric if incremental gross margin fails to cover waived delivery logistics cost. Cohort and unit-economics segmentation reveals the breakeven threshold (e.g., setting minimum threshold to ₹399 instead of ₹299).",
    tags: ["unit-economics", "marketplace", "product-analytics", "metrics"],
  },
  {
    id: "mcq-pm-04",
    roleCategory: "product_management",
    subRole: "execution",
    difficulty: "easy",
    category: "technical",
    scenario:
      "What is the primary purpose of pairing a North Star Metric (e.g., Weekly Active Paid Teams) with a Counter/Guardrail Metric during feature launches?",
    options: [
      "To ensure marketing slogans look longer on investor decks",
      "To prevent teams from gaming the primary metric at the cost of customer trust, spam complaints, churn, or latency degradation",
      "To double engineering sprint story points",
      "To avoid tracking retention altogether",
    ],
    correctIndex: 1,
    explanation:
      "Guardrail metrics (such as unsubscribe rate, refund rate, p95 latency, or support ticket volume) protect long-term product health whenever experiments aggressively push top-line engagement.",
    tags: ["north-star-metric", "guardrail-metrics", "experimentation"],
  },

  // =========================================================================
  // DATA ANALYTICS & AI (ADDITIONAL SCENARIOS)
  // =========================================================================
  {
    id: "mcq-data-05",
    roleCategory: "data_ai",
    subRole: "analytics",
    difficulty: "easy",
    category: "technical",
    scenario:
      "During an online A/B test on pricing tiers, your team checks p-value every 4 hours and stops the test the moment p < 0.05 on Day 2 before reaching the planned sample size. What statistical error does this create?",
    options: [
      "Zero bias, because earlier p < 0.05 always means true causation",
      "Peeking / Alpha Inflation (inflated False Positive rate / Type I error), turning a nominal 5% error rate into 25%+ false discoveries",
      "Guaranteed 100% Statistical Power (Type II error becomes zero)",
      "Elimination of seasonality effects across weekends",
    ],
    correctIndex: 1,
    explanation:
      "Repeatedly peeking at p-values without sequential testing adjustments (alpha spending / always-valid confidence intervals) dramatically inflates false positives due to random early sample fluctuations.",
    tags: ["ab-testing", "statistics", "experimentation", "analytics"],
  },

  // =========================================================================
  // FINANCE, ACCOUNTING, CA & BANKING
  // =========================================================================
  {
    id: "mcq-fin-01",
    roleCategory: "finance_accounting",
    subRole: "corporate_finance",
    difficulty: "medium",
    category: "technical",
    scenario:
      "In a Discounted Cash Flow (DCF) valuation, you want to compute Unlevered Free Cash Flow (FCFF) starting from EBIT. Which formula is standard across investment banking and corporate valuation?",
    options: [
      "EBIT * (1 - Tax Rate) + Depreciation & Amortization - CapEx - Increase in Net Working Capital",
      "Net Income + Dividends Paid + Interest Expense",
      "Gross Revenue - Operating Expenses + Total Debt Issued",
      "EBIT + Tax Expense - Depreciation - Cash Balance",
    ],
    correctIndex: 0,
    explanation:
      "Unlevered Free Cash Flow (FCFF) represents cash available to all capital providers (debt + equity) before interest payments: NOPAT (EBIT * (1 - t)) + non-cash D&A - CapEx - Delta Net Working Capital.",
    tags: ["dcf", "valuation", "fcff", "investment-banking", "finance"],
  },
  {
    id: "mcq-fin-02",
    roleCategory: "finance_accounting",
    subRole: "accounting_standards",
    difficulty: "medium",
    category: "technical",
    scenario:
      "Under IFRS 15 / Ind AS 115 (Revenue from Contracts with Customers), a software vendor collects an annual ₹1,20,000 upfront SaaS subscription fee on January 1 for 12 months of cloud access. How much revenue should be recognized in January?",
    options: [
      "Full ₹1,20,000 immediately on January 1 because cash was collected",
      "₹10,000 revenue recognized in January and ₹1,10,000 recorded as Deferred Revenue (Contract Liability)",
      "₹0 until the end of the financial year",
      "₹60,000 upfront and ₹60,000 on contract renewal",
    ],
    correctIndex: 1,
    explanation:
      "Under IFRS 15 / Ind AS 115, revenue is recognized as performance obligations are satisfied over time. A 12-month SaaS license is recognized ratably at ₹10,000/month while unfulfilled service remains a Contract Liability.",
    tags: ["ifrs-15", "ind-as-115", "revenue-recognition", "chartered-accountant"],
  },
  {
    id: "mcq-fin-03",
    roleCategory: "finance_accounting",
    subRole: "audit_tax",
    difficulty: "hard",
    category: "situational",
    scenario:
      "During statutory inventory audit on March 31, physical stock valuation reveals slow-moving electronic components carried on the books at Cost ₹18.5 Lakhs, whose estimated Net Realizable Value (NRV) after selling costs has fallen to ₹12.0 Lakhs. How must inventory be reported under IAS 2 / Ind AS 2?",
    options: [
      "Keep inventory at Historical Cost ₹18.5 Lakhs until sold",
      "Write down inventory to ₹12.0 Lakhs (lower of Cost and NRV) and recognize the ₹6.5 Lakh loss immediately in Profit & Loss",
      "Revalue upward by 10% for inflation adjustment",
      "Transfer the ₹6.5 Lakh write-down directly to Share Capital Reserve",
    ],
    correctIndex: 1,
    explanation:
      "IAS 2 / Ind AS 2 requires inventories to be measured at the lower of Cost or Net Realizable Value (NRV). Writing down ₹18.5L to ₹12.0L prevents overstating current assets and charges the ₹6.5L impairment in the period incurred.",
    tags: ["audit", "ias-2", "inventory-valuation", "accounting"],
  },
  {
    id: "mcq-fin-04",
    roleCategory: "finance_accounting",
    subRole: "fpa",
    difficulty: "easy",
    category: "technical",
    scenario:
      "A manufacturing firm sees Days Sales Outstanding (DSO) rise from 38 days to 69 days over two quarters while revenue stays flat. What immediate risk does this signal?",
    options: [
      "Excessive cash liquidity surplus",
      "Slower customer collections tying up working capital and elevating bad-debt / cash-crunch risk",
      "Lower depreciation expense on fixed machinery",
      "Instant elimination of accounts payable obligations",
    ],
    correctIndex: 1,
    explanation:
      "Rising DSO means invoices take significantly longer to convert into cash. Without tighter credit controls or receivables collection, operating cash flow tightens even when accounting revenue looks flat.",
    tags: ["working-capital", "dso", "fpa", "financial-analysis"],
  },

  // =========================================================================
  // HEALTHCARE, MEDICINE, NURSING & PHARMA
  // =========================================================================
  {
    id: "mcq-med-01",
    roleCategory: "healthcare_medicine",
    subRole: "emergency_triage",
    difficulty: "medium",
    category: "situational",
    scenario:
      "In the Emergency Department, a 64-year-old patient arrives with fever (39.2°C), heart rate 122 bpm, respiratory rate 26/min, BP 84/52 mmHg, and suspected pneumonia. Following Surviving Sepsis 1-Hour Bundle guidelines, what priority sequence should the clinical team initiate immediately?",
    options: [
      "Wait 6 hours for final blood culture incubation before administering any antibiotics or fluids",
      "Obtain blood cultures & serum lactate, start empirical broad-spectrum IV antibiotics promptly, and initiate balanced IV crystalloid resuscitation (30 mL/kg if hypotensive)",
      "Discharge with oral antipyretics for outpatient follow-up",
      "Order elective outpatient pulmonary function testing first",
    ],
    correctIndex: 1,
    explanation:
      "Septic shock with hypotension (MAP < 65 mmHg) is life-threatening; every hour of delayed antimicrobials increases mortality. Obtaining blood cultures (without delaying therapy) + lactate + early broad-spectrum IV antibiotics + crystalloid bolus is the gold-standard 1-hour bundle.",
    tags: ["sepsis", "emergency-medicine", "clinical-triage", "nursing"],
  },
  {
    id: "mcq-med-02",
    roleCategory: "healthcare_medicine",
    subRole: "pharmacology",
    difficulty: "easy",
    category: "technical",
    scenario:
      "Before administering a high-alert medication (such as IV insulin or concentrated heparin) on an inpatient ward, which verification standard minimizes dosing errors?",
    options: [
      "Rely solely on verbal confirmation from memory without checking the patient wristband",
      "Verify the 'Rights of Medication Administration' (Right Patient with two identifiers, Drug, Dose, Route, Time) plus an independent double-check where hospital policy requires",
      "Pre-draw unlabeled syringes at the start of the shift for all beds",
      "Skip barcode scanning during busy evening shifts",
    ],
    correctIndex: 1,
    explanation:
      "High-alert medications carry narrow therapeutic windows and severe harm risk if misdosed. Dual-identifier wristband verification, barcode/MAR checks, and independent second-clinician verification eliminate look-alike/sound-alike and tenfold dosing errors.",
    tags: ["medication-safety", "nursing", "pharmacology", "patient-safety"],
  },
  {
    id: "mcq-med-03",
    roleCategory: "healthcare_medicine",
    subRole: "clinical_comms",
    difficulty: "medium",
    category: "situational",
    scenario:
      "When escalating an acute drop in a post-op patient's SpO2 (from 97% to 88%) by phone to the on-call physician, what information order defines the structured SBAR handoff framework?",
    options: [
      "Summary, Billing, Allergy, Discharge",
      "Situation, Background, Assessment, Recommendation",
      "Symptoms, Bloodwork, Anatomy, Refusal",
      "Schedule, Bed Number, Audit, Recovery",
    ],
    correctIndex: 1,
    explanation:
      "SBAR (Situation, Background, Assessment, Recommendation) delivers urgent clinical context concisely so the receiving physician grasps current vitals, pertinent history, nurse/resident assessment, and immediate requested orders without ambiguity.",
    tags: ["sbar", "patient-handoff", "clinical-communication", "nabh"],
  },
  {
    id: "mcq-med-04",
    roleCategory: "healthcare_medicine",
    subRole: "clinical_trials",
    difficulty: "hard",
    category: "technical",
    scenario:
      "In a Phase III double-blind randomized controlled trial (RCT), a patient develops an unexpected Serious Adverse Event (SAE) while receiving masked study medication. Under ICH-GCP guidelines, what is the Principal Investigator's obligation?",
    options: [
      "Wait until the trial concludes in 18 months before reporting the event",
      "Provide immediate medical care, document and report the SAE to the Sponsor and Ethics Committee/IRB within regulatory timelines (typically within 24 hours), unblinding only if clinically necessary for management",
      "Remove the participant's data silently from the study spreadsheet",
      "Publish the unblinded patient record publicly on social media",
    ],
    correctIndex: 1,
    explanation:
      "ICH-GCP mandates patient safety first and rapid SAE reporting (usually 24 hours to sponsor + prompt IRB notification) while preserving blinding integrity unless unblinding directly guides acute emergency treatment.",
    tags: ["ich-gcp", "clinical-research", "pharma", "regulatory"],
  },

  // =========================================================================
  // CORE ENGINEERING (CIVIL, MECHANICAL, ELECTRICAL)
  // =========================================================================
  {
    id: "mcq-eng-01",
    roleCategory: "core_engineering",
    subRole: "civil_structural",
    difficulty: "medium",
    category: "technical",
    scenario:
      "On a reinforced concrete column pour (M30 grade), why is adequate vibration without over-vibration followed by 7–14 days of moist curing structurally critical?",
    options: [
      "Curing dries out all cement water immediately to make concrete lightweight",
      "Compaction expels entrapped air voids (~5% air can cut strength ~30%), and moist curing sustains cement hydration so concrete reaches target compressive strength without plastic shrinkage cracking",
      "Vibration replaces steel reinforcement rebar inside tension zones",
      "Moist curing prevents reinforcement corrosion solely by painting steel blue",
    ],
    correctIndex: 1,
    explanation:
      "Proper mechanical vibration eliminates honeycomb voids without segregating aggregate, while continuous hydration (moist curing) ensures calcium-silicate-hydrate gel development, design strength, and low permeability durability.",
    tags: ["civil-engineering", "concrete-qa", "structural", "construction"],
  },
  {
    id: "mcq-eng-02",
    roleCategory: "core_engineering",
    subRole: "mechanical_design",
    difficulty: "medium",
    category: "technical",
    scenario:
      "On an engineering drawing using GD&T (ASME Y14.5), what advantage does a Maximum Material Condition (MMC Ⓜ) modifier on a Positional Tolerance provide for a bolted flange assembly?",
    options: [
      "It forbids inspection with Go/No-Go functional gauges",
      "It grants 'bonus tolerance' as the actual manufactured hole/pin departs from its tightest material condition, lowering scrap without compromising worst-case bolt assembly clearance",
      "It eliminates surface roughness requirements across threads",
      "It guarantees zero thermal expansion at 600°C",
    ],
    correctIndex: 1,
    explanation:
      "Specifying MMC enables bonus tolerance equal to the departure from maximum material size, accurately modeling physical assembly clearance with functional gauges while reducing unnecessary manufacturing rejections.",
    tags: ["mechanical-engineering", "gdt", "cad", "manufacturing"],
  },
  {
    id: "mcq-eng-03",
    roleCategory: "core_engineering",
    subRole: "electrical_safety",
    difficulty: "easy",
    category: "situational",
    scenario:
      "Before opening a 415V motor control panel for preventive maintenance in an industrial plant, which OSHA / IS electrical safety sequence is mandatory?",
    options: [
      "Wrap warning tape on the floor while leaving the main breaker energized",
      "Isolate supply, apply personal Lockout/Tagout (LOTO) padlock + tag, then verify zero voltage using a calibrated Live-Dead-Live tester before touching conductors",
      "Only turn off the PLC software toggle from the HMI touchscreen",
      "Ask a colleague verbally to stand near the breaker room",
    ],
    correctIndex: 1,
    explanation:
      "Software/control switches never guarantee physical isolation. Proper Lockout/Tagout (LOTO) plus Live-Dead-Live voltage verification prevents lethal arc-flash and unexpected re-energization incidents.",
    tags: ["electrical-engineering", "loto", "plant-safety", "maintenance"],
  },
  {
    id: "mcq-eng-04",
    roleCategory: "core_engineering",
    subRole: "mechanical_thermal",
    difficulty: "hard",
    category: "technical",
    scenario:
      "In an industrial power factor audit, a factory runs inductive motor loads at 0.72 lagging power factor (PF) incurring utility kVA demand penalties. Installing properly sized capacitor banks raises PF to 0.96 lagging. What is the immediate engineering benefit?",
    options: [
      "Total mechanical shaft horsepower drops 25%",
      "Reactive power (kVAR) drawn from the utility falls, reducing line current, I²R transformer/cable losses, voltage drop, and kVA demand charges",
      "AC grid frequency shifts from 50 Hz to 100 Hz",
      "Induction motors switch automatically to DC excitation",
    ],
    correctIndex: 1,
    explanation:
      "Capacitors supply leading reactive current locally near the motor load, shrinking apparent current (kVA = kW / PF) flowing through feeders and transformers—cutting I²R copper losses and eliminating utility low-PF penalties.",
    tags: ["power-factor", "electrical-engineering", "energy-efficiency"],
  },

  // =========================================================================
  // MARKETING & GROWTH
  // =========================================================================
  {
    id: "mcq-mkt-01",
    roleCategory: "marketing_growth",
    subRole: "performance",
    difficulty: "medium",
    category: "technical",
    scenario:
      "A SaaS product has an Average Revenue Per User (ARPU) of $40/month, Gross Margin 75%, and Monthly Logo Churn 5% (Average Lifetime = 20 months). If paid acquisition CAC rises to $550, what is the LTV:CAC ratio and financial verdict?",
    options: [
      "LTV is $600 ($40 * 75% * 20), giving an unhealthy 1.09:1 LTV:CAC ratio that barely breaks even after 18+ months payback",
      "LTV is $2,400 giving a 4.4:1 healthy ratio",
      "LTV is $40 giving 0.07:1",
      "CAC has no impact as long as top-of-funnel impressions increase",
    ],
    correctIndex: 0,
    explanation:
      "Gross-Margin LTV = $40 * 0.75 * (1 / 0.05) = $600. With CAC = $550, LTV:CAC is 1.09:1 (well below the healthy >=3:1 SaaS benchmark), meaning paid scaling destroys cash efficiency unless churn falls or CAC decreases.",
    tags: ["ltv-cac", "growth-marketing", "saas-metrics", "unit-economics"],
  },
  {
    id: "mcq-mkt-02",
    roleCategory: "marketing_growth",
    subRole: "seo_geo",
    difficulty: "medium",
    category: "technical",
    scenario:
      "To earn direct citations in both Google Featured Snippets and AI Answer Engines (GEO/AEO like ChatGPT Search & Perplexity), which page content architecture outperforms long keyword-stuffed intros?",
    options: [
      "Hiding white text keywords at the bottom of the footer",
      "Structuring question-shaped H2/H3 headings followed immediately by crisp 40–65 word factual answers, comparison tables, verified FAQPage JSON-LD, and llms.txt discovery",
      "Publishing one 5,000-word unbroken paragraph with zero subheadings",
      "Blocking all search bots except social crawlers in robots.txt",
    ],
    correctIndex: 1,
    explanation:
      "Both search featured snippets and LLM retrieval pipelines extract concise, unambiguous self-contained passages, HTML tables, and valid Schema.org JSON-LD rather than bloated fluff.",
    tags: ["seo", "geo", "aeo", "content-strategy"],
  },
  {
    id: "mcq-mkt-03",
    roleCategory: "marketing_growth",
    subRole: "paid_social",
    difficulty: "easy",
    category: "situational",
    scenario:
      "Your Meta Ads campaign performed at 3.2x ROAS for 6 weeks, then Ad Frequency jumped from 1.9 to 5.4 and CTR dropped by half while CPC doubled. What caused the drop and what fixes it?",
    options: [
      "Creative Fatigue; introduce fresh ad hooks/UGC angles or broaden audience signals rather than endlessly raising bid caps",
      "The company logo needs a darker hex shade",
      "Pause tracking pixels permanently so CPC resets to zero",
      "Run the exact same static image at 5x higher daily budget",
    ],
    correctIndex: 0,
    explanation:
      "Rising frequency alongside falling CTR and spiking CPM/CPC indicates the target audience has seen the same creative too often. Rotating 3–4 new creative angles restores auction relevance and lowers CPA.",
    tags: ["meta-ads", "roas", "creative-fatigue", "performance-marketing"],
  },

  // =========================================================================
  // SALES & B2B BUSINESS DEVELOPMENT
  // =========================================================================
  {
    id: "mcq-sales-01",
    roleCategory: "sales_bizdev",
    subRole: "enterprise_sales",
    difficulty: "medium",
    category: "situational",
    scenario:
      "An enterprise prospect says 'Looks cool, just email me a pricing PDF and I'll take it to my team.' In MEDDPICC discovery, what is the best response?",
    options: [
      "Immediately send a 40% discounted PDF quote with no follow-up question",
      "Politely ask what specific business problem or KPI target the team is solving, who signs off on budget (Economic Buyer), and schedule a brief 15-minute alignment call",
      "Tell them pricing is confidential until they sign an NDA first",
      "Stop contacting the account altogether",
    ],
    correctIndex: 1,
    explanation:
      "Sending blind pricing turns the deal into a price-only commodity and leaves your champion without business justification. Qualifying Pain, Metrics, and Decision Process uncovers real urgency and protects deal velocity.",
    tags: ["meddpicc", "b2b-sales", "discovery", "enterprise"],
  },
  {
    id: "mcq-sales-02",
    roleCategory: "sales_bizdev",
    subRole: "account_management",
    difficulty: "hard",
    category: "technical",
    scenario:
      "A SaaS business ends the year with $1.0M Starting ARR, $150k Expansion ARR from existing accounts, $50k Contraction/Downgrades, $100k Logo Churn, and $300k New Business ARR. What is Net Revenue Retention (NRR)?",
    options: [
      "100% (($1.0M + $150k - $50k - $100k) / $1.0M)",
      "130% because New Business ARR is included inside NRR",
      "85% because Expansion is ignored",
      "115% because Churn is excluded from NRR",
    ],
    correctIndex: 0,
    explanation:
      "NRR measures revenue retained and grown strictly from the existing customer cohort (excluding new logos): (Starting ARR + Expansion - Contraction - Churn) / Starting ARR = ($1,000k + $150k - $50k - $100k) / $1,000k = 100%.",
    tags: ["nrr", "saas-sales", "retention", "account-management"],
  },
  {
    id: "mcq-sales-03",
    roleCategory: "sales_bizdev",
    subRole: "outbound_sdr",
    difficulty: "easy",
    category: "technical",
    scenario:
      "Which cold outbound email opener gets the highest executive reply rate from VPs and Founders?",
    options: [
      "A 500-word company history starting with 'Hope this email finds you well'",
      "A 3-sentence personalized trigger noting an observable company priority (e.g., new hiring push or product launch), the bottleneck it creates, and a low-friction question",
      "Sending five attachments including a 40-slide pitch deck in Email #1",
      "Putting 'RE: Urgent Invoice' in the subject line to trick opens",
    ],
    correctIndex: 1,
    explanation:
      "Concise, trigger-backed relevance (why you, why now, low-friction CTA) respects executive time and earns trust, whereas deceptive subjects or generic walls of text kill domain reputation.",
    tags: ["cold-outbound", "sdr", "prospecting", "b2b"],
  },

  // =========================================================================
  // HUMAN RESOURCES & PEOPLE OPERATIONS
  // =========================================================================
  {
    id: "mcq-hr-01",
    roleCategory: "hr_people",
    subRole: "talent_acquisition",
    difficulty: "medium",
    category: "technical",
    scenario:
      "Hiring managers across three teams complain that recent hires perform inconsistently despite passing 'gut-feel' chats. Which interview process upgrade has the highest research-backed validity?",
    options: [
      "Letting each interviewer improvise totally unrelated brainteaser questions",
      "Structured competency interviews using standardized behavioral rubrics (1–5 anchored scores) with independent feedback logged before panel debriefs",
      "Extending casual coffee chats from 15 minutes to 2 hours",
      "Selecting candidates solely based on alma mater prestige",
    ],
    correctIndex: 1,
    explanation:
      "Structured interviews with behaviorally anchored rating scales and independent pre-debrief scoring sharply reduce halo/similarity bias and double predictive validity for actual job performance.",
    tags: ["structured-interviewing", "talent-acquisition", "hrbp", "deib"],
  },
  {
    id: "mcq-hr-02",
    roleCategory: "hr_people",
    subRole: "people_analytics",
    difficulty: "hard",
    category: "situational",
    scenario:
      "Your HR dashboard shows 45% of voluntary attrition occurs within the first 90 days in one fast-growing operations department, while 12-month tenure employees rarely leave. What is the most targeted intervention?",
    options: [
      "Increase annual executive bonuses for 5-year veterans",
      "Audit job-preview accuracy during hiring, fix Day 1–30 manager onboarding check-ins, and review initial training support in that department",
      "Freeze all external recruitment across the entire company",
      "Stop running exit interviews for employees under 1 year",
    ],
    correctIndex: 1,
    explanation:
      "Early-90-day churn spikes almost always trace to expectation mismatches in recruiting (realistic job preview gaps) or broken first-month manager onboarding/tool provisioning in that specific org.",
    tags: ["people-analytics", "attrition", "onboarding", "hr-ops"],
  },
  {
    id: "mcq-hr-03",
    roleCategory: "hr_people",
    subRole: "employee_relations",
    difficulty: "easy",
    category: "situational",
    scenario:
      "An employee raises a formal workplace harassment complaint verbally to HR and asks to 'keep it informal off the record' due to fear of retaliation. What must an HR Business Partner do?",
    options: [
      "Promise zero action and delete meeting notes immediately",
      "Document objectively, explain statutory anti-retaliation protections and mandatory inquiry duties (POSH / workplace policy), and escalate confidentially through the designated committee",
      "Discuss the complaint casually with the accused manager's peers",
      "Ask the complainant to find a transfer before speaking again",
    ],
    correctIndex: 1,
    explanation:
      "Organizations bear a legal duty of care to investigate credible harassment complaints impartially while enforcing strict non-retaliation and need-to-know confidentiality.",
    tags: ["employee-relations", "posh", "compliance", "hr"],
  },

  // =========================================================================
  // OPERATIONS & SUPPLY CHAIN
  // =========================================================================
  {
    id: "mcq-ops-01",
    roleCategory: "operations_supply_chain",
    subRole: "supply_chain",
    difficulty: "medium",
    category: "technical",
    scenario:
      "Retail consumer demand varies by only +/-5%, yet upstream factory production orders swing wildly by +/-40% every quarter. What phenomenon is occurring and what mitigates it?",
    options: [
      "The Bullwhip Effect; mitigate by sharing real-time POS demand upstream, shortening batch lead times, and eliminating panic price promotions",
      "Six Sigma perfection; increase batch order sizes 10x",
      "Safety stock evaporation; cancel all supplier SLAs",
      "Just-In-Time failure; switch exclusively to air freight",
    ],
    correctIndex: 0,
    explanation:
      "The Bullwhip Effect amplifies small retail demand noise up multi-echelon supply chains due to batch ordering, distorted forecasts, and long lead times. Point-of-sale data visibility and smaller frequent replenishment dampen oscillation.",
    tags: ["bullwhip-effect", "supply-chain", "inventory", "forecasting"],
  },
  {
    id: "mcq-ops-02",
    roleCategory: "operations_supply_chain",
    subRole: "lean_six_sigma",
    difficulty: "easy",
    category: "technical",
    scenario:
      "In a Six Sigma DMAIC project targeting late warehouse dispatches, what is the correct chronological order of the 5 methodology phases?",
    options: [
      "Design, Monitor, Act, Inspect, Close",
      "Define, Measure, Analyze, Improve, Control",
      "Diagnose, Manufacture, Audit, Iterate, Cut",
      "Deliver, Measure, Approve, Implement, Cancel",
    ],
    correctIndex: 1,
    explanation:
      "DMAIC (Define -> Measure -> Analyze -> Improve -> Control) ensures teams quantify baseline variation and root causes statistically before deploying permanent SOP controls.",
    tags: ["six-sigma", "dmaic", "operations", "process-improvement"],
  },
  {
    id: "mcq-ops-03",
    roleCategory: "operations_supply_chain",
    subRole: "procurement",
    difficulty: "hard",
    category: "situational",
    scenario:
      "Your single-source packaging supplier faces a port strike causing 14-day delivery delays that threaten a 99% SLA customer penalty. What strategic action balances short-term recovery and long-term resilience?",
    options: [
      "Wait passively until the strike resolves",
      "Activate pre-qualified secondary/local vendor split volume immediately via expedited routing, and institute a mandatory 70/30 dual-sourcing policy with safety stock buffers for Tier-1 SKUs",
      "Blame the customer's forecasting team on an SLA call",
      "Ship orders without protective packaging to hit dispatch clocks",
    ],
    correctIndex: 1,
    explanation:
      "Contingency fulfillment preserves SLA penalties immediately, while structural dual-sourcing (e.g., 70/30 split across geographies) eliminates future single-point-of-failure supply risk.",
    tags: ["procurement", "sla", "risk-mitigation", "logistics"],
  },

  // =========================================================================
  // UI/UX DESIGN & ACCESSIBILITY
  // =========================================================================
  {
    id: "mcq-ux-01",
    roleCategory: "design_ux",
    subRole: "accessibility",
    difficulty: "easy",
    category: "technical",
    scenario:
      "To satisfy WCAG 2.2 AA accessibility compliance, what is the minimum color contrast ratio required for normal body text (under 18pt) against its background?",
    options: [
      "1.5:1",
      "4.5:1 (and 3:1 for large text >= 18pt / 14pt bold or UI icons)",
      "10:1 strictly for all decorative gradients",
      "Contrast ratios do not apply to Light Mode",
    ],
    correctIndex: 1,
    explanation:
      "WCAG 2.2 AA mandates at least 4.5:1 contrast for normal body copy and 3:1 for large headings and interactive UI components so users with low vision or color deficiency can read clearly in all lighting conditions.",
    tags: ["wcag", "accessibility", "ui-design", "contrast"],
  },
  {
    id: "mcq-ux-02",
    roleCategory: "design_ux",
    subRole: "ux_research",
    difficulty: "medium",
    category: "situational",
    scenario:
      "In usability testing of a redesigned checkout flow with 6 users, 5 users click a decorative 'Save Cart' badge thinking it applies a promo code, failing to complete payment. A stakeholder says 'It looks sleek; 6 users isn't statistically big enough.' What should the Product Designer explain?",
    options: [
      "Qualitative usability testing follows Nielsen's heuristic (5–8 users typically uncover ~85% of major mental-model flaws); fix the misleading visual affordance immediately and re-test",
      "Run a 10,000-person survey instead without changing the button",
      "Leave the broken UI untouched for 6 months",
      "Blame the test participants for failing to read tooltips",
    ],
    correctIndex: 0,
    explanation:
      "Observing 5 of 6 users fail on the exact same signifier reveals a severe usability/affordance bug, not statistical noise—qualitative usability diagnostics expose broken mental models rapidly at small N.",
    tags: ["usability-testing", "ux-research", "affordance", "product-design"],
  },
  {
    id: "mcq-ux-03",
    roleCategory: "design_ux",
    subRole: "design_systems",
    difficulty: "medium",
    category: "technical",
    scenario:
      "Why do scalable multi-theme Design Systems (supporting Light Mode and Dark Mode seamlessly) bind UI components to Semantic Tokens (e.g., `bg-surface`, `text-primary`) instead of raw hex primitives (e.g., `#FFFFFF`, `#0F172A`)?",
    options: [
      "Semantic tokens automatically translate copy into Spanish",
      "Components adapt instantaneously across themes, high-contrast modes, and brand refreshes via central token mapping without editing every screen",
      "Hex codes cannot be rendered in Figma or CSS",
      "Semantic tokens disable responsive breakpoints",
    ],
    correctIndex: 1,
    explanation:
      "Separating semantic intent (`bg-surface`, `border-subtle`) from theme-specific primitive values prevents hardcoded Light/Dark contrast bugs and halves design-to-engineering handoff drift.",
    tags: ["design-systems", "design-tokens", "figma", "theming"],
  },

  // =========================================================================
  // LEGAL & CORPORATE COMPLIANCE
  // =========================================================================
  {
    id: "mcq-law-01",
    roleCategory: "legal_compliance",
    subRole: "contracts",
    difficulty: "hard",
    category: "technical",
    scenario:
      "While redlining an enterprise SaaS Master Services Agreement (MSA), the customer's counsel asks for an 'unlimited liability cap on all breaches, including minor SLA outages' on a $25,000/year contract. What is standard balanced commercial counsel?",
    options: [
      "Accept unlimited liability across every breach immediately",
      "Maintain a general liability cap tied to 12 months of Fees Paid (excluding consequential damages), while negotiating narrower carve-outs/super-caps only for IP infringement, confidentiality breaches, or gross negligence",
      "Delete the entire Limitation of Liability clause",
      "Demand a $100M minimum liability payment from the customer",
    ],
    correctIndex: 1,
    explanation:
      "Uncapped liability for routine breaches creates existential enterprise risk disproportionate to contract value. Standard commercial risk allocation keeps a 12-month fee cap for general claims plus bounded super-caps for IP/data confidentiality.",
    tags: ["contract-law", "msa", "indemnity", "corporate-counsel"],
  },
  {
    id: "mcq-law-02",
    roleCategory: "legal_compliance",
    subRole: "data_privacy",
    difficulty: "medium",
    category: "technical",
    scenario:
      "Under GDPR (EU) and India's DPDP Act frameworks, when an HR SaaS platform processes employee payroll data solely on the employer's documented instructions, which legal role does the SaaS vendor hold?",
    options: [
      "Data Fiduciary / Data Controller",
      "Data Processor acting on behalf of the Employer (Data Controller/Fiduciary), governed by a Data Processing Addendum (DPA)",
      "Supervisory Regulatory Authority",
      "Statutory Tax Tribunal",
    ],
    correctIndex: 1,
    explanation:
      "The employer determines the purposes and means of processing (Controller/Fiduciary), whereas the SaaS provider handles data strictly on instruction (Processor) subject to contractual security, sub-processor, and breach-notification duties under a DPA.",
    tags: ["gdpr", "dpdp", "data-privacy", "compliance"],
  },
  {
    id: "mcq-law-03",
    roleCategory: "legal_compliance",
    subRole: "corporate_governance",
    difficulty: "easy",
    category: "situational",
    scenario:
      "During legal due diligence prior to acquiring a software company, you discover core backend code was written by early freelancers with zero signed IP Assignment Agreements. What risk does this create?",
    options: [
      "Faster deployment pipelines",
      "Break in the Chain of Title: contractors may retain legal copyright ownership unless written IP assignment deeds are executed prior to closing",
      "Automatic reduction in corporate income tax",
      "Higher valuation multiple from acquirers",
    ],
    correctIndex: 1,
    explanation:
      "Under copyright statutes, independent contractors typically own works they create unless a written 'work-made-for-hire' or explicit IP Assignment Agreement exists. Resolving confirmatory IP assignments is a mandatory condition precedent in M&A.",
    tags: ["due-diligence", "intellectual-property", "ma", "corporate-law"],
  },

  // =========================================================================
  // EDUCATION, TEACHING & INSTRUCTIONAL DESIGN
  // =========================================================================
  {
    id: "mcq-edu-01",
    roleCategory: "education_teaching",
    subRole: "pedagogy",
    difficulty: "easy",
    category: "technical",
    scenario:
      "In Bloom's Revised Taxonomy, a teacher upgrades an exam prompt from 'Define osmosis' to 'Design a controlled potato-strip experiment testing how salinity alters osmotic mass transfer and interpret the data curve.' Which higher-order cognitive level is targeted?",
    options: [
      "Remembering",
      "Creating & Evaluating (higher-order experimental synthesis)",
      "Rote Memorization",
      "Passive Attendance",
    ],
    correctIndex: 1,
    explanation:
      "Designing an experiment and interpreting empirical evidence engages Analyzing, Evaluating, and Creating at the top of Bloom's taxonomy, driving far deeper transfer than factual recall alone.",
    tags: ["blooms-taxonomy", "pedagogy", "curriculum-design", "teaching"],
  },
  {
    id: "mcq-edu-02",
    roleCategory: "education_teaching",
    subRole: "assessment",
    difficulty: "medium",
    category: "situational",
    scenario:
      "Mid-unit exit tickets show 60% of a 40-student class still conflates linear vs quadratic slope growth right before Friday's summative unit exam. What should an effective educator do next?",
    options: [
      "Ignore the exit tickets and proceed blindly to the next chapter",
      "Run targeted small-group reteach stations / visual scaffolding for the 60% while providing extension enrichment problems to the 40% who mastered the skill (Differentiated Instruction)",
      "Give everyone failing grades immediately as motivation",
      "Cancel all future classroom quizzes",
    ],
    correctIndex: 1,
    explanation:
      "Formative assessment only adds value when it informs instruction before high-stakes summative grading. Differentiated grouping closes misconceptions quickly without stalling advanced learners.",
    tags: ["formative-assessment", "differentiated-instruction", "classroom"],
  },
  {
    id: "mcq-edu-03",
    roleCategory: "education_teaching",
    subRole: "instructional_design",
    difficulty: "medium",
    category: "technical",
    scenario:
      "When designing a self-paced corporate or university module using Backwards Design (Wiggins & McTighe), what step comes FIRST before picking slides or lecture videos?",
    options: [
      "Selecting animated slide transitions",
      "Identifying desired measurable learning outcomes and acceptable evidence of mastery, then aligning instructional activities to them",
      "Ordering textbooks in bulk",
      "Recording 3-hour uninterrupted monologues",
    ],
    correctIndex: 1,
    explanation:
      "Backward Design starts with the end competencies students must demonstrate, establishes valid assessments/rubrics next, and finally builds focused lessons aligned strictly to those assessments.",
    tags: ["backward-design", "curriculum", "edtech", "instructional-design"],
  },

  // =========================================================================
  // CONSULTING & CIVIL SERVICES (ADDITIONAL SCENARIOS)
  // =========================================================================
  {
    id: "mcq-consult-02",
    roleCategory: "business_consulting",
    subRole: "profitability",
    difficulty: "medium",
    category: "technical",
    scenario:
      "A national retail chain reports 12% revenue growth YoY, yet net profit fell 18%. Structuring a MECE Profitability Issue Tree, what are the two primary top-level branches you isolate first?",
    options: [
      "Marketing Impressions vs Office Rent",
      "Revenue Drivers (Price * Volume * Product Mix) vs Cost Drivers (Fixed Costs + Variable Cost per Unit)",
      "Competitor Stock Price vs Employee Count",
      "Website Fonts vs Supply Trucks",
    ],
    correctIndex: 1,
    explanation:
      "Profit = Revenue - Costs. A Mutually Exclusive, Collectively Exhaustive (MECE) decomposition isolates Price/Volume/Mix shifts on the revenue branch and Fixed vs Variable COGS/SG&A inflation on the cost branch cleanly.",
    tags: ["mece", "profitability", "management-consulting", "case-interview"],
  },
  {
    id: "mcq-consult-03",
    roleCategory: "business_consulting",
    subRole: "communication",
    difficulty: "easy",
    category: "technical",
    scenario:
      "When delivering strategic recommendations to a Fortune 500 CEO using Minto's Pyramid Principle, how should your executive presentation open?",
    options: [
      "Walk through 25 raw appendix spreadsheets first before stating any conclusion on Slide 28",
      "Lead immediately with the governing answer/recommendation on Slide 1 ('Situation -> Complication -> Answer'), supported underneath by 3 MECE quantified pillars",
      "Hide quantitative impact metrics until Q&A",
      "Read every methodology footnote verbatim for 15 minutes",
    ],
    correctIndex: 1,
    explanation:
      "Executives absorb 'Answer-First' deductive logic (BLUF / Pyramid Principle) fastest: state the clear decision and expected ROI upfront, then drill down only where leadership probes.",
    tags: ["pyramid-principle", "executive-communication", "consulting"],
  },
  {
    id: "mcq-govt-02",
    roleCategory: "civil_services",
    subRole: "economics_policy",
    difficulty: "medium",
    category: "technical",
    scenario:
      "If a central bank observes persistent demand-pull core inflation well above target band alongside an overheating credit cycle, which monetary policy combination directly cools aggregate demand?",
    options: [
      "Cutting benchmark policy repo rates near zero and injecting quantitative easing",
      "Raising the policy repo rate and tightening liquidity absorption (standing deposit / CRR) to raise borrowing costs",
      "Printing unbacked currency notes to pay retail subsidies",
      "Eliminating statutory bank reserve ratios completely",
    ],
    correctIndex: 1,
    explanation:
      "Contractionary monetary tightening—hiking the policy repo rate and absorbing excess system liquidity—raises commercial lending rates, dampens speculative credit demand, and anchors inflation expectations.",
    tags: ["monetary-policy", "macroeconomics", "rbi", "upsc"],
  },
  {
    id: "mcq-govt-03",
    roleCategory: "civil_services",
    subRole: "governance",
    difficulty: "hard",
    category: "situational",
    scenario:
      "As District Magistrate supervising flood relief compensation, a senior elected representative urges you verbally to prioritize disbursement in one non-affected ward ahead of severely flooded low-lying wards before state inspections. What upholds constitutional civil service ethics?",
    options: [
      "Comply verbally to avoid friction while hiding inspection reports",
      "Politely decline citing objective statutory vulnerability criteria, document transparent damage verification records on file, and prioritize the severely affected wards impartially",
      "Halt relief transfers to all wards indefinitely",
      "Delegate the decision informally to an unverified third party",
    ],
    correctIndex: 1,
    explanation:
      "Impartiality, objectivity, rule of law, and written accountability are foundational civil service values. Grounding prioritization in verified hazard assessments and written minutes protects public welfare and administrative integrity.",
    tags: ["ethics", "upsc", "public-administration", "governance"],
  },
  {
    id: "mcq-pm-05",
    roleCategory: "data_ai",
    subRole: "analytics",
    difficulty: "medium",
    category: "technical",
    scenario:
      "In SQL, why does filtering on a nullable column inside the LEFT JOIN's ON clause produce a completely different row count than putting that exact same filter inside the WHERE clause?",
    options: [
      "Filters in ON run during table join matching (preserving unmatched left-table rows with NULLs), whereas filtering the right table in WHERE removes those NULL-padded rows and converts the query effectively into an INNER JOIN",
      "WHERE executes before FROM, while ON runs after ORDER BY",
      "LEFT JOIN never returns NULL values in any database",
      "SQL treats ON and WHERE identically in all outer joins",
    ],
    correctIndex: 0,
    explanation:
      "This is one of the most common SQL interview traps: placing `right.status = 'paid'` inside WHERE drops every left row where `right.status` is NULL (eliminating unmatched users), whereas placing it inside ON matches only paid right rows while retaining all left rows.",
    tags: ["sql", "joins", "data-analytics", "databases"],
  },
];
