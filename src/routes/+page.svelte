<script lang="ts">
	import { Sentinel } from '$lib';

	// Track enter/exit counts for the counter demo
	let enterCount = $state(0);
	let exitCount = $state(0);

	// Bind-based visibility tracking
	let heroVisible = $state(false);
	let featureVisible = $state(false);

	// Status log
	let log = $state<string[]>([]);

	function addLog(msg: string) {
		log = [`[${new Date().toLocaleTimeString()}] ${msg}`, ...log].slice(0, 8);
	}
</script>

<!-- Sticky status bar powered by bind:isVisible -->
<div class="status-bar">
	<span>svelte-sentinel demo</span>
	<span class="badge {heroVisible ? 'on' : 'off'}">Hero {heroVisible ? 'IN' : 'OUT'}</span>
	<span class="badge {featureVisible ? 'on' : 'off'}">Features {featureVisible ? 'IN' : 'OUT'}</span
	>
	<span style="margin-left:auto">↓ scroll to explore</span>
</div>

<!-- ── Section 1: bind:isVisible ──────────────────────────────────────── -->
<section style="padding-top:5rem">
	<Sentinel bind:isVisible={heroVisible} threshold={0.5}>
		<div class="card" class:visible={heroVisible}>
			<h1>svelte-sentinel</h1>
			<p>
				Declarative <code>IntersectionObserver</code> for Svelte 5. The sticky bar above tracks this
				card's visibility using <code>bind:isVisible</code>.
			</p>
			<p>Border turns green when this card is in view.</p>
		</div>
	</Sentinel>
</section>

<!-- ── Section 2: onEnter / onExit callbacks ──────────────────────────── -->
<section>
	<h2>onEnter &amp; onExit callbacks</h2>
	<p>Every time this box crosses the viewport edge, the counters update.</p>

	<Sentinel
		onEnter={() => {
			enterCount++;
			addLog('onEnter fired');
		}}
		onExit={() => {
			exitCount++;
			addLog('onExit fired');
		}}
	>
		<div class="counter-grid">
			<div class="counter-cell">
				<div class="num">{enterCount}</div>
				<div class="label">onEnter</div>
			</div>
			<div class="counter-cell">
				<div class="num">{exitCount}</div>
				<div class="label">onExit</div>
			</div>
		</div>
	</Sentinel>

	<div class="log">
		{#each log as entry}
			<p>{entry}</p>
		{/each}
		{#if log.length === 0}
			<p style="color:#475569">Events will appear here…</p>
		{/if}
	</div>
</section>

<!-- ── Section 3: once — animate on scroll ────────────────────────────── -->
<section>
	<h2>once — animate on scroll</h2>
	<p>
		With <code>once=true</code> the observer disconnects after the first entry. The animation triggers
		exactly once.
	</p>

	<Sentinel once>
		{#snippet whenVisible()}
			<div class="animate-box in-view">I animated in — observer is now disconnected!</div>
		{/snippet}
		{#snippet whenHidden()}
			<div class="animate-box">Waiting to enter viewport…</div>
		{/snippet}
	</Sentinel>
</section>

<!-- ── Section 4: whenVisible / whenHidden snippets ────────────────────── -->
<section>
	<Sentinel bind:isVisible={featureVisible}>
		{#snippet whenVisible()}
			<div class="snippet-visible">
				<h2>whenVisible</h2>
				<p style="color:inherit; margin-top:0.5rem">This element is in the viewport right now.</p>
			</div>
		{/snippet}
		{#snippet whenHidden()}
			<div class="snippet-hidden">
				<h2>whenHidden</h2>
				<p style="color:inherit; margin-top:0.5rem">Scroll this into view to swap the content.</p>
			</div>
		{/snippet}
	</Sentinel>
	<p>
		Use <code>whenVisible</code> and <code>whenHidden</code> snippets to declaratively swap content based
		on viewport position — no JavaScript logic required in the parent.
	</p>
</section>

<!-- ── Section 5: lazy load with rootMargin ───────────────────────────── -->
<section>
	<h2>Lazy loading with rootMargin</h2>
	<p>
		<code>rootMargin="200px"</code> pre-triggers the observer 200 px before the element enters the viewport,
		giving you time to start loading assets early.
	</p>

	<Sentinel rootMargin="200px" once>
		{#snippet whenVisible()}
			<!-- Replace src with a real image URL in production -->
			<img
				class="lazy-image"
				src="https://picsum.photos/seed/sentinel/640/400"
				alt="Lazy-loaded landscape"
			/>
		{/snippet}
		{#snippet whenHidden()}
			<div class="lazy-placeholder">Image will load when nearby…</div>
		{/snippet}
	</Sentinel>
</section>

<!-- ── Footer ─────────────────────────────────────────────────────────── -->
<section style="min-height:50vh; background:#0f172a; color:#f8fafc">
	<h2 style="color:#f8fafc">@ariefsn/svelte-sentinel</h2>
	<p style="color:#94a3b8">Lightweight · Zero dependencies · Svelte 5 runes · TypeScript-first</p>
	<a
		href="https://github.com/ariefsn/svelte-sentinel"
		style="color:#60a5fa"
		target="_blank"
		rel="noreferrer"
	>
		View on GitHub →
	</a>
</section>

<style>
	:global(*) {
		box-sizing: border-box;
		margin: 0;
		padding: 0;
	}

	:global(body) {
		font-family: system-ui, sans-serif;
		line-height: 1.6;
		color: #1a1a1a;
	}

	/* ── sticky status bar ─────────────────────────────────────── */
	.status-bar {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 100;
		display: flex;
		gap: 1rem;
		align-items: center;
		padding: 0.5rem 1.5rem;
		background: #0f172a;
		color: #f8fafc;
		font-size: 0.8rem;
		font-family: monospace;
	}

	.status-bar .badge {
		padding: 0.2rem 0.6rem;
		border-radius: 999px;
		font-size: 0.75rem;
		font-weight: 600;
	}

	.badge.on {
		background: #22c55e;
		color: #fff;
	}

	.badge.off {
		background: #475569;
		color: #cbd5e1;
	}

	/* ── sections ─────────────────────────────────────────────── */
	section {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 4rem 2rem;
		gap: 1.5rem;
		text-align: center;
	}

	section:nth-child(even) {
		background: #f8fafc;
	}

	h1 {
		font-size: clamp(2rem, 5vw, 3.5rem);
		font-weight: 800;
		letter-spacing: -0.02em;
	}

	h2 {
		font-size: clamp(1.4rem, 3vw, 2rem);
		font-weight: 700;
	}

	p {
		max-width: 560px;
		color: #475569;
	}

	code {
		background: #e2e8f0;
		padding: 0.1em 0.4em;
		border-radius: 4px;
		font-size: 0.9em;
	}

	/* ── demo card ────────────────────────────────────────────── */
	.card {
		border: 2px solid #e2e8f0;
		border-radius: 1rem;
		padding: 1.5rem 2rem;
		width: 100%;
		max-width: 480px;
		transition:
			border-color 0.3s,
			box-shadow 0.3s;
		background: #fff;
	}

	.card.visible {
		border-color: #22c55e;
		box-shadow: 0 0 0 4px #bbf7d0;
	}

	/* ── animate-on-scroll ────────────────────────────────────── */
	.animate-box {
		padding: 2rem;
		background: #6366f1;
		color: #fff;
		border-radius: 1rem;
		max-width: 400px;
		width: 100%;
		font-size: 1.1rem;
		font-weight: 600;
		opacity: 0;
		transform: translateY(40px);
		transition:
			opacity 0.6s ease,
			transform 0.6s ease;
	}

	.animate-box.in-view {
		opacity: 1;
		transform: translateY(0);
	}

	/* ── counter demo ─────────────────────────────────────────── */
	.counter-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1rem;
		max-width: 360px;
		width: 100%;
	}

	.counter-cell {
		background: #f1f5f9;
		border-radius: 0.75rem;
		padding: 1rem;
		text-align: center;
	}

	.counter-cell .num {
		font-size: 2.5rem;
		font-weight: 800;
		line-height: 1;
	}

	.counter-cell .label {
		font-size: 0.75rem;
		color: #64748b;
		margin-top: 0.25rem;
	}

	/* ── log ──────────────────────────────────────────────────── */
	.log {
		background: #0f172a;
		color: #7dd3fc;
		border-radius: 0.75rem;
		padding: 1rem;
		font-family: monospace;
		font-size: 0.78rem;
		text-align: left;
		max-width: 480px;
		width: 100%;
		min-height: 120px;
	}

	.log p {
		color: #7dd3fc;
		margin: 0;
		max-width: 100%;
	}

	/* ── snippet demo ─────────────────────────────────────────── */
	.snippet-visible {
		background: #dcfce7;
		border: 2px solid #22c55e;
		color: #166534;
		padding: 1rem 2rem;
		border-radius: 0.75rem;
		font-weight: 600;
	}

	.snippet-hidden {
		background: #fef2f2;
		border: 2px solid #f87171;
		color: #991b1b;
		padding: 1rem 2rem;
		border-radius: 0.75rem;
		font-weight: 600;
	}

	/* ── lazy image ───────────────────────────────────────────── */
	.lazy-placeholder {
		width: 320px;
		height: 200px;
		background: #e2e8f0;
		border-radius: 0.75rem;
		display: flex;
		align-items: center;
		justify-content: center;
		color: #94a3b8;
		font-size: 0.9rem;
	}

	.lazy-image {
		width: 320px;
		height: 200px;
		object-fit: cover;
		border-radius: 0.75rem;
		animation: fadeIn 0.5s ease;
	}

	@keyframes fadeIn {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
</style>
