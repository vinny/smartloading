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
	'ACP_SMARTLOADING_TITLE'		=> 'Smart Loading',
	'ACP_SMARTLOADING_SETTINGS'		=> 'Configurações',
	'LOG_ACP_SMARTLOADING_SETTINGS'	=> '<strong>Configurações do Smart Loading atualizadas</strong>',
]);
