/* Smart Loading extension */

class ViewtopicProvider {
	constructor() {
		this.name = 'viewtopic';
	}

	isCurrentPage() {
		return window.location.pathname.includes('viewtopic') || (document.body.id === 'phpbb' && !!this.getFirstPost());
	}

	getContainer() {
		const post = this.getFirstPost();
		if (post && post.parentElement) {
			return post.parentElement;
		}
		return document.querySelector('#page-body') || document.body;
	}

	getPosts(doc = document) {
		const candidates = doc.querySelectorAll('#page-body div.post, #page-body div[id^="p"], div.post, div[id^="p"]');
		const validPosts = [];

		candidates.forEach(el => {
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

	getNextPageUrl(doc = document) {
		const pageInfo = this.getPageInfo(doc);
		if (pageInfo.currentPage >= pageInfo.totalPages) {
			return null;
		}

		const nextLink = doc.querySelector('.action-bar .pagination li.next a, .action-bar .pagination a[rel="next"]');
		if (nextLink) {
			return nextLink.href;
		}

		const activeItem = doc.querySelector('.action-bar .pagination li.active');
		if (activeItem && activeItem.nextElementSibling) {
			const nextA = activeItem.nextElementSibling.querySelector('a');
			if (nextA) {
				return nextA.href;
			}
		}
		return null;
	}

	getPreviousPageUrl(doc = document) {
		const pageInfo = this.getPageInfo(doc);
		if (pageInfo.currentPage <= 1) {
			return null;
		}

		const prevLink = doc.querySelector('.action-bar .pagination li.previous a, .action-bar .pagination a[rel="prev"]');
		if (prevLink) {
			return prevLink.href;
		}

		const activeItem = doc.querySelector('.action-bar .pagination li.active');
		if (activeItem && activeItem.previousElementSibling) {
			const prevA = activeItem.previousElementSibling.querySelector('a');
			if (prevA) {
				const pageNum = parseInt(prevA.textContent.trim(), 10);
				if (!isNaN(pageNum) && pageNum < pageInfo.currentPage) {
					return prevA.href;
				}
			}
		}
		return null;
	}

	getPageInfo(doc = document) {
		const pagination = doc.querySelector('.action-bar .pagination') || doc.querySelector('.pagination');
		if (!pagination) {
			return { currentPage: 1, totalPages: 1 };
		}

		const activeLi = pagination.querySelector('li.active');
		let currentPage = activeLi ? parseInt(activeLi.textContent.trim(), 10) : 1;

		let maxPage = currentPage;
		const pageLinks = pagination.querySelectorAll('li a');
		pageLinks.forEach(a => {
			const num = parseInt(a.textContent.trim(), 10);
			if (!isNaN(num) && num > maxPage) {
				maxPage = num;
			}
		});

		return { currentPage, totalPages: maxPage };
	}

	createPageDivider(pageNum) {
		if (window.smartLoadingInstance && window.smartLoadingInstance.settings && !window.smartLoadingInstance.settings.get('showPageDivider')) {
			return null;
		}
		const divider = document.createElement('div');
		divider.className = 'smartloading-page-divider';
		divider.setAttribute('data-smartloading-divider', pageNum);
		const langPage = (window.smartLoadingInstance && window.smartLoadingInstance.settings && window.smartLoadingInstance.settings.get('lang').page) || 'Page';
		divider.innerHTML = `<span>${langPage} ${pageNum}</span>`;
		return divider;
	}

	appendItems(items, targetSentinel, pageNum = null, pageUrl = null) {
		const appendedNodes = [];

		if (pageNum && items.length > 0) {
			const divider = this.createPageDivider(pageNum);
			if (divider) {
				if (targetSentinel && targetSentinel.parentElement) {
					targetSentinel.parentElement.insertBefore(divider, targetSentinel);
				} else {
					const lastPost = this.getLastPost();
					if (lastPost && lastPost.parentElement) {
						lastPost.parentElement.insertBefore(divider, lastPost.nextSibling);
					}
				}
				appendedNodes.push(divider);
			}
		}

		items.forEach(item => {
			const clone = item.cloneNode(true);
			clone.classList.add('smartloading-highlight');
			if (pageNum) {
				clone.setAttribute('data-smartloading-page', pageNum);
			}
			if (pageUrl) {
				clone.setAttribute('data-smartloading-url', pageUrl);
			}

			if (targetSentinel && targetSentinel.parentElement) {
				targetSentinel.parentElement.insertBefore(clone, targetSentinel);
			} else {
				const lastPost = this.getLastPost();
				if (lastPost && lastPost.parentElement) {
					lastPost.parentElement.insertBefore(clone, lastPost.nextSibling);
				} else {
					this.getContainer().appendChild(clone);
				}
			}
			appendedNodes.push(clone);
		});
		return appendedNodes;
	}

	prependItems(items, targetSentinel, pageNum = null, pageUrl = null) {
		const prependedNodes = [];
		const anchorNode = targetSentinel && targetSentinel.nextSibling ? targetSentinel.nextSibling : this.getFirstPost();

		items.forEach(item => {
			const clone = item.cloneNode(true);
			clone.classList.add('smartloading-highlight');
			if (pageNum) {
				clone.setAttribute('data-smartloading-page', pageNum);
			}
			if (pageUrl) {
				clone.setAttribute('data-smartloading-url', pageUrl);
			}

			if (anchorNode && anchorNode.parentElement) {
				anchorNode.parentElement.insertBefore(clone, anchorNode);
			} else if (targetSentinel && targetSentinel.parentElement) {
				targetSentinel.parentElement.appendChild(clone);
			}
			prependedNodes.push(clone);
		});

		if (pageNum && items.length > 0) {
			const divider = this.createPageDivider(pageNum);
			if (divider) {
				if (anchorNode && anchorNode.parentElement) {
					anchorNode.parentElement.insertBefore(divider, anchorNode);
				}
				prependedNodes.push(divider);
			}
		}

		return prependedNodes;
	}
}

window.ViewtopicProvider = ViewtopicProvider;
