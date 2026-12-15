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
	/** @var \phpbb\cache\driver\driver_interface */
	protected $cache;

	/** @var \phpbb\config\config */
	protected $config;

	/** @var \phpbb\config\db_text */
	protected $config_text;

	/** @var \phpbb\language\language */
	protected $language;

	/** @var \phpbb\template\template */
	protected $template;

	/**
	 * Constructor
	 *
	 * @param \phpbb\cache\driver\driver_interface $cache       Cache driver object
	 * @param \phpbb\config\config                 $config      Config object
	 * @param \phpbb\config\db_text                $config_text Config text object
	 * @param \phpbb\language\language             $language    Language object
	 * @param \phpbb\template\template             $template    Template object
	 */
	public function __construct(
		\phpbb\cache\driver\driver_interface $cache,
		\phpbb\config\config $config,
		\phpbb\config\db_text $config_text,
		\phpbb\language\language $language,
		\phpbb\template\template $template
	)
	{
		$this->cache = $cache;
		$this->config = $config;
		$this->config_text = $config_text;
		$this->language = $language;
		$this->template = $template;
	}

	/**
	 * Assign functions defined in this class to event listeners
	 *
	 * @return array
	 */
	public static function getSubscribedEvents()
	{
		return [
			'core.viewforum_modify_topics_data'			=> 'on_viewforum',
			'core.viewtopic_assign_template_vars_before'	=> 'on_viewtopic',
		];
	}

	/**
	 * Load Smart Loading assets on multi-page viewforum listings
	 *
	 * @param \phpbb\event\data $event Event object
	 * @return void
	 */
	public function on_viewforum($event)
	{
		if (empty($this->config['smartloading_enabled']))
		{
			return;
		}

		$mode = (int) $this->config['smartloading_mode'];
		if ($mode === 1)
		{
			return;
		}

		$topics_per_page = max(1, (int) $this->config['topics_per_page']);
		if ((int) $event['total_topic_count'] <= $topics_per_page)
		{
			return;
		}

		$this->assign_template_vars($mode);
	}

	/**
	 * Load Smart Loading assets on multi-page viewtopic streams
	 *
	 * @param \phpbb\event\data $event Event object
	 * @return void
	 */
	public function on_viewtopic($event)
	{
		if (empty($this->config['smartloading_enabled']))
		{
			return;
		}

		$mode = (int) $this->config['smartloading_mode'];
		if ($mode === 0)
		{
			return;
		}

		$posts_per_page = max(1, (int) $this->config['posts_per_page']);
		if ((int) $event['total_posts'] <= $posts_per_page)
		{
			return;
		}

		$this->assign_template_vars($mode);
	}

	/**
	 * Retrieve cached interstitial ad code without hitting config_text on every page view
	 *
	 * @return string
	 */
	protected function get_ad_code()
	{
		$ad_code = $this->cache->get('_smartloading_ad_code');

		if ($ad_code === false)
		{
			$ad_code = (string) $this->config_text->get('smartloading_ad_code');
			$this->cache->put('_smartloading_ad_code', $ad_code);
		}

		return (string) $ad_code;
	}

	/**
	 * Assign Smart Loading configuration variables to the template
	 *
	 * @param int $mode Active operation mode
	 * @return void
	 */
	protected function assign_template_vars($mode)
	{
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
			'S_SMARTLOADING_AD_CODE'			=> $this->get_ad_code(),
		]);
	}
}
