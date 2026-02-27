import { page } from 'vitest/browser';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { render } from 'vitest-browser-svelte';
import Page from './+page.svelte';

describe('/+page.svelte', () => {
	beforeEach(() => {
		// Stub IntersectionObserver so the Sentinel components in the demo
		// page mount without errors in the browser test environment.
		vi.stubGlobal(
			'IntersectionObserver',
			vi.fn(() => ({
				observe: vi.fn(),
				disconnect: vi.fn(),
				unobserve: vi.fn(),
				root: null,
				rootMargin: '',
				thresholds: []
			}))
		);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('renders the demo heading', async () => {
		render(Page);

		const heading = page.getByRole('heading', { level: 1 });
		await expect.element(heading).toBeInTheDocument();
		await expect.element(heading).toHaveTextContent('svelte-sentinel');
	});

	it('renders the status bar', async () => {
		render(Page);

		await expect.element(page.getByText('svelte-sentinel demo')).toBeInTheDocument();
	});

	it('renders the once section heading', async () => {
		render(Page);

		await expect
			.element(page.getByRole('heading', { name: /animate on scroll/i }))
			.toBeInTheDocument();
	});

	it('renders the lazy loading section', async () => {
		render(Page);

		await expect
			.element(page.getByRole('heading', { name: /lazy loading/i }))
			.toBeInTheDocument();
	});
});
