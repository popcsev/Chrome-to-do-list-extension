# Icon Files Required

The extension requires three icon files for proper functionality:

## Required Files:
- `icon16.png` (16x16 pixels)
- `icon48.png` (48x48 pixels)
- `icon128.png` (128x128 pixels)

## Quick Setup Options:

### Option 1: Create Simple Icons
Use any image editor to create simple PNG icons in the required sizes.

### Option 2: Download Free Icons
Visit these sites for free icons:
- [icons8.com](https://icons8.com)
- [flaticon.com](https://flaticon.com)
- [iconmonstr.com](https://iconmonstr.com)

Search for "checklist", "todo", or "dashboard" icons.

### Option 3: Temporary Fix
Remove the icons section from `manifest.json`:

```json
Remove these lines:
  "icons": {
    "16": "icon16.png",
    "48": "icon48.png",
    "128": "icon128.png"
  },
```

The extension will work without icons, but won't have a visual identity in the extensions page.

## Recommended Icon Design:
- Checklist with checkmarks
- Calendar with tasks
- Dashboard/grid icon
- Color scheme matching the app (purple/blue gradient)
