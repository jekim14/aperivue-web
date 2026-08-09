# Lectures

One MDX file per lecture, per locale:

```
src/content/lectures/
  en/<slug>.mdx
  ko/<slug>.mdx   # same slug — missing translations fall back to the other locale
```

The MDX body is the recap, shown on `/lectures/<slug>`. Leave it empty for
lectures that haven't happened yet.

## Frontmatter

```yaml
---
title: "AI Vibe Coding for Radiologists"
description: "One-line summary shown on the lecture card."
date: "2026-09-12"
venue: "OO University Hospital"
audience: "Radiology residents & faculty"   # optional
participants: 40                            # optional, shown as "40 participants"
upcoming: true                              # optional — lists under "Upcoming"; remove when adding the recap
testimonials:                               # optional, shown on /lectures and the recap page
  - quote: "I built a working scheduler during the session."
    role: "Radiologist, 3rd-year resident"
---
```
