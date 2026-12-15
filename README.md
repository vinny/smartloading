# Smart Loading [![Build Status](https://github.com/vinny/smartloading/actions/workflows/tests.yml/badge.svg)](https://github.com/vinny/smartloading/actions) 
[![DeepScan grade](https://deepscan.io/api/teams/30274/projects/32958/branches/1121160/badge/grade.svg)](https://deepscan.io/dashboard#view=project&tid=30274&pid=32958&bid=1121160)

Smart Loading for phpBB improves navigation by loading the next content in the background as the user scrolls. Instead of forcing full page reloads, it keeps the reading flow smoother in topics and forum listings.

## What it does

This extension adds an infinite loading experience to phpBB while keeping navigation, browser history, and scroll behavior consistent. The goal is simple: make long discussions easier to browse without changing the forum experience people already know.

## Features

- **Infinite loading or "Load More" button:** Automatically fetches the next page as you scroll, or lets administrators switch to a manual "Load More" button.
- **Slow connection detection:** Automatically switches to manual loading on slow mobile networks (2G/3G) or when Data Saver is enabled.
- **URL and history sync:** Keeps the browser address updated so links can still be bookmarked and shared.
- **Scroll restoration:** Preserves scroll position when navigating back or moving between loaded pages.
- **Floating progress badge & side minimap:** Shows current page progress and lets users jump smoothly between loaded pages.
- **Skeleton shimmer loaders & page dividers:** Provides visual loading feedback and clearly separates loaded pages.
- **Back to top button:** Adds an accessible floating shortcut to quickly return to the top.
- **Interstitial ad support:** Optionally inserts HTML or AdSense banners at configurable page intervals.
- **Configurable behavior:** Lets administrators choose where Smart Loading runs (topics, posts, or both) and tune thresholds and caching.

## Installation

1. Download the latest release package from the [Releases page](https://github.com/vinny/smartloading/releases).
2. Extract the archive and upload the `vinny/smartloading` folder to your phpBB board's `ext/` directory (`ext/vinny/smartloading`).
3. In the Administration Control Panel (ACP), go to **Customise → Manage extensions**, locate **Smart Loading**, and click **Enable**.
4. Configure the extension under **Extensions → Smart Loading → Settings**.

## Support

If this extension is useful to you, you can support its development here:

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/J3J51IS0BE)

## License

[GNU General Public License v2](license.txt)
