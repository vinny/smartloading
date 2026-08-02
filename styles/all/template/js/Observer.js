/* Smart Loading extension */

class SmartLoadingObserver {
	constructor(options = {}) {
		this.rootMargin = options.rootMargin || '400px';
		this.observer = null;
		this.callbacks = new Map();
		this.init();
	}

	init() {
		if (!('IntersectionObserver' in window)) {
			return;
		}

		this.observer = new IntersectionObserver((entries) => {
			entries.forEach(entry => {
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

window.SmartLoadingObserver = SmartLoadingObserver;
