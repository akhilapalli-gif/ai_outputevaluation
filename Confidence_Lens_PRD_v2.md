**PRODUCT REQUIREMENTS DOCUMENT**

**Confidence Lens**

*Stakes-aware annotation layer for Claude --- replacing blanket hedging
with selective, earned friction*

  ------------------ ----------------------------------------------------
  **Project**        Confidence Lens

  **Product Area**   Claude Core Experience · Trust & Calibration

  **Team**           TBD --- pending stakeholder alignment

  **Contributors**   Product · ML Research · Design · Data · Growth

  **Status**         In Review

  **Launching On**   TBD --- see Launch Readiness section

  **Resources**      JIRA · Figma · Research survey data (Q7, Q14, Q16,
                     Q23, Q27)
  ------------------ ----------------------------------------------------

  -----------------------------------------------------------------------
  **STATUS: In Review**

  -----------------------------------------------------------------------

> **1. Problem Definition**

**What is the problem?** Claude currently appends blanket uncertainty
disclaimers (\'I might be wrong --- please verify this\') to every
substantive response. User research shows 75% of respondents already
ignore these warnings entirely (Q16). The disclaimers have become banner
blindness: present everywhere, trusted nowhere. Simultaneously,
high-stakes users have no signal about which specific parts of a
response actually warrant scrutiny --- they either over-trust polished
outputs or manually verify everything, both of which are costly.

**Who is facing it?** Three overlapping segments: (1) high-stakes
professionals --- engineers shipping production code, analysts
presenting to clients, candidates in interviews --- who need selective
verification signals, not noise; (2) casual users who over-trust
polished responses (Q14 research finding: polish artificially inflates
perceived accuracy); and (3) power users (31% of respondents,
familiarity 4--5) who find any always-on annotation to be friction.

**Business value.** Unlocks high-stakes use cases Claude currently loses
to manual verification workflows. Creates a meaningful Pro/Max upsell
hook. Reduces trust erosion from hallucinations --- users who catch
errors early attribute them to the Lens, not to Claude. Positions
Anthropic as the only AI assistant with earned trust scaffolding versus
generic confidence claims.

**How users benefit.** High-stakes users get 2--3 specific flags per
response instead of one global \'I might be wrong.\' They can verify the
right things in one click rather than auditing the whole response.
Beginners get protection against the Q14 over-trust effect. Power users
can hide Lens entirely with a single shortcut.

**Why now?** Competitors are shipping \'accuracy\' features. Anthropic
has research-backed data to do this correctly before the market
commoditises on numeric trust scores --- the wrong solution. Q16 and Q27
survey data already signals active trust erosion. The Growth team\'s
high-stakes domain thesis (coding, research, career-prep) needs a trust
layer to convert occasional users into habitual ones. The window to
intervene before measurable churn is quarters, not years.

> **2. Goals**

**North Star Metric**

+-----------------------------------------------------------------------+
| **Stakes-Calibrated Action Rate**                                     |
|                                                                       |
| \% of high-stakes outputs where the user takes a meaningful action on |
| a Lens marker --- verifies a flagged claim, edits flagged content,    |
| asks a follow-up, OR explicitly dismisses with a reason. Target:      |
| \>40% within 90 days of GA. This metric counts calibrated dismissal   |
| as a win, not just verification --- the goal is calibration, not      |
| paranoia.                                                             |
+-----------------------------------------------------------------------+

**Leading Indicators**

  ------------------------------------------------------------------------
  **Metric**               **Direction /      **Why It Matters**
                           Target**           
  ------------------------ ------------------ ----------------------------
  Marker engagement rate   \> 55% of          Measures whether users
  (hover/expand any marker high-stakes        notice flags at all ---
  per session)             sessions           prerequisite for calibration

  Stakes pill correction   Decreasing         Cleanest signal that the
  rate                     week-over-week     classifier is improving over
                                              time

  \"Why these?\"           \> 25% of          Direct measure of demand for
  click-through            expanded-Lens      reasoning legibility, not
                           sessions           just flags

  Verify-action completion \> 60% of          Separates genuine
  (search / snippet run to initiated verify   verification from idle
  conclusion)              actions            clicking

  Average session depth on +15% vs. baseline  Proxy for users bringing
  high-stakes domains      within 60 days     higher-stakes work to Claude
                                              because they trust the
                                              workflow
  ------------------------------------------------------------------------

**Guardrail Metrics (Must Not Regress)**

  -----------------------------------------------------------------------
  **Guardrail**                            **Threshold**
  ---------------------------------------- ------------------------------
  Median response read-time increase       \< 15%

  Thumbs-down rate: Lens-flagged vs.       No statistically significant
  unflagged responses                      increase

  Power-user opt-out rate (familiarity     \< 10%
  4--5, 7-day no re-enable)                

  Stakes false-positive rate               \< 15%
  (high-flagged, user corrects to low)     

  Free-text negative feedback:             Manual review weekly; zero MoM
  \"annoying,\" \"too much,\"              increase
  \"cluttered\"                            
  -----------------------------------------------------------------------

**Counter-Metric**

**Calibration Drift Score.** For a sample of opted-in users: same
prompts, Lens vs. no-Lens (blind A/B). Did Lens-using users catch more
real errors and generate fewer false alarms than control? This is the
only metric that directly measures whether the feature achieves its
stated purpose --- improving human calibration, not just engagement.

> **3. Non-Goals**

-   Not a numeric trust score. No single confidence number is surfaced.
    Research explicitly flags this as the wrong direction; numbers
    invite the same banner blindness.

-   Not a fact-checking service. Lens flags claims worth verifying ---
    it does not verify them. Verification tooling (web search, code
    runner) is a separate capability called from within the Lens.

-   Not a citation or provenance system. Sourcing is a separate product
    surface; Lens is about intra-response uncertainty, not origin.

-   Not always-on for free tier. Free tier receives a lightweight
    variant (stakes pill + verify markers only). Full Lens ---
    assumptions, gaps, contradiction tracking --- is Pro/Max in v1.

-   Not a Calibration Coach (Direction C) in v1. Direction C ---
    teaching users to evaluate AI outputs over time --- is a validated
    fast-follow, explicitly not in scope for this spec.

-   Not a cross-session memory feature. Scope is limited to the current
    conversation. No longitudinal user modelling in v1.

-   Not a replacement for domain expert review. Lens is calibration
    scaffolding, not a substitute for professional judgement in legal,
    medical, or financial contexts.

> **4. Validation of the Problem**

**Survey Data**

  -----------------------------------------------------------------------
  **Question**        **Finding**               **Design Implication**
  ------------------- ------------------------- -------------------------
  Q16: Do you act on  75% of respondents ignore Blanket hedging has
  uncertainty         blanket \'I might be      already failed ---
  disclaimers?        wrong\' warnings          selective flagging is the
                                                only viable alternative

  Q27 (free-text):    #1 response: \'reducing   Verification must be one
  Biggest unmet need? cognitive load / ease of  click, not a tab-switch
                      verification missing\'    workflow

  Q23: Desired        Tied #1: \'Highlights     Both are distinct user
  features (1--5      claims worth verifying\'  needs --- must be
  scale)              (3.96/5) AND \'Shows      separate marker types,
                      what\'s missing\'         not merged
                      (3.96/5)                  

  Q7: Verification    High-stakes avg 4.1/5;    Mode-aware defaults:
  intent by stakes    low-stakes avg 3.1/5      auto-expand on high, hide
                                                on low

  Q14: Trust vs.      Polished responses rated  Overconfidence banner
  response polish     more trustworthy even     needed to explicitly name
                      when content is identical this bias
  -----------------------------------------------------------------------

**User Research Anecdotes**

-   Pranay (senior engineer persona): \'The level of scrutiny I give an
    output is very tied to the blast radius. If it\'s going to
    production, I read every line. If it\'s a draft, I skim.\' ---
    Stakes must be the user\'s correctable classification, not a system
    verdict.

-   Kashyap (rapid-iteration persona): \'If it flagged tradeoffs
    explicitly, I\'d feel a lot more comfortable shipping it. Right now
    I just hope I caught everything.\' --- Direct justification for the
    verify-worthy marker and the commit intercept.

-   Akash (power-user persona): \'If I see the same warning on every
    response it becomes wallpaper. I just don\'t see it anymore.\' ---
    Hard ceiling of 3 markers; no exceptions. Scarcity is not a UX
    choice, it is the structural defence against the feature\'s own
    decay.

**Competitive Landscape**

  ------------------------------------------------------------------------
  **Competitor          **Weakness**             **Lens Differentiation**
  Approach**                                     
  --------------------- ------------------------ -------------------------
  Numeric confidence    Single number invites    Claim-level, not
  scores (e.g.          same banner blindness;   response-level;
  Perplexity citations  no reasoning legibility  why-flagged is one click
  bar)                                           

  Inline citation links Provenance ≠ accuracy;   Lens flags uncertainty
                        cited sources can also   independent of source
                        be wrong                 availability

  Generic \'please      75% already ignore it    Selective, stakes-aware,
  verify\' footer text  (Q16)                    with direct verification
                                                 action

  No uncertainty        Over-trust for           Actively counters the
  surfacing (GPT-4      high-stakes outputs; Q14 polish effect with
  default mode)         polish effect amplified  overconfidence banner
  ------------------------------------------------------------------------

> **5. Understanding the Target Audience**

**User Segments**

  -------------------------------------------------------------------------
  **Segment**         **Size          **Key Behaviour**     **Lens
                      Estimate**                            Default**
  ------------------- --------------- --------------------- ---------------
  High-stakes         \~35% of active Paste Claude output   Auto-expanded
  professionals       sessions by     directly into real    Lens panel
  (engineers,         volume, \~60%   work; verify          
  analysts,           by revenue      selectively when      
  candidates)                         prompted              

  Power users         \~31% of        Self-classify stakes; Lens on, ⌘⇧L
  (familiarity 4--5)  respondents     find any annotation   available from
                                      friction if always-on frame one

  Casual / beginner   \~34% of        Over-trust polish;    Stakes-aware
  users               sessions by     low independent       default
                      volume          verification rate     protects them
                                                            without
                                                            friction on
                                                            low-stakes
                                                            prompts

  Enterprise teams    Not sized for   Downstream            Flagged for
  (v2 scope)          v1              consequence of one    Direction C
                                      bad claim;            Calibration
                                      calibration is a      Coach
                                      team-level risk       fast-follow
  -------------------------------------------------------------------------

**Key Personas**

**Kashyap --- Rapid-iteration engineer**

-   Building FastAPI + React for a client demo due Monday.

-   Pastes Claude code directly; discovers CORS bug in front of client.

-   Unmet need: \'If it flagged tradeoffs explicitly, I\'d feel
    comfortable shipping it.\'

-   Journey: Prompt → receive response → copy immediately → bug surfaces
    in demo.

-   Lens impact: CORS wildcard flagged at receive; commit intercept at
    copy; one-click fix applied.

**Pranay --- Senior engineer / blast-radius thinker**

-   Self-classifies stakes before reading; reads every line for
    production, skims for drafts.

-   Would find always-on annotations friction; needs power-user mode.

-   Unmet need: Stakes classification that matches his mental model, not
    an imposed verdict.

-   Journey: Prompt → correct stakes pill if needed → selectively engage
    Lens → proceed or fix.

**Akash --- Power user / annotation-averse**

-   Familiarity 5; builds complex multi-turn workflows.

-   \'Same warning every response = wallpaper.\' Will disengage if Lens
    is noisy.

-   Unmet need: Escape hatch that works instantly and doesn\'t require
    settings navigation.

-   Journey: Prompt → ⌘⇧L → Lens hidden → responds exactly like Claude
    today.

> **6. Solution**

**What Confidence Lens Does**

Confidence Lens is a **stakes-aware annotation layer** that runs on
every substantive Claude response and does three things: (1) infers the
stakes of the task and shows that inference as a correctable pill, (2)
flags the 2--3 specific claims most worth verifying based on combined
impact and internal uncertainty --- hard ceiling at 3 always, and (3)
surfaces assumptions and known gaps as explicit lightweight markers. No
single trust number. Every marker is clickable with a reasoning trace.

**Key Features**

**Feature 1 --- Stakes Classifier (pre-generation, \~50ms)**

-   Reads the prompt and last 3 conversation turns.

-   Outputs: stakes level (low / medium / high), domain (code, research,
    writing, career-prep, analysis, decision-support, other),
    reversibility (reversible / irreversible).

-   Signals used: explicit cues (\'production\', \'client\',
    \'deadline\'), domain keywords (IAM, dosage, contract clause),
    conversational context, prompt structure.

-   Output is shown as a correctable pill before the response streams
    --- never hidden, never a verdict. User is the authority.

-   Default on uncertainty: medium --- never auto-assigns high without
    classifier confidence.

**Feature 2 --- Claim-Level Confidence Pass (post-generation,
+1.5--3s)**

-   After primary response is drafted, a secondary pass decomposes it
    into atomic claims.

-   Each claim scored on two axes: (a) Internal confidence delta ---
    variance across multiple low-temperature samples; (b) Downstream
    impact --- how much would the user\'s outcome change if this claim
    is wrong? Version numbers, API signatures, named entities score
    highest.

-   Top 2--3 claims by combined score get the 🟡 verify-worthy marker.
    Hard ceiling at 3 --- no exceptions. More flags = ignored flags.

-   Latency is architecturally invisible: primary response streams at
    full speed; Lens fades in after the user has started reading --- no
    layout shift.

**Feature 3 --- Assumption & Gap Extraction**

-   Same secondary pass explicitly asks: \'List assumptions you made
    that the user didn\'t state, and information that would have
    materially improved this answer.\'

-   Becomes 🔵 Assumption markers and ⚪ Missing markers respectively
    --- each capped at 3.

-   Surfaced in the Lens panel below the response, not inline.

**Feature 4 --- User Interaction States**

  ------------------------------------------------------------------------
  **State**          **Lens Behaviour**          **Rationale**
  ------------------ --------------------------- -------------------------
  Low stakes         No Lens panel; tiny icon in Research Q7: low-stakes
  detected           footer on click.            verification avg 3.1/5
                                                 --- no friction on casual
                                                 prompts.

  Medium stakes      Panel collapsed by default; Balance between awareness
                     1-line summary visible.     and load.

  High stakes        Panel auto-expanded with    Research Q7: high-stakes
                     all markers.                avg 4.1/5 --- users
                                                 actively want help.

  User lowers stakes Lens collapses. No          User judgment is
  pill               regeneration.               authoritative.

  User raises stakes Secondary pass reruns with  Decoupled from primary
  pill               aggressive thresholds; same --- fast.
                     response, new markers.      

  User hovers 🟡     Tooltip: 1-line \'why       Earns attention; makes
  marker             flagged\' + Verify action   reasoning legible.
                     (search / snippet /         
                     sources).                   

  \'Address          Follow-up turn generated    Direct path from concern
  verify-worthy      with changes applied; diff  to fix --- closes
  items\' click      highlighted.                Kashyap\'s request.

  Power-user mode    Hides Lens panel and inline Power users must not be
  ⌘⇧L                dots for the session; same  forced into beginner UX.
                     shortcut restores.          

  Non-substantive    Lens does not run.          No latency waste on
  response                                       trivial responses.
  ------------------------------------------------------------------------

**Key Logic**

**Component 1 --- Stakes Classifier**

-   Lightweight model (\~50ms target) separate from main generation.

-   Non-blocking: classifier result appears before first token streams;
    generation is not gated.

-   Output logged as training signal on every user correction.

-   GA gate: classifier must be within one level of user correction ≥90%
    of the time.

**Component 2 --- Secondary Confidence Pass**

-   Self-consistency sampling: response sampled N times at low
    temperature; claim variance measured across samples.

-   Impact scoring: domain-specific weights (code APIs, version numbers,
    named entities, dosages score higher than prose connective tissue).

-   Combined score = confidence delta × downstream impact.

-   Top K claims where K ≤ 3 always --- hard ceiling enforced at scoring
    time, not display time.

**Component 3 --- Feedback Loop**

-   Every user interaction logged: hover, click, verify, dismiss, stakes
    correction, power-mode toggle.

-   Per-user classifier personalisation (session-level initially;
    cross-session with opt-in in v2).

-   Aggregate opt-in signal feeds classifier training pipeline.

-   Calibration feedback toast every 10 sessions: \'2 of 8 flags you
    skipped were real.\' Only mechanism that rebuilds attention to
    markers over time.

**System Diagram**

  -----------------------------------------------------------------------
  **Stage**        **Description**                          **Latency**
  ---------------- ---------------------------------------- -------------
  Stage 1: Stakes  Classifier reads prompt + last 3 turns.  \~50ms
  Classification   Returns stakes level, domain,            
                   reversibility. Non-blocking --- defaults 
                   to medium on uncertainty. Never          
                   auto-assigns high without confidence.    

  Stage 2: Primary Normal Claude response generation.       Baseline
  Generation       Streamed to user immediately. No latency 
                   impact.                                  

  Stage 3:         Claim decomposition + variance scoring + +1.5--3s
  Secondary        assumption/gap extraction. Runs          (invisible)
  Confidence Pass  concurrently with user reading primary   
                   response. Lens panel fades in --- no     
                   layout shift.                            

  Feedback Loop    All user actions logged (verify,         Async
                   dismiss, stakes correction, toggle).     
                   Improves classifier per-user and         
                   (opt-in) globally.                       
  -----------------------------------------------------------------------

**Data Instrumentation**

  -----------------------------------------------------------------------------------------
  **Event**                  **Properties**                     **Metric Tracked**
  -------------------------- ---------------------------------- ---------------------------
  lens_marker_hover          marker_type, claim_id,             Marker engagement rate
                             stakes_level, session_id           

  lens_verify_initiated      action_type                        Verify-action completion
                             (search/snippet/source), marker_id 

  lens_verify_completed      result                             Calibration accuracy
                             (confirmed/refuted/inconclusive)   

  lens_marker_dismissed      reason (user choice from menu)     Stakes-Calibrated Action
                                                                Rate

  lens_stakes_corrected      from_level, to_level,              Stakes pill correction
                             prompt_signals                     rate; classifier training

  lens_why_clicked           marker_id, stakes_level            \'Why these?\'
                                                                click-through

  lens_power_mode_toggled    action (hide/restore),             Power-user opt-out rate
                             session_depth                      

  lens_commit_intercepted    action (fix/copy_anyway/dont_ask), Commit intercept
                             unresolved_count                   effectiveness

  calibration_toast_action   action (view/dismiss/turn_off),    Calibration feedback loop
                             skipped_count, real_bug_count      efficacy
  -----------------------------------------------------------------------------------------

**Edge & Error Case Handling**

  ---------------------------------------------------------------------------
  **Case**           **UI Behaviour**                 **Notes**
  ------------------ -------------------------------- -----------------------
  Conflicting        🟣 Contradiction marker on Turn  Naming the drift is
  outputs (Turn N    N. 1-line: \'In turn M I said X. less damaging than
  contradicts Turn   Here I\'m saying Y because       silently smoothing it
  M)                 \[reason\].\' If can\'t          over.
                     articulate: honest \'I\'m not    
                     sure why my answer changed ---   
                     worth double-checking.\'         

  Incomplete         Full-response banner: \'This     Separate from claim
  reasoning (3+      response has several reasoning   scoring; sourced
  gaps)              gaps. Treat as a draft.\' Plus   directly from model\'s
                     \'Steps I couldn\'t fully reason own reasoning trace.
                     through\' row in Lens panel.     

  Overconfident      Banner: \'This response reads    Direct fix for Q14
  response (uniform  uniformly confident ---          polish-inflates-trust
  high confidence +  sometimes a tell for             finding.
  difficulty signal) hallucination on topics like     
                     this.\'                          

  User lowers        Soft 1-time confirmation: \'You  Avoids both paternalism
  stakes, system     marked this as low-stakes. I     and false friction.
  signal is strongly noticed \'client deck\' in your  
  high               prompt --- was that not          
                     relevant?\' One dismiss, never   
                     asked again that session.        

  Free tier / mobile Lightweight variant: stakes      Latency and screen real
                     pill + verify markers only.      estate constraints;
                     Assumptions/gaps/contradiction = also a clean upgrade
                     Pro/Max.                         hook.

  Secondary pass     Lens panel shows spinner with    Graceful degradation
  exceeds latency    \'Analysing response...\' and    --- primary response is
  budget             fades in when complete. Never    always unblocked.
                     blocks primary response.         

  Classifier         Lens silently omits stakes pill. Lens is enhancement,
  unavailable        Response is shown normally. No   not a blocking
  (service error)    error state shown to user.       dependency.
  ---------------------------------------------------------------------------

**Product Marketing**

-   In-product: first time a Lens panel appears (first high-stakes
    session), a single tooltip says \'Confidence Lens flagged 2 claims
    worth a second look.\' No onboarding tour --- the product explains
    itself in context.

-   Feature announcement: target the \'high-stakes work\' positioning
    --- \'Claude now shows you exactly what to verify, not just that it
    might be wrong.\'

-   Pro upsell: free tier users who trigger the stakes pill see a
    1-line: \'Full Lens (assumptions, gaps, context-checking) is
    available on Pro.\' Shown once per session, not on every response.

> **7. Launch Readiness**

**Key Milestones**

  ------------------------------------------------------------------------
  **Milestone**                  **Owner**          **Target**
  ------------------------------ ------------------ ----------------------
  Wizard-of-Oz stakes            Product + Research Sprint 1 --- before
  classification experiment                         any ML work begins
  (n=100 prompts, 3 PMs, blind                      
  rating)                                           

  Static UI prototype with       Design + Research  Sprint 2
  hand-authored markers (n=20                       
  user sessions)                                    

  Engineering scoping:           ML + Backend Eng   Sprint 2--3
  classifier latency, secondary                     
  pass architecture, streaming                      
  integration                                       

  Logging schema finalised and   Data Eng +         Sprint 3
  instrumented                   Analytics          

  Coding-domain beta behind      Full team          Sprint 5--6
  feature flag (internal +                          
  opt-in power users)                               

  Classifier calibration gate:   ML Research        Gate for GA
  ≥90% within-1-level accuracy                      

  Design complete (all           Design             Sprint 4
  interaction states, mobile,                       
  Pro/free variants)                                

  QA and dogfooding (Anthropic   QA + PM            Sprint 6--7
  employees)                                        

  GA launch                      PM + Growth        TBD --- gated on
                                                    classifier calibration
  ------------------------------------------------------------------------

**Launch Checklist**

-   Support: Is support team briefed on Lens markers, stakes pill, and
    power-mode toggle? Is there a user-facing FAQ?

-   Operations: Is the secondary pass failure mode graceful (never
    blocks primary response)?

-   Privacy: Are verify-action logs anonymised before any training use?
    Is opt-in consent surfaced for aggregate signal?

-   Stakeholders: Growth, ML Research, Legal/Privacy, Customer Support,
    Design System.

-   Feature flag: Lens ships behind flag for staged rollout --- 1% → 10%
    → 50% → 100% over 4 weeks.

-   Kill criterion pre-committed: \<30% marker engagement on high-stakes
    after 60 days of optimisation → flag off, architecture review.

**Experimentation Plan**

-   Pre-build Experiment 1 --- Wizard-of-Oz stakes classification: 100
    real prompts, 3 PMs independently classify. Gate: human agreement
    ≥80%. Below that → classifier premise is invalidated, stop.

-   Pre-build Experiment 2 --- Static UI prototype: 20 users
    (beginner/expert mix). Gate: ≥70% marker comprehension without
    explanation; \<25% immediate opt-out intent.

-   Coding-domain A/B (live): Ship to coding workflows only first.
    Coding has the cleanest verification signal (code runs or it
    doesn\'t). Use learnings to tune before expanding domains.

> **8. Future Iterations**

**Direction C --- Calibration Coach (Fast-follow, not a separate
product)**

Direction C measures whether users are internalising Lens patterns over
time. If a user\'s own edits increasingly match what Lens would have
flagged, that\'s the win condition --- Lens trained the intuition. If
users never catch what Lens catches without Lens running, that\'s a
regression. The pair (Lens + Coach) is the full answer to brief
requirement #2: support human judgment, don\'t replace it.

**V2 Scope**

-   Cross-session classifier personalisation: stakes preferences persist
    across conversations per domain.

-   Domain-specific marker language: code markers read like code-review
    comments; research markers read like footnote prompts. Contextual
    variation is the second structural defence against banner blindness.

-   Enterprise multi-user calibration: team-level aggregate --- \'Your
    team skipped 12 flagged items this week; 3 were real.\'

-   Calibration Coach: periodic blind test on known-flaggable prompts
    without Lens running, to measure user skill development.

**Parked Ideas**

-   Domain expert escalation: \'This claim is outside my reliable
    knowledge --- do you want me to connect you with a verified
    source?\' Parked pending legal/liability review.

-   Confidence API for third-party developers: expose Lens markers as a
    structured output so enterprise apps can build on top. Parked ---
    product-market fit must be demonstrated first.

-   Response-level calibration score: explicitly ruled out in v1
    (generic trust score anti-pattern), but may be worth revisiting with
    different UX if users request it.

> **9. Risks & Mitigations**

  ----------------------------------------------------------------------------------------
  **Risk**                 **Severity**   **Likelihood**   **Mitigation**
  ------------------------ -------------- ---------------- -------------------------------
  Banner blindness on      Critical       High             Three layers: (1) hard ceiling
  markers. 75% already                                     of 3 markers, no exceptions ---
  ignore hedging (Q16).                                    the moment we ship \'4 worth
  Familiarity with 🟡                                      verifying,\' the feature dies;
  markers will decay the                                   (2) domain-specific marker
  same way --- SSL                                         language varies form by context
  warnings, AV software,                                   (v2); (3) calibration feedback
  TSA beeps all started                                    toast every 10 sessions: \'2 of
  useful.                                                  8 flags you skipped were
                                                           real.\'

  Classifier becomes the   Critical       Medium           Ship as correctable, not
  new weak link. If wrong                                  authoritative. Calibration
  \>20% of the time, the                                   target: ≥90% within 1 level of
  feature falsely                                          user correction before GA.
  reassures on risky                                       Below that bar: stays in beta.
  prompts and creates                                      Every correction is a training
  noise on safe ones.                                      signal.

  Cognitive load increases High           Medium           \(a\) Low-stakes = zero Lens
  instead of decreasing.                                   UI; (b) panel collapsible +
  Even strict scarcity                                     per-user persistent; (c)
  adds surface area.                                       latency architecturally
  Free-text Q27 named this                                 invisible --- stream primary
  the #1 unmet need.                                       normally, inject Lens with
                                                           fade-in after user starts
                                                           reading, never layout-shift.

  Users become             High           Low              Direction C (Calibration Coach)
  Lens-dependent, not                                      is the structural fix. In the
  Lens-augmented. Feature                                  interim, Calibration feedback
  works short-term but                                     toast surfaces cases where
  erodes evaluation skills                                 users\' own patterns diverge
  over time.                                               from what Lens would catch.
                                                           Opt-in to occasionally suppress
                                                           known-flaggable items as a
                                                           training device (controversial
                                                           --- needs explicit consent).

  Feature ships, gets 4%   Medium         High             Negotiate success criteria
  engagement, gets killed.                                 before shipping. NSM =
  Great features die when                                  engagement on high-stakes
  engagement is measured                                   outputs specifically, not all
  against full-product                                     outputs. Pre-commit kill
  baselines instead of                                     criterion: \<30% marker
  target use cases.                                        engagement on high-stakes after
                                                           60 days of optimisation →
                                                           feature flag off.
  ----------------------------------------------------------------------------------------

> **10. Open Questions & Decisions**

**Open Questions**

  -----------------------------------------------------------------------------------
  **Question**     **Options**         **Recommendation**               **Owner**
  ---------------- ------------------- -------------------------------- -------------
  Opt-in vs.       Opt-in: safe for    Opt-out with prominent           PM + Growth
  opt-out?         power users; \<20%  per-session toggle. NSM requires 
                   adoption. Opt-out:  adoption to be measurable.       
                   full coverage; risk                                  
                   of noise                                             
                   complaints.                                          

  \"Why these?\"   Always-on: solves   On-click in v1. Always-on as a   Design + PM
  always-on vs.    black-box critique. per-user preference in v2.       
  on-click?        On-click: respects                                   
                   cognitive load.                                      

  Pro/Max gating   Full Lens as Pro;   Stakes pill + verify markers     PM + Growth
  boundary?        stakes-pill-only    free (clear upgrade hook).       
                   free; nothing free. Assumptions/gaps/contradiction   
                                       as Pro.                          

  Kill criterion   \<30% or \<40%      \<30% pre-committed before       PM + Data
  threshold?       marker engagement   shipping. Negotiate with Growth  
                   on high-stakes?     before GA.                       
  -----------------------------------------------------------------------------------

**Decisions Taken**

  ------------------------------------------------------------------------
  **Decision**                **Rationale**                  **Date**
  --------------------------- ------------------------------ -------------
  No numeric trust score      Brief explicitly disqualifies. Spec v1.0
                              Numbers invite the same banner 
                              blindness. Every marker must   
                              show which claim and why, not  
                              a 7/10 rating.                 

  Hard ceiling of 3           User research: more flags =    Spec v1.0
  verify-worthy markers       ignored flags. Scarcity is a   
                              structural property of the     
                              system, not a UX choice.       

  Lens panel sits below       Response itself is unchanged.  Spec v1.0
  response, not inside it     Power users can ignore the     
                              Lens entirely and experience   
                              Claude as today.               

  Stakes pill is correctable  Classifier will be wrong.      Spec v1.0
  always                      Correction must be one tap.    
                              The stakes pill is a UI        
                              affordance, not a trust        
                              certificate.                   

  Direction C (Calibration    The pair is the answer to      Spec v1.0
  Coach) is a fast-follow,    brief requirement #2. Lens     
  not a separate product      without Coach risks creating   
                              dependency; Coach without Lens 
                              has no data.                   
  ------------------------------------------------------------------------

> **11. Appendix**

**Pre-Build Experiment Details**

1.  **Experiment 1 ---** Wizard-of-Oz Stakes Classification

    -   Hand-classify 100 real Claude prompts (anonymised, opt-in)
        across stakes levels.

    -   Three PMs independently. Gate: human agreement ≥80%. Below:
        classifier premise invalidated, stop the project.

    -   This is the cheapest experiment that could kill the project ---
        it goes first.

2.  **Experiment 2 ---** Static UI Prototype with Hand-Authored Markers

    -   20 target users (beginner/expert mix across domains). Show
        mockup with hand-authored Lens markers.

    -   Measure: (a) comprehension without explanation; (b) stated
        intent to use; (c) power-user opt-out intent.

    -   Gate: ≥70% comprehension, \<25% immediate opt-out intent.

3.  **Experiment 3 ---** Coding-Domain A/B (Live)

    -   Ship to coding workflows only. Code either runs or it doesn\'t
        --- cleanest verification signal available.

    -   Measure calibration accuracy before expanding to research,
        writing, career-prep.

**Marker Type Reference**

  ----------------------------------------------------------------------------
  **Marker**       **Meaning**              **Cap**     **Trigger**
  ---------------- ------------------------ ----------- ----------------------
  🟡 Verify-worthy Top 2--3 claims by       3 always    Secondary pass claim
                   combined confidence                  scoring
                   delta × downstream                   
                   impact                               

  🔵 Assumption    Unstated assumptions the 3           Secondary pass
                   model made                           assumption extraction

  ⚪ Missing       Information that would   3           Secondary pass gap
                   materially improve the               extraction
                   answer if available                  

  🟣 Contradiction Turn N contradicts a     Unbounded   Session-level
                   claim in a prior turn    (rare)      consistency check

  ⚠ Overconfidence All claims score high    1 per       Confidence pass +
                   confidence + known       response    difficulty heuristic
                   difficulty signal                    
  ----------------------------------------------------------------------------

**Links (to be populated)**

-   Competitive analysis document: \[link\]

-   User research surveys (Q7, Q14, Q16, Q23, Q27 data): \[link\]

-   Data analysis and impact estimates: \[link\]

-   Solution mindmap / design exploration: \[link\]

-   JIRA epic: \[link\]

-   Figma prototype: \[link\]

-   Alternatives considered: Numeric trust score (rejected), always-on
    annotation (rejected), opt-in only (open question): \[link\]
