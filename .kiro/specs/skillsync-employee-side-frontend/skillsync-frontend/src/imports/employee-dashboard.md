Design a complete high-fidelity employee dashboard for SkillSync — a workforce operating system. This is the employee-facing side of the product. The design must be production-ready, pixel-perfect, and consistent with the existing product which uses a bold black and white design system.

Brand & Design System
Primary Background: #ffffff
Sidebar: #0a0a0a
Cards: #ffffff with border 1px solid #f0f0f0
Primary Text: #0a0a0a
Secondary Text: rgba(0,0,0,0.45)
Inverted Cards (featured/hero): #0a0a0a background, #ffffff text
Font: Inter
  Display/Headers: Inter 800 weight, tight letter-spacing -0.5px to -1px
  Body: Inter 500 weight
  Labels: Inter 700 weight, uppercase, 1.5-2px letter-spacing
  Secondary: Inter 400 weight
Border Radius: 12px cards, 8px inputs/buttons, 6px badges/pills
Shadows: subtle only — 0 2px 8px rgba(0,0,0,0.06)
Accent colors — used sparingly, functional only:
Success/High Match: #16a34a
Warning/Medium Match: #d97706
Error/Low Match/Urgent: #dc2626
Blue/Growth: #2563eb
All other UI: black and white only
No gradients. No purple. No blue backgrounds. No color washes.
Pure bold black and white with the four functional accent colors above.

Icons — Phosphor Icons library throughout
Use weight="bold" for all navigation and UI icons
Use weight="fill" for status indicators and active states
Use weight="thin" for empty states and large decorative icons
Size 20px for navigation, 16px for inline, 48px for empty states

Animation & Interaction Specifications
Define these for every interactive element:
Hover states:
Cards: box-shadow lifts from 0 2px 8px to 0 8px 24px rgba(0,0,0,0.1)
       border-color darkens from #f0f0f0 to #d0d0d0
       transition: all 200ms ease

Buttons (primary black): background #0a0a0a → #1f1f1f
                          subtle scale transform: 1 → 1.01
                          transition: 150ms ease

Buttons (outlined): border-color #e0e0e0 → #0a0a0a
                    background transparent → #f5f5f5
                    transition: 150ms ease

Nav items: background transparent → rgba(255,255,255,0.06)
           text rgba(255,255,255,0.4) → rgba(255,255,255,0.9)
           transition: 150ms ease

Skill badges: background #f5f5f5 → #0a0a0a
              color #0a0a0a → #ffffff
              transition: 200ms ease

Job board cards: entire card lifts with shadow
                 Claim button slides in from right or reveals
                 Match percentage pulses once on hover
                 transition: 200ms ease

Table rows: background transparent → #fafafa
            transition: 100ms ease
Click/Active states:
Buttons: scale 1.01 → 0.98 on mousedown
         quick 80ms transition

Nav items: background rgba(255,255,255,0.06) → rgba(255,255,255,0.12)
           instant

Cards (clickable): scale 1 → 0.99 on click
                   80ms ease

Claim task button: 
  idle → hover (reveals) → click (compress) → loading state → confirmed state
  confirmed: button turns black, shows checkmark, text changes to "Claimed"
  200ms for each state transition
Loading states:
Skeleton screens — not spinners — for all data-loaded content:
  Skeleton color: #f0f0f0
  Skeleton shimmer animation: 
    background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)
    background-size: 200% 100%
    animation: shimmer 1.5s infinite linear

Skeleton shapes match exact layout of loaded content:
  Cards: rounded rectangle skeletons in card positions
  Text lines: thin rounded rectangles at exact text widths
  Avatars: circle skeleton
  Stat numbers: wide short rectangle

Button loading state:
  Text disappears, small spinner appears center
  Spinner: rotating arc, 16px, border 2px solid rgba(255,255,255,0.3)
           border-top: 2px solid #ffffff
           animation: spin 600ms linear infinite
Page load / entry animations:
Sidebar: slides in from left, 300ms ease-out, starts at -20px opacity 0
Nav items: stagger in 50ms apart, each fades up from 8px below

Main content area:
  Page title: fades in, 200ms, slight upward movement 12px → 0
  Stat cards: stagger in 80ms apart, fade + scale from 0.96 → 1
  Content sections below: stagger in 100ms apart

animation-fill-mode: both on all elements
Initial state: opacity 0, transform translateY(8px)
Final state: opacity 1, transform translateY(0)
Micro-interactions:
Notification bell: 
  On new notification: bell rocks side to side 2x (rotation ±15deg, 400ms)
  Badge number: bounces in with scale 0 → 1.2 → 1, 300ms

Capacity bar fill:
  Animates width from 0 to actual value on page load
  Duration: 800ms, easing: cubic-bezier(0.34, 1.56, 0.64, 1) (spring)
  Color transitions from green → amber → red as percentage increases

Match percentage on job cards:
  Counter animates from 0 to final value when card enters viewport
  Duration: 600ms, easing: ease-out

Progress bars on My Tasks:
  Same spring animation as capacity bar
  800ms, starts on card entry into viewport

Skill verification badge:
  "Pending" state: subtle pulse animation, opacity 0.5 → 1 → 0.5, 2s infinite
  "Verified" state: checkmark draws in with stroke-dashoffset animation, 400ms

Points counter in sidebar:
  When points increase: number ticks up rapidly then settles, 500ms
  Green flash on the number for 800ms then fades

Tab switching:
  Active indicator slides horizontally to new tab position
  Content fades out 150ms then new content fades in 150ms
  Smooth, not jumpy

Modal open:
  Backdrop: fades in from opacity 0 → 0.5, 200ms
  Modal card: scale 0.95 → 1 + fade in, 250ms, ease-out
Modal close:
  Reverse — scale 1 → 0.97 + fade out, 180ms

Dropdown open:
  Menu scales from 0.95 → 1 + fade in from top, 180ms ease-out
  Items stagger in 20ms apart

Claim task confirmation:
  Modal shakes slightly if user tries to close during loading
  On success: green checkmark animates in with draw stroke effect
              text "Task Claimed Successfully" types in character by character
              modal auto-closes after 1.5s

Screen 1 — Employee Setup Wizard
Full screen, centered card layout on white background.
Progress indicator at top: 3 circles connected by lines. Active = filled black. Complete = black with white checkmark. Inactive = outlined gray.
Step 1 — Welcome & Profile:
Large centered heading: "Welcome to SkillSync"
Subheading: "Let's set up your profile. This takes 2 minutes."

Avatar upload circle (center top of form):
  Dashed border circle, 80px diameter
  Upload icon center: <Camera weight="bold" />
  On hover: background darkens, "Upload Photo" text appears
  Uploaded: shows photo with circular crop

Fields:
  Full Name (pre-filled, editable)
  — large input, 16px font, prominent

  Department (read-only):
  — styled as a locked field, dark background
  — lock icon right side: <Lock weight="bold" />
  — "Set by your company admin" caption below

Next → button: full width, black, large 52px height
Step 2 — Skill Verification Sources:
Heading: "Verify Your Skills"
Subheading: "SkillSync AI will analyze these sources to build your verified skill profile."

Two columns:

Left column — Company Reported Skills:
  Section label: "SKILLS YOUR COMPANY VERIFIED"
  Each skill as a dark pill: black background, white text, checkmark icon
  Cannot remove these — no X button
  Flag button on each: small flag icon, on click pill turns amber with "Flagged" label

Right column — Add Your Own Skills:
  Section label: "ADD YOUR OWN SKILLS"
  Two-level dropdown (same as admin dashboard):
    Category → Skill → Add
  Added skills appear as outlined pills with "Pending AI Verification" dashed border
  + Add Custom Skill link at bottom

Full-width section below both columns:
  "Connect Your Sources" 

  Required field:
  GitHub Profile URL *
  [ https://github.com/         ] ← input with GitHub icon left
  Red asterisk, cannot proceed without this

  Optional fields in 2-column grid:
  [ Stack Overflow URL  ]  [ LinkedIn Profile URL      ]
  [ Portfolio/Website   ]  [ Credly Certifications URL ]
  [ npm Profile URL     ]  [ Kaggle Profile URL        ]
  [ LeetCode Profile    ]  [ Dribbble / Behance URL    ]

  Each input has relevant platform icon on left side
  Small caption under each: what AI looks for there
    GitHub: "Commit history, languages, dependencies"
    Stack Overflow: "Top tags, reputation, answer quality"
    LinkedIn: "Work history, certifications, endorsements"
    etc.

Next → button: disabled (gray) until GitHub URL filled
               enabled (black) once GitHub URL valid
Step 3 — Availability:
Heading: "Set Your Availability"

Weekly Hours Slider:
  Large prominent slider, 0–40 hours
  Current value displayed large above thumb: "32 hrs/week"
  Track: gray left of thumb, black right of thumb — inverted from usual
  Thumb: large 24px circle, black, white border
  Labels below: "Part-time" at 20, "Full-time" at 40

Preferred Task Types:
  Multi-select pill group from company's configured task_types
  Selected: black fill, white text
  Unselected: outlined

Notification preferences:
  Two toggles: Email Notifications, In-App Notifications
  Toggle style: track black when on, gray when off

Complete Setup → button: full width, black, large
  On click: loading state → success state with animation
  Success: button turns black, checkmark icon, "All Set! Redirecting..."
  Then page transitions to main dashboard

Screen 2 — Main Dashboard Layout
Left sidebar: 220px, #0a0a0a, fixed height full viewport

  Top of sidebar — Profile Card:
  ┌──────────────────────┐
  │  [Avatar 44px circle]│
  │  Khalid F.           │  ← Inter 700, white, 15px
  │  Frontend Engineering│  ← Inter 500, rgba(255,255,255,0.4), 12px
  │  KFC Corp            │  ← Inter 500, rgba(255,255,255,0.3), 11px
  │                      │
  │  ██████████░░  2,840 │  ← capacity bar + points
  │  pts  ·  68% capacity│
  └──────────────────────┘
  
  Divider: 1px rgba(255,255,255,0.07)

  Navigation:
  Home
  My Tasks        (with active task count badge if > 0)
  Job Board       (with new tasks badge if > 0)
  My Skills
  Performance
  AI Insights

  Divider

  Settings

  Divider at bottom

  Notification area:
  If AI verification running:
  ┌──────────────────────┐
  │ ⟳ AI analyzing your  │
  │   skills...          │
  │   ████░░░░ 45%       │
  └──────────────────────┘
  Subtle pulsing border animation on this card

Main content area: white, padding 32px, scrollable

Screen 3 — Home Tab
Page header:
  "Good morning, Khalid."  ← Inter 800, 32px, -1px letter-spacing
  "Here's your workday overview."  ← secondary text

4 stat cards (same style as admin dashboard):
  ACTIVE TASKS | COMPLETED THIS WEEK | SKILL MATCH AVG | CAPACITY
  Each with hover lift animation

Below — two column layout (60/40 split):

Left — Active Tasks:
  Section header: "CURRENTLY WORKING ON"
  Each task as a horizontal card:
  ┌────────────────────────────────────────────────┐
  │ [priority dot] Design Auth Page    Due Mar 12  │
  │ React · Tailwind · Figma           8 hrs est   │
  │ Progress: ████████░░ 80%     [Update →]        │
  └────────────────────────────────────────────────┘
  Priority dot: red=urgent, amber=high, gray=normal
  Hover: card lifts, Update button slides in from right
  Progress bar animates on load

Right — Job Board Preview:
  Section header: "NEW TASKS MATCHING YOUR SKILLS"
  3 compact job cards:
  ┌────────────────────────────────────────────────┐
  │ Frontend Dashboard    95%    Posted 2h ago      │
  │ React · Tailwind      match  [ Claim → ]        │
  └────────────────────────────────────────────────┘
  Match percentage in large bold green text
  Claim button: outlined black, hover fills black
  "View All in Job Board →" link at bottom

AI Insight card (full width below):
  Black background card (#0a0a0a):
  Robot icon + "SkillSync AI found something"
  White text: insight message
  Two buttons: white filled "Add to Skills" + outlined "Dismiss"

Screen 4 — Job Board Tab
This is the most important screen. Most polished.

Page header:
  "Job Board"  ← 32px 800 weight
  "47 open tasks across your company"

Top bar:
  [ 🔍 Search tasks...          ] [⚙ Filters] [Sort: Best Match ▾]
  [ My Department ✓ ]  ← active filter pill, click to remove

Filter panel (slides in from right when Filters clicked):
  Drawer, 320px wide, white, shadow
  Sections: Department, Skills, Priority, Task Type, Status
  Each section with checkboxes or multi-select pills
  [Apply Filters] black button at bottom
  [Reset All] text link

Job cards grid (2 columns on wide screens, 1 on narrow):

┌──────────────────────────────────────────────────┐
│ Frontend Dashboard Redesign          [ OPEN ]     │
│ Frontend Engineering                              │
│                                                   │
│ Required skills:                                  │
│ [ React ] [ Tailwind ] [ Figma ]                  │
│                                                   │
│ ┌─────────────────────────────────────────┐      │
│ │  YOUR MATCH                             │      │
│ │                                         │      │
│ │         95%                             │      │
│ │  ████████████████████░  Excellent       │      │
│ └─────────────────────────────────────────┘      │
│                                                   │
│ 16 hrs est  ·  200 pts  ·  Due Mar 20            │
│                                                   │
│ ⏱ AI auto-assigns in: 04:32:18                   │
│                                                   │
│ [ View Details ]        [ Claim Task → ]          │
└──────────────────────────────────────────────────┘

Match percentage section:
  Background: #f8f8f8 inner card
  "95%" — Inter 800, 36px, color based on value:
    85%+: #16a34a
    60-84%: #d97706
    <60%: #dc2626
  Bar below percentage, same color
  "Excellent" / "Good Match" / "Possible" label

Countdown timer:
  Monospace font
  Amber color when < 2 hours
  Red color when < 30 minutes
  Pulses when < 1 hour

Claim Task button:
  Idle: black outlined
  Hover: fills black, text white, slight scale up
  Click: compress → loading spinner → 
         success state (black fill, checkmark, "Claimed!")
         Card then shows "CLAIMED" badge and grays out slightly

Matched skills highlighted:
  Skills employee has = black pill (matched)
  Skills employee missing = outlined gray pill with X

Screen 5 — My Tasks Tab
Tab pills: Active | Claimed | Completed | All
Same pill style as admin dashboard

Task cards (full width):

┌──────────────────────────────────────────────────────┐
│ [ HIGH ] Design Auth Page              Due: March 12  │
│                                                       │
│ Frontend Engineering  ·  React · Tailwind · Figma     │
│                                                       │
│ Claimed: March 8  ·  Est: 8 hours  ·  120 pts reward  │
│                                                       │
│ Progress                                              │
│ ████████████████░░░░  80%                            │
│ [──────────────●──────────────] ← draggable slider   │
│                                                       │
│ [ View Details ]  [ Update Progress ]  [ Complete ✓ ] │
└──────────────────────────────────────────────────────┘

Priority badge styles:
  URGENT: red background, white text, WarningCircle icon
  HIGH: dark gray background, white text
  MEDIUM: outlined, dark text
  LOW: light gray background, muted text

Progress slider:
  Custom styled, black thumb, black fill
  Draggable inline — no modal needed for progress update
  Saves on mouseup (debounced API call)
  Shows saved confirmation: small "Saved ✓" text fades in then out

Complete button:
  Outlined black normally
  Hover: fills green (#16a34a), text white, CheckCircle icon
  Click: confirmation modal with task summary and points earned
  Success: card gets "COMPLETED" badge overlay, green tint, then 
           slides out with fade + scale down animation
           Points counter in sidebar ticks up

Screen 6 — My Skills Tab
Page header with summary:
  "My Skills"
  "14 verified skills across 3 sources"

3 verification layer cards at top (horizontal):
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│ 🏢 COMPANY   │ │ 🤖 AI        │ │ 👤 SELF      │
│   VERIFIED   │ │   VERIFIED   │ │   REPORTED   │
│              │ │              │ │              │
│      6       │ │      5       │ │      3       │
│    skills    │ │    skills    │ │    skills    │
└──────────────┘ └──────────────┘ └──────────────┘
First card: black background, white text
Second: dark gray
Third: white with black border

Skills list below — grouped by verification status:

Section: COMPANY VERIFIED
Each skill card:
┌────────────────────────────────────────────────┐
│ React                              Expert       │
│                                                 │
│ ██████████████████████  Verified by KFC Admin  │
│                                                 │
│ 🏢 Company  ·  🤖 AI Confirmed  ·  👤 Self     │
│ (badges showing which layers verified this)     │
└────────────────────────────────────────────────┘

Proficiency bar: Inter 700, black fill
  Beginner: 25% fill
  Intermediate: 50% fill
  Advanced: 75% fill
  Expert: 100% fill

On hover: card lifts, "View Evidence →" button appears
On click: expands to show GitHub evidence:
  · repo names, commit counts
  Smooth accordion expand animation 300ms ease

Section: AI VERIFIED
Same card style with Robot icon badge
"Found in 12 repos" caption in secondary text

Section: SELF REPORTED
Dashed border on cards (not solid)
"Pending AI Verification" pill: amber outlined, pulsing

Section: FLAGGED
Red tint cards, WarningCircle icon
"Flagged as incorrect" label

Add Skill section at bottom:
  Full-width card with dashed border
  + Add New Skill
  Category → Skill → Proficiency → Add button
  Same two-level dropdown system

Screen 7 — Performance Tab
4 stat cards row:
  TASKS COMPLETED | ON-TIME RATE | AVG SKILL MATCH | REWARD POINTS
  Points card: black background (inverted), white text — stands out

Charts section (2 column):

Left — Tasks per week bar chart:
  Bars: black fill
  Hover: bar darkens + tooltip shows exact count
  Axis labels: uppercase 10px secondary text
  Animate bars growing up from 0 on load, stagger 50ms each

Right — Workload utilization line chart:
  Line: black, 2px stroke
  Fill under line: rgba(0,0,0,0.04)
  Data points: black circles, 4px radius
  Hover: vertical guide line + tooltip

Full width — Task history table:
  Headers: uppercase 10px bold secondary text
  Rows: alternate white and #fafafa
  Hover row: #f5f5f5
  Completed tasks: CheckCircle icon in green

Leaderboard card (right side):
  Black background card
  Crown icon at top: yellow/amber #f59e0b
  1st place row: white bold text, slightly larger
  Current user row: white background, black text — inverted to stand out
  Smooth scroll if list is long

Screen 8 — AI Insights Tab
Page header:
  Robot icon (Phosphor, bold, 28px) + "AI Insights"
  "Powered by Amazon Bedrock + Nova" — small pill badge, black

If verification still running:
  Full-width status card, black background:
  Animated progress ring (SVG, stroke-dashoffset animation)
  "Analyzing your GitHub · Stack Overflow · LinkedIn"
  Each source lights up as AI processes it
  Estimated time remaining

If complete:

Section 1 — Skills Confirmed:
  Green section header with CheckCircle icon
  List of confirmed skills with evidence source
  Each expandable to show repo/source details

Section 2 — Skills Suggested:
  Black section header with PlusCircle icon
  Each suggestion card:
  ┌─────────────────────────────────────────┐
  │ + GraphQL                               │
  │ "Found in 6 of your repositories"       │
  │ Evidence: project-a, project-b, ...     │
  │                                         │
  │ [ Add to Profile ]  [ Dismiss ]         │
  └─────────────────────────────────────────┘
  Add button: hover → fills green → click → skill slides to verified section
  Satisfying animation — card collapses, skill pill flies to My Skills tab

Section 3 — Skills Flagged:
  Red/amber section header with WarningCircle icon
  Explanation of why flagged
  "No evidence found" or "Contradicts your profile"

Section 4 — Skill Gap Analysis:
  "Skills that would unlock more tasks for you:"
  Each gap shown as a horizontal bar:
  GraphQL     ████████████████  +14 tasks unlocked
  Docker      ██████████░░░░░░  +9 tasks unlocked
  AWS Lambda  ████████████░░░░  +12 tasks unlocked
  Bars animate from 0 on scroll into viewport
  Black fill bars

Screen 9 — Settings Tab
Sections:

Profile:
  Avatar upload (same as wizard)
  Full Name (editable)
  Department (read-only, locked)
  Save Changes button

Availability:
  Weekly hours slider (same as wizard)
  Save button

Verification Sources:
  List of connected sources with status:
  GitHub ✓ Connected — github.com/username  [Update]
  Stack Overflow ✓ Connected                [Update]
  LinkedIn — Not connected                   [Connect]
  etc.
  [Re-run AI Verification] button — black outlined
  On click: triggers AI job again, shows progress in AI Insights

Notification Preferences:
  Toggles for each type
  Same black toggle style

Danger Zone:
  Red section border
  "Delete my account" — red text button
  Confirmation required

Responsive Behavior
Sidebar collapses to icon-only at < 1200px:
  Icons remain, labels hidden
  Profile card collapses to avatar only
  Hover on icon shows tooltip with label
  Smooth 250ms width transition

At < 768px:
  Sidebar becomes bottom tab bar
  5 main tabs only (Home, Tasks, Job Board, Skills, Profile)
  Top header simplifies to just logo + bell + avatar

Job board: 2 columns → 1 column at < 900px
Stat cards: 4 across → 2x2 grid at < 768px

Empty States
My Tasks empty:
  <ClipboardText weight="thin" size={64} color="rgba(0,0,0,0.1)" />
  "No active tasks"
  "Head to the Job Board to claim your first task"
  [ Browse Job Board → ] black button

Job Board empty (after filters):
  <MagnifyingGlass weight="thin" size={64} />
  "No tasks match your filters"
  [ Clear Filters ] outlined button

Skills empty:
  <Certificate weight="thin" size={64} />
  "No skills verified yet"
  "Complete your profile setup to begin AI verification"
  [ Complete Setup → ] black button

Performance empty (new user):
  <ChartBar weight="thin" size={64} />
  "No performance data yet"
  "Complete your first task to start tracking"

Component Consistency Rules
Every button must have:
  Default state defined
  Hover state defined (150-200ms transition)
  Active/press state defined (80ms)
  Disabled state defined
  Loading state defined where applicable

Every card must have:
  Default state
  Hover state (lift shadow)
  If clickable: cursor pointer + active compress

Every input must have:
  Default state
  Focus state (black border + white bg + subtle ring)
  Error state (red border + error message below)
  Disabled state (gray bg + not-allowed cursor)

Every badge/pill must have:
  Clear color meaning (don't reuse colors for different statuses)
  Consistent padding and border-radius across the design