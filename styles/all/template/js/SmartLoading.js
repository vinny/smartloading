/* Smart Loading extension */

class SmartLoading {
	constructor() {
		this.settings = new SmartLoadingSettings();
		this.cache = new SmartLoadingCache(this.settings.get('maxCache'));
		this.loader = new SmartLoadingLoader(this.cache);
		this.history = new SmartLoadingHistory(this.settings.get('updateUrl'));
		this.scrollRestoration = new SmartLoadingScrollRestoration(this.settings.get('restoreScroll'));
		this.observer = new SmartLoadingObserver({ rootMargin: `${this.settings.get('threshold')}px` });

		this.provider = null;
		this.nextUrl = null;
		this.previousUrl = null;
		this.isLoadingNext = false;
		this.isLoadingPrev = false;
		this.bottomSentinel = null;
		this.topSentinel = null;
		this.topButton = null;
		this.currentPage = 1;
		this.totalPages = 1;
		this.scrollTicking = false;

		this.init();
	}

	init() {
		if (!this.settings.get('enabled')) {
			return;
		}

		const mode = this.settings.get('mode');
		const viewtopic = new ViewtopicProvider();
		const viewforum = new ViewforumProvider();

		if ((mode === 1 || mode === 2) && viewtopic.isCurrentPage()) {
			this.provider = viewtopic;
		} else if ((mode === 0 || mode === 2) && viewforum.isCurrentPage()) {
			this.provider = viewforum;
		}

		if (!this.provider) {
			return;
		}

		// Hide default phpBB action bar pagination
		document.body.classList.add('smartloading-hide-pagination');

		const pageInfo = this.provider.getPageInfo();
		this.currentPage = pageInfo.currentPage;
		this.totalPages = pageInfo.totalPages;

		// Tag initial items on screen with page number and current URL
		const initialItems = this.provider.getItems();
		initialItems.forEach(item => {
			if (!item.hasAttribute('data-smartloading-page')) {
				item.setAttribute('data-smartloading-page', this.currentPage);
				item.setAttribute('data-smartloading-url', window.location.href);
			}
		});

		this.nextUrl = this.provider.getNextPageUrl();
		this.previousUrl = this.provider.getPreviousPageUrl();

		this.setupBottomSentinel();
		this.setupTopSentinel();
		this.setupBackToTopButton();
		this.setupScrollObserver();
		this.preserveAnchorScroll();

		// Dispatch custom initialization event for Pro extension plugins
		document.dispatchEvent(new CustomEvent('smartloading:init', {
			detail: { instance: this, provider: this.provider, currentPage: this.currentPage, totalPages: this.totalPages }
		}));
	}

	setupBackToTopButton() {
		if (!this.settings.get('showTopButton')) {
			return;
		}

		if (document.querySelector('.smartloading-back-to-top')) {
			this.topButton = document.querySelector('.smartloading-back-to-top');
		} else {
			this.topButton = document.createElement('button');
			this.topButton.className = 'smartloading-back-to-top';
			const langTop = (this.settings.get('lang') && this.settings.get('lang').backToTop) ? this.settings.get('lang').backToTop : 'Back to Top';
			this.topButton.title = langTop;
			this.topButton.innerHTML = '▲';

			this.topButton.addEventListener('click', () => {
				window.scrollTo({ top: 0, behavior: 'smooth' });
			});

			document.body.appendChild(this.topButton);
		}

		window.addEventListener('scroll', () => {
			if (window.scrollY > 300) {
				this.topButton.classList.add('smartloading-visible');
			} else {
				this.topButton.classList.remove('smartloading-visible');
			}
		});
	}

	preserveAnchorScroll() {
		if (window.location.hash) {
			const hash = window.location.hash;
			try {
				const targetElement = document.querySelector(hash);
				if (targetElement) {
					setTimeout(() => {
						targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
					}, 150);
				}
			} catch (_e) {
				// Invalid selector or hash
			}
		}
	}

	setupScrollObserver() {
		window.addEventListener('scroll', () => {
			if (!this.scrollTicking) {
				window.requestAnimationFrame(() => {
					this.updateActivePageOnScroll();
					this.scrollTicking = false;
				});
				this.scrollTicking = true;
			}
		});
	}

	updateActivePageOnScroll() {
		const items = document.querySelectorAll('[data-smartloading-page]');
		if (items.length === 0) {
			return;
		}

		const triggerLine = 220; // Y coordinate in viewport to check active element
		let currentActiveItem = null;

		for (const item of items) {
			const rect = item.getBoundingClientRect();
			if (rect.top <= triggerLine && rect.bottom > 0) {
				currentActiveItem = item;
			}
		}

		if (!currentActiveItem && items.length > 0) {
			currentActiveItem = items[0];
		}

		if (currentActiveItem) {
			const page = parseInt(currentActiveItem.getAttribute('data-smartloading-page'), 10);
			const url = currentActiveItem.getAttribute('data-smartloading-url');

			if (page && !isNaN(page) && page !== this.currentPage) {
				this.currentPage = page;
				if (url) {
					this.history.updateUrl(url);
				}

				// Dispatch custom page changed event for Pro extension plugins
				document.dispatchEvent(new CustomEvent('smartloading:page_changed', {
					detail: { currentPage: this.currentPage, totalPages: this.totalPages, url: url }
				}));
			}
		}
	}

	setupBottomSentinel() {
		if (!this.nextUrl) {
			return;
		}

		this.bottomSentinel = document.createElement('div');
		this.bottomSentinel.className = 'smartloading-sentinel-bottom';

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

		// STRICT GUARD: Must be inside #page-body and NEVER attached to document.body or outside wrapper
		if (!this.bottomSentinel.parentElement || this.bottomSentinel.parentElement === document.body || this.bottomSentinel.parentElement.id === 'wrap') {
			if (this.bottomSentinel.parentElement) {
				this.bottomSentinel.remove();
			}
			return;
		}

		this.attachBottomLoadingTrigger();
	}

	attachBottomLoadingTrigger() {
		const isInfinite = this.settings.get('infiniteScroll') !== false;

		if (isInfinite) {
			this.observer.observe(this.bottomSentinel, () => {
				this.loadNextPage();
			});
		} else {
			this.renderLoadMoreButton();
		}
	}

	renderLoadMoreButton() {
		if (!this.bottomSentinel) {
			return;
		}

		this.bottomSentinel.innerHTML = '';
		const button = document.createElement('button');
		button.type = 'button';
		button.className = 'smartloading-load-more-btn button2';
		const langLoadMore = (this.settings.get('lang') && this.settings.get('lang').loadMore) ? this.settings.get('lang').loadMore : 'Load More';
		button.textContent = langLoadMore;
		button.style.margin = '15px auto';
		button.style.display = 'block';

		button.addEventListener('click', () => {
			button.disabled = true;
			const langLoading = (this.settings.get('lang') && this.settings.get('lang').loading) ? this.settings.get('lang').loading : 'Loading...';
			button.textContent = langLoading;
			this.loadNextPage();
		});

		this.bottomSentinel.appendChild(button);
	}

	setupTopSentinel() {
		if (!this.previousUrl) {
			return;
		}

		this.topSentinel = document.createElement('div');
		this.topSentinel.className = 'smartloading-sentinel-top';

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

		// STRICT GUARD: Must be inside #page-body and NEVER attached to document.body or outside wrapper
		if (!this.topSentinel.parentElement || this.topSentinel.parentElement === document.body || this.topSentinel.parentElement.id === 'wrap') {
			if (this.topSentinel.parentElement) {
				this.topSentinel.remove();
			}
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
		const doc = await this.loader.fetchPage(this.nextUrl);

		if (!doc) {
			this.isLoadingNext = false;
			if (this.nextUrl && this.settings.get('infiniteScroll') === false) {
				this.renderLoadMoreButton();
			}
			return;
		}

		const newItems = this.provider.getItems(doc);
		const currentUrl = this.nextUrl;
		const docPageInfo = this.provider.getPageInfo(doc);
		const nextPageNum = docPageInfo.currentPage;

		this.nextUrl = this.provider.getNextPageUrl(doc);

		if (newItems.length > 0) {
			const appended = this.provider.appendItems(newItems, this.bottomSentinel, nextPageNum, currentUrl);
			this.updateActivePageOnScroll();

			// Dispatch custom page loaded event for Pro extension plugins
			document.dispatchEvent(new CustomEvent('smartloading:page_loaded', {
				detail: { direction: 'next', pageNum: nextPageNum, pageUrl: currentUrl, items: appended }
			}));
		}

		this.isLoadingNext = false;

		if (this.nextUrl && this.settings.get('infiniteScroll') === false) {
			this.renderLoadMoreButton();
		} else if (!this.nextUrl && this.bottomSentinel) {
			this.observer.unobserve(this.bottomSentinel);
			this.bottomSentinel.remove();
			this.bottomSentinel = null;
		}
	}

	async loadPreviousPage() {
		if (this.isLoadingPrev || !this.previousUrl) {
			return;
		}

		this.isLoadingPrev = true;

		const scrollBefore = window.scrollY;
		const heightBefore = document.documentElement.scrollHeight;

		const doc = await this.loader.fetchPage(this.previousUrl);

		if (!doc) {
			this.isLoadingPrev = false;
			return;
		}

		const prevItems = this.provider.getItems(doc);
		const currentUrl = this.previousUrl;
		const docPageInfo = this.provider.getPageInfo(doc);
		const prevPageNum = docPageInfo.currentPage;

		this.previousUrl = this.provider.getPreviousPageUrl(doc);

		if (prevItems.length > 0) {
			const prepended = this.provider.prependItems(prevItems, this.topSentinel, prevPageNum, currentUrl);

			// Lock scroll position relative to document height change
			const heightAfter = document.documentElement.scrollHeight;
			const heightDiff = heightAfter - heightBefore;
			if (heightDiff > 0) {
				window.scrollTo(0, scrollBefore + heightDiff);
			}

			this.updateActivePageOnScroll();

			// Dispatch custom page loaded event for Pro extension plugins
			document.dispatchEvent(new CustomEvent('smartloading:page_loaded', {
				detail: { direction: 'prev', pageNum: prevPageNum, pageUrl: currentUrl, items: prepended }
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
