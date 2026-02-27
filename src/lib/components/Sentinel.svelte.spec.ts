import { page } from 'vitest/browser';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';
import Sentinel from './Sentinel.svelte';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

type MockObserver = {
	observe: ReturnType<typeof vi.fn>;
	disconnect: ReturnType<typeof vi.fn>;
	unobserve: ReturnType<typeof vi.fn>;
	root: null;
	rootMargin: string;
	thresholds: number[];
};

/** Creates a minimal IntersectionObserverEntry-like object. */
function makeEntry(overrides: Partial<IntersectionObserverEntry> = {}): IntersectionObserverEntry {
	return {
		isIntersecting: false,
		intersectionRatio: 0,
		boundingClientRect: new DOMRect(),
		intersectionRect: new DOMRect(),
		rootBounds: null,
		target: document.createElement('div'),
		time: performance.now(),
		...overrides
	};
}

// ---------------------------------------------------------------------------
// Test suite
// ---------------------------------------------------------------------------

describe('Sentinel', () => {
	let mockObserver: MockObserver;
	let triggerIntersection: (entries: Partial<IntersectionObserverEntry>[]) => void;
	let MockIO: ReturnType<typeof vi.fn>;

	beforeEach(() => {
		mockObserver = {
			observe: vi.fn(),
			disconnect: vi.fn(),
			unobserve: vi.fn(),
			root: null,
			rootMargin: '',
			thresholds: []
		};

		MockIO = vi.fn((callback: IntersectionObserverCallback) => {
			triggerIntersection = (entries) => {
				callback(
					entries.map((e) => makeEntry(e)),
					mockObserver as unknown as IntersectionObserver
				);
			};
			return mockObserver;
		});

		vi.stubGlobal('IntersectionObserver', MockIO);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	// -------------------------------------------------------------------------
	// Rendering
	// -------------------------------------------------------------------------

	it('renders the wrapper element', async () => {
		render(Sentinel);
		// Default tag is div — query any element rendered by the component
		// vitest-browser locator matches any element in the document
		await expect.element(page.getByRole('generic').first()).toBeInTheDocument();
	});

	it('renders children inside the wrapper', async () => {
		const children = createRawSnippet(() => ({
			render: () => '<span>Hello Sentinel</span>'
		}));

		render(Sentinel, { props: { children } });

		await expect.element(page.getByText('Hello Sentinel')).toBeInTheDocument();
	});

	it('applies a custom id to the wrapper element', async () => {
		render(Sentinel, { props: { id: 'my-sentinel' } });

		const el = document.getElementById('my-sentinel');
		expect(el).not.toBeNull();
	});

	it('applies a custom class to the wrapper element', async () => {
		render(Sentinel, { props: { class: 'custom-class' } });

		const el = document.querySelector('.custom-class');
		expect(el).not.toBeNull();
	});

	// -------------------------------------------------------------------------
	// Observer lifecycle
	// -------------------------------------------------------------------------

	it('creates an IntersectionObserver on mount', () => {
		render(Sentinel);
		expect(MockIO).toHaveBeenCalledOnce();
	});

	it('starts observing the wrapper element', () => {
		render(Sentinel);
		expect(mockObserver.observe).toHaveBeenCalledOnce();
		expect(mockObserver.observe).toHaveBeenCalledWith(expect.any(Element));
	});

	it('passes threshold and rootMargin to the observer', () => {
		render(Sentinel, { props: { threshold: 0.5, rootMargin: '50px' } });

		expect(MockIO).toHaveBeenCalledWith(
			expect.any(Function),
			expect.objectContaining({ threshold: 0.5, rootMargin: '50px' })
		);
	});

	it('passes a custom root element to the observer', () => {
		const root = document.createElement('div');
		render(Sentinel, { props: { root } });

		expect(MockIO).toHaveBeenCalledWith(
			expect.any(Function),
			expect.objectContaining({ root })
		);
	});

	it('disconnects the observer when the component unmounts', () => {
		const { unmount } = render(Sentinel);
		unmount();
		expect(mockObserver.disconnect).toHaveBeenCalledOnce();
	});

	// -------------------------------------------------------------------------
	// Callbacks
	// -------------------------------------------------------------------------

	it('calls onEnter when the element becomes visible', () => {
		const onEnter = vi.fn();
		render(Sentinel, { props: { onEnter } });

		triggerIntersection([{ isIntersecting: true, intersectionRatio: 1 }]);

		expect(onEnter).toHaveBeenCalledOnce();
		expect(onEnter).toHaveBeenCalledWith(expect.objectContaining({ isIntersecting: true }));
	});

	it('calls onExit when the element becomes hidden', () => {
		const onExit = vi.fn();
		render(Sentinel, { props: { onExit } });

		triggerIntersection([{ isIntersecting: false, intersectionRatio: 0 }]);

		expect(onExit).toHaveBeenCalledOnce();
		expect(onExit).toHaveBeenCalledWith(expect.objectContaining({ isIntersecting: false }));
	});

	it('calls onViewChange with true when visible', () => {
		const onViewChange = vi.fn();
		render(Sentinel, { props: { onViewChange } });

		triggerIntersection([{ isIntersecting: true }]);

		expect(onViewChange).toHaveBeenCalledWith(true, expect.any(Object));
	});

	it('calls onViewChange with false when hidden', () => {
		const onViewChange = vi.fn();
		render(Sentinel, { props: { onViewChange } });

		triggerIntersection([{ isIntersecting: false }]);

		expect(onViewChange).toHaveBeenCalledWith(false, expect.any(Object));
	});

	it('does not call onEnter when element is not intersecting', () => {
		const onEnter = vi.fn();
		render(Sentinel, { props: { onEnter } });

		triggerIntersection([{ isIntersecting: false }]);

		expect(onEnter).not.toHaveBeenCalled();
	});

	it('does not call onExit when element is intersecting', () => {
		const onExit = vi.fn();
		render(Sentinel, { props: { onExit } });

		triggerIntersection([{ isIntersecting: true }]);

		expect(onExit).not.toHaveBeenCalled();
	});

	// -------------------------------------------------------------------------
	// once mode
	// -------------------------------------------------------------------------

	it('disconnects after first visibility when once=true', () => {
		render(Sentinel, { props: { once: true } });

		triggerIntersection([{ isIntersecting: true }]);

		expect(mockObserver.disconnect).toHaveBeenCalledOnce();
	});

	it('does not disconnect on exit when once=true', () => {
		render(Sentinel, { props: { once: true } });

		triggerIntersection([{ isIntersecting: false }]);

		expect(mockObserver.disconnect).not.toHaveBeenCalled();
	});

	it('still fires onEnter before disconnecting when once=true', () => {
		const onEnter = vi.fn();
		render(Sentinel, { props: { once: true, onEnter } });

		triggerIntersection([{ isIntersecting: true }]);

		expect(onEnter).toHaveBeenCalledOnce();
		expect(mockObserver.disconnect).toHaveBeenCalledOnce();
	});

	// -------------------------------------------------------------------------
	// Conditional snippets
	// -------------------------------------------------------------------------

	it('renders whenHidden snippet when not visible (initial state)', async () => {
		const whenHidden = createRawSnippet(() => ({
			render: () => '<span>Out of view</span>'
		}));

		render(Sentinel, { props: { whenHidden } });

		await expect.element(page.getByText('Out of view')).toBeInTheDocument();
	});

	it('renders whenVisible snippet after element becomes visible', async () => {
		const whenVisible = createRawSnippet(() => ({
			render: () => '<span>In view!</span>'
		}));

		render(Sentinel, { props: { whenVisible } });

		// Not yet visible
		await expect.element(page.getByText('In view!')).not.toBeInTheDocument();

		// Trigger visibility
		triggerIntersection([{ isIntersecting: true }]);

		await expect.element(page.getByText('In view!')).toBeInTheDocument();
	});

	it('hides whenHidden snippet after element becomes visible', async () => {
		const whenHidden = createRawSnippet(() => ({
			render: () => '<span>Hidden state</span>'
		}));

		render(Sentinel, { props: { whenHidden } });

		await expect.element(page.getByText('Hidden state')).toBeInTheDocument();

		triggerIntersection([{ isIntersecting: true }]);

		await expect.element(page.getByText('Hidden state')).not.toBeInTheDocument();
	});

	it('swaps between whenVisible and whenHidden on visibility change', async () => {
		const whenVisible = createRawSnippet(() => ({
			render: () => '<span>Visible</span>'
		}));
		const whenHidden = createRawSnippet(() => ({
			render: () => '<span>Hidden</span>'
		}));

		render(Sentinel, { props: { whenVisible, whenHidden } });

		// Initial: hidden
		await expect.element(page.getByText('Hidden')).toBeInTheDocument();
		await expect.element(page.getByText('Visible')).not.toBeInTheDocument();

		// Enter viewport
		triggerIntersection([{ isIntersecting: true }]);
		await expect.element(page.getByText('Visible')).toBeInTheDocument();
		await expect.element(page.getByText('Hidden')).not.toBeInTheDocument();

		// Exit viewport
		triggerIntersection([{ isIntersecting: false }]);
		await expect.element(page.getByText('Hidden')).toBeInTheDocument();
		await expect.element(page.getByText('Visible')).not.toBeInTheDocument();
	});

	it('always renders children regardless of visibility', async () => {
		const children = createRawSnippet(() => ({
			render: () => '<span>Always here</span>'
		}));

		render(Sentinel, { props: { children } });

		await expect.element(page.getByText('Always here')).toBeInTheDocument();

		triggerIntersection([{ isIntersecting: true }]);

		await expect.element(page.getByText('Always here')).toBeInTheDocument();

		triggerIntersection([{ isIntersecting: false }]);

		await expect.element(page.getByText('Always here')).toBeInTheDocument();
	});
});
