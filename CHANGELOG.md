# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 2026-02-27

### Added

- **`Sentinel` component** — lightweight Svelte 5 wrapper around the browser's `IntersectionObserver` API.
- **`onEnter`** callback — fires when the element enters the viewport, receives the raw `IntersectionObserverEntry`.
- **`onExit`** callback — fires when the element exits the viewport, receives the raw `IntersectionObserverEntry`.
- **`onViewChange`** callback — fires on every visibility change with `(isVisible: boolean, entry: IntersectionObserverEntry)`.
- **`bind:isVisible`** — bindable boolean prop for reactive visibility tracking without callbacks.
- **`whenVisible` snippet** — rendered only while the element is visible.
- **`whenHidden` snippet** — rendered only while the element is not visible.
- **`children` snippet** — always-rendered content inside the wrapper, independent of visibility.
- **`once`** prop — disconnects the observer after the element first becomes visible (ideal for one-shot animations and lazy loading).
- **`threshold`** prop — `number | number[]` controlling at what intersection ratio(s) to trigger (default `0`).
- **`rootMargin`** prop — CSS margin string to expand or shrink the detection area (default `'0px'`).
- **`root`** prop — custom scroll container instead of the browser viewport (default `null`).
- **`as`** prop — configurable HTML wrapper tag (default `'div'`).
- **`id`** and **`class`** props — forwarded directly to the wrapper element.
- **`SentinelProps`** TypeScript type exported from the package entry point.
- Full TypeScript support with JSDoc-annotated props.
- Zero runtime dependencies (peer dependency: Svelte `^5.0.0`).

[1.0.0]: https://github.com/ariefsn/svelte-sentinel/releases/tag/v1.0.0
