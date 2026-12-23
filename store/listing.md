# Материалы для Chrome Web Store

Тексты ниже вставляются в [панель разработчика](https://chrome.google.com/webstore/devconsole) как есть.

## Архив

```
git archive --format=zip -o quiet-tab.zip HEAD:extension
```

При каждом обновлении увеличивайте `version` в `extension/manifest.json`.

## Вкладка «Store listing»

**Категория:** Functionality & UI. **Языки:** английский и русский. Название и короткое описание магазин берёт из `extension/_locales`, а подробное описание и картинки добавляются отдельно для каждого языка.

**Описание на русском:**

> Спокойная новая вкладка: ваши сайты, закладки и часто посещаемое. Без рекламы, новостей и регистрации.
>
> • Мои сайты. Верхняя полоса, в которой только то, что вы добавили сами. Порядок меняется перетаскиванием.
> • Закладки. Настоящие закладки Chrome, разложенные по папкам. Лишнее можно убрать со страницы, в Chrome закладка останется.
> • Группы. Их можно создавать, сворачивать, переименовывать, переставлять, убирать и возвращать.
> • Часто посещаемые. Список собирается сам. Сайт, который вы убрали, больше не появится.
> • Поиск. Одно поле для закладок и интернета. Работает ваша поисковая система из настроек Chrome.
> • Оформление. Светлая и тёмная тема, пять спокойных оттенков, три размера, своё фото на фоне.
>
> Приватность: расширение ничего не собирает и никуда не отправляет. История и закладки читаются только на вашем устройстве, чтобы показать их на новой вкладке.

**Описание на английском:**

> A calm new tab with your own sites, bookmarks and most visited pages. No ads, no news, no sign-up.
>
> • My sites. The top shelf holds only what you added yourself. Drag to reorder.
> • Bookmarks. Your real Chrome bookmarks, sorted by folder. Remove what you don't need from the page, and the bookmark stays in Chrome.
> • Groups. Create, collapse, rename, reorder, remove and restore them.
> • Most visited. The list builds itself. A site you removed will not appear again.
> • Search. One field for bookmarks and the web. It uses the search engine selected in Chrome.
> • Appearance. Light and dark themes, five calm tints, three sizes and your own background photo.
>
> Privacy: the extension does not collect or send anything. History and bookmarks are read only on your device to show them on the new tab.

**Картинки:** в папках `store/ru` и `store/en`: `screenshot-1-light.png`, `screenshot-2-dark.png`, `screenshot-3-settings.png`, `screenshot-4-search.png` (1280×800), малая обложка `promo-440x280.png`.

## Вкладка «Privacy practices»

**Single purpose:** Заменяет новую вкладку страницей с сайтами пользователя, его закладками и часто посещаемыми сайтами.

| Разрешение | Обоснование |
| --- | --- |
| `bookmarks` | Показывает закладки пользователя на новой вкладке и меняет их, когда пользователь сам добавляет, правит или переносит закладку, создаёт или переименовывает группу. |
| `topSites` | Берёт готовый список частых сайтов Chrome для группы «Часто посещаемые». |
| `history` | Дополняет группу «Часто посещаемые»: topSites отдаёт около десяти адресов, и список пустеет, когда пользователь закрепляет или убирает сайты. История читается локально, не сохраняется и не передаётся. |
| `favicon` | Показывает значки сайтов рядом со ссылками из кэша Chrome, без запросов к сети. |
| `search` | Выполняет поиск в системе, которую пользователь выбрал в Chrome. |
| `storage` | Хранит настройки страницы на устройстве. |

**Remote code:** нет, не используется.

**Data usage:** отметьте «Web history»: магазин требует указывать и те данные, что обрабатываются только на устройстве. Подтвердите все три пункта об ограниченном использовании.

**Privacy policy URL:** https://github.com/DimaOgaltsev/quiet-tab/blob/main/PRIVACY.md

## Вкладка «Distribution»

- **Public**: расширение найдёт любой.
- **Unlisted**: установить можно только по ссылке, в поиске его нет.
- **Private**: только для указанных вами людей.
