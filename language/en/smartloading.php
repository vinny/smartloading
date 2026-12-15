<?php
/**
 *
 * Smart Loading extension for the phpBB Forum Software package.
 *
 * @copyright (c) 2026 Vinny <https://github.com/vinny/smartloading>
 * @license GNU General Public License, version 2 (GPL-2.0)
 *
 */

if (!defined('IN_PHPBB'))
{
	exit;
}

if (empty($lang) || !is_array($lang))
{
	$lang = [];
}

$lang = array_merge($lang, [
	'SMARTLOADING_TITLE'						=> 'Smart Loading',
	'SMARTLOADING_SETTINGS'						=> 'Smart Loading Settings',
	'SMARTLOADING_SETTINGS_EXPLAIN'				=> 'Configure infinite scrolling, navigation helpers, skeleton loaders, network sensing, and interstitial ads for topics and posts.',
	'SMARTLOADING_ENABLED'						=> 'Enable Smart Loading',
	'SMARTLOADING_ENABLED_EXPLAIN'				=> 'Enable or disable Smart Loading functionality across the board.',
	'SMARTLOADING_MODE'							=> 'Operation Mode',
	'SMARTLOADING_MODE_EXPLAIN'					=> 'Select where Smart Loading should be active.',
	'SMARTLOADING_MODE_TOPICS'					=> 'Topics list only (viewforum)',
	'SMARTLOADING_MODE_POSTS'					=> 'Posts stream only (viewtopic)',
	'SMARTLOADING_MODE_BOTH'					=> 'Both topics and posts',
	'SMARTLOADING_THRESHOLD'					=> 'Trigger Threshold (px)',
	'SMARTLOADING_THRESHOLD_EXPLAIN'			=> 'Distance from the edge of the screen in pixels to trigger loading the next page.',
	'SMARTLOADING_MAX_CACHE'					=> 'Maximum Cached Pages',
	'SMARTLOADING_MAX_CACHE_EXPLAIN'			=> 'Maximum number of loaded pages stored in memory cache.',
	'SMARTLOADING_SHOW_PAGE_DIVIDER'			=> 'Show Page Dividers',
	'SMARTLOADING_SHOW_PAGE_DIVIDER_EXPLAIN'	=> 'Display a subtle visual divider between loaded pages in the stream.',
	'SMARTLOADING_SHOW_TOPBUTTON'				=> 'Show Back to Top Button',
	'SMARTLOADING_SHOW_TOPBUTTON_EXPLAIN'		=> 'Display a floating button to return to the top of the page.',
	'SMARTLOADING_RESTORE_SCROLL'				=> 'Restore Scroll Position',
	'SMARTLOADING_RESTORE_SCROLL_EXPLAIN'		=> 'Preserve scroll position when navigating back in history.',
	'SMARTLOADING_UPDATE_URL'					=> 'Update URL Automatically',
	'SMARTLOADING_UPDATE_URL_EXPLAIN'			=> 'Update browser URL bar dynamically as new pages are scrolled into view.',
	'SMARTLOADING_INFINITE_SCROLL'				=> 'Infinite Loading',
	'SMARTLOADING_INFINITE_SCROLL_EXPLAIN'		=> 'Automatically load more content when scrolling down. When disabled, a "Load More" button will appear for users to click.',
	'SMARTLOADING_DETECT_SLOW_CONN'				=> 'Detect Slow Connection',
	'SMARTLOADING_DETECT_SLOW_CONN_EXPLAIN'		=> 'Automatically switch to the "Load More" button on slow 3G/2G mobile networks or when Data Saver is enabled.',
	'SMARTLOADING_SHOW_PROGRESSBAR'				=> 'Show Floating Progress Badge',
	'SMARTLOADING_SHOW_PROGRESSBAR_EXPLAIN'		=> 'Display a fixed badge at the bottom left showing the current page.',
	'SMARTLOADING_SHOW_MINIMAP'					=> 'Show Vertical Side Minimap',
	'SMARTLOADING_SHOW_MINIMAP_EXPLAIN'			=> 'Display an interactive vertical side minimap on the right edge of the screen.',
	'SMARTLOADING_SKELETON_LOADER'				=> 'Use Skeleton Shimmer Loader',
	'SMARTLOADING_SKELETON_LOADER_EXPLAIN'		=> 'Display animated shimmer placeholder blocks while fetching new content.',
	'SMARTLOADING_AD_FREQUENCY'					=> 'Ad Frequency (Pages)',
	'SMARTLOADING_AD_FREQUENCY_EXPLAIN'			=> 'Insert an interstitial ad banner every N loaded pages.',
	'SMARTLOADING_AD_CODE'						=> 'Interstitial Ad HTML / AdSense Code',
	'SMARTLOADING_AD_CODE_EXPLAIN'				=> 'Enter HTML or JavaScript code for ad banners to insert between loaded pages. Leave empty to disable.',
	'SMARTLOADING_SAVED'						=> 'Smart Loading settings saved successfully.',

	'SMARTLOADING_LOAD_MORE'					=> 'Load More',
	'SMARTLOADING_LOADING'						=> 'Loading...',
	'SMARTLOADING_RETRY'						=> 'Retry',
	'SMARTLOADING_NO_MORE'						=> 'No more items to load',
	'SMARTLOADING_BACK_TO_TOP'					=> 'Back to Top',
	'SMARTLOADING_NEW_ITEMS'					=> 'New content loaded',
	'SMARTLOADING_PAGE'							=> 'Page',
	'SMARTLOADING_ADVERTISEMENT'				=> 'Advertisement',

	'SMARTLOADING_SUPPORT_STAR'					=> 'If you like this extension, please give it a star on <a href="https://github.com/vinny/smartloading" target="_blank" rel="noopener"><i class="icon fa fa-github fa-fw" aria-hidden="true"></i>GitHub</a>.',
	'SMARTLOADING_SUPPORT_DONATE'				=> 'If you find it useful, you can also support its development with an optional <a href="https://ko-fi.com/J3J51IS0BE" target="_blank" rel="noopener"><i class="icon fa fa-heart fa-fw" aria-hidden="true"></i>donation</a>.',
]);
