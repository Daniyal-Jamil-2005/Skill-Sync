Redesign the My Skills page for the SkillSync employee dashboard. Same bold black and white design system as the rest of the product. The core change is structural — remove the current section grouping by source (Company Verified / AI Verified / Self Reported) and replace with grouping by verification status. Every skill card shows all three verification layers as always-present indicators.
Page Header:
"My Skills"  — Inter 800, 32px, -0.5px letter-spacing, #0a0a0a
"10 skills · 7 fully verified · 2 pending · 1 flagged"
— Inter 400, 14px, rgba(0,0,0,0.45)
Summary Row — 3 cards horizontal:
Card 1 — black background (#0a0a0a):
  Icon: CheckCircle weight="fill", white, 24px
  Label: "FULLY VERIFIED" — 10px, 700, 2px letter-spacing, rgba(255,255,255,0.5)
  Number: "7" — Inter 800, 40px, white
  Sublabel: "skills" — 12px, rgba(255,255,255,0.4)

Card 2 — white, black border:
  Icon: HourglassMedium weight="bold", #0a0a0a, 24px
  Label: "PENDING"
  Number: "2"
  Sublabel: "awaiting AI"

Card 3 — white, dashed red border:
  Icon: WarningCircle weight="fill", #dc2626, 24px
  Label: "FLAGGED"
  Number: "1"
  Color: #dc2626 for number
Confidence Score Visual System:
Each skill has a confidence score 0–100 calculated from how many layers verified it. Display as three dot indicators always visible on every card:
●●●  — all three layers (Company + AI + Self) = High, score 75–100
●●○  — two layers = Medium, score 50–74
●○○  — one layer only = Low, score 25–49
○○○  — no verification = Unverified, score 0–24

Dot colors:
  High (●●●): all three dots #0a0a0a solid fill
  Medium (●●○): two dots #0a0a0a, one dot #e5e5e5
  Low (●○○): one dot #0a0a0a, two dots #e5e5e5
  Pending: dots pulse with opacity animation
Section 1 — FULLY VERIFIED
Section label: "FULLY VERIFIED" — 11px, 700, 2px letter-spacing, rgba(0,0,0,0.35), uppercase
Two column grid of skill cards:
┌─────────────────────────────────────────────────────┐
│ React                                       Expert   │
│ Inter 700, 18px, #0a0a0a    Inter 500, 14px, #666   │
│                                                      │
│ Progress bar:                                        │
│ ████████████████████████████░░  98                  │
│ Track: #f0f0f0, Fill: #0a0a0a, Height: 6px          │
│ Score "98" right-aligned, 12px, 500, rgba(0,0,0,0.4)│
│                                                      │
│ ──────────────────────────────────────────────────  │
│                                                      │
│  Confidence  ●●●                         High       │
│  10px label  3 dots         12px, 600, #0a0a0a      │
│                                                      │
│  Verified by:                                        │
│  [🏢 Company] [🤖 AI] [👤 Self]                     │
│   Each badge:                                        │
│   Active = #0a0a0a bg, white text, solid icon        │
│   Inactive = #f5f5f5 bg, rgba(0,0,0,0.3) text       │
│                                                      │
│  View Evidence ˅                                     │
│  10px, 600, rgba(0,0,0,0.4), CaretDown icon right   │
└─────────────────────────────────────────────────────┘

Hover state:
  box-shadow: 0 8px 24px rgba(0,0,0,0.08)
  border-color: #d0d0d0
  "View Evidence" text darkens to #0a0a0a
  transition: all 200ms ease

View Evidence expanded (accordion):
  Smooth expand 300ms ease
  Shows inside card below divider:
  
  "EVIDENCE SOURCES" label
  
  GitHub row (if AI verified):
    GitHub icon + "15 repositories · 340 commits"
    Sub-items: "· react-dashboard (89 commits)"
               "· skillsync-frontend (120 commits)"
    Last active: "Active 2 weeks ago"
  
  Company row (if company verified):
    Buildings icon + "Verified by KFC Admin"
    Date verified
  
  Self row (if self confirmed):
    User icon + "Self confirmed · Claims Expert"
Source badge component — used on every card:
Each of the 3 badges (Company / AI / Self) is always present.
Layout: flex row, gap 8px

Active badge (layer confirmed this skill):
  background: #0a0a0a
  color: #ffffff
  icon: filled weight, white
  border-radius: 6px
  padding: 4px 10px
  font-size: 11px
  font-weight: 600

Inactive badge (layer did not confirm):
  background: #f5f5f5
  color: rgba(0,0,0,0.3)
  icon: regular weight, same muted color
  border: 1px solid #eeeeee
  Same sizing

Never hide any badge — always show all 3 so the employee instantly 
sees which layers did and didn't contribute.
Section 2 — PENDING VERIFICATION
Section label same style as above.
Dashed border cards — same layout as verified cards but:
  border: 1.5px dashed #d0d0d0
  background: #fafafa

  Confidence dots: all three pulse slowly
    animation: opacity 1 → 0.3 → 1, 2s infinite ease-in-out
    stagger 200ms between each dot

  Status row instead of confidence row:
  ⟳ icon (spinning, 14px) + "Pending AI Verification"
  color: rgba(0,0,0,0.4), italic, 13px
  
  Progress bar: #e5e5e5 fill (gray, not black) — unknown level
  Level label: "—" instead of Expert/Advanced etc

  Source badges: same system but AI badge always inactive
  (because AI hasn't run yet)
Section 3 — FLAGGED
Cards with:
  border: 1.5px solid rgba(220,38,38,0.25)
  background: #fffafa (very subtle red tint)

  Red "FLAGGED" pill top right corner of card:
    background: #dc2626
    color: white
    font-size: 10px
    font-weight: 700
    border-radius: 4px
    padding: 2px 8px

  Reason row:
  WarningCircle icon (red, 14px) + reason text
  "No evidence found in connected sources"
  or "Contradicts GitHub history"
  font-size: 12px, color: #dc2626

  Two action buttons at card bottom:
  [ Keep Skill ]  outlined black button, 13px
  [ Remove ]      text button, red, no border
Add New Skill — Bottom of Page:
Full-width card, dashed border, centered content:
  border: 1.5px dashed #d0d0d0
  border-radius: 12px
  padding: 28px
  background: transparent
  text-align: center

  PlusCircle icon, weight="thin", size 32px, rgba(0,0,0,0.2)
  "Add a Skill" — 15px, 600, #0a0a0a
  "Self-reported skills will be verified by SkillSync AI" 
  — 13px, rgba(0,0,0,0.4)

  Inline form below (expands on click with accordion):
  Two dropdowns side by side:
    [ Category ▾ ]  [ Skill ▾ ]
  Then:
    [ Proficiency ▾ ]
  Then:
    [ + Add Skill ] black button, full width

  Hover on card before click:
    border-color: #0a0a0a
    background: #fafafa
    icon darkens
    transition: 200ms
Animations specific to this page:
Page load — skill cards stagger in:
  Each card: opacity 0 + translateY(12px) → opacity 1 + translateY(0)
  Stagger: 60ms between each card
  Duration: 300ms ease-out
  animation-fill-mode: both

Progress bars animate on load:
  Width: 0 → actual value
  Duration: 700ms
  Easing: cubic-bezier(0.34, 1.56, 0.64, 1) — slight spring overshoot
  Delay: card entry animation completes first (300ms + card stagger)

Confidence dots appear after progress bar:
  Scale 0 → 1 with spring, stagger 80ms between each dot
  Then settle into place

View Evidence accordion:
  height: 0 → auto (use max-height trick)
  opacity: 0 → 1
  Duration: 280ms ease-out
  Content inside also fades in with 80ms delay

Pending dots pulse:
  CSS keyframe, infinite
  @keyframes pulse {
    0%, 100% { opacity: 1 }
    50% { opacity: 0.25 }
  }
  Each dot offset: 0ms, 200ms, 400ms

Flagged card shake on hover:
  Subtle: translateX(-2px → 2px → -1px → 1px → 0)
  Duration: 400ms
  Only triggers once per hover entry