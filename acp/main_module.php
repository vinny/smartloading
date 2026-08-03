<?php
/**
*
* Smart Loading extension for the phpBB Forum Software package.
*
* @copyright (c) 2026 Vinny <https://github.com/vinny/smartloading>
* @license GNU General Public License, version 2 (GPL-2.0)
*
*/

namespace vinny\smartloading\acp;

class main_module
{
	public $u_action;
	public $tpl_name;
	public $page_title;

	public function main($id, $mode)
	{
		global $config, $request, $template, $user, $phpbb_container;

		$user->add_lang_ext('vinny/smartloading', 'smartloading');
		$this->tpl_name = 'acp_smartloading';
		$this->page_title = $user->lang('SMARTLOADING_TITLE');

		add_form_key('vinny_smartloading_settings');

		if ($request->is_set_post('submit'))
		{
			if (!check_form_key('vinny_smartloading_settings'))
			{
				trigger_error($user->lang('FORM_INVALID') . adm_back_link($this->u_action), E_USER_WARNING);
			}

			$config->set('smartloading_enabled', $request->variable('smartloading_enabled', 1));
			$config->set('smartloading_mode', $request->variable('smartloading_mode', 2));
			$config->set('smartloading_threshold', $request->variable('smartloading_threshold', 300));
			$config->set('smartloading_max_cache', $request->variable('smartloading_max_cache', 10));
			$config->set('smartloading_show_page_divider', $request->variable('smartloading_show_page_divider', 1));
			$config->set('smartloading_show_topbutton', $request->variable('smartloading_show_topbutton', 1));
			$config->set('smartloading_restore_scroll', $request->variable('smartloading_restore_scroll', 1));
			$config->set('smartloading_update_url', $request->variable('smartloading_update_url', 1));

			/**
			* Event to save custom ACP settings in Smart Loading extension
			*
			* @event vinny.smartloading.acp_settings_save
			* @var \phpbb\request\request_interface request Request object
			* @var string u_action Action URL
			* @since 1.0.0
			*/
			if ($phpbb_container && $phpbb_container->has('dispatcher'))
			{
				$phpbb_dispatcher = $phpbb_container->get('dispatcher');
				$u_action = $this->u_action;
				$vars = ['request', 'u_action'];
				extract($phpbb_dispatcher->trigger_event('vinny.smartloading.acp_settings_save', compact($vars)));
			}

			trigger_error($user->lang('SMARTLOADING_SAVED') . adm_back_link($this->u_action));
		}

		/**
		* Event to assign template variables for custom ACP settings in Smart Loading extension
		*
		* @event vinny.smartloading.acp_settings_display
		* @var string u_action Action URL
		* @since 1.0.0
		*/
		if ($phpbb_container && $phpbb_container->has('dispatcher'))
		{
			$phpbb_dispatcher = $phpbb_container->get('dispatcher');
			$u_action = $this->u_action;
			$vars = ['u_action'];
			extract($phpbb_dispatcher->trigger_event('vinny.smartloading.acp_settings_display', compact($vars)));
		}

		$template->assign_vars([
			'S_SMARTLOADING_ENABLED'			=> (bool) $config['smartloading_enabled'],
			'S_SMARTLOADING_MODE'				=> (int) $config['smartloading_mode'],
			'S_SMARTLOADING_THRESHOLD'			=> (int) $config['smartloading_threshold'],
			'S_SMARTLOADING_MAX_CACHE'			=> (int) $config['smartloading_max_cache'],
			'S_SMARTLOADING_SHOW_PAGE_DIVIDER'	=> (bool) $config['smartloading_show_page_divider'],
			'S_SMARTLOADING_SHOW_TOPBUTTON'		=> (bool) $config['smartloading_show_topbutton'],
			'S_SMARTLOADING_RESTORE_SCROLL'		=> (bool) $config['smartloading_restore_scroll'],
			'S_SMARTLOADING_UPDATE_URL'			=> (bool) $config['smartloading_update_url'],
			'U_ACTION'							=> $this->u_action,
		]);
	}
}
