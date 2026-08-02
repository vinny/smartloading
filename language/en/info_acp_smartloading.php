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
	'ACP_SMARTLOADING_TITLE'			=> 'Smart Loading',
	'ACP_SMARTLOADING_SETTINGS'			=> 'Settings',
	'ACP_SMARTLOADING_SETTING_SAVED'	=> 'Smart Loading settings saved successfully.',

	'SMARTLOADING_ENABLE'				=> 'Enable Smart Loading',
	'SMARTLOADING_ENABLE_EXPLAIN'		=> 'Globally enables or disables the Smart Loading extension.',

	'SMARTLOADING_MODE'					=> 'Operating Mode',
	'SMARTLOADING_MODE_EXPLAIN'			=> 'Select where infinite scrolling should be active.',
	'SMARTLOADING_MODE_TOPICS'			=> 'Topics List (viewforum)',
	'SMARTLOADING_MODE_POSTS'			=> 'Posts List (viewtopic)',
	'SMARTLOADING_MODE_BOTH'			=> 'Both (Topics & Posts)',

	'SMARTLOADING_THRESHOLD'			=> 'Trigger Distance (px)',
	'SMARTLOADING_THRESHOLD_EXPLAIN'	=> 'Distance in pixels before the bottom of the page to trigger fetching the next page.',

	'SMARTLOADING_MAX_CACHE'			=> 'Max Pages in Cache',
	'SMARTLOADING_MAX_CACHE_EXPLAIN'	=> 'Maximum number of loaded pages to retain in memory for instant backward scrolling.',

	'SMARTLOADING_SHOW_PROGRESSBAR'		=> 'Show Progress Bar',
	'SMARTLOADING_SHOW_PROGRESSBAR_EXPLAIN' => 'Displays a subtle progress indicator showing current page and total count.',

	'SMARTLOADING_SHOW_TOPBUTTON'		=> 'Show Back to Top Button',
	'SMARTLOADING_SHOW_TOPBUTTON_EXPLAIN' => 'Displays a floating button to quickly scroll back to the top of the page.',

	'SMARTLOADING_SKELETON_LOADER'		=> 'Use Skeleton Loader',
	'SMARTLOADING_SKELETON_LOADER_EXPLAIN' => 'Displays placeholder skeleton animation while fetching new items.',

	'SMARTLOADING_AUTO_LOAD'			=> 'Automatic Infinite Scroll',
	'SMARTLOADING_AUTO_LOAD_EXPLAIN'	=> 'Automatically loads the next page when scrolling.',

	'SMARTLOADING_LOAD_MORE_BUTTON'		=> 'Show Load More Button',
	'SMARTLOADING_LOAD_MORE_BUTTON_EXPLAIN' => 'Provides a "Load More" button as an alternative or fallback to automatic scrolling.',

	'SMARTLOADING_RESTORE_SCROLL'		=> 'Restore Scroll Position',
	'SMARTLOADING_RESTORE_SCROLL_EXPLAIN' => 'Restores the exact scroll position when returning via browser history.',

	'SMARTLOADING_UPDATE_URL'			=> 'Update URL Automatically',
	'SMARTLOADING_UPDATE_URL_EXPLAIN'	=> 'Updates browser address bar (start/page parameters) dynamically as user scrolls.',

	'SMARTLOADING_DETECT_SLOW_CONN'		=> 'Detect Slow Connection',
	'SMARTLOADING_DETECT_SLOW_CONN_EXPLAIN' => 'Automatically switches to "Load More" button mode when a slow network connection is detected.',
]);
