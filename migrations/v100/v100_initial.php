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
	/**
	 * {@inheritdoc}
	 */
	public static function depends_on()
	{
		return ['\phpbb\db\migration\data\v330\v330'];
	}

	/**
	 * {@inheritdoc}
	 */
	public function effectively_installed()
	{
		return isset($this->config['smartloading_enabled']);
	}

	/**
	 * {@inheritdoc}
	 */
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
			['config.add', ['smartloading_infinite_scroll', 1]],
			['config.add', ['smartloading_detect_slow_conn', 1]],
			['config.add', ['smartloading_show_progressbar', 1]],
			['config.add', ['smartloading_show_minimap', 1]],
			['config.add', ['smartloading_skeleton_loader', 1]],
			['config.add', ['smartloading_ad_frequency', 3]],
			['config_text.add', ['smartloading_ad_code', '']],

			['module.add', [
				'acp',
				'ACP_CAT_DOT_MODS',
				'ACP_SMARTLOADING_TITLE',
			]],
			['module.add', [
				'acp',
				'ACP_SMARTLOADING_TITLE',
				[
					'module_basename'	=> '\vinny\smartloading\acp\main_module',
					'modes'				=> ['settings'],
				],
			]],
		];
	}
}
