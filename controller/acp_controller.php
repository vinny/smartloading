<?php
/**
 *
 * Smart Loading extension for the phpBB Forum Software package.
 *
 * @copyright (c) 2026 Vinny <https://github.com/vinny/smartloading>
 * @license GNU General Public License, version 2 (GPL-2.0)
 *
 */

namespace vinny\smartloading\controller;

class acp_controller
{
	/** @var \phpbb\auth\auth */
	protected $auth;

	/** @var \phpbb\cache\driver\driver_interface */
	protected $cache;

	/** @var \phpbb\config\config */
	protected $config;

	/** @var \phpbb\config\db_text */
	protected $config_text;

	/** @var \phpbb\language\language */
	protected $language;

	/** @var \phpbb\log\log */
	protected $log;

	/** @var \phpbb\request\request */
	protected $request;

	/** @var \phpbb\template\template */
	protected $template;

	/** @var \phpbb\user */
	protected $user;

	/** @var string Custom form action */
	protected $u_action;

	/**
	 * Constructor
	 *
	 * @param \phpbb\auth\auth                     $auth        Auth object
	 * @param \phpbb\cache\driver\driver_interface $cache       Cache driver object
	 * @param \phpbb\config\config                 $config      Config object
	 * @param \phpbb\config\db_text                $config_text Config text object
	 * @param \phpbb\language\language             $language    Language object
	 * @param \phpbb\log\log                       $log         Log object
	 * @param \phpbb\request\request               $request     Request object
	 * @param \phpbb\template\template             $template    Template object
	 * @param \phpbb\user                          $user        User object
	 */
	public function __construct(
		\phpbb\auth\auth $auth,
		\phpbb\cache\driver\driver_interface $cache,
		\phpbb\config\config $config,
		\phpbb\config\db_text $config_text,
		\phpbb\language\language $language,
		\phpbb\log\log $log,
		\phpbb\request\request $request,
		\phpbb\template\template $template,
		\phpbb\user $user
	)
	{
		$this->auth = $auth;
		$this->cache = $cache;
		$this->config = $config;
		$this->config_text = $config_text;
		$this->language = $language;
		$this->log = $log;
		$this->request = $request;
		$this->template = $template;
		$this->user = $user;
	}

	/**
	 * Set custom form action
	 *
	 * @param string $u_action Custom form action
	 * @return $this
	 */
	public function set_page_url($u_action)
	{
		$this->u_action = $u_action;

		return $this;
	}

	/**
	 * Display and process ACP settings
	 *
	 * @return void
	 */
	public function display_options()
	{
		if (!$this->auth->acl_get('a_board'))
		{
			trigger_error('NO_AUTH_OPERATION');
		}

		$this->language->add_lang('smartloading', 'vinny/smartloading');

		add_form_key('vinny_smartloading_settings');

		$errors = [];

		if ($this->request->is_set_post('submit'))
		{
			if (!check_form_key('vinny_smartloading_settings'))
			{
				$errors[] = $this->language->lang('FORM_INVALID');
			}

			if (empty($errors))
			{
				$mode = $this->request->variable('smartloading_mode', 2);
				$mode = in_array($mode, [0, 1, 2], true) ? $mode : 2;

				$threshold = max(50, min(2000, $this->request->variable('smartloading_threshold', 300)));
				$max_cache = max(1, min(50, $this->request->variable('smartloading_max_cache', 10)));
				$ad_frequency = max(1, min(20, $this->request->variable('smartloading_ad_frequency', 3)));

				$this->config->set('smartloading_enabled', (int) (bool) $this->request->variable('smartloading_enabled', 1));
				$this->config->set('smartloading_mode', $mode);
				$this->config->set('smartloading_threshold', $threshold);
				$this->config->set('smartloading_max_cache', $max_cache);
				$this->config->set('smartloading_show_page_divider', (int) (bool) $this->request->variable('smartloading_show_page_divider', 1));
				$this->config->set('smartloading_show_topbutton', (int) (bool) $this->request->variable('smartloading_show_topbutton', 1));
				$this->config->set('smartloading_restore_scroll', (int) (bool) $this->request->variable('smartloading_restore_scroll', 1));
				$this->config->set('smartloading_update_url', (int) (bool) $this->request->variable('smartloading_update_url', 1));
				$this->config->set('smartloading_infinite_scroll', (int) (bool) $this->request->variable('smartloading_infinite_scroll', 1));
				$this->config->set('smartloading_detect_slow_conn', (int) (bool) $this->request->variable('smartloading_detect_slow_conn', 1));
				$this->config->set('smartloading_show_progressbar', (int) (bool) $this->request->variable('smartloading_show_progressbar', 1));
				$this->config->set('smartloading_show_minimap', (int) (bool) $this->request->variable('smartloading_show_minimap', 1));
				$this->config->set('smartloading_skeleton_loader', (int) (bool) $this->request->variable('smartloading_skeleton_loader', 1));
				$this->config->set('smartloading_ad_frequency', $ad_frequency);

				$ad_code = htmlspecialchars_decode($this->request->variable('smartloading_ad_code', '', true), ENT_COMPAT);
				$this->config_text->set('smartloading_ad_code', $ad_code);
				$this->cache->destroy('_smartloading_ad_code');

				$this->log->add('admin', $this->user->data['user_id'], $this->user->ip, 'LOG_ACP_SMARTLOADING_SETTINGS');

				trigger_error($this->language->lang('SMARTLOADING_SAVED') . adm_back_link($this->u_action));
			}
		}

		$s_errors = !empty($errors);

		$this->template->assign_vars([
			'S_ERROR'							=> $s_errors,
			'ERROR_MSG'							=> $s_errors ? implode('<br>', $errors) : '',
			'S_SMARTLOADING_ENABLED'			=> (bool) $this->config['smartloading_enabled'],
			'S_SMARTLOADING_MODE'				=> (int) $this->config['smartloading_mode'],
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
			'U_ACTION'							=> $this->u_action,
		]);
	}
}
