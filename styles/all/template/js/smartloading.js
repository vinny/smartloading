/* Smart Loading extension for phpBB */

(function () {
	'use strict';

	const DEFAULTS = {
		enabled: true,
		mode: 2,
		threshold: 300,
		maxCache: 10,
		showPageDivider: true,
		showTopButton: true,
		restoreScroll: true,
		updateUrl: true,
		infiniteScroll: true,
		detectSlowConn: true,
		showProgressBar: true,
		showMinimap: true,
		skeletonLoader: true,
		adFrequency: 3,
		adCode: '',
		lang: {
			loadMore: '',
			loading: '',
			retry: '',
			noMore: '',
			backToTop: '',
			newItems: '',
			page: '',
			advertisement: ''
		}
	};

	function resolveUrl(rawHref, baseUrl) {
		if (!rawHref) {
			return null;
		}
		try {
			return new URL(rawHref, baseUrl || window.location.href).href;
		} catch (_e) {
			return null;
		}
	}

	function isSameOrigin(url) {
		try {
			return new URL(url, window.location.href).origin === window.location.origin;
		} catch (_e) {
			return false;
		}
	}

	function parsePageInfo(doc) {
		const pagination = doc.querySelector('.action-bar .pagination') || doc.querySelector('.pagination');
		if (!pagination) {
			return { currentPage: 1, totalPages: 1 };
		}

		const activeLi = pagination.querySelector('li.active');
		const currentPage = activeLi ? (parseInt(activeLi.textContent.trim(), 10) || 1) : 1;
		let maxPage = currentPage;

		pagination.querySelectorAll('li a').forEach((link) => {
			const num = parseInt(link.textContent.trim(), 10);
			if (!isNaN(num) && num > maxPage) {
				maxPage = num;
			}
		});

		return { currentPage, totalPages: maxPage };
	}

	function findNextPageUrl(doc, baseUrl) {
		const info = parsePageInfo(doc);
		if (info.currentPage >= info.totalPages) {
			return null;
		}

		const nextLink = doc.querySelector('.action-bar .pagination li.next a, .action-bar .pagination a[rel="next"]');
		if (nextLink) {
			return resolveUrl(nextLink.getAttribute('href'), baseUrl);
		}

		const activeItem = doc.querySelector('.action-bar .pagination li.active');
		const nextA = activeItem && activeItem.nextElementSibling ? activeItem.nextElementSibling.querySelector('a') : null;
		return nextA ? resolveUrl(nextA.getAttribute('href'), baseUrl) : null;
	}

	function findPrevPageUrl(doc, baseUrl) {
		const info = parsePageInfo(doc);
		if (info.currentPage <= 1) {
			return null;
		}

		const prevLink = doc.querySelector('.action-bar .pagination li.previous a, .action-bar .pagination a[rel="prev"]');
		if (prevLink) {
			return resolveUrl(prevLink.getAttribute('href'), baseUrl);
		}

		const activeItem = doc.querySelector('.action-bar .pagination li.active');
		const prevA = activeItem && activeItem.previousElementSibling ? activeItem.previousElementSibling.querySelector('a') : null;
		if (prevA) {
			const pageNum = parseInt(prevA.textContent.trim(), 10);
			if (!isNaN(pageNum) && pageNum < info.currentPage) {
				return resolveUrl(prevA.getAttribute('href'), baseUrl);
			}
		}

		return null;
	}

	function getTopicPosts(doc) {
		const valid = [];
		doc.querySelectorAll('#page-body div.post, #page-body div[id^="p"]').forEach((el) => {
			if (
				el.tagName === 'DIV' &&
				(el.classList.contains('post') || /^p\d+$/.test(el.id)) &&
				!el.closest('#page-header, #page-footer, #qr_postform, .action-bar')
			) {
				valid.push(el);
			}
		});
		return valid;
	}

	function getForumTopicsList(doc) {
		const regular = doc.querySelector('.forumbg:not(.announcement) ul.topiclist.topics');
		if (regular) {
			return regular;
		}
		const lists = doc.querySelectorAll('ul.topiclist.topics');
		return lists.length > 0 ? lists[lists.length - 1] : null;
	}

	function getForumTopics(doc) {
		const list = getForumTopicsList(doc);
		if (list) {
			return Array.from(list.querySelectorAll(':scope > li'));
		}
		return Array.from(doc.querySelectorAll('.topics > li, .topiclist.topics > li.row'));
	}

	function detectProvider(mode) {
		const body = document.body;
		const path = window.location.pathname;
		const isTopic =
			body.classList.contains('section-viewtopic') ||
			path.includes('viewtopic') ||
			(body.id === 'phpbb' && getTopicPosts(document).length > 0);

		if ((mode === 1 || mode === 2) && isTopic) {
			return {
				name: 'viewtopic',
				tag: 'div',
				getItems: (doc) => getTopicPosts(doc || document),
				getContainer: () => {
					const posts = getTopicPosts(document);
					return (posts[0] && posts[0].parentElement) || document.querySelector('#page-body') || body;
				}
			};
		}

		const isForum =
			body.classList.contains('section-viewforum') ||
			path.includes('viewforum') ||
			Boolean(getForumTopicsList(document));

		if ((mode === 0 || mode === 2) && isForum) {
			return {
				name: 'viewforum',
				tag: 'li',
				getItems: (doc) => getForumTopics(doc || document),
				getContainer: () => getForumTopicsList(document) || document.querySelector('.topics') || body
			};
		}

		return null;
	}

	function initSmartLoading() {
		if (window.smartLoadingInstance) {
			return;
		}

		const configEl = document.getElementById('smartloading-config');
		let raw = window.SmartLoadingConfig || {};
		const domLang = {};
		if (configEl) {
			if (configEl.dataset.smartloadingConfig) {
				try {
					raw = JSON.parse(configEl.dataset.smartloadingConfig);
				} catch (_e) {
					raw = {};
				}
			}
			const d = configEl.dataset;
			if (d.langLoadMore) domLang.loadMore = d.langLoadMore;
			if (d.langLoading) domLang.loading = d.langLoading;
			if (d.langRetry) domLang.retry = d.langRetry;
			if (d.langNoMore) domLang.noMore = d.langNoMore;
			if (d.langBackToTop) domLang.backToTop = d.langBackToTop;
			if (d.langNewItems) domLang.newItems = d.langNewItems;
			if (d.langPage) domLang.page = d.langPage;
			if (d.langAdvertisement) domLang.advertisement = d.langAdvertisement;
		}
		const cfg = Object.assign({}, DEFAULTS, raw);
		cfg.lang = Object.assign({}, DEFAULTS.lang, raw.lang || {}, domLang);

		if (!cfg.enabled) {
			return;
		}

		const provider = detectProvider(cfg.mode);
		if (!provider) {
			return;
		}

		const initialInfo = parsePageInfo(document);
		let currentPage = initialInfo.currentPage;
		let totalPages = initialInfo.totalPages;
		let nextUrl = findNextPageUrl(document, window.location.href);
		let prevUrl = findPrevPageUrl(document, window.location.href);

		if (totalPages <= 1 && !nextUrl && !prevUrl) {
			return;
		}

		const parser = new DOMParser();
		const activeRequests = new Map();
		const observerCallbacks = new Map();
		const pageAnchors = new Map();
		let sortedPages = [];
		let skeletonNodes = [];

		let isLoadingNext = false;
		let isLoadingPrev = false;
		let scrollTicking = false;
		let lastUrl = window.location.href;

		let bottomSentinel = null;
		let topSentinel = null;
		let topButton = null;
		let progressContainer = null;
		let progressText = null;
		let minimapContainer = null;
		let liveRegion = null;

		const adCode = (cfg.adCode || '').trim();
		const adFrequency = Math.max(1, parseInt(cfg.adFrequency, 10) || 3);

		function isSlowConnection() {
			if (!cfg.detectSlowConn) {
				return false;
			}
			const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
			if (!conn) {
				return false;
			}
			return Boolean(conn.saveData) || ['slow-2g', '2g', '3g'].includes(conn.effectiveType);
		}

		function shouldAutoLoad() {
			return Boolean(cfg.infiniteScroll) && 'IntersectionObserver' in window && !isSlowConnection();
		}

		const observer = 'IntersectionObserver' in window
			? new IntersectionObserver((entries) => {
				entries.forEach((entry) => {
					if (entry.isIntersecting) {
						const cb = observerCallbacks.get(entry.target);
						if (cb) {
							cb();
						}
					}
				});
			}, { root: null, rootMargin: `${cfg.threshold}px`, threshold: 0.1 })
			: null;

		function observeEl(el, cb) {
			if (observer && el) {
				observerCallbacks.set(el, cb);
				observer.observe(el);
			}
		}

		function unobserveEl(el) {
			if (observer && el) {
				observerCallbacks.delete(el);
				observer.unobserve(el);
			}
		}

		async function fetchPage(url) {
			if (!url || !isSameOrigin(url) || activeRequests.has(url)) {
				return null;
			}

			const controller = new AbortController();
			const timeoutId = window.setTimeout(() => controller.abort(), 15000);
			activeRequests.set(url, controller);

			try {
				const response = await fetch(url, {
					credentials: 'same-origin',
					signal: controller.signal,
					headers: { 'X-Requested-With': 'XMLHttpRequest' }
				});

				if (!response.ok) {
					throw new Error(`HTTP ${response.status}`);
				}

				const contentType = response.headers.get('content-type') || '';
				if (contentType && !contentType.includes('text/html')) {
					throw new Error(`Unexpected content-type: ${contentType}`);
				}

				const html = await response.text();
				const doc = parser.parseFromString(html, 'text/html');

				if (response.redirected || doc.querySelector('#login')) {
					return null;
				}

				return doc;
			} catch (error) {
				if (error.name !== 'AbortError') {
					console.error('SmartLoading: Failed to fetch page', url, error);
				}
				return null;
			} finally {
				window.clearTimeout(timeoutId);
				activeRequests.delete(url);
			}
		}

		function updateHistoryUrl(url) {
			if (!cfg.updateUrl || !url || url === lastUrl || !isSameOrigin(url)) {
				return;
			}
			try {
				const parsed = new URL(url, window.location.href);
				lastUrl = parsed.href;
				if (window.history && window.history.replaceState) {
					window.history.replaceState({ url: parsed.href }, '', parsed.href);
				}
			} catch (_e) {
				// Ignore invalid URLs
			}
		}

		function initScrollRestoration() {
			if (!cfg.restoreScroll || !('sessionStorage' in window)) {
				return;
			}
			const key = `smartloading_scroll_${window.location.pathname}${window.location.search}`;

			window.addEventListener('pagehide', () => {
				try {
					sessionStorage.setItem(key, JSON.stringify({
						top: window.scrollY || window.pageYOffset,
						url: window.location.href
					}));
				} catch (_e) {
					// Ignore storage errors
				}
			});

			const restore = () => {
				if (window.location.hash) {
					return;
				}
				try {
					const saved = sessionStorage.getItem(key);
					if (saved) {
						const data = JSON.parse(saved);
						if (data && data.top && data.url === window.location.href) {
							window.scrollTo(0, data.top);
						}
						sessionStorage.removeItem(key);
					}
				} catch (_e) {
					// Ignore parse errors
				}
			};

			if (document.readyState === 'complete') {
				restore();
			} else {
				window.addEventListener('load', restore, { once: true });
			}
		}

		function registerPageAnchor(pageNum, element, url) {
			if (!pageNum || !element) {
				return;
			}
			pageAnchors.set(pageNum, { element, url });
			sortedPages = Array.from(pageAnchors.keys()).sort((a, b) => a - b);
		}

		function announce(message) {
			if (!liveRegion || !message) {
				return;
			}
			liveRegion.textContent = '';
			window.requestAnimationFrame(() => {
				liveRegion.textContent = message;
			});
		}

		function updateProgressBar() {
			if (!cfg.showProgressBar || totalPages <= 1) {
				return;
			}
			if (!progressContainer) {
				progressContainer = document.createElement('div');
				progressContainer.className = 'smartloading-progressbar';
				progressContainer.setAttribute('aria-hidden', 'true');
				progressText = document.createElement('span');
				progressText.className = 'smartloading-progressbar-text';
				progressContainer.appendChild(progressText);
				document.body.appendChild(progressContainer);
			}
			progressText.textContent = `${cfg.lang.page} ${currentPage} / ${totalPages}`;
			const pct = Math.min(100, Math.max(0, Math.round((currentPage / totalPages) * 100)));
			progressContainer.style.setProperty('--smartloading-progress', `${pct}%`);
			progressContainer.classList.add('smartloading-visible');
		}

		function updateMinimap() {
			if (!cfg.showMinimap || totalPages <= 1) {
				return;
			}
			if (!minimapContainer) {
				minimapContainer = document.createElement('nav');
				minimapContainer.className = 'smartloading-minimap';
				minimapContainer.setAttribute('aria-label', cfg.lang.page);
				document.body.appendChild(minimapContainer);
			}

			minimapContainer.classList.add('smartloading-visible');
			minimapContainer.textContent = '';

			const maxSegments = Math.min(totalPages, 15);
			const activeSegment = Math.min(maxSegments, Math.max(1, Math.round((currentPage / totalPages) * maxSegments)));
			const fragment = document.createDocumentFragment();

			for (let i = 1; i <= maxSegments; i++) {
				const pageNum = Math.round((i / maxSegments) * totalPages);
				const seg = document.createElement('button');
				seg.type = 'button';
				seg.className = 'smartloading-minimap-segment';
				seg.title = `${cfg.lang.page} ${pageNum}`;
				seg.setAttribute('aria-label', `${cfg.lang.page} ${pageNum}`);

				if (i === activeSegment) {
					seg.classList.add('smartloading-active');
					seg.setAttribute('aria-current', 'true');
				}

				seg.addEventListener('click', () => {
					const target = document.querySelector(`[data-smartloading-divider="${pageNum}"], [data-smartloading-page="${pageNum}"]`);
					if (target) {
						target.scrollIntoView({ behavior: 'smooth', block: 'start' });
					} else if (bottomSentinel) {
						bottomSentinel.scrollIntoView({ behavior: 'smooth', block: 'center' });
					}
				});

				fragment.appendChild(seg);
			}

			minimapContainer.appendChild(fragment);
		}

		function showSkeleton(targetSentinel, count) {
			if (!cfg.skeletonLoader || !targetSentinel || !targetSentinel.parentElement) {
				return;
			}
			hideSkeleton();
			const fragment = document.createDocumentFragment();
			for (let i = 0; i < count; i++) {
				const el = document.createElement(provider.tag);
				el.className = 'smartloading-skeleton';
				el.setAttribute('aria-hidden', 'true');
				skeletonNodes.push(el);
				fragment.appendChild(el);
			}
			targetSentinel.parentElement.insertBefore(fragment, targetSentinel);
		}

		function hideSkeleton() {
			skeletonNodes.forEach((node) => node.remove());
			skeletonNodes = [];
		}

		function maybeInjectAd(pageNum, beforeEl) {
			if (!adCode || !beforeEl || !beforeEl.parentElement || pageNum <= 1) {
				return;
			}
			if (adFrequency !== 1 && (pageNum % adFrequency !== 0)) {
				return;
			}

			const wrapper = document.createElement(provider.tag);
			wrapper.className = 'smartloading-ad-wrapper';

			const label = document.createElement('div');
			label.className = 'smartloading-ad-label';
			label.textContent = cfg.lang.advertisement;

			const content = document.createElement('div');
			content.className = 'smartloading-ad-content';
			content.innerHTML = adCode;

			wrapper.appendChild(label);
			wrapper.appendChild(content);
			beforeEl.parentElement.insertBefore(wrapper, beforeEl);

			content.querySelectorAll('script').forEach((oldScript) => {
				const newScript = document.createElement('script');
				Array.from(oldScript.attributes).forEach((attr) => {
					newScript.setAttribute(attr.name, attr.value);
				});
				if (oldScript.textContent) {
					newScript.textContent = oldScript.textContent;
				}
				oldScript.parentNode.replaceChild(newScript, oldScript);
			});
		}

		function buildItemsFragment(rawItems, pageNum, pageUrl) {
			const uniqueItems = rawItems.filter((item) => !item.id || !document.getElementById(item.id));
			const fragment = document.createDocumentFragment();
			const clonedItems = [];

			if (uniqueItems.length === 0) {
				return { fragment, items: clonedItems, anchor: null };
			}

			let divider = null;
			if (cfg.showPageDivider && pageNum) {
				divider = document.createElement(provider.tag);
				divider.className = 'smartloading-page-divider';
				divider.setAttribute('data-smartloading-divider', pageNum);
				const span = document.createElement('span');
				span.textContent = `${cfg.lang.page} ${pageNum}`;
				divider.appendChild(span);
				fragment.appendChild(divider);
			}

			uniqueItems.forEach((item) => {
				const clone = item.cloneNode(true);
				clone.classList.add('smartloading-highlight', 'smartloading-deferred');
				if (pageNum) {
					clone.setAttribute('data-smartloading-page', pageNum);
				}
				if (pageUrl) {
					clone.setAttribute('data-smartloading-url', pageUrl);
				}
				fragment.appendChild(clone);
				clonedItems.push(clone);
			});

			return { fragment, items: clonedItems, anchor: divider || clonedItems[0] };
		}

		function renderSentinelButton(sentinel, label, onClick) {
			if (!sentinel) {
				return;
			}
			sentinel.textContent = '';
			const btn = document.createElement('button');
			btn.type = 'button';
			btn.className = 'smartloading-load-more-btn button2';
			btn.textContent = label;
			btn.addEventListener('click', () => {
				btn.disabled = true;
				btn.textContent = cfg.lang.loading;
				onClick();
			});
			sentinel.appendChild(btn);
		}

		function updateActivePage() {
			if (sortedPages.length === 0) {
				return;
			}

			const triggerLine = 220;
			let activePage = null;
			let activeUrl = null;

			for (const pageNum of sortedPages) {
				const anchor = pageAnchors.get(pageNum);
				if (!anchor || !anchor.element.isConnected) {
					continue;
				}
				if (anchor.element.getBoundingClientRect().top <= triggerLine) {
					activePage = pageNum;
					activeUrl = anchor.url;
				} else {
					break;
				}
			}

			if (activePage === null) {
				activePage = sortedPages[0];
				activeUrl = pageAnchors.get(activePage).url;
			}

			if (activePage && activePage !== currentPage) {
				currentPage = activePage;
				if (activeUrl) {
					updateHistoryUrl(activeUrl);
				}
				updateProgressBar();
				updateMinimap();

				document.dispatchEvent(new CustomEvent('smartloading:page_changed', {
					detail: { currentPage, totalPages, url: activeUrl }
				}));
			}
		}

		function attachBottomTrigger() {
			if (!bottomSentinel) {
				return;
			}
			if (shouldAutoLoad()) {
				bottomSentinel.textContent = '';
				observeEl(bottomSentinel, loadNextPage);
			} else {
				unobserveEl(bottomSentinel);
				renderSentinelButton(bottomSentinel, cfg.lang.loadMore, loadNextPage);
			}
		}

		async function loadNextPage() {
			if (isLoadingNext || !nextUrl) {
				return;
			}

			isLoadingNext = true;
			showSkeleton(bottomSentinel, 2);

			const requestUrl = nextUrl;
			const doc = await fetchPage(requestUrl);
			hideSkeleton();

			if (!doc) {
				isLoadingNext = false;
				if (bottomSentinel) {
					unobserveEl(bottomSentinel);
					renderSentinelButton(bottomSentinel, cfg.lang.retry, loadNextPage);
				}
				announce(cfg.lang.retry);
				return;
			}

			const rawItems = provider.getItems(doc);
			const info = parsePageInfo(doc);
			const nextPageNum = info.currentPage;
			if (info.totalPages > totalPages) {
				totalPages = info.totalPages;
			}
			nextUrl = findNextPageUrl(doc, requestUrl);

			const { fragment, items, anchor } = buildItemsFragment(rawItems, nextPageNum, requestUrl);
			if (items.length > 0) {
				if (bottomSentinel && bottomSentinel.parentElement) {
					bottomSentinel.parentElement.insertBefore(fragment, bottomSentinel);
				} else {
					provider.getContainer().appendChild(fragment);
				}

				registerPageAnchor(nextPageNum, anchor, requestUrl);
				maybeInjectAd(nextPageNum, anchor);
				announce(`${cfg.lang.newItems} (${cfg.lang.page} ${nextPageNum})`);
				updateActivePage();

				document.dispatchEvent(new CustomEvent('smartloading:page_loaded', {
					detail: { direction: 'next', pageNum: nextPageNum, pageUrl: requestUrl, items }
				}));
			}

			isLoadingNext = false;

			if (!nextUrl && bottomSentinel) {
				unobserveEl(bottomSentinel);
				bottomSentinel.remove();
				bottomSentinel = null;
				announce(cfg.lang.noMore);
			} else if (nextUrl && bottomSentinel) {
				attachBottomTrigger();
			}
		}

		async function loadPreviousPage() {
			if (isLoadingPrev || !prevUrl) {
				return;
			}

			isLoadingPrev = true;
			const scrollBefore = window.scrollY;
			const heightBefore = document.documentElement.scrollHeight;
			const requestUrl = prevUrl;

			const doc = await fetchPage(requestUrl);
			if (!doc) {
				isLoadingPrev = false;
				if (topSentinel) {
					unobserveEl(topSentinel);
					renderSentinelButton(topSentinel, cfg.lang.retry, loadPreviousPage);
				}
				return;
			}

			const rawItems = provider.getItems(doc);
			const prevPageNum = parsePageInfo(doc).currentPage;
			prevUrl = findPrevPageUrl(doc, requestUrl);

			const { fragment, items, anchor } = buildItemsFragment(rawItems, prevPageNum, requestUrl);
			if (items.length > 0) {
				const target = topSentinel && topSentinel.nextSibling ? topSentinel.nextSibling : null;
				if (target && target.parentElement) {
					target.parentElement.insertBefore(fragment, target);
				} else if (topSentinel && topSentinel.parentElement) {
					topSentinel.parentElement.appendChild(fragment);
				}

				registerPageAnchor(prevPageNum, anchor, requestUrl);

				const heightDiff = document.documentElement.scrollHeight - heightBefore;
				if (heightDiff > 0) {
					window.scrollTo(0, scrollBefore + heightDiff);
				}

				updateActivePage();

				document.dispatchEvent(new CustomEvent('smartloading:page_loaded', {
					detail: { direction: 'prev', pageNum: prevPageNum, pageUrl: requestUrl, items }
				}));
			}

			isLoadingPrev = false;

			if (!prevUrl && topSentinel) {
				unobserveEl(topSentinel);
				topSentinel.remove();
				topSentinel = null;
			} else if (prevUrl && topSentinel) {
				topSentinel.textContent = '';
				observeEl(topSentinel, loadPreviousPage);
			}
		}

		function insertSentinel(className, position) {
			const el = document.createElement(provider.tag);
			el.className = className;

			if (provider.name === 'viewtopic') {
				const posts = provider.getItems(document);
				if (position === 'bottom') {
					const last = posts[posts.length - 1];
					const fallback = document.querySelector('#qr_postform') || document.querySelector('#page-body > .action-bar:last-of-type');
					if (last && last.parentElement) {
						last.parentElement.insertBefore(el, last.nextSibling);
					} else if (fallback && fallback.parentElement) {
						fallback.parentElement.insertBefore(el, fallback);
					} else {
						const body = document.querySelector('#page-body');
						if (body) {
							body.appendChild(el);
						}
					}
				} else {
					const first = posts[0];
					const barTop = document.querySelector('#page-body > .action-bar:first-of-type');
					if (first && first.parentElement) {
						first.parentElement.insertBefore(el, first);
					} else if (barTop && barTop.parentElement) {
						barTop.parentElement.insertBefore(el, barTop.nextSibling);
					}
				}
			} else {
				const container = provider.getContainer();
				if (container) {
					if (position === 'bottom') {
						container.appendChild(el);
					} else {
						container.insertBefore(el, container.firstElementChild);
					}
				}
			}

			if (!el.parentElement || el.parentElement === document.body || el.parentElement.id === 'wrap') {
				el.remove();
				return null;
			}

			return el;
		}

		// Initialize UI & observers
		document.body.classList.add('smartloading-hide-pagination');

		const initialItems = provider.getItems(document);
		initialItems.forEach((item, index) => {
			item.setAttribute('data-smartloading-page', currentPage);
			item.setAttribute('data-smartloading-url', window.location.href);
			if (index === 0) {
				registerPageAnchor(currentPage, item, window.location.href);
			}
		});

		liveRegion = document.createElement('div');
		liveRegion.className = 'smartloading-sr-only';
		liveRegion.setAttribute('role', 'status');
		liveRegion.setAttribute('aria-live', 'polite');
		document.body.appendChild(liveRegion);

		if (nextUrl) {
			bottomSentinel = insertSentinel('smartloading-sentinel-bottom', 'bottom');
			attachBottomTrigger();
		}

		if (prevUrl) {
			topSentinel = insertSentinel('smartloading-sentinel-top', 'top');
			if (topSentinel) {
				// Defer observing topSentinel until first user scroll to prevent immediate jump on page 2+
				window.addEventListener('scroll', () => {
					if (topSentinel && prevUrl) {
						observeEl(topSentinel, loadPreviousPage);
					}
				}, { once: true, passive: true });
			}
		}

		if (cfg.showTopButton) {
			topButton = document.createElement('button');
			topButton.type = 'button';
			topButton.className = 'smartloading-back-to-top';
			topButton.title = cfg.lang.backToTop;
			topButton.setAttribute('aria-label', cfg.lang.backToTop);
			const svgNS = 'http://www.w3.org/2000/svg';
			const icon = document.createElementNS(svgNS, 'svg');
			icon.setAttribute('viewBox', '0 0 24 24');
			icon.setAttribute('fill', 'none');
			icon.setAttribute('stroke', 'currentColor');
			icon.setAttribute('stroke-width', '2.25');
			icon.setAttribute('stroke-linecap', 'round');
			icon.setAttribute('stroke-linejoin', 'round');
			icon.setAttribute('aria-hidden', 'true');
			const path = document.createElementNS(svgNS, 'path');
			path.setAttribute('d', 'M12 19V5M5 12l7-7 7 7');
			icon.appendChild(path);
			topButton.appendChild(icon);
			topButton.addEventListener('click', () => {
				window.scrollTo({ top: 0, behavior: 'smooth' });
			});
			document.body.appendChild(topButton);
		}

		window.addEventListener('scroll', () => {
			if (!scrollTicking) {
				window.requestAnimationFrame(() => {
					if (topButton) {
						topButton.classList.toggle('smartloading-visible', window.scrollY > 300);
					}
					updateActivePage();
					scrollTicking = false;
				});
				scrollTicking = true;
			}
		}, { passive: true });

		initScrollRestoration();

		if (window.location.hash) {
			try {
				const hashTarget = document.querySelector(window.location.hash);
				if (hashTarget) {
					window.setTimeout(() => {
						hashTarget.scrollIntoView({ behavior: 'smooth', block: 'center' });
					}, 150);
				}
			} catch (_e) {
				// Ignore invalid hash selector
			}
		}

		updateProgressBar();
		updateMinimap();

		window.addEventListener('pagehide', () => {
			activeRequests.forEach((ctrl) => ctrl.abort());
			activeRequests.clear();
			if (observer) {
				observer.disconnect();
				observerCallbacks.clear();
			}
		});

		const api = {
			getCurrentPage: () => currentPage,
			getTotalPages: () => totalPages,
			loadNextPage,
			loadPreviousPage
		};

		window.smartLoadingInstance = api;

		document.dispatchEvent(new CustomEvent('smartloading:init', {
			detail: { instance: api, provider, currentPage, totalPages }
		}));
	}

	// INCLUDEJS loads in the footer after the DOM is parsed (phpBB contract C4)
	initSmartLoading();
})();
