<?php
/**
*
* Smart Loading extension for the phpBB Forum Software package.
*
* @copyright (c) 2026 Vinny <https://github.com/vinny/smartloadingpro>
* @license GNU General Public License, version 2 (GPL-2.0)
*
*/

namespace vinny\smartloading\tests\event;

class main_listener_test extends \phpbb_test_case
{
	protected $listener;
	protected $config;
	protected $template;
	protected $user;

	public function setUp(): void
	{
		parent::setUp();

		$this->config = $this->getMockBuilder('\phpbb\config\config')
			->disableOriginalConstructor()->getMock();
		$this->template = $this->getMockBuilder('\phpbb\template\template')
			->disableOriginalConstructor()->getMock();
		$this->user = $this->getMockBuilder('\phpbb\user')
			->disableOriginalConstructor()->getMock();

		$this->listener = new \vinny\smartloading\event\main_listener(
			$this->config,
			$this->template,
			$this->user
		);
	}

	public function test_getSubscribedEvents()
	{
		$events = \vinny\smartloading\event\main_listener::getSubscribedEvents();
		$this->assertArrayHasKey('core.page_header', $events);
	}

	public function test_page_header_disabled()
	{
		$this->config->expects($this->any())
			->method('offsetExists')
			->with('smartloading_enabled')
			->willReturn(true);

		$this->config->expects($this->any())
			->method('offsetGet')
			->with('smartloading_enabled')
			->willReturn(0);

		$this->template->expects($this->never())
			->method('assign_vars');

		$event = new \ArrayObject();
		$this->listener->page_header($event);
	}

	public function test_page_header_wrong_page()
	{
		$this->config->expects($this->any())
			->method('offsetExists')
			->with('smartloading_enabled')
			->willReturn(true);

		$this->config->expects($this->any())
			->method('offsetGet')
			->with('smartloading_enabled')
			->willReturn(1);

		$this->user->page = ['page_name' => 'index.php'];

		$this->template->expects($this->never())
			->method('assign_vars');

		$event = new \ArrayObject();
		$this->listener->page_header($event);
	}
}
