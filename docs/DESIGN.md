# Design System — FeatureFlow

## Brand Identity
FeatureFlow uses a minimal geometric SVG brand mark (`BrandMark` in `src/components/common/Logo.jsx`) representing structured feedback progression and connected ideas, paired with the `FeatureFlow` wordmark in `Geist`.

## Color System

### Light Theme (Default)
- Canvas: `#F7F8FA`
- Primary Surface / Elevated: `#FFFFFF`
- Secondary Surface: `#F1F3F6`
- Primary Text: `#14161B`
- Secondary Text: `#626976`
- Muted Text: `#737B89`
- Border: `#E4E7EC` (`Strong`: `#D0D5DD`)
- Brand: `#3730A3` (Hover: `#312E81`, Subtle: `#EEF2FF`)
- Semantic: Success `#047857`, Warning `#B45309`, Error `#B91C1C`, Info `#1D4ED8`

### Dark Theme
- Canvas: `#0D0E12`
- Primary Surface: `#15171D`
- Secondary Surface: `#1D2028`
- Elevated Surface: `#222630`
- Primary Text: `#F4F5F7`
- Secondary Text: `#A1A8B5`
- Muted Text: `#858D9B`
- Border: `#2B303A`
- Brand: `#A5B4FC` (Subtle: `rgba(165, 180, 252, 0.12)`)
- Semantic: Success `#6EE7B7`, Warning `#FCD34D`, Error `#FCA5A5`, Info `#93C5FD`

Supports **Light**, **Dark**, and **System** appearance preferences persisted in `localStorage` (`ff_theme`).

## Typography
- **Headings, Navigation & Brand**: `Geist`
- **Body, Forms & Data Tables**: `Inter`
- **Request IDs & Technical Metadata**: `Geist Mono`
- Scale: Landing headline `56px`, Page heading `28–32px`, Section heading `20–22px`, Dashboard metrics `32px` (`tabular-nums`), Body `14px`, Table `13–14px`, Metadata `12px`.

## Border Radius & Layout
- Inputs & Buttons: `8px`
- Tables: `10px`
- Cards: `12px`
- Dialogs: `14px`
- Application Shell: `240px` collapsible desktop sidebar (`64px` collapsed), `60px` topbar with breadcrumbs and contextual actions.
