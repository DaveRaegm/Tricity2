# Codebase Analysis

## Project overview
This repository contains a small static front-end app for browsing property listings.

- `index.html` defines the page structure, search/filter UI, and a target container for rendered cards.
- `style.css` styles the layout, filters, and property cards.
- `script.js` fetches listing data and renders it in the DOM.
- `properties.json` contains the listing data source.

## Key findings

### 1) HTML/JavaScript ID mismatch (critical runtime bug)
The JavaScript uses IDs that do not exist in `index.html`:

- JS expects: `property-list`, `search`, `type-filter`, `location-filter`
- HTML actually defines: `listings-grid`, `search-field`, `filter-type`, `filter-location`, `filter-price`

This causes `displayProperties` to fail when it looks up a missing container and also causes event listener setup to throw null-reference errors.

### 2) Unused filter in UI
`index.html` includes a `Max Price` filter (`filter-price`), but `script.js` does not read or apply this filter.

### 3) Accessibility/data usage mismatch
Each property has an `alt` field in `properties.json`, but the rendering code uses `property.title` for image alt text, leaving richer alt text unused.

### 4) Error handling gaps
`fetch('properties.json')` has no `.catch(...)`. Any network or JSON parse failure results in silent failure and empty UI.

## Suggested remediations
1. Align IDs between HTML and JS or update JS selectors to current HTML IDs.
2. Wire the max-price filter into `applyFilters`.
3. Use `property.alt || property.title` for image `alt` text.
4. Add fetch error handling and a simple empty/error state in the DOM.

## Optional quality improvements
- Populate location filter options dynamically from data values.
- Add simple test coverage for filter behavior (if test tooling is introduced).
- Escape/sanitize rendered text before insertion to reduce XSS risk when moving to untrusted data.
