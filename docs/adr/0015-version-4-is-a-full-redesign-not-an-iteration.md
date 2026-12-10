---
status: accepted
date: 2026-11-14
---

# Version 4 is a full redesign, not an iteration

Version 4 replaced the whole site on 2026-11-14 (PR #55). Kevin's reason, in his words of 2026-12-10: he wanted a complete revamp, "with a way more polished structure, design, spacing, typography, basically everything". Iterating on version 3 was the alternative, and he rejected it because the polish he wanted reached every part of the site at once.

The new design is two grounds, one accent, one type family in six sizes, one grid and one shape, the frame. It did not need what version 3 was built on, so those parts left with it: the 3D Selected Work scene, three.js and React Three Fiber, GSAP, Framer Motion and react-i18next. Motion is now CSS, the Web Animations API and view transitions, and the paint is one shader in raw WebGL.

## Consequences

- This record supersedes ADR 0002, the "dark ink and shader craft" direction.
- Every decision about a version 3 system is retired: ADRs 0003, 0005, 0009, 0010, 0011, 0012 and 0014.
- The tests were rewritten for version 4 in the same pull request.
- A change that brings back an animation library or a 3D library reverses this decision and needs a new record.
