/* Smart Loading extension */

class ViewforumProvider {
	constructor() {
		this.name = 'viewforum';
	}

	isCurrentPage() {
		return window.location.pathname.includes('viewforum') || !!document.querySelector('.topics');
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

	getFirstTopic(_doc = document) {
		const container = this.getContainer();
		return container ? container.querySelector(':scope > li') : null;
	}

	getLastTopic(_doc = document) {
		const container = this.getContainer();
		if (!container) {
			return null;
		}
		const topics = container.querySelectorAll(':scope > li');
		return topics.length > 0 ? topics[topics.length - 1] : null;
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
		const divider = document.createElement('li');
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
					this.getContainer().appendChild(divider);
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
				this.getContainer().appendChild(clone);
			}
			appendedNodes.push(clone);
		});
		return appendedNodes;
	}

	prependItems(items, targetSentinel, pageNum = null, pageUrl = null) {
		const prependedNodes = [];
		const anchorNode = targetSentinel && targetSentinel.nextSibling ? targetSentinel.nextSibling : this.getFirstTopic();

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
			} else {
				const container = this.getContainer();
				container.appendChild(clone);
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

window.ViewforumProvider = ViewforumProvider;
