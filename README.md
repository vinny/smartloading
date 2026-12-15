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

## Support

If this extension is useful to you, you can support its development here:

[![Buy me a coffee and support this extension](https://camo.githubusercontent.com/201ef269611db7eb6b5d08e9f756ab8980df3014b64492770bdf13a6ed924641/68747470733a2f2f6b6f2d66692e636f6d2f696d672f676974687562627574746f6e5f736d2e737667)](https://ko-fi.com/vinny1)

## License

[GNU General Public License v2](license.txt)
