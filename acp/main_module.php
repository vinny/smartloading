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
	/** @var string ACP page title language key */
	public $page_title;

	/** @var string ACP template name */
	public $tpl_name;

	/** @var string ACP module action URL */
	public $u_action;

	/**
	 * Main ACP module
	 *
	 * @return void
	 */
	public function main()
	{
		global $phpbb_container;

		/** @var \vinny\smartloading\controller\acp_controller $acp_controller */
		$acp_controller = $phpbb_container->get('vinny.smartloading.acp.controller');

		$acp_controller->set_page_url($this->u_action);

		$this->tpl_name = 'acp_smartloading';
		$this->page_title = 'ACP_SMARTLOADING_TITLE';

		$acp_controller->display_options();
	}
}
