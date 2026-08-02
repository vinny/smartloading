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

class main_info
{
	public function module()
	{
		return [
			'filename'	=> '\vinny\smartloading\acp\main_module',
			'title'		=> 'ACP_SMARTLOADING_TITLE',
			'modes'		=> [
				'settings'	=> [
					'title'	=> 'ACP_SMARTLOADING_SETTINGS',
					'auth'	=> 'ext_vinny/smartloading && acl_a_board',
					'cat'	=> ['ACP_SMARTLOADING_TITLE'],
				],
			],
		];
	}
}
