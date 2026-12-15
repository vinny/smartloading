<?php
/**
 *
 * Smart Loading extension for the phpBB Forum Software package.
 *
 * @copyright (c) 2026 Vinny <https://github.com/vinny/smartloading>
 * @license GNU General Public License, version 2 (GPL-2.0)
 *
 */

namespace vinny\smartloading\tests\controller;

class acp_controller_test extends \phpbb_test_case
{
	/** @var \PHPUnit\Framework\MockObject\MockObject|\phpbb\auth\auth */
	protected $auth;

	/** @var \PHPUnit\Framework\MockObject\MockObject|\phpbb\cache\driver\driver_interface */
	protected $cache;

	/** @var \phpbb\config\config */
	protected $config;

	/** @var \PHPUnit\Framework\MockObject\MockObject|\phpbb\config\db_text */
	protected $config_text;

	/** @var \PHPUnit\Framework\MockObject\MockObject|\phpbb\language\language */
	protected $language;

	/** @var \PHPUnit\Framework\MockObject\MockObject|\phpbb\log\log */
	protected $log;

	/** @var \PHPUnit\Framework\MockObject\MockObject|\phpbb\request\request */
	protected $request;

	/** @var \PHPUnit\Framework\MockObject\MockObject|\phpbb\template\template */
	protected $template;

	/** @var \PHPUnit\Framework\MockObject\MockObject|\phpbb\user */
	protected $user;

	public function setUp(): void
	{
		parent::setUp();

		$this->auth = $this->getMockBuilder('\phpbb\auth\auth')
			->disableOriginalConstructor()
			->getMock();

		$this->cache = $this->getMockBuilder('\phpbb\cache\driver\driver_interface')
			->getMock();

		$this->config = new \phpbb\config\config([
			'smartloading_enabled'				=> 1,
			'smartloading_mode'					=> 2,
			'smartloading_threshold'			=> 300,
			'smartloading_max_cache'			=> 10,
			'smartloading_show_page_divider'	=> 1,
			'smartloading_show_topbutton'		=> 1,
			'smartloading_restore_scroll'		=> 1,
			'smartloading_update_url'			=> 1,
			'smartloading_infinite_scroll'		=> 1,
			'smartloading_detect_slow_conn'		=> 1,
			'smartloading_show_progressbar'		=> 1,
			'smartloading_show_minimap'			=> 1,
			'smartloading_skeleton_loader'		=> 1,
			'smartloading_ad_frequency'			=> 3,
		]);

		$this->config_text = $this->getMockBuilder('\phpbb\config\db_text')
			->disableOriginalConstructor()
			->getMock();

		$this->language = $this->getMockBuilder('\phpbb\language\language')
			->disableOriginalConstructor()
			->getMock();

		$this->log = $this->getMockBuilder('\phpbb\log\log')
			->disableOriginalConstructor()
			->getMock();

		$this->request = $this->getMockBuilder('\phpbb\request\request')
			->disableOriginalConstructor()
			->getMock();

		$this->template = $this->getMockBuilder('\phpbb\template\template')
			->disableOriginalConstructor()
			->getMock();

		$this->user = $this->getMockBuilder('\phpbb\user')
			->disableOriginalConstructor()
			->getMock();
	}

	protected function get_controller()
	{
		return new \vinny\smartloading\controller\acp_controller(
			$this->auth,
			$this->cache,
			$this->config,
			$this->config_text,
			$this->language,
			$this->log,
			$this->request,
			$this->template,
			$this->user
		);
	}

	public function test_set_page_url_returns_self()
	{
		$controller = $this->get_controller();
		$this->assertSame($controller, $controller->set_page_url('adm/index.php?i=1'));
	}
}
