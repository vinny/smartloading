# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - Unreleased

### Added
- Dedicated ACP controller (`vinny\smartloading\controller\acp_controller`) with full Symfony Dependency Injection, server-side input bounds validation, and phpBB admin logging.
- Unified advanced features previously separated in `vinny/smartloadingpro`:
  - Floating progress badge showing current and total pages.
  - Interactive vertical side minimap for quick page jumping.
  - Animated skeleton shimmer placeholders while fetching pages.
  - Toggleable Infinite Loading / manual "Load More" button mode.
  - Slow connection detection (`Save-Data`, `2G`/`3G`) that automatically switches to manual loading.
  - Interstitial HTML / AdSense banner injection between pages backed by phpBB `config_text`.
- Brazilian Portuguese ACP module translation (`language/pt_br/info_acp_smartloading.php`).
- Accessibility improvements (`aria-live="polite"` status announcements, `aria-label` controls, `prefers-reduced-motion` support).
- Automated JS minification build (`esbuild`) generating `smartloading.min.js` alongside readable `smartloading.js`.
- GitHub Actions workflows for automated releases (`release.yml`) and JS/CSS linting (`tests.yml`).
- Expanded PHPUnit test coverage for `main_listener` and `acp_controller`.

### Changed
- Consolidated 14 separate JS files into a single IIFE-encapsulated `smartloading.js` + `smartloading.min.js` bundle (1 HTTP request).
- Migrated deprecated `$user->add_lang_ext()` / `$user->lang()` calls to `\phpbb\language\language` (`@language`).
- Scoped asset loading in `main_listener` to respect `smartloading_mode` and exact phpBB page names.
- Modernized CSS with CSS Custom Properties, removed excessive `!important` overrides, and normalized `z-index` layering.
- Modernized Twig templates to phpBB 3.3 standards (`{% include %}`, HTML5, `lang('COLON')`, error box support).
- Optimized scroll tracking to use page anchors with a single passive `scroll` listener and `DocumentFragment` batch insertions.

### Fixed
- Invalid HTML5 `<div>` sentinels inside `<ul>` on `viewforum` (now using valid `<li>` elements).
- Incorrect page divider placement when prepending previous pages (`prependItems`).
- Potential XSS risk from `innerHTML` in page dividers (replaced with `textContent`).
- Missing same-origin validation and error handling in `fetch()` and `history.replaceState()`.
- `sessionStorage` key collisions in `ScrollRestoration` and `beforeunload` blocking browser `bfcache` (now using `pathname + search` and `pagehide`).
- Duplicate post IDs when new replies shift pagination offsets.
- Relative URL resolution issues when parsing fetched HTML via `DOMParser`.
- Orphaned and conflicting language keys in `language/en/info_acp_smartloading.php`.
