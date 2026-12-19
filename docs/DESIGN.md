# Design

This direction is locked. Do not deal a new theme, and do not restyle toward a generic SaaS dashboard.

## Direction

- **Product.** A bench for reading which ad creatives stayed live, used by someone who already buys or makes ads.
- **Character.** Exact, watchful, paper desk.
- **World.** A contact sheet on white. The ads are the only saturated color in the room.
- **Moments.** The longevity graph, and the archive. Color and craft go there. The chrome stays quiet.
- **Signature.** The data point is the creative's own picture. Past 60 days, that picture gets a lime edge and sits in a pale green field. Lime appears nowhere else except the one primary action and the flight trail.

## Tokens

Declare every color and every font as a token. The reference ramp is the start. Keep it.

| Token | Value | Use |
| --- | --- | --- |
| `--paper` | `#ffffff` | page |
| `--paper-raised` | `#f5f6f7` | panels |
| `--paper-sunken` | `#ebedef` | unread tiles, tracks |
| `--ink` | `#222222` | text |
| `--ink-soft` | `#6e6e73` | secondary text |
| `--ink-faint` | `#8e8e93` | ticks, meta |
| `--line` | `#dcdfe2` | hairlines |
| `--lime` | `#7fff00` | the 60-day edge, the flight, the primary action |
| `--lime-deep` | `#5b7d00` | text and bars that must be legible on white. Never put `#7fff00` under small text |
| `--lime-field` | `#f0ffdd` | the wash to the right of 60 days |
| `--clay` | `#c8271b` | a failed read, only |

Do not import the reference file's violet, orange, and phase colors. They belong to a different product and they read as category confetti.

Type: the UI face is Inter, already used by the reference. Counts that need to align use a tabular figure setting on Inter, not a second display family. Do not add a serif, and do not add a monospace caption style for decoration.

Space on a 4px grid. Page edge 24 to 32. Panel padding 16 to 20. Gap inside a panel is smaller than the gap between archive, graph, and patterns. Wide layout is three columns: archive about 280–320, graph flexible, patterns about 300. At 390px they stack in that order: archive, graph, patterns. The container is capped. Gutters grow at 1920. The grid does not.

## Chrome

After sign-in, a vertical step list sits on the left: Brand, Product, Reading. Each row says what that step gives you. The current step is the only one with weight. Archive, longevity, and patterns are chapters of the reading, not extra steps. No black floating pill. The header carries the reading name, Play again, Export, and New reading. New reading is the primary button, lime ground, `--lime-deep` text. Play again and Export are quiet. New reading asks before it drops the names. Play again shows the R key. While a reading is playing, that button pauses and resumes, and the header says so. Everything else is ink on paper, hairline border, no shadow stack. At a wide screen the reading is three columns, archive, graph, and patterns, so the graph is on screen at 1280×800. At 1100px and below they stack in that order.

Labels are the body face, a step smaller, sentence case, not tracked capitals and not small caps. No eyebrows. No middle-dot metadata strings. No arrows glued to links. No emoji icons. No decorative status dots.

Focus is visible instantly on `:focus-visible`. `overflow-x: clip` on the page. The first screen of a finished batch shows the archive and the graph without a scroll past a manifesto. At 1280×800 the graph is on screen.

## Copy on the screen

The finished demo page can be read without a paragraph. Allowed text:

- Batch name, including "(demo brand)" once.
- "What ran the longest."
- The graph caption, one or two lines.
- Pattern sentences produced from the batch.
- The selected ad's own copy, truncated, with a way to read the rest.
- Control names: Play again, Bring ads in, Export.

Not allowed: a welcome, a feature list, "runs on this computer" as a banner, instructions for `.env` on the outcome itself (those live in the bring-ads sheet and in the manual).

## Motion and craft

One motion: the flight from tile to mark. Everything else is state. Honor `prefers-reduced-motion`. Do not pulse, shimmer, or loop a gradient.

Icons, if any, are a single 1.5px stroke set, current color, used for Play, a check, and a warning. They are not illustrated.

Run unslop's checklist against the built screen before calling an iteration done. The usual failures to refuse on sight: purple-to-blue gradients, glass, glow, gradient text, emoji labels, three identical feature cards, a donut next to the real graph, and lime painted on every border.

## Skills

- Unslop: quiet chrome, richness in the graph and the pictures. [skill](/home/ubuntu/.cursor/skills/unslop/SKILL.md)
- UI UX Pro Max: this is a data-dense tool. Search the skill's data for a dense analytical layout, then keep this document's tokens when they disagree with a generated palette. Persist any master under `design-system/` without `--force` if one already exists.
- Hallmark: app-screen floor only. Do not generate a marketing homepage.

## Reference to keep open

While building, the reference app should stay up at http://127.0.0.1:3777/admin/ad-researcher so a screenshot of the new screen can sit next to `docs/reference/outcome-settled.png`. Match the outcome's structure. Do not trace its header pill or its introductory page.
