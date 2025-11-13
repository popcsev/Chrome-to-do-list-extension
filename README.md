# Obsidian Daily Dashboard - Chrome Extension

A beautiful Momentum-style Chrome extension that replaces your new tab with a productivity dashboard featuring:
- Beautiful gradient backgrounds (or custom images)
- Current time and personalized greeting
- Daily main focus
- To-do list that resets daily
- Direct access to your Obsidian daily notes

## Features

### Time & Greeting
- Large, elegant clock display
- Personalized greeting based on time of day

### Main Focus
- Set your main focus for the day
- Persists throughout the day
- Click to edit at any time

### To-Do List
- Add, complete, and delete tasks
- Tasks reset automatically each day
- Clean, minimal interface
- Keyboard shortcuts (Enter to add)

### Obsidian Integration
- Access your Obsidian vault directly from your browser
- Reads daily notes using configurable file patterns
- Uses File System Access API for secure local file access
- Expandable note preview

### Customization
- Set your name for personalized greeting
- Custom background images (URL or upload)
- Configure daily note file pattern

## Installation

### Step 1: Download the Extension
Clone or download this repository to your local machine.

### Step 2: Create Icon Files (Optional)
The extension requires icon files. You can:
- Create your own PNG icons (16x16, 48x48, 128x128 pixels)
- Or download free icons from [icons8.com](https://icons8.com) or similar sites
- Place them in the extension folder as `icon16.png`, `icon48.png`, and `icon128.png`
- For quick setup, you can temporarily remove the icons section from `manifest.json`

### Step 3: Load the Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (toggle in top-right corner)
3. Click **Load unpacked**
4. Select the extension folder
5. The extension should now appear in your extensions list

### Step 4: Open a New Tab
Open a new tab and you'll see your new dashboard!

## Usage Guide

### Setting Up Your Name and Background

1. Click the **⚙️ settings icon** in the top-right corner
2. Enter your name
3. Add a background image URL or upload an image
4. Click **Save Settings**

### Setting Your Daily Focus

1. When you first open a new tab, you'll see "What is your main focus for today?"
2. Type your focus and press Enter
3. Your focus will display prominently and persist throughout the day
4. Click on it to edit if needed

### Managing Your To-Do List

**Add a task:**
- Type in the input field
- Click the **+** button or press Enter

**Complete a task:**
- Click the checkbox next to the task

**Delete a task:**
- Click the **Delete** button

**Note:** Tasks automatically reset each day at midnight

### Connecting Your Obsidian Vault

1. Click **Select Vault** in the Obsidian Notes section
2. In the file picker, navigate to your Obsidian vault folder
3. Select the folder and grant permission
4. The extension will remember your vault for future sessions

### Configuring Daily Note Pattern

1. Open Settings (⚙️ icon)
2. In "Daily Note Pattern", enter your note file pattern
3. Use `{{date}}` as a placeholder for today's date (YYYY-MM-DD format)
4. Examples:
   - `Daily/{{date}}.md` - for notes in a "Daily" folder
   - `{{date}}.md` - for notes in the root folder
   - `Journal/{{date}} - Daily.md` - for custom naming

### Refreshing Notes

- Click **Refresh** button to reload today's note
- Notes load automatically when you open a new tab

## Technical Details

### File System Access API
This extension uses the modern File System Access API to securely read your local Obsidian notes. Key features:
- Requires explicit user permission
- Permissions persist across browser sessions
- Read-only access (cannot modify your notes)
- Stored in IndexedDB for security

### Data Storage
- **Chrome Storage API**: Stores todos, focus, settings
- **IndexedDB**: Stores file system handle for Obsidian vault
- **Daily Reset**: Todos and focus reset automatically each day

### Privacy
- All data stored locally in your browser
- No external servers or tracking
- No internet connection required (except for custom background URLs)

## Keyboard Shortcuts

- **Enter** in focus input: Save your main focus
- **Enter** in todo input: Add new task

## Troubleshooting

### Icons Not Loading
If you see icon errors:
1. Create simple PNG icons (16x16, 48x48, 128x128)
2. Or remove the icons section from `manifest.json`

### Obsidian Notes Not Loading
- Ensure you've granted folder access permission
- Check your file pattern in settings matches your vault structure
- Verify the daily note file exists for today's date
- Try clicking the Refresh button

### Permission Reset
If permissions are lost:
- Click "Select Vault" again
- Grant permission when prompted
- Chrome will remember for future sessions

### Background Image Not Showing
- Ensure the URL is direct link to an image
- Or use the Upload Image button for local images
- Some sites block external image loading (use upload instead)

## Browser Compatibility

- **Chrome**: Fully supported (version 86+)
- **Edge**: Fully supported (Chromium-based)
- **Brave**: Fully supported
- **Firefox**: Not supported (File System Access API not available)

## Customization Ideas

### Custom Backgrounds
- Use [Unsplash](https://unsplash.com) for free high-quality images
- Try gradient generators for custom gradients
- Upload personal photos

### Daily Note Patterns
Adjust based on your Obsidian setup:
- Daily Notes Plugin: `Daily/{{date}}.md`
- Periodic Notes: `Journal/Daily/{{date}}.md`
- Custom structure: Adjust the pattern to match

### Styling
Edit `styles.css` to customize:
- Colors and transparency
- Font sizes
- Layout spacing
- Animations

## Future Enhancements

Potential features for future versions:
- Multiple note files display
- Search through notes
- Create new notes
- Task sync with Obsidian tasks
- Weather widget
- Quick links
- Quotes/inspiration

## Contributing

Feel free to fork this project and submit pull requests for improvements!

## License

MIT License - feel free to use and modify for personal or commercial use.

## Credits

Inspired by the Momentum Chrome extension and built for the Obsidian community.
