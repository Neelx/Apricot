# Design System: Ethereal Clinic

## 1. Overview & Creative North Star
**The Creative North Star: "The Clinical Sanctuary"**

This design system rejects the sterile, cold "grid-and-border" aesthetic of legacy medical software. Instead, it embraces an editorial, high-clarity approach titled **Ethereal Clinic**. Our goal is to balance medical precision with a sense of atmospheric calm. 

We move beyond the "template" look by utilizing **Tonal Depth** rather than structural lines. The UI should feel like a series of organized, translucent layers of data—clean, breathable, and authoritative. By using intentional white space (`spacing-8` and `spacing-10`) and a sophisticated typographic scale, we transform dense clinical data into a readable, stress-reducing experience for practitioners.

---

## 2. Colors & Surface Logic

### The "No-Line" Rule
**Prohibit 1px solid borders for sectioning.** To achieve high-end medical clarity, boundaries must be defined solely through background color shifts. A `surface-container-low` section sitting on a `surface` background provides enough contrast for the eye to distinguish zones without the "visual noise" of outlines.

### Surface Hierarchy & Nesting
Treat the UI as a series of physical layers—like stacked sheets of frosted glass.
- **Base Layer:** `surface` (#f6fafe) — The infinite canvas.
- **Section Layer:** `surface-container-low` (#f0f4f8) — Use for large grouped content areas.
- **Interaction Layer:** `surface-container-lowest` (#ffffff) — Use for high-priority cards or active input areas to make them "pop" against the tinted background.

### The Glass & Gradient Rule
To move beyond a generic "out-of-the-box" feel, use **Glassmorphism** for floating elements (like mobile navigation bars or sticky headers).
- **Token:** `surface_container_lowest` at 85% opacity with a `20px` backdrop-blur.
- **Signature Gradients:** For primary CTAs, use a subtle linear gradient from `primary` (#005dac) to `primary_container` (#1976d2). This adds "soul" and depth to the action point.

---

## 3. Typography
We utilize **Public Sans** for its neutral, high-legibility characteristics. In a rehab environment, "glanceability" is life-critical.

*   **Display (Lg/Md/Sm):** Reserved for high-level dashboard metrics (e.g., Patient Recovery % or Heart Rate). Use `on_surface` with `-0.02em` letter spacing for an editorial feel.
*   **Headline (Lg/Md/Sm):** Used for patient names and primary module titles.
*   **Title (Lg/Md/Sm):** Used for card headers and timeline dates. This is the "scanning" layer.
*   **Body (Lg/Md):** All clinical notes and diagnostic data. Use `body-md` (#0.875rem) as the workhorse for dense data tables.
*   **Labels (Md/Sm):** Used for metadata (e.g., "Timestamp," "Clinician ID"). Always use `on_surface_variant` (#414752) to create a clear hierarchy against primary data.

---

## 4. Elevation & Depth

### The Layering Principle
Depth is achieved by "stacking" surface-container tiers. For a clinical card:
1.  **Background:** `surface` (#f6fafe)
2.  **Card Body:** `surface-container-lowest` (#ffffff)
3.  **Nested Data Tag:** `surface-container-high` (#e4e9ed)

### Ambient Shadows
When a floating effect is required (e.g., a "New Assessment" FAB), use **Ambient Shadows**:
- **Blur:** 24px
- **Color:** `on_surface` at 6% opacity.
- **Note:** Never use pure black shadows; they feel "dirty" and break the ethereal aesthetic.

### The "Ghost Border" Fallback
If a border is required for accessibility in high-contrast modes, use a **Ghost Border**: `outline_variant` (#c1c6d4) at 20% opacity. 100% opaque borders are strictly forbidden.

---

## 5. Components

### Chronological Timelines (Signature Component)
- **Track:** A 2px vertical line using `surface-container-highest`.
- **Nodes:** Use `primary` for completed milestones, `secondary` (#006e1c) for stable vitals, and `tertiary` (#b91412) for critical alerts.
- **Layout:** Asymmetric. Dates on the left, clinical notes in a `surface-container-low` card on the right.

### Card-Based Patient Lists
- **No Dividers:** Use `spacing-4` (0.9rem) between cards.
- **Corner Radius:** Use `rounded-lg` (0.5rem) for main cards to maintain a friendly yet professional tone.
- **Status Indication:** A 4px vertical "accent bar" on the left edge of the card using the `secondary` or `error` tokens to indicate status at a glance.

### Buttons & Inputs
- **Primary Button:** `primary` fill, `on_primary` text, `rounded-md` (0.375rem). Use `spacing-2.5` for vertical and `spacing-6` for horizontal padding.
- **Input Fields:** Use `surface-container-low` as the fill. On focus, transition to `surface-container-lowest` with a 2px `primary` bottom-border only.
- **Chips:** Use `secondary_fixed` (#94f990) for "Stable" or "Discharged" statuses. High legibility, soft presence.

---

## 6. Do’s and Don’ts

### Do
- **Do** use `spacing-10` to `spacing-16` between major clinical modules to reduce cognitive load.
- **Do** use `on_surface_variant` for all secondary labels to ensure the patient's data is the first thing the eye sees.
- **Do** use responsive layouts that transition from a single-column timeline on mobile to a multi-pane layout on desktop.

### Don't
- **Don't** use "Alert Red" for anything other than critical medical errors. Use `tertiary` (#b91412) for a more sophisticated, "medical-grade" red.
- **Don't** use 1px dividers to separate list items. Use tonal shifts (`surface-container-low` vs `surface-container-lowest`).
- **Don't** use "Default" shadows. If an element doesn't feel like it's lifting naturally off the page, adjust the surface-container tier instead.