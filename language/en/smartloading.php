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
	$lang = array();
}

$lang = array_merge($lang, array(
	'SMARTLOADING_TITLE'					=> 'Smart Loading',
	'SMARTLOADING_SETTINGS'					=> 'Smart Loading Settings',
	'SMARTLOADING_SETTINGS_EXPLAIN'			=> 'Configure infinite scrolling options for topics and posts.',
	'SMARTLOADING_ENABLED'					=> 'Enable Smart Loading',
	'SMARTLOADING_ENABLED_EXPLAIN'			=> 'Enable or disable infinite scrolling functionality across the board.',
	'SMARTLOADING_MODE'						=> 'Operation Mode',
	'SMARTLOADING_MODE_EXPLAIN'				=> 'Select where infinite scrolling should be active.',
	'SMARTLOADING_MODE_TOPICS'				=> 'Topics list only (viewforum)',
	'SMARTLOADING_MODE_POSTS'				=> 'Posts stream only (viewtopic)',
	'SMARTLOADING_MODE_BOTH'				=> 'Both topics and posts',
	'SMARTLOADING_THRESHOLD'				=> 'Trigger Threshold (px)',
	'SMARTLOADING_THRESHOLD_EXPLAIN'		=> 'Distance from the edge of the screen in pixels to trigger loading the next page.',
	'SMARTLOADING_MAX_CACHE'				=> 'Maximum Cached Pages',
	'SMARTLOADING_MAX_CACHE_EXPLAIN'		=> 'Maximum number of loaded pages stored in memory cache.',
	'SMARTLOADING_SHOW_PAGE_DIVIDER'		=> 'Show Page Dividers',
	'SMARTLOADING_SHOW_PAGE_DIVIDER_EXPLAIN'	=> 'Display a subtle visual divider between loaded pages in the stream.',
	'SMARTLOADING_SHOW_TOPBUTTON'			=> 'Show Back to Top Button',
	'SMARTLOADING_SHOW_TOPBUTTON_EXPLAIN'	=> 'Display a floating button to return to the top of the page.',
	'SMARTLOADING_RESTORE_SCROLL'			=> 'Restore Scroll Position',
	'SMARTLOADING_RESTORE_SCROLL_EXPLAIN'	=> 'Preserve scroll position when navigating back in history.',
	'SMARTLOADING_UPDATE_URL'				=> 'Update URL Automatically',
	'SMARTLOADING_UPDATE_URL_EXPLAIN'		=> 'Update browser URL bar dynamically as new pages are scrolled into view.',
	'SMARTLOADING_SAVED'					=> 'Smart Loading settings saved successfully.',
	'SMARTLOADING_LOAD_MORE'				=> 'Load More',
	'SMARTLOADING_LOADING'					=> 'Loading...',
	'SMARTLOADING_NO_MORE'					=> 'No more items to load',
	'SMARTLOADING_BACK_TO_TOP'				=> 'Back to Top',
	'SMARTLOADING_NEW_ITEMS'				=> 'New content loaded',
	'SMARTLOADING_PAGE'						=> 'Page',
));
