# Graph Report - KenOS  (2026-12-29)

## Corpus Check
- 23 files · ~32,525 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 115 nodes · 190 edges · 8 communities (5 shown, 3 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 24 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `68eb586a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- layout.js
- component.js
- desktop-extras.js
- create
- calendar.js
- sound.js
- package.json

## God Nodes (most connected - your core abstractions)
1. `tone()` - 13 edges
2. `click()` - 9 edges
3. `switchModeWithTransition()` - 7 edges
4. `ready()` - 7 edges
5. `finishBoot()` - 6 edges
6. `bootFrame()` - 6 edges
7. `runBoot()` - 6 edges
8. `whoosh()` - 6 edges
9. `load()` - 5 edges
10. `screenClass()` - 5 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Import Cycles
- None detected.

## Communities (8 total, 3 thin omitted)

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
Cohesion: 0.16
Nodes (24): blip(), boot(), bootExit(), bootStep(), canPlay(), chatter(), click(), confirm() (+16 more)

### Community 6 - "package.json"
Cohesion: 0.20
Nodes (10): description, devDependencies, serve@^14.2.5, name, private, scripts, dev, start (+2 more)

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Are the 3 inferred relationships involving `finishBoot()` (e.g. with `bootFrame()` and `powerOnFromKey()`) actually correct?**
  _`finishBoot()` has 3 INFERRED edges - model-reasoned connections that need verification._