/* Smart Loading extension */

class SmartLoadingScrollRestoration {
	constructor(enabled = true) {
		this.enabled = enabled;
		this.storageKey = 'smartloading_scroll_pos_' + window.location.pathname;
		this.init();
	}

	init() {
		if (!this.enabled || !('sessionStorage' in window)) {
			return;
		}

		window.addEventListener('beforeunload', () => {
			this.savePosition();
		});

		window.addEventListener('load', () => {
			this.restorePosition();
		});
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

window.SmartLoadingScrollRestoration = SmartLoadingScrollRestoration;
