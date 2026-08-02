/* Smart Loading extension */

class SmartLoadingHistory {
	constructor(enabled = true) {
		this.enabled = enabled;
		this.currentUrl = window.location.href;
	}

	updateUrl(url, title = '') {
		if (!this.enabled || !url || url === this.currentUrl) {
			return;
		}

		this.currentUrl = url;

		if (window.history && window.history.replaceState) {
			window.history.replaceState({ url: url }, title, url);
		}
	}
}

window.SmartLoadingHistory = SmartLoadingHistory;
