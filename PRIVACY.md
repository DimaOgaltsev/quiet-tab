# Quiet Tab privacy policy

**English** · [Русский](PRIVACY.ru.md)

Effective from December 23, 2026.

**In short:** the developer receives no data at all. Bookmarks, history and preferences stay in your browser. The page goes online only for weather and news, and only after you turn them on.

## What data the extension uses

| Data | Purpose | Where it is stored |
| --- | --- | --- |
| Chrome bookmarks | To show them on the new tab. Adding, editing and moving bookmarks, and creating and renaming groups, change your Chrome bookmarks only when you do it yourself. | In Chrome. The extension keeps no copies. |
| Top sites and history for the last 90 days: addresses, titles, number of visits | To build the Most visited list | Only in the memory of the open tab |
| Sites you pinned, renamed, reordered or removed from the page, and other settings | To remember how the page looks | In the extension storage on your device |
| Background photo, if you chose one | To show the background | In the extension storage on your device |
| City for the weather: name and coordinates | To get the forecast | In the extension storage on your device |
| Selected news sources, your ratings of topics and which topics you open | To choose news that interests you | In the extension storage on your device |
| Text in the search field | To find a bookmark or run a search | Not stored |

## Who receives the data

The developer receives nothing: the extension has no server, analytics, ads or third-party code.

If you turn on weather or news, the page contacts these services directly:

| Service | What it receives | When |
| --- | --- | --- |
| [Open-Meteo](https://open-meteo.com/en/terms) | The city name you search for and the coordinates of the chosen city | When you search for a city, then at most once an hour while you use the page |
| News sites you selected | A request for their public feed | At most once every 30 minutes for each source while you use the page |
| The same sites and their image servers | A request for the picture of a story. If the feed has no picture for it, also a request for the article page, to find the picture address | When the story is shown to you |

A failed request may be repeated sooner. Requests are sent without cookies. From picture requests a news site can tell which of its stories were shown to you. As with any request, the service sees your IP address and browser version, and its own policy applies. Your location, bookmarks, history, ratings and the list of news you opened are not sent. Requests to any other address are forbidden by the extension settings.

When you press Enter in the search field, Chrome opens the results in your search engine. From then on, that engine's policy applies. Sites you open from links work the same way.

Data is not sold and is not used for advertising or to assess creditworthiness. The use of data complies with the [Chrome Web Store policies](https://developer.chrome.com/docs/webstore/program-policies/limited-use), including the Limited Use requirements.

## How to delete the data

To stop the requests, turn off weather and news in the settings. To delete everything, remove the extension: its settings, pinned sites, city, news preferences and photo are deleted with it. Your Chrome bookmarks and history remain.

## Changes and questions

A new version of this policy will appear on this page with a new date. You can ask a question in [Issues](https://github.com/DimaOgaltsev/quiet-tab/issues) on GitHub.
