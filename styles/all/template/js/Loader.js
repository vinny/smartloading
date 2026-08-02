/* Smart Loading extension */

class SmartLoadingLoader {
	constructor(cache = null) {
		this.cache = cache;
		this.parser = new DOMParser();
		this.activeRequests = new Set();
	}

	async fetchPage(url) {
		if (this.cache && this.cache.has(url)) {
			return this.cache.get(url);
		}

		if (this.activeRequests.has(url)) {
			return null;
		}

		this.activeRequests.add(url);

		try {
			const response = await fetch(url, {
				headers: {
					'X-Requested-With': 'XMLHttpRequest'
				}
			});

			if (!response.ok) {
				throw new Error(`HTTP Error: ${response.status}`);
			}

			const html = await response.text();
			const doc = this.parser.parseFromString(html, 'text/html');

			if (this.cache) {
				this.cache.set(url, doc);
			}

			return doc;
		} catch (error) {
			console.error('SmartLoadingLoader: Failed to fetch page', url, error);
			return null;
		} finally {
			this.activeRequests.delete(url);
		}
	}
}

window.SmartLoadingLoader = SmartLoadingLoader;
