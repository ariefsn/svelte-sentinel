<script lang="ts">
	import { onMount, type Snippet } from 'svelte';

	/**
	 * Props for the Sentinel component.
	 *
	 * Sentinel wraps the browser's `IntersectionObserver` API into a reactive
	 * Svelte 5 component, letting you declaratively respond to an element
	 * entering or leaving the viewport (or a custom scroll container).
	 */
	export type SentinelProps = {
		/**
		 * Unique `id` for the wrapper element.
		 * If omitted, a random ID is auto-generated.
		 */
		id?: string;

		/**
		 * CSS class(es) to apply to the wrapper element.
		 */
		class?: string;

		/**
		 * HTML tag to use as the wrapper element.
		 * @default 'div'
		 * @example 'section' | 'article' | 'span' | 'li'
		 */
		as?: string;

		/**
		 * Called when the element **enters** the viewport (or root).
		 * Receives the raw `IntersectionObserverEntry` for advanced usage
		 * (e.g. reading `intersectionRatio`).
		 */
		onEnter?: (entry: IntersectionObserverEntry) => void;

		/**
		 * Called when the element **exits** the viewport (or root).
		 * Receives the raw `IntersectionObserverEntry`.
		 */
		onExit?: (entry: IntersectionObserverEntry) => void;

		/**
		 * Called whenever the element's visibility changes (enter **or** exit).
		 * @param isVisible - `true` if entering, `false` if exiting.
		 * @param entry - The raw `IntersectionObserverEntry`.
		 */
		onViewChange?: (isVisible: boolean, entry: IntersectionObserverEntry) => void;

		/**
		 * `IntersectionObserver` threshold(s). A number or array of numbers
		 * between `0` and `1`.
		 * - `0` — fires as soon as **any** pixel is visible (default).
		 * - `1` — fires only when the element is **fully** visible.
		 * - `[0, 0.5, 1]` — fires at 0 %, 50 %, and 100 % visibility.
		 * @default 0
		 */
		threshold?: number | number[];

		/**
		 * Margin around the root element, using CSS shorthand syntax
		 * (e.g. `'100px 0px'`).
		 * - Positive values **expand** the detection area (useful for
		 *   pre-loading content before it scrolls into view).
		 * - Negative values **shrink** the detection area.
		 * @default '0px'
		 */
		rootMargin?: string;

		/**
		 * The element used as the intersection viewport.
		 * - Set to a scrollable container element to observe visibility
		 *   within that container instead of the browser viewport.
		 * - `null` uses the browser viewport.
		 * @default null
		 */
		root?: Element | Document | null;

		/**
		 * When `true`, the observer automatically disconnects after the
		 * element becomes visible for the **first time**. Ideal for
		 * one-time animations or lazy-loading.
		 * @default false
		 */
		once?: boolean;

		/**
		 * Reactive flag indicating whether the element is currently visible.
		 * Use `bind:isVisible` on the parent to read this value reactively
		 * without needing a callback.
		 * @default false
		 */
		isVisible?: boolean;

		/**
		 * Content that is **always** rendered inside the sentinel wrapper,
		 * regardless of visibility.
		 */
		children?: Snippet;

		/**
		 * Content rendered **only while the element is visible**.
		 * Swaps with `whenHidden` as the element enters/exits the viewport.
		 */
		whenVisible?: Snippet;

		/**
		 * Content rendered **only while the element is not visible**.
		 * Swaps with `whenVisible` as the element enters/exits the viewport.
		 */
		whenHidden?: Snippet;
	};

	let {
		id,
		class: className,
		as: tag = 'div',
		onEnter,
		onExit,
		onViewChange,
		threshold = 0,
		rootMargin = '0px',
		root = null,
		once = false,
		isVisible = $bindable(false),
		children,
		whenVisible,
		whenHidden
	}: SentinelProps = $props();

	let ref: Element | null = $state(null);

	onMount(() => {
		if (!ref) return;

		const observer = new IntersectionObserver(
			(entries) => {
				const entry = entries[0];
				if (!entry) return;

				const visible = entry.isIntersecting;
				isVisible = visible;
				onViewChange?.(visible, entry);

				if (visible) {
					onEnter?.(entry);
					if (once) observer.disconnect();
				} else {
					onExit?.(entry);
				}
			},
			{ threshold, rootMargin, root }
		);

		observer.observe(ref);
		return () => observer.disconnect();
	});
</script>

<!--
  @component
  **Sentinel** — a lightweight Svelte 5 wrapper around `IntersectionObserver`.

  Detects when the wrapped element enters or exits the viewport and exposes
  callbacks, a bindable `isVisible` flag, and conditional snippet slots
  (`whenVisible` / `whenHidden`).

  @example
  ```svelte
  <Sentinel onEnter={() => console.log('visible!')} onExit={() => console.log('hidden!')}>
    <p>Watch me scroll!</p>
  </Sentinel>
  ```
-->
<svelte:element this={tag} {id} class={className} bind:this={ref}>
	{@render children?.()}
	{#if isVisible}
		{@render whenVisible?.()}
	{:else}
		{@render whenHidden?.()}
	{/if}
</svelte:element>
