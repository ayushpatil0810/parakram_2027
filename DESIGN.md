---
name: Parakram 2027
description: Public pages for DIT Pimpri’s interdepartmental sports festival
colors:
  blue: "#1038dc"
  lime: "#d1ff22"
  paper: "#fffbea"
  ink: "#0c1017"
  action-focus: "#ff722b"
typography:
  display:
    fontFamily: "Anton, sans-serif"
    fontSize: "clamp(64px, 9vw, 178px)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Anton, sans-serif"
    fontSize: "clamp(26px, 3.4vw, 70px)"
    fontWeight: 400
    lineHeight: 1.15
  body:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "clamp(17px, 1.45vw, 26px)"
    fontWeight: 550
    lineHeight: 1.55
  label:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "15px"
    fontWeight: 900
    letterSpacing: "-0.025em"
  navigation:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "clamp(14px, 1.04vw, 18px)"
    fontWeight: 800
rounded:
  square: "0px"
  pill: "100px"
  circle: "50%"
spacing:
  edge: "clamp(22px, 4.5vw, 96px)"
  section: "8vw"
  columns: "6vw"
  stacked: "36px"
  row: "16px"
components:
  button-primary:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    height: "54px"
    padding: "0 24px"
  button-primary-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.lime}"
  button-paper:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    typography: "{typography.label}"
  button-blue:
    backgroundColor: "{colors.blue}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    typography: "{typography.label}"
  poster-arrow:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    size: "52px"
    rounded: "{rounded.pill}"
  mast-nav:
    textColor: "{colors.paper}"
    typography: "{typography.navigation}"
  lineup-row:
    textColor: "{colors.ink}"
    padding: "clamp(16px, 1.3vw, 28px) 0"
  lineup-row-selected:
    backgroundColor: "{colors.lime}"
  jersey-field:
    textColor: "{colors.ink}"
    rounded: "{rounded.square}"
    padding: "14px"
  jersey-swatch:
    size: "42px"
    rounded: "{rounded.circle}"
---

# Parakram 2027 design system

## Overview

**Creative North Star: "Jersey No. 27"**

The printed number on a game jersey sets the scale for Parakram. An airborne athlete cuts across the cream masthead. The hand-drawn year, motion marks and angled strip of sports names carry the same lime ink.

Inside the festival, bold names and horizontal rules read like a team sheet. Short paragraphs and upright labels leave room for the sport stickers and oversized lettering.

**Key characteristics**

- Condensed capitals and marker strokes
- Cobalt skies, ink grain and cutout athletes
- Lime controls and full-width ruled lists

## Colors

**Primary** — Cobalt frames navigation, schedules and studio actions. The poster extends this blue into the sky photograph.

**Secondary** — Lime marks the year, ticker, actions and selected rows. Orange marks keyboard focus on pill and round controls.

**Neutrals** — Cream paper carries the lists and studio. Dark ink carries the archive and footer. Reverse the text color on these dark sections.

## Typography

The masthead and underlined year use custom SVG paths. Use Anton in uppercase for section headings, row titles and the ticker. Set paragraphs in DM Sans at a comfortable measure of about 40 characters. Heavy uppercase DM Sans labels identify actions.

## Layout

Use full-width bands with a shared fluid inset. Pair equal columns for stories and the studio. Give lists the larger side of a 40/60 split. At 800px and below, stack columns and switch to full-screen navigation. At 700px or narrower, or a width-to-height ratio of 4:5 or less, enlarge the athlete and group the controls above the ticker.

## Elevation & Depth

The player overlaps the wordmark. Grain multiplies over the print at 9% opacity. A hard blue offset anchors the year, while local shading keeps small cream text readable over the sky. Lists and fields stay flat.

## Shapes

Use square print edges, straight rules, pill actions and circular arrow controls. Tilt the ticker and stickers. Keep field labels and list descriptions level.

## Components

- **Actions** tilt and grow on hover, then compress on press. Cream actions turn lime. Keyboard focus uses a 3px outline with a 5px offset.
- **Navigation** draws a lime underline on hover and on the current page.
- **Lineups** highlight the entire row on hover, focus or selection. Archive rows switch from plus to minus when open.
- **Jersey fields** use square 2px borders and cobalt focus. A separate outline marks the selected color.
- **Ticker** pauses on hover, focus or manual pause. Reduced motion disables transitions and animation and makes the strip scrollable.

## Do's and Don'ts

- **Do** keep the masthead and marker year as separate pieces of lettering.
- **Do** preserve the focus outline and clear space around poster controls.
- **Don't** place grain over fields or long passages.
- **Don't** rely on movement to reveal a sport or a link.
