/* Smart Loading extension for phpBB */

(function () {
	'use strict';

	class SmartLoadingSettings {
		constructor() {
			const defaults = {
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
					loadMore: 'Load More',
					loading: 'Loading...',
					retry: 'Retry',
					noMore: 'No more items to load',
					backToTop: 'Back to Top',
					newItems: 'New content loaded',
					page: 'Page',
					advertisement: 'Advertisement'
				}
			};

			const raw = window.SmartLoadingConfig || {};
			this.options = Object.assign({}, defaults, raw);
			this.options.lang = Object.assign({}, defaults.lang, raw.lang || {});
		}

		get(key) {
			return this.options[key];
		}

		lang(key) {
			return this.options.lang[key] || '';
		}

		isSlowConnection() {
			if (!this.options.detectSlowConn) {
				return false;
			}
			const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
			if (!conn) {
				return false;
			}
			if (conn.saveData) {
				return true;
			}
			return ['slow-2g', '2g', '3g'].includes(conn.effectiveType);
		}

		shouldAutoLoad() {
			return Boolean(this.options.infiniteScroll) && !this.isSlowConnection();
		}
	}

	class SmartLoadingCache {
		constructor(maxSize = 10) {
			this.maxSize = Math.max(1, parseInt(maxSize, 10) || 10);
			this.store = new Map();
		}

		set(key, value) {
			if (this.store.has(key)) {
				this.store.delete(key);
			} else if (this.store.size >= this.maxSize) {
				const oldestKey = this.store.keys().next().value;
				this.store.delete(oldestKey);
			}
			this.store.set(key, value);
		}

		get(key) {
			if (!this.store.has(key)) {
				return null;
			}
			const value = this.store.get(key);
			this.store.delete(key);
			this.store.set(key, value);
			return value;
		}

		has(key) {
			return this.store.has(key);
		}

		clear() {
			this.store.clear();
		}
	}

	class SmartLoadingLoader {
		constructor(cache = null) {
			this.cache = cache;
			this.parser = new DOMParser();
			this.activeRequests = new Map();
		}

		isSameOrigin(url) {
			try {
				const parsed = new URL(url, window.location.href);
				return parsed.origin === window.location.origin;
			} catch (_e) {
				return false;
			}
		}

		async fetchPage(url) {
			if (!url || !this.isSameOrigin(url)) {
				return null;
			}

			if (this.cache && this.cache.has(url)) {
				return this.cache.get(url);
			}

			if (this.activeRequests.has(url)) {
				return null;
			}

			const controller = new AbortController();
			const timeoutId = window.setTimeout(() => controller.abort(), 15000);
			this.activeRequests.set(url, controller);

			try {
				const response = await fetch(url, {
					credentials: 'same-origin',
					signal: controller.signal,
					headers: {
						'X-Requested-With': 'XMLHttpRequest'
					}
				});

				if (!response.ok) {
					throw new Error(`HTTP Error: ${response.status}`);
				}

				const contentType = response.headers.get('content-type') || '';
				if (contentType && !contentType.includes('text/html')) {
					throw new Error(`Unexpected content-type: ${contentType}`);
				}

				const html = await response.text();
				const doc = this.parser.parseFromString(html, 'text/html');

				// Avoid caching login or board message pages returned with HTTP 200
				if (!response.redirected && !doc.querySelector('#login') && this.cache) {
					this.cache.set(url, doc);
				}

				return doc;
			} catch (error) {
				if (error.name !== 'AbortError') {
					console.error('SmartLoading: Failed to fetch page', url, error);
				}
				return null;
			} finally {
				window.clearTimeout(timeoutId);
				this.activeRequests.delete(url);
			}
		}

		abortAll() {
			this.activeRequests.forEach((controller) => controller.abort());
			this.activeRequests.clear();
		}
	}

	class SmartLoadingHistory {
		constructor(enabled = true) {
			this.enabled = enabled;
			this.currentUrl = window.location.href;
		}

		updateUrl(url, title = '') {
			if (!this.enabled || !url || url === this.currentUrl) {
				return;
			}

			try {
				const parsed = new URL(url, window.location.href);
				if (parsed.origin !== window.location.origin) {
					return;
				}
				this.currentUrl = parsed.href;
				if (window.history && window.history.replaceState) {
					window.history.replaceState({ url: parsed.href }, title, parsed.href);
				}
			} catch (_e) {
				// Ignore invalid or cross-origin URLs
			}
		}
	}

	class SmartLoadingScrollRestoration {
		constructor(enabled = true) {
			this.enabled = enabled;
			this.storageKey = `smartloading_scroll_pos_${window.location.pathname}${window.location.search}`;
			this.init();
		}

		init() {
			if (!this.enabled || !('sessionStorage' in window)) {
				return;
			}

			window.addEventListener('pagehide', () => {
				this.savePosition();
			});

			if (document.readyState === 'complete') {
				this.restorePosition();
			} else {
				window.addEventListener('load', () => {
					this.restorePosition();
				}, { once: true });
			}
		}

		savePosition() {
			try {
				const data = {
					top: window.scrollY || window.pageYOffset,
					url: window.location.href,
					time: Date.now()
				};
				sessionStorage.setItem(this.storageKey, JSON.stringify(data));
			} catch (_e) {
				// Storage quota exceeded or blocked
			}
		}

		restorePosition() {
			try {
				const saved = sessionStorage.getItem(this.storageKey);
				if (saved) {
					const data = JSON.parse(saved);
					if (data && data.top && data.url === window.location.href) {
						window.scrollTo(0, data.top);
					}
					sessionStorage.removeItem(this.storageKey);
				}
			} catch (_e) {
				// Ignore parse errors
			}
		}
	}

	class SmartLoadingObserver {
		constructor(options = {}) {
			this.rootMargin = options.rootMargin || '300px';
			this.observer = null;
			this.callbacks = new Map();
			this.init();
		}

		init() {
			if (!('IntersectionObserver' in window)) {
				return;
			}

			this.observer = new IntersectionObserver((entries) => {
				entries.forEach((entry) => {
					if (entry.isIntersecting) {
						const callback = this.callbacks.get(entry.target);
						if (typeof callback === 'function') {
							callback(entry);
						}
					}
				});
			}, {
				root: null,
				rootMargin: this.rootMargin,
				threshold: 0.1
			});
		}

		observe(element, callback) {
			if (!element || !this.observer) {
				return;
			}

			this.callbacks.set(element, callback);
			this.observer.observe(element);
		}

		unobserve(element) {
			if (!element || !this.observer) {
				return;
			}

			this.callbacks.delete(element);
			this.observer.unobserve(element);
		}

		disconnect() {
			if (this.observer) {
				this.observer.disconnect();
				this.callbacks.clear();
			}
		}
	}

	class BaseProvider {
		constructor(name, settings) {
			this.name = name;
			this.settings = settings;
		}

		resolveUrl(rawHref, baseUrl = window.location.href) {
			if (!rawHref) {
				return null;
			}
			try {
				return new URL(rawHref, baseUrl).href;
			} catch (_e) {
				return null;
			}
		}

		getPageInfo(doc = document) {
			const pagination = doc.querySelector('.action-bar .pagination') || doc.querySelector('.pagination');
			if (!pagination) {
				return { currentPage: 1, totalPages: 1 };
			}

			const activeLi = pagination.querySelector('li.active');
			const currentPage = activeLi ? (parseInt(activeLi.textContent.trim(), 10) || 1) : 1;

			let maxPage = currentPage;
			const pageLinks = pagination.querySelectorAll('li a');
			pageLinks.forEach((a) => {
				const num = parseInt(a.textContent.trim(), 10);
				if (!isNaN(num) && num > maxPage) {
					maxPage = num;
				}
			});

			return { currentPage, totalPages: maxPage };
		}

		getNextPageUrl(doc = document, baseUrl = window.location.href) {
			const pageInfo = this.getPageInfo(doc);
			if (pageInfo.currentPage >= pageInfo.totalPages) {
				return null;
			}

			const nextLink = doc.querySelector('.action-bar .pagination li.next a, .action-bar .pagination a[rel="next"]');
			if (nextLink) {
				return this.resolveUrl(nextLink.getAttribute('href'), baseUrl);
			}

			const activeItem = doc.querySelector('.action-bar .pagination li.active');
			if (activeItem && activeItem.nextElementSibling) {
				const nextA = activeItem.nextElementSibling.querySelector('a');
				if (nextA) {
					return this.resolveUrl(nextA.getAttribute('href'), baseUrl);
				}
			}

			return null;
		}

		getPreviousPageUrl(doc = document, baseUrl = window.location.href) {
			const pageInfo = this.getPageInfo(doc);
			if (pageInfo.currentPage <= 1) {
				return null;
			}

			const prevLink = doc.querySelector('.action-bar .pagination li.previous a, .action-bar .pagination a[rel="prev"]');
			if (prevLink) {
				return this.resolveUrl(prevLink.getAttribute('href'), baseUrl);
			}

			const activeItem = doc.querySelector('.action-bar .pagination li.active');
			if (activeItem && activeItem.previousElementSibling) {
				const prevA = activeItem.previousElementSibling.querySelector('a');
				if (prevA) {
					const pageNum = parseInt(prevA.textContent.trim(), 10);
					if (!isNaN(pageNum) && pageNum < pageInfo.currentPage) {
						return this.resolveUrl(prevA.getAttribute('href'), baseUrl);
					}
				}
			}

			return null;
		}

		createSentinelElement(className) {
			const el = document.createElement(this.getItemTagName());
			el.className = className;
			return el;
		}

		getItemTagName() {
			return 'div';
		}

		createPageDivider(pageNum) {
			if (!this.settings.get('showPageDivider')) {
				return null;
			}

			const divider = document.createElement(this.getItemTagName());
			divider.className = 'smartloading-page-divider';
			divider.setAttribute('data-smartloading-divider', pageNum);

			const span = document.createElement('span');
			span.textContent = `${this.settings.lang('page') || 'Page'} ${pageNum}`;
			divider.appendChild(span);

			return divider;
		}

		buildClonedFragment(items, pageNum, pageUrl, includeDividerBefore = false) {
			const fragment = document.createDocumentFragment();
			const insertedNodes = [];

			if (includeDividerBefore && pageNum && items.length > 0) {
				const divider = this.createPageDivider(pageNum);
				if (divider) {
					fragment.appendChild(divider);
					insertedNodes.push(divider);
				}
			}

			items.forEach((item) => {
				if (item.id && document.getElementById(item.id)) {
					return;
				}

				const clone = item.cloneNode(true);
				clone.classList.add('smartloading-highlight');

				if (pageNum) {
					clone.setAttribute('data-smartloading-page', pageNum);
				}
				if (pageUrl) {
					clone.setAttribute('data-smartloading-url', pageUrl);
				}

				fragment.appendChild(clone);
				insertedNodes.push(clone);
			});

			return { fragment, insertedNodes };
		}
	}

	class ViewtopicProvider extends BaseProvider {
		constructor(settings) {
			super('viewtopic', settings);
		}

		isCurrentPage() {
			return window.location.pathname.includes('viewtopic') || (document.body.id === 'phpbb' && Boolean(this.getFirstPost()));
		}

		getContainer() {
			const post = this.getFirstPost();
			if (post && post.parentElement) {
				return post.parentElement;
			}
			return document.querySelector('#page-body') || document.body;
		}

		getPosts(doc = document) {
			const candidates = doc.querySelectorAll('#page-body div.post, #page-body div[id^="p"]');
			const validPosts = [];

			candidates.forEach((el) => {
				if (el.tagName === 'DIV' && (el.classList.contains('post') || /^p\d+$/.test(el.id))) {
					if (!el.closest('#page-header') && !el.closest('#page-footer') && !el.closest('#qr_postform') && !el.closest('.action-bar')) {
						validPosts.push(el);
					}
				}
			});

			return validPosts;
		}

		getFirstPost(doc = document) {
			const posts = this.getPosts(doc);
			return posts.length > 0 ? posts[0] : null;
		}

		getLastPost(doc = document) {
			const posts = this.getPosts(doc);
			return posts.length > 0 ? posts[posts.length - 1] : null;
		}

		getItems(doc = document) {
			return this.getPosts(doc);
		}

		appendItems(items, targetSentinel, pageNum = null, pageUrl = null) {
			const { fragment, insertedNodes } = this.buildClonedFragment(items, pageNum, pageUrl, true);
			if (insertedNodes.length === 0) {
				return [];
			}

			if (targetSentinel && targetSentinel.parentElement) {
				targetSentinel.parentElement.insertBefore(fragment, targetSentinel);
			} else {
				const lastPost = this.getLastPost();
				if (lastPost && lastPost.parentElement) {
					lastPost.parentElement.insertBefore(fragment, lastPost.nextSibling);
				} else {
					this.getContainer().appendChild(fragment);
				}
			}

			return insertedNodes;
		}

		prependItems(items, targetSentinel, pageNum = null, pageUrl = null) {
			const anchorNode = targetSentinel && targetSentinel.nextSibling ? targetSentinel.nextSibling : this.getFirstPost();
			const { fragment, insertedNodes } = this.buildClonedFragment(items, pageNum, pageUrl, true);
			if (insertedNodes.length === 0) {
				return [];
			}

			if (anchorNode && anchorNode.parentElement) {
				anchorNode.parentElement.insertBefore(fragment, anchorNode);
			} else if (targetSentinel && targetSentinel.parentElement) {
				targetSentinel.parentElement.appendChild(fragment);
			}

			return insertedNodes;
		}
	}

	class ViewforumProvider extends BaseProvider {
		constructor(settings) {
			super('viewforum', settings);
		}

		getItemTagName() {
			return 'li';
		}

		isCurrentPage() {
			return window.location.pathname.includes('viewforum') || Boolean(document.querySelector('ul.topiclist.topics'));
		}

		getContainer() {
			const regularTopicsList = document.querySelector('.forumbg:not(.announcement) ul.topiclist.topics');
			if (regularTopicsList) {
				return regularTopicsList;
			}

			const allTopicLists = document.querySelectorAll('ul.topiclist.topics');
			if (allTopicLists.length > 0) {
				return allTopicLists[allTopicLists.length - 1];
			}

			return document.querySelector('.topics') || document.body;
		}

		getFirstTopic() {
			const container = this.getContainer();
			return container ? container.querySelector(':scope > li:not(.smartloading-sentinel-top):not(.smartloading-sentinel-bottom)') : null;
		}

		getItems(doc = document) {
			const regularTopicsList = doc.querySelector('.forumbg:not(.announcement) ul.topiclist.topics');
			if (regularTopicsList) {
				return Array.from(regularTopicsList.querySelectorAll(':scope > li'));
			}

			const allTopicLists = doc.querySelectorAll('ul.topiclist.topics');
			if (allTopicLists.length > 0) {
				const targetList = allTopicLists[allTopicLists.length - 1];
				return Array.from(targetList.querySelectorAll(':scope > li'));
			}

			return Array.from(doc.querySelectorAll('.topics > li, .topiclist.topics > li.row'));
		}

		appendItems(items, targetSentinel, pageNum = null, pageUrl = null) {
			const { fragment, insertedNodes } = this.buildClonedFragment(items, pageNum, pageUrl, true);
			if (insertedNodes.length === 0) {
				return [];
			}

			if (targetSentinel && targetSentinel.parentElement) {
				targetSentinel.parentElement.insertBefore(fragment, targetSentinel);
			} else {
				this.getContainer().appendChild(fragment);
			}

			return insertedNodes;
		}

		prependItems(items, targetSentinel, pageNum = null, pageUrl = null) {
			const anchorNode = targetSentinel && targetSentinel.nextSibling ? targetSentinel.nextSibling : this.getFirstTopic();
			const { fragment, insertedNodes } = this.buildClonedFragment(items, pageNum, pageUrl, true);
			if (insertedNodes.length === 0) {
				return [];
			}

			if (anchorNode && anchorNode.parentElement) {
				anchorNode.parentElement.insertBefore(fragment, anchorNode);
			} else if (targetSentinel && targetSentinel.parentElement) {
				targetSentinel.parentElement.appendChild(fragment);
			} else {
				this.getContainer().appendChild(fragment);
			}

			return insertedNodes;
		}
	}

	class ProgressBarUI {
		constructor(settings) {
			this.settings = settings;
			this.container = null;
			this.textSpan = null;
		}

		init() {
			const existing = document.querySelector('.smartloading-progressbar');
			if (existing) {
				this.container = existing;
				this.textSpan = existing.querySelector('.smartloading-progressbar-text');
				return;
			}

			this.container = document.createElement('div');
			this.container.className = 'smartloading-progressbar';
			this.container.setAttribute('aria-hidden', 'true');

			this.textSpan = document.createElement('span');
			this.textSpan.className = 'smartloading-progressbar-text';
			this.container.appendChild(this.textSpan);

			document.body.appendChild(this.container);
		}

		update(currentPage, totalPages) {
			if (!this.settings.get('showProgressBar') || totalPages <= 1) {
				this.hide();
				return;
			}

			if (!this.container) {
				this.init();
			}

			const pageLabel = this.settings.lang('page') || 'Page';
			this.textSpan.textContent = `${pageLabel} ${currentPage} / ${totalPages}`;
			this.container.classList.add('smartloading-visible');
		}

		hide() {
			if (this.container) {
				this.container.classList.remove('smartloading-visible');
			}
		}
	}

	class MinimapUI {
		constructor(settings) {
			this.settings = settings;
			this.container = null;
		}

		init() {
			const existing = document.querySelector('.smartloading-minimap');
			if (existing) {
				this.container = existing;
				return;
			}

			this.container = document.createElement('nav');
			this.container.className = 'smartloading-minimap';
			this.container.setAttribute('aria-label', this.settings.lang('page') || 'Page');
			document.body.appendChild(this.container);
		}

		update(currentPage, totalPages) {
			if (!this.settings.get('showMinimap') || totalPages <= 1) {
				this.hide();
				return;
			}

			if (!this.container) {
				this.init();
			}

			this.container.classList.add('smartloading-visible');
			this.container.textContent = '';

			const maxSegments = Math.min(totalPages, 15);
			const activeSegment = Math.min(maxSegments, Math.max(1, Math.round((currentPage / totalPages) * maxSegments)));
			const pageLabel = this.settings.lang('page') || 'Page';
			const fragment = document.createDocumentFragment();

			for (let i = 1; i <= maxSegments; i++) {
				const pageNum = Math.round((i / maxSegments) * totalPages);
				const segment = document.createElement('button');
				segment.type = 'button';
				segment.className = 'smartloading-minimap-segment';
				segment.title = `${pageLabel} ${pageNum}`;
				segment.setAttribute('aria-label', `${pageLabel} ${pageNum}`);

				if (i === activeSegment) {
					segment.classList.add('smartloading-active');
					segment.setAttribute('aria-current', 'true');
				}

				segment.addEventListener('click', () => {
					const pageEl = document.querySelector(`[data-smartloading-divider="${pageNum}"], [data-smartloading-page="${pageNum}"]`);
					if (pageEl) {
						pageEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
					}
				});

				fragment.appendChild(segment);
			}

			this.container.appendChild(fragment);
		}

		hide() {
			if (this.container) {
				this.container.classList.remove('smartloading-visible');
			}
		}
	}

	class SkeletonUI {
		constructor(settings, provider) {
			this.settings = settings;
			this.provider = provider;
			this.nodes = [];
		}

		show(targetSentinel, count = 2) {
			if (!this.settings.get('skeletonLoader') || !targetSentinel || !targetSentinel.parentElement) {
				return;
			}

			this.hide();
			const fragment = document.createDocumentFragment();
			const tagName = this.provider.getItemTagName();

			for (let i = 0; i < count; i++) {
				const skeleton = document.createElement(tagName);
				skeleton.className = 'smartloading-skeleton';
				skeleton.setAttribute('aria-hidden', 'true');
				this.nodes.push(skeleton);
				fragment.appendChild(skeleton);
			}

			targetSentinel.parentElement.insertBefore(fragment, targetSentinel);
		}

		hide() {
			this.nodes.forEach((node) => node.remove());
			this.nodes = [];
		}
	}

	class AdInjector {
		constructor(settings, provider) {
			this.settings = settings;
			this.provider = provider;
			this.adCode = (settings.get('adCode') || '').trim();
			this.adFrequency = Math.max(1, parseInt(settings.get('adFrequency'), 10) || 3);
		}

		shouldInject(pageNum) {
			if (!this.adCode) {
				return false;
			}
			const pNum = parseInt(pageNum, 10);
			if (isNaN(pNum) || pNum <= 1) {
				return false;
			}
			return this.adFrequency === 1 || (pNum % this.adFrequency === 0);
		}

		inject(targetElement) {
			if (!this.adCode || !targetElement || !targetElement.parentElement) {
				return;
			}

			const wrapper = document.createElement(this.provider.getItemTagName());
			wrapper.className = 'smartloading-ad-wrapper';

			const label = document.createElement('div');
			label.className = 'smartloading-ad-label';
			label.textContent = this.settings.lang('advertisement') || 'Advertisement';

			const content = document.createElement('div');
			content.className = 'smartloading-ad-content';
			content.innerHTML = this.adCode;

			wrapper.appendChild(label);
			wrapper.appendChild(content);

			targetElement.parentElement.insertBefore(wrapper, targetElement);

			// Re-execute embedded script tags configured by board administrators
			const scripts = content.querySelectorAll('script');
			scripts.forEach((oldScript) => {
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
	}

	class SmartLoading {
		constructor() {
			this.settings = new SmartLoadingSettings();
			this.cache = new SmartLoadingCache(this.settings.get('maxCache'));
			this.loader = new SmartLoadingLoader(this.cache);
			this.history = new SmartLoadingHistory(this.settings.get('updateUrl'));
			this.scrollRestoration = new SmartLoadingScrollRestoration(this.settings.get('restoreScroll'));
			this.observer = new SmartLoadingObserver({ rootMargin: `${this.settings.get('threshold')}px` });

			this.provider = null;
			this.progressBar = new ProgressBarUI(this.settings);
			this.minimap = new MinimapUI(this.settings);
			this.skeleton = null;
			this.adInjector = null;

			this.nextUrl = null;
			this.previousUrl = null;
			this.isLoadingNext = false;
			this.isLoadingPrev = false;
			this.bottomSentinel = null;
			this.topSentinel = null;
			this.topButton = null;
			this.liveRegion = null;
			this.currentPage = 1;
			this.totalPages = 1;
			this.scrollTicking = false;
			this.pageAnchors = new Map();

			this.init();
		}

		init() {
			if (!this.settings.get('enabled')) {
				return;
			}

			const mode = this.settings.get('mode');
			const viewtopic = new ViewtopicProvider(this.settings);
			const viewforum = new ViewforumProvider(this.settings);

			if ((mode === 1 || mode === 2) && viewtopic.isCurrentPage()) {
				this.provider = viewtopic;
			} else if ((mode === 0 || mode === 2) && viewforum.isCurrentPage()) {
				this.provider = viewforum;
			}

			if (!this.provider) {
				return;
			}

			const pageInfo = this.provider.getPageInfo();
			this.currentPage = pageInfo.currentPage;
			this.totalPages = pageInfo.totalPages;

			this.nextUrl = this.provider.getNextPageUrl(document, window.location.href);
			this.previousUrl = this.provider.getPreviousPageUrl(document, window.location.href);

			// Nothing to paginate on single-page views
			if (this.totalPages <= 1 && !this.nextUrl && !this.previousUrl) {
				return;
			}

			this.skeleton = new SkeletonUI(this.settings, this.provider);
			this.adInjector = new AdInjector(this.settings, this.provider);

			document.body.classList.add('smartloading-hide-pagination');

			const initialItems = this.provider.getItems();
			initialItems.forEach((item, index) => {
				if (!item.hasAttribute('data-smartloading-page')) {
					item.setAttribute('data-smartloading-page', this.currentPage);
					item.setAttribute('data-smartloading-url', window.location.href);
				}
				if (index === 0) {
					this.registerPageAnchor(this.currentPage, item, window.location.href);
				}
			});

			this.setupLiveRegion();
			this.setupBottomSentinel();
			this.setupTopSentinel();
			this.setupBackToTopButton();
			this.setupScrollListener();
			this.preserveAnchorScroll();

			this.progressBar.update(this.currentPage, this.totalPages);
			this.minimap.update(this.currentPage, this.totalPages);

			window.addEventListener('pagehide', () => {
				this.loader.abortAll();
			});

			document.dispatchEvent(new CustomEvent('smartloading:init', {
				detail: {
					instance: this,
					provider: this.provider,
					currentPage: this.currentPage,
					totalPages: this.totalPages
				}
			}));
		}

		registerPageAnchor(pageNum, element, url) {
			if (!pageNum || !element) {
				return;
			}
			this.pageAnchors.set(pageNum, { element, url });
		}

		setupLiveRegion() {
			this.liveRegion = document.createElement('div');
			this.liveRegion.className = 'smartloading-sr-only';
			this.liveRegion.setAttribute('role', 'status');
			this.liveRegion.setAttribute('aria-live', 'polite');
			document.body.appendChild(this.liveRegion);
		}

		announce(message) {
			if (this.liveRegion && message) {
				this.liveRegion.textContent = '';
				window.requestAnimationFrame(() => {
					this.liveRegion.textContent = message;
				});
			}
		}

		setupBackToTopButton() {
			if (!this.settings.get('showTopButton')) {
				return;
			}

			const existing = document.querySelector('.smartloading-back-to-top');
			if (existing) {
				this.topButton = existing;
				return;
			}

			const label = this.settings.lang('backToTop') || 'Back to Top';
			this.topButton = document.createElement('button');
			this.topButton.type = 'button';
			this.topButton.className = 'smartloading-back-to-top';
			this.topButton.title = label;
			this.topButton.setAttribute('aria-label', label);

			const icon = document.createElement('span');
			icon.setAttribute('aria-hidden', 'true');
			icon.textContent = '▲';
			this.topButton.appendChild(icon);

			this.topButton.addEventListener('click', () => {
				window.scrollTo({ top: 0, behavior: 'smooth' });
			});

			document.body.appendChild(this.topButton);
		}

		preserveAnchorScroll() {
			if (!window.location.hash) {
				return;
			}

			try {
				const targetElement = document.querySelector(window.location.hash);
				if (targetElement) {
					window.setTimeout(() => {
						targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
					}, 150);
				}
			} catch (_e) {
				// Invalid selector or hash
			}
		}

		setupScrollListener() {
			window.addEventListener('scroll', () => {
				if (!this.scrollTicking) {
					window.requestAnimationFrame(() => {
						this.onScrollFrame();
						this.scrollTicking = false;
					});
					this.scrollTicking = true;
				}
			}, { passive: true });
		}

		onScrollFrame() {
			if (this.topButton) {
				this.topButton.classList.toggle('smartloading-visible', window.scrollY > 300);
			}
			this.updateActivePageOnScroll();
		}

		updateActivePageOnScroll() {
			if (this.pageAnchors.size === 0) {
				return;
			}

			const triggerLine = 220;
			let activePage = null;
			let activeUrl = null;

			// Sort anchors by page number so the last anchor above triggerLine wins
			const sortedPages = Array.from(this.pageAnchors.keys()).sort((a, b) => a - b);

			for (const pageNum of sortedPages) {
				const anchor = this.pageAnchors.get(pageNum);
				if (!anchor || !anchor.element.isConnected) {
					continue;
				}
				const rect = anchor.element.getBoundingClientRect();
				if (rect.top <= triggerLine) {
					activePage = pageNum;
					activeUrl = anchor.url;
				} else {
					break;
				}
			}

			if (activePage === null && sortedPages.length > 0) {
				activePage = sortedPages[0];
				activeUrl = this.pageAnchors.get(activePage).url;
			}

			if (activePage && activePage !== this.currentPage) {
				this.currentPage = activePage;
				if (activeUrl) {
					this.history.updateUrl(activeUrl);
				}

				this.progressBar.update(this.currentPage, this.totalPages);
				this.minimap.update(this.currentPage, this.totalPages);

				document.dispatchEvent(new CustomEvent('smartloading:page_changed', {
					detail: {
						currentPage: this.currentPage,
						totalPages: this.totalPages,
						url: activeUrl
					}
				}));
			}
		}

		setupBottomSentinel() {
			if (!this.nextUrl) {
				return;
			}

			this.bottomSentinel = this.provider.createSentinelElement('smartloading-sentinel-bottom');

			if (this.provider.name === 'viewtopic') {
				const lastPost = this.provider.getLastPost();
				if (lastPost && lastPost.parentElement) {
					lastPost.parentElement.insertBefore(this.bottomSentinel, lastPost.nextSibling);
				} else {
					const qrForm = document.querySelector('#qr_postform') || document.querySelector('#page-body > .action-bar:last-of-type');
					if (qrForm && qrForm.parentElement) {
						qrForm.parentElement.insertBefore(this.bottomSentinel, qrForm);
					} else {
						const pageBody = document.querySelector('#page-body');
						if (pageBody) {
							pageBody.appendChild(this.bottomSentinel);
						}
					}
				}
			} else {
				const container = this.provider.getContainer();
				if (container) {
					container.appendChild(this.bottomSentinel);
				}
			}

			if (!this.bottomSentinel.parentElement || this.bottomSentinel.parentElement === document.body || this.bottomSentinel.parentElement.id === 'wrap') {
				if (this.bottomSentinel.parentElement) {
					this.bottomSentinel.remove();
				}
				this.bottomSentinel = null;
				return;
			}

			this.attachBottomTrigger();
		}

		attachBottomTrigger() {
			if (this.settings.shouldAutoLoad()) {
				this.observer.observe(this.bottomSentinel, () => {
					this.loadNextPage();
				});
			} else {
				this.renderActionButton(this.settings.lang('loadMore') || 'Load More');
			}
		}

		renderActionButton(label) {
			if (!this.bottomSentinel) {
				return;
			}

			this.bottomSentinel.textContent = '';
			const button = document.createElement('button');
			button.type = 'button';
			button.className = 'smartloading-load-more-btn button2';
			button.textContent = label;

			button.addEventListener('click', () => {
				button.disabled = true;
				button.textContent = this.settings.lang('loading') || 'Loading...';
				this.loadNextPage();
			});

			this.bottomSentinel.appendChild(button);
		}

		setupTopSentinel() {
			if (!this.previousUrl) {
				return;
			}

			this.topSentinel = this.provider.createSentinelElement('smartloading-sentinel-top');

			if (this.provider.name === 'viewtopic') {
				const firstPost = this.provider.getFirstPost();
				if (firstPost && firstPost.parentElement) {
					firstPost.parentElement.insertBefore(this.topSentinel, firstPost);
				} else {
					const barTop = document.querySelector('#page-body > .action-bar:first-of-type');
					if (barTop && barTop.parentElement) {
						barTop.parentElement.insertBefore(this.topSentinel, barTop.nextSibling);
					}
				}
			} else {
				const container = this.provider.getContainer();
				if (container) {
					container.insertBefore(this.topSentinel, container.firstElementChild);
				}
			}

			if (!this.topSentinel.parentElement || this.topSentinel.parentElement === document.body || this.topSentinel.parentElement.id === 'wrap') {
				if (this.topSentinel.parentElement) {
					this.topSentinel.remove();
				}
				this.topSentinel = null;
				return;
			}

			this.observer.observe(this.topSentinel, () => {
				this.loadPreviousPage();
			});
		}

		async loadNextPage() {
			if (this.isLoadingNext || !this.nextUrl) {
				return;
			}

			this.isLoadingNext = true;
			this.skeleton.show(this.bottomSentinel, 2);

			const requestUrl = this.nextUrl;
			const doc = await this.loader.fetchPage(requestUrl);
			this.skeleton.hide();

			if (!doc) {
				this.isLoadingNext = false;
				if (this.bottomSentinel) {
					this.observer.unobserve(this.bottomSentinel);
					this.renderActionButton(this.settings.lang('retry') || 'Retry');
				}
				return;
			}

			const newItems = this.provider.getItems(doc);
			const docPageInfo = this.provider.getPageInfo(doc);
			const nextPageNum = docPageInfo.currentPage;

			if (docPageInfo.totalPages > this.totalPages) {
				this.totalPages = docPageInfo.totalPages;
			}

			this.nextUrl = this.provider.getNextPageUrl(doc, requestUrl);

			if (newItems.length > 0) {
				const appended = this.provider.appendItems(newItems, this.bottomSentinel, nextPageNum, requestUrl);
				if (appended.length > 0) {
					this.registerPageAnchor(nextPageNum, appended[0], requestUrl);

					if (this.adInjector.shouldInject(nextPageNum)) {
						this.adInjector.inject(appended[0]);
					}

					this.announce(`${this.settings.lang('newItems') || 'New content loaded'} (${this.settings.lang('page') || 'Page'} ${nextPageNum})`);
				}

				this.updateActivePageOnScroll();

				document.dispatchEvent(new CustomEvent('smartloading:page_loaded', {
					detail: {
						direction: 'next',
						pageNum: nextPageNum,
						pageUrl: requestUrl,
						items: appended
					}
				}));
			}

			this.isLoadingNext = false;

			if (!this.nextUrl && this.bottomSentinel) {
				this.observer.unobserve(this.bottomSentinel);
				this.bottomSentinel.remove();
				this.bottomSentinel = null;
				this.announce(this.settings.lang('noMore') || 'No more items to load');
			} else if (this.nextUrl && !this.settings.shouldAutoLoad()) {
				this.renderActionButton(this.settings.lang('loadMore') || 'Load More');
			}
		}

		async loadPreviousPage() {
			if (this.isLoadingPrev || !this.previousUrl) {
				return;
			}

			this.isLoadingPrev = true;

			const scrollBefore = window.scrollY;
			const heightBefore = document.documentElement.scrollHeight;
			const requestUrl = this.previousUrl;

			const doc = await this.loader.fetchPage(requestUrl);

			if (!doc) {
				this.isLoadingPrev = false;
				return;
			}

			const prevItems = this.provider.getItems(doc);
			const docPageInfo = this.provider.getPageInfo(doc);
			const prevPageNum = docPageInfo.currentPage;

			this.previousUrl = this.provider.getPreviousPageUrl(doc, requestUrl);

			if (prevItems.length > 0) {
				const prepended = this.provider.prependItems(prevItems, this.topSentinel, prevPageNum, requestUrl);

				if (prepended.length > 0) {
					this.registerPageAnchor(prevPageNum, prepended[0], requestUrl);
				}

				const heightAfter = document.documentElement.scrollHeight;
				const heightDiff = heightAfter - heightBefore;
				if (heightDiff > 0) {
					window.scrollTo(0, scrollBefore + heightDiff);
				}

				this.updateActivePageOnScroll();

				document.dispatchEvent(new CustomEvent('smartloading:page_loaded', {
					detail: {
						direction: 'prev',
						pageNum: prevPageNum,
						pageUrl: requestUrl,
						items: prepended
					}
				}));
			}

			this.isLoadingPrev = false;

			if (!this.previousUrl && this.topSentinel) {
				this.observer.unobserve(this.topSentinel);
				this.topSentinel.remove();
				this.topSentinel = null;
			}
		}
	}

	document.addEventListener('DOMContentLoaded', () => {
		window.smartLoadingInstance = new SmartLoading();
	});
})();
