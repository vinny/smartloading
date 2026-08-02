/* Smart Loading extension */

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
			lang: {
				loadMore: 'Load More',
				loading: 'Loading...',
				noMore: 'No more items to load',
				backToTop: 'Back to Top',
				newItems: 'New content loaded',
				page: 'Page'
			}
		};

		this.options = Object.assign({}, defaults, window.SmartLoadingConfig || {});
	}

	get(key) {
		return this.options[key];
	}
}

window.SmartLoadingSettings = SmartLoadingSettings;
