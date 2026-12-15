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

	public function setUp(): void
	{
		parent::setUp();

		$this->config = new \phpbb\config\config([
			'topics_per_page'					=> 25,
			'posts_per_page'					=> 10,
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
	}

	protected function get_listener()
	{
		return new \vinny\smartloading\event\main_listener(
			$this->config,
			$this->config_text,
			$this->language,
			$this->template
		);
	}

	public function test_getSubscribedEvents()
	{
		$events = \vinny\smartloading\event\main_listener::getSubscribedEvents();
		$this->assertArrayHasKey('core.viewforum_modify_topics_data', $events);
		$this->assertArrayHasKey('core.viewtopic_assign_template_vars_before', $events);
		$this->assertArrayNotHasKey('core.page_header', $events);
	}

	public function test_disabled_skips_both_events()
	{
		$this->config['smartloading_enabled'] = 0;

		$this->template->expects($this->never())
			->method('assign_vars');

		$this->get_listener()->on_viewforum(new \phpbb\event\data(['total_topic_count' => 100]));
		$this->get_listener()->on_viewtopic(new \phpbb\event\data(['total_posts' => 100]));
	}

	public function test_single_page_skips_assets()
	{
		$this->template->expects($this->never())
			->method('assign_vars');

		$this->get_listener()->on_viewforum(new \phpbb\event\data(['total_topic_count' => 25]));
		$this->get_listener()->on_viewtopic(new \phpbb\event\data(['total_posts' => 10]));
	}

	public function test_mode_mismatch_skips_assets()
	{
		$this->template->expects($this->never())
			->method('assign_vars');

		$this->config['smartloading_mode'] = 1; // posts only
		$this->get_listener()->on_viewforum(new \phpbb\event\data(['total_topic_count' => 60]));

		$this->config['smartloading_mode'] = 0; // topics only
		$this->get_listener()->on_viewtopic(new \phpbb\event\data(['total_posts' => 30]));
	}

	public function test_on_viewforum_assigns_vars()
	{
		$this->config['smartloading_mode'] = 0;

		$this->config_text->expects($this->once())
			->method('get')
			->with('smartloading_ad_code')
			->willReturn('<div class="ad">Banner</div>');

		$this->language->expects($this->once())
			->method('add_lang')
			->with('smartloading', 'vinny/smartloading');

		$this->template->expects($this->once())
			->method('assign_vars')
			->with($this->callback(function ($vars) {
				return $vars['S_SMARTLOADING_ENABLED'] === true
					&& $vars['S_SMARTLOADING_MODE'] === 0
					&& $vars['S_SMARTLOADING_AD_CODE'] === '<div class="ad">Banner</div>';
			}));

		$this->get_listener()->on_viewforum(new \phpbb\event\data(['total_topic_count' => 50]));
	}

	public function test_on_viewtopic_assigns_vars()
	{
		$this->config['smartloading_mode'] = 1;

		$this->config_text->expects($this->once())
			->method('get')
			->with('smartloading_ad_code')
			->willReturn('');

		$this->language->expects($this->once())
			->method('add_lang')
			->with('smartloading', 'vinny/smartloading');

		$this->template->expects($this->once())
			->method('assign_vars')
			->with($this->callback(function ($vars) {
				return $vars['S_SMARTLOADING_ENABLED'] === true
					&& $vars['S_SMARTLOADING_MODE'] === 1
					&& $vars['S_SMARTLOADING_THRESHOLD'] === 300;
			}));

		$this->get_listener()->on_viewtopic(new \phpbb\event\data(['total_posts' => 25]));
	}
}
