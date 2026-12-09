# Graph Report - KenOS  (2026-12-09)

## Corpus Check
- 22 files · ~32,338 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 104 nodes · 179 edges · 10 communities (7 shown, 3 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 24 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3bd03b84`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- layout.js
- component.js
- desktop-extras.js
- create
- calendar.js
- sound.js
- tone
- ready
- click

## God Nodes (most connected - your core abstractions)
1. `tone()` - 13 edges
2. `click()` - 9 edges
3. `switchModeWithTransition()` - 7 edges
4. `ready()` - 7 edges
5. `bootFrame()` - 6 edges
6. `finishBoot()` - 6 edges
7. `runBoot()` - 6 edges
8. `whoosh()` - 6 edges
9. `load()` - 5 edges
10. `screenClass()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `ready()` --calls--> `getCtx()`  [EXTRACTED]
  js/sound.js → js/sound.js  _Bridges community 5 → community 7_
- `resetStart()` --calls--> `whoosh()`  [EXTRACTED]
  js/sound.js → js/sound.js  _Bridges community 6 → community 7_
- `bootStep()` --calls--> `tone()`  [EXTRACTED]
  js/sound.js → js/sound.js  _Bridges community 6 → community 8_
- `click()` --calls--> `getNoise()`  [EXTRACTED]
  js/sound.js → js/sound.js  _Bridges community 7 → community 8_

## Import Cycles
- None detected.

## Communities (10 total, 3 thin omitted)

### Community 0 - "layout.js"
Cohesion: 0.17
Nodes (16): bindToggleTriggers(), clearTransitionTimeouts(), defaultModeFor(), easeInOutSine(), getInitialMode(), isLargeScreen(), isPhoneOrTablet(), playEntrance() (+8 more)

### Community 1 - "component.js"
Cohesion: 0.22
Nodes (16): bootCurve(), bootFrame(), bringToFront(), finishBoot(), hideWindow(), loadComponent(), openWindow(), powerOnFromKey() (+8 more)

### Community 2 - "desktop-extras.js"
Cohesion: 0.19
Nodes (17): active(), ago(), cacheGet(), cacheSet(), close(), dayPhase(), draw(), launch() (+9 more)

### Community 5 - "sound.js"
Cohesion: 0.36
Nodes (5): canPlay(), getCtx(), muted(), setMuted(), unlock()

### Community 6 - "tone"
Cohesion: 0.29
Nodes (7): blip(), boot(), chatter(), confirm(), resetStart(), tone(), windowClose()

### Community 7 - "ready"
Cohesion: 0.40
Nodes (6): bootExit(), getNoise(), humStart(), powerOn(), ready(), whoosh()

### Community 8 - "click"
Cohesion: 0.33
Nodes (6): bootStep(), click(), pop(), step(), type(), windowOpen()

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `tone()` connect `tone` to `click`, `sound.js`, `ready`?**
  _High betweenness centrality (0.006) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `bootFrame()` (e.g. with `finishBoot()` and `runBoot()`) actually correct?**
  _`bootFrame()` has 2 INFERRED edges - model-reasoned connections that need verification._