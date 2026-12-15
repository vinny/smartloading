<?php
/**
 *
 * Smart Loading extension for the phpBB Forum Software package.
 *
 * @copyright (c) 2026 Vinny <https://github.com/vinny/smartloading>
 * @license GNU General Public License, version 2 (GPL-2.0)
 *
 */

namespace vinny\smartloading\event;

use Symfony\Component\EventDispatcher\EventSubscriberInterface;

class main_listener implements EventSubscriberInterface
{
	/** @var \phpbb\config\config */
	protected $config;

	/** @var \phpbb\config\db_text */
	protected $config_text;

	/** @var \phpbb\language\language */
	protected $language;

	/** @var \phpbb\template\template */
	protected $template;

	/** @var \phpbb\user */
	protected $user;

	/** @var string */
	protected $php_ext;

	/**
	 * Constructor
	 *
	 * @param \phpbb\config\config     $config      Config object
	 * @param \phpbb\config\db_text    $config_text Config text object
	 * @param \phpbb\language\language $language    Language object
	 * @param \phpbb\template\template $template    Template object
	 * @param \phpbb\user              $user        User object
	 * @param string                   $php_ext     PHP file extension
	 */
	public function __construct(
		\phpbb\config\config $config,
		\phpbb\config\db_text $config_text,
		\phpbb\language\language $language,
		\phpbb\template\template $template,
		\phpbb\user $user,
		$php_ext
	)
	{
		$this->config = $config;
		$this->config_text = $config_text;
		$this->language = $language;
		$this->template = $template;
		$this->user = $user;
		$this->php_ext = $php_ext;
	}

	/**
	 * Assign functions defined in this class to event listeners
	 *
	 * @return array
	 */
	public static function getSubscribedEvents()
	{
		return [
			'core.page_header' => 'page_header',
		];
	}

	/**
	 * Assign Smart Loading configuration variables on supported pages
	 *
	 * @return void
	 */
	public function page_header()
	{
		if (empty($this->config['smartloading_enabled']))
		{
			return;
		}

		$page_name = isset($this->user->page['page_name']) ? $this->user->page['page_name'] : '';
		$is_viewforum = ($page_name === 'viewforum.' . $this->php_ext);
		$is_viewtopic = ($page_name === 'viewtopic.' . $this->php_ext);

		if (!$is_viewforum && !$is_viewtopic)
		{
			return;
		}

		$mode = (int) $this->config['smartloading_mode'];
		if (($is_viewforum && $mode === 1) || ($is_viewtopic && $mode === 0))
		{
			return;
		}

		$this->language->add_lang('smartloading', 'vinny/smartloading');

		$this->template->assign_vars([
			'S_SMARTLOADING_ENABLED'			=> true,
			'S_SMARTLOADING_MODE'				=> $mode,
			'S_SMARTLOADING_THRESHOLD'			=> (int) $this->config['smartloading_threshold'],
			'S_SMARTLOADING_MAX_CACHE'			=> (int) $this->config['smartloading_max_cache'],
			'S_SMARTLOADING_SHOW_PAGE_DIVIDER'	=> (bool) $this->config['smartloading_show_page_divider'],
			'S_SMARTLOADING_SHOW_TOPBUTTON'		=> (bool) $this->config['smartloading_show_topbutton'],
			'S_SMARTLOADING_RESTORE_SCROLL'		=> (bool) $this->config['smartloading_restore_scroll'],
			'S_SMARTLOADING_UPDATE_URL'			=> (bool) $this->config['smartloading_update_url'],
			'S_SMARTLOADING_INFINITE_SCROLL'	=> (bool) $this->config['smartloading_infinite_scroll'],
			'S_SMARTLOADING_DETECT_SLOW_CONN'	=> (bool) $this->config['smartloading_detect_slow_conn'],
			'S_SMARTLOADING_SHOW_PROGRESSBAR'	=> (bool) $this->config['smartloading_show_progressbar'],
			'S_SMARTLOADING_SHOW_MINIMAP'		=> (bool) $this->config['smartloading_show_minimap'],
			'S_SMARTLOADING_SKELETON_LOADER'	=> (bool) $this->config['smartloading_skeleton_loader'],
			'S_SMARTLOADING_AD_FREQUENCY'		=> (int) $this->config['smartloading_ad_frequency'],
			'S_SMARTLOADING_AD_CODE'			=> (string) $this->config_text->get('smartloading_ad_code'),
		]);
	}
}
