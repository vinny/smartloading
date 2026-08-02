/* Smart Loading extension */

class SmartLoadingCache {
	constructor(maxSize = 10) {
		this.maxSize = maxSize;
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

window.SmartLoadingCache = SmartLoadingCache;
