# Portfolio redesign

## Visitor flow

Today the root opens a role chooser or restores a saved role. The redesign opens selected work immediately. Each detail page has a shareable URL.

```mermaid
flowchart TD
  H["Home · Kapil's editing desk"] --> W["Engineering work"]
  H --> F["Films"]
  H --> E["Experiments"]
  H --> R["Résumé and contact"]
  H --> A["8lete · AI for coaches"]
  H --> B["Bitshala · Watch film"]
  W --> A
  W --> T["TCH Financials · Campaign to billing"]
  F --> B
  F --> S["Bhuvan Bam, Apnapan and Casey films"]
  E --> D["Try the end-credit generator"]
  A --> R
  T --> R
  B --> C["Production and edit notes"]
  C --> R
  S --> R
  D --> R
```

## Build sequence

1. **Prototype the first screen.** Use an approved 8lete screenshot and an actual Bitshala still. Pair one large preview with three selected works. On phones show directly tappable cards. Test opening a case study, playing a film and finding the résumé using touch and keyboard.
2. **Replace the mode gate.** Update src/App.jsx to render the editing desk at / regardless of the previous userMode setting. Link /dev to /work and /creator to /films with redirects. Keep /fielding available at its current address. Verify direct links, refresh and browser Back.
3. **Prepare CMS drafts.** The published model has seven projects with title, description, imgSrc, githubLink and demoLink. Inspect those records for matches first. Add optional slug, role and case-study body to projects as needed. Introduce a film type with title, slug, poster, local video path, credits and optional production notes. Keep résumé/contact accessible globally. Verify old entries render with optional fields absent. Publish when copy and media are ready.
4. **Ship one complete engineering and film pair on the branch.** For 8lete explain a coach's task, Kapil's contribution and a design decision. For Bitshala show a local MP4, poster, captions where applicable, and a short account of one edit. Link sources for recognition and date-stamp reel metrics. Keep unpublished films in draft.
5. **Expand and verify.** Add TCH Financials, selected Instagram films and the playable experiment. Run yarn build and yarn lint, check broken links, touch and keyboard navigation, reduced motion, playback and missing CMS content. Verify videos load on demand and /fielding still works before release.
