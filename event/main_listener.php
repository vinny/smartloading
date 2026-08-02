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
	protected $config;
	protected $template;
	protected $user;

	public function __construct(\phpbb\config\config $config, \phpbb\template\template $template, \phpbb\user $user)
	{
		$this->config = $config;
		$this->template = $template;
		$this->user = $user;
	}

	public static function getSubscribedEvents()
	{
		return [
			'core.page_header' => 'page_header',
		];
	}

	public function page_header($event)
	{
		if (!$this->config['smartloading_enabled'])
		{
			return;
		}

		$page_name = $this->user->page['page_name'];
		if (strpos($page_name, 'viewtopic') === false && strpos($page_name, 'viewforum') === false)
		{
			return;
		}

		$this->user->add_lang_ext('vinny/smartloading', 'smartloading');

		$this->template->assign_vars([
			'S_SMARTLOADING_ENABLED'			=> (bool) $this->config['smartloading_enabled'],
			'S_SMARTLOADING_MODE'				=> (int) $this->config['smartloading_mode'],
			'S_SMARTLOADING_THRESHOLD'			=> (int) $this->config['smartloading_threshold'],
			'S_SMARTLOADING_MAX_CACHE'			=> (int) $this->config['smartloading_max_cache'],
			'S_SMARTLOADING_SHOW_PAGE_DIVIDER'	=> (bool) $this->config['smartloading_show_page_divider'],
			'S_SMARTLOADING_SHOW_TOPBUTTON'		=> (bool) $this->config['smartloading_show_topbutton'],
			'S_SMARTLOADING_RESTORE_SCROLL'		=> (bool) $this->config['smartloading_restore_scroll'],
			'S_SMARTLOADING_UPDATE_URL'			=> (bool) $this->config['smartloading_update_url'],
		]);
	}
}
