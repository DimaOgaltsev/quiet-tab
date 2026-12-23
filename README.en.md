# Quiet Tab (Тихая вкладка)

[Русский](README.md) · **English**

A Chrome extension that replaces the new tab with a calm page of your own sites, bookmarks and most visited pages. No ads, no news, no network requests.

The interface is in Russian for now. Russian labels are given in brackets below.

![The page in the light theme](store/screenshot-1-light.png)

![The page in the dark theme](store/screenshot-2-dark.png)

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

- **My sites** («Мои сайты», the top shelf). Only what you added yourself, with the Add button («Добавить») or by dragging a link up from below. Drag to reorder, use the pencil to edit and the cross to remove.
- **Most visited** («Часто посещаемые»). The list builds itself, one row per site. Rows can be reordered, renamed or removed for good, and the next most visited site takes the free place. Sites from the top shelf are not repeated here.
- **Bookmarks.** These are your real Chrome bookmarks. Editing, adding and moving them between folders changes them in the browser too. The cross only takes a row off the page. To delete a bookmark completely, use the Chrome bookmark manager.
- **Groups.** Click a heading to fold or unfold a group. Drag the heading to move it, use the pencil to rename it and the cross to take it off the page. Add group («Добавить группу») creates a folder in Chrome's Other bookmarks or shows an existing one, including groups you removed earlier.
- **Removed from the page** («Убрано со страницы»). Every group and row you removed from the lower part of the page is listed in the settings and can be brought back.
- **Search.** Bookmarks appear as you type. Enter searches with the engine selected in Chrome.
- **Settings** (the icon in the top right corner). Theme, tint, size, your own background photo, what the page shows and which folders appear.

## Privacy

The page makes no network requests: the `content_security_policy` rule in `manifest.json` forbids them. There is no server, analytics or third-party code. Settings, My sites and the photo are stored only on your computer and disappear if you remove the extension. History is read on your device, is not saved by the extension and is never sent anywhere.

The full [privacy policy](PRIVACY.md) is in Russian.

| Permission | Why it is needed |
| --- | --- |
| `bookmarks` | show and edit bookmarks |
| `topSites` | get Chrome's own list of about ten top sites |
| `history` | add more visited sites when that list is not enough |
| `favicon` | take site icons from Chrome's cache |
| `search` | search with your default engine |
| `storage` | keep the settings |

## Chrome limitations

- On a new tab the cursor always starts in the address bar, not in the search field.
- Extensions cannot replace the new tab in Incognito.
- Chrome shows its own footer with the extension name at the bottom. In version 159 the last pixel row of the window under this footer is not painted, so whatever is behind shows through. The footer is not part of the page, so the extension cannot fix this. Right-click the footer and choose **Hide footer on new tab page**, and the line goes away.

## Changing the code

There is no build step and there are no dependencies. All colours are derived from the variables at the top of `extension/styles.css`. Chrome Web Store materials and the packaging command are in [store/listing.md](store/listing.md) (in Russian).

## License

[MIT](LICENSE)
