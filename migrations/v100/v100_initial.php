<?php
/**
*
* Smart Loading extension for the phpBB Forum Software package.
*
* @copyright (c) 2026 Vinny <https://github.com/vinny/smartloading>
* @license GNU General Public License, version 2 (GPL-2.0)
*
*/

namespace vinny\smartloading\migrations\v100;

class v100_initial extends \phpbb\db\migration\migration
{
	public static function depends_on()
	{
		return ['\phpbb\db\migration\data\v330\v330'];
	}

	public function effectively_installed()
	{
		return isset($this->config['smartloading_enabled']);
	}

	public function update_data()
	{
		return [
			['config.add', ['smartloading_enabled', 1]],
			['config.add', ['smartloading_mode', 2]], // 0 = topics, 1 = posts, 2 = both
			['config.add', ['smartloading_threshold', 300]],
			['config.add', ['smartloading_max_cache', 10]],
			['config.add', ['smartloading_show_page_divider', 1]],
			['config.add', ['smartloading_show_topbutton', 1]],
			['config.add', ['smartloading_restore_scroll', 1]],
			['config.add', ['smartloading_update_url', 1]],

			['module.add', [
				'acp',
				'ACP_CAT_DOT_MODS',
				'ACP_SMARTLOADING_TITLE'
			]],
			['module.add', [
				'acp',
				'ACP_SMARTLOADING_TITLE',
				[
					'module_basename'	=> '\vinny\smartloading\acp\main_module',
					'modes'				=> ['settings'],
				]
			]],
		];
	}

	public function revert_data()
	{
		return [
			['config.remove', ['smartloading_enabled']],
			['config.remove', ['smartloading_mode']],
			['config.remove', ['smartloading_threshold']],
			['config.remove', ['smartloading_max_cache']],
			['config.remove', ['smartloading_show_page_divider']],
			['config.remove', ['smartloading_show_topbutton']],
			['config.remove', ['smartloading_restore_scroll']],
			['config.remove', ['smartloading_update_url']],

			['module.remove', [
				'acp',
				'ACP_SMARTLOADING_TITLE',
				[
					'module_basename'	=> '\vinny\smartloading\acp\main_module',
					'modes'				=> ['settings'],
				]
			]],
			['module.remove', [
				'acp',
				'ACP_CAT_DOT_MODS',
				'ACP_SMARTLOADING_TITLE'
			]],
		];
	}
}
