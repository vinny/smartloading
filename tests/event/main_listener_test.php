<?php
/**
 *
 * Smart Loading extension for the phpBB Forum Software package.
 *
 * @copyright (c) 2026 Vinny <https://github.com/vinny/smartloading>
 * @license GNU General Public License, version 2 (GPL-2.0)
 *
 */

namespace vinny\smartloading\tests\event;

class main_listener_test extends \phpbb_test_case
{
	/** @var \phpbb\config\config */
	protected $config;

	/** @var \PHPUnit\Framework\MockObject\MockObject|\phpbb\config\db_text */
	protected $config_text;

	/** @var \PHPUnit\Framework\MockObject\MockObject|\phpbb\language\language */
	protected $language;

	/** @var \PHPUnit\Framework\MockObject\MockObject|\phpbb\template\template */
	protected $template;

	/** @var \PHPUnit\Framework\MockObject\MockObject|\phpbb\user */
	protected $user;

	public function setUp(): void
	{
		parent::setUp();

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

		$this->template = $this->getMockBuilder('\phpbb\template\template')
			->disableOriginalConstructor()
			->getMock();

		$this->user = $this->getMockBuilder('\phpbb\user')
			->disableOriginalConstructor()
			->getMock();
	}

	protected function get_listener()
	{
		return new \vinny\smartloading\event\main_listener(
			$this->config,
			$this->config_text,
			$this->language,
			$this->template,
			$this->user,
			'php'
		);
	}

	public function test_getSubscribedEvents()
	{
		$events = \vinny\smartloading\event\main_listener::getSubscribedEvents();
		$this->assertArrayHasKey('core.page_header', $events);
	}

	public function test_page_header_disabled()
	{
		$this->config['smartloading_enabled'] = 0;
		$this->user->page = ['page_name' => 'viewtopic.php'];

		$this->template->expects($this->never())
			->method('assign_vars');

		$this->get_listener()->page_header();
	}

	public function test_page_header_wrong_page()
	{
		$this->user->page = ['page_name' => 'index.php'];

		$this->template->expects($this->never())
			->method('assign_vars');

		$this->get_listener()->page_header();
	}

	public function mode_mismatch_data()
	{
		return [
			'viewforum when posts only'	=> ['viewforum.php', 1],
			'viewtopic when topics only'	=> ['viewtopic.php', 0],
		];
	}

	/**
	 * @dataProvider mode_mismatch_data
	 */
	public function test_page_header_mode_mismatch($page_name, $mode)
	{
		$this->config['smartloading_mode'] = $mode;
		$this->user->page = ['page_name' => $page_name];

		$this->template->expects($this->never())
			->method('assign_vars');

		$this->get_listener()->page_header();
	}

	public function enabled_pages_data()
	{
		return [
			'viewforum with mode topics'	=> ['viewforum.php', 0],
			'viewtopic with mode posts'		=> ['viewtopic.php', 1],
			'viewforum with mode both'		=> ['viewforum.php', 2],
			'viewtopic with mode both'		=> ['viewtopic.php', 2],
		];
	}

	/**
	 * @dataProvider enabled_pages_data
	 */
	public function test_page_header_enabled_assigns_vars($page_name, $mode)
	{
		$this->config['smartloading_mode'] = $mode;
		$this->user->page = ['page_name' => $page_name];

		$this->config_text->expects($this->once())
			->method('get')
			->with('smartloading_ad_code')
			->willReturn('<div class="ad">Banner</div>');

		$this->language->expects($this->once())
			->method('add_lang')
			->with('smartloading', 'vinny/smartloading');

		$this->template->expects($this->once())
			->method('assign_vars')
			->with($this->callback(function ($vars) use ($mode) {
				return $vars['S_SMARTLOADING_ENABLED'] === true
					&& $vars['S_SMARTLOADING_MODE'] === $mode
					&& $vars['S_SMARTLOADING_THRESHOLD'] === 300
					&& $vars['S_SMARTLOADING_MAX_CACHE'] === 10
					&& $vars['S_SMARTLOADING_INFINITE_SCROLL'] === true
					&& $vars['S_SMARTLOADING_SHOW_MINIMAP'] === true
					&& $vars['S_SMARTLOADING_AD_FREQUENCY'] === 3
					&& $vars['S_SMARTLOADING_AD_CODE'] === '<div class="ad">Banner</div>';
			}));

		$this->get_listener()->page_header();
	}
}
