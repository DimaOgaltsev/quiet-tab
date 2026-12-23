# Quiet Tab

**English** · [Русский](README.ru.md)

A Chrome extension that replaces the new tab with a calm page of your own sites, bookmarks, weather and short news. No ads and no sign-up. The page goes online only for weather and news, and only after you turn them on.

![The page in the light theme](store/en/screenshot-1-light.png)

![The page in the dark theme](store/en/screenshot-2-dark.png)

![News](store/en/screenshot-5-news.png)

## Install

1. Download the repository: Code → Download ZIP, then unpack it. Or run `git clone`.
2. Open `chrome://extensions` and turn on **Developer mode** in the top right corner.
3. Click **Load unpacked** and choose the `extension` folder.
4. Open a new tab. If Chrome asks whether to keep the change, accept it.

Do not delete or move the folder: Chrome reads the extension straight from it.

To see the page when the browser starts, go to `chrome://settings/onStartup` and choose **Open the New Tab page**.

## Update

After the code changes, click the round arrow on the extension card in `chrome://extensions` and open a new tab.

## Features

- **My sites** (the top shelf). Only what you added yourself, with the Add button or by dragging a link up from below. Drag to reorder, use the pencil to edit and the cross to remove.
- **Most visited.** The list builds itself, one row per site. Rows can be reordered, renamed or removed for good, and the next most visited site takes the free place. Sites from the top shelf are not repeated here.
- **Bookmarks.** These are your real Chrome bookmarks. Editing, adding and moving them between folders changes them in the browser too. The cross only takes a row off the page. To delete a bookmark completely, use the Chrome bookmark manager.
- **Groups.** Click a heading to fold or unfold a group. Drag the heading to move it, use the pencil to rename it and the cross to take it off the page. Add group creates a folder in Chrome's Other bookmarks or shows an existing one, including groups you removed earlier.
- **Removed from the page.** Every group and row you removed from the lower part of the page is listed in the settings and can be brought back.
- **Weather.** A four-day forecast next to the clock. Choose a city, and switch between °C and °F in the settings.
- **News.** A small picture and a short summary from the feeds you choose, one glance per story. Rate a story to see more or less of its topic, or remove its source with the cross. Topics can also be set directly in the settings. Political news sources are off until you select them.
- **Search.** Bookmarks appear as you type. Enter searches with the engine selected in Chrome.
- **Settings** (the icon in the top right corner). Theme, tint, size, language, your own background photo, what the page shows and which folders appear.
- **Language.** English and Russian. By default the page follows Chrome: Russian if Chrome is in Russian, English otherwise.

## Privacy

There is no server of ours, no analytics and no third-party code. Settings, My sites, news preferences and the photo are stored only on your computer and disappear if you remove the extension. History is read on your device, is not saved by the extension and is never sent anywhere.

The page goes online only in two cases, and only after you turn them on:

- **Weather:** [Open-Meteo](https://open-meteo.com/) receives the city name you search for and the coordinates of the city you choose. The page does not detect your location.
- **News:** feeds and pictures are loaded directly from the news sites you selected and their image servers, without cookies. If the feed has no picture for a story, the page reads its address from the article page. What you like and open is never sent to anyone: stories are chosen in your browser.

As with any request, these services see your IP address. The page cannot contact any other address: `content_security_policy` in `manifest.json` lists the allowed ones.

Read the full [privacy policy](PRIVACY.md).

| Permission | Why it is needed |
| --- | --- |
| `bookmarks` | show and edit bookmarks |
| `topSites` | get Chrome's own list of about ten top sites |
| `history` | add more visited sites when that list is not enough |
| `favicon` | take site icons from Chrome's cache |
| `search` | search with your default engine |
| access to news sites | load the feeds; Chrome asks for it when you turn on news or add a source |
| `storage` | keep the settings |

## Chrome limitations

- On a new tab the cursor always starts in the address bar, not in the search field.
- Extensions cannot replace the new tab in Incognito.
- Chrome shows its own footer with the extension name at the bottom. In version 159 the last pixel row of the window under this footer is not painted, so whatever is behind shows through. The footer is not part of the page, so the extension cannot fix this. Right-click the footer and choose **Hide footer on new tab page**, and the line goes away.

## Changing the code

There is no build step and there are no dependencies. All colours are derived from the variables at the top of `extension/styles.css`, all labels in both languages are in `extension/js/i18n.js`, and the news feeds and topic keywords are in `extension/js/feeds.js`. Chrome Web Store materials and the packaging command are in [store/listing.md](store/listing.md) (in Russian).

## License

[MIT](LICENSE)
