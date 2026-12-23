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

> Спокойная новая вкладка: ваши сайты, закладки, погода и короткие новости. Без рекламы и регистрации.
>
> • Мои сайты. Верхняя полоса, в которой только то, что вы добавили сами. Порядок меняется перетаскиванием.
> • Закладки. Настоящие закладки Chrome, разложенные по папкам. Лишнее можно убрать со страницы, в Chrome закладка останется.
> • Группы. Их можно создавать, сворачивать, переименовывать, переставлять, убирать и возвращать.
> • Часто посещаемые. Список собирается сам. Сайт, который вы убрали, больше не появится.
> • Погода. Прогноз на четыре дня для города, который вы выберете.
> • Новости. Маленькая картинка и краткая суть из выбранных вами лент. Интересные темы можно показывать чаще, а ненужный источник убрать одним щелчком.
> • Поиск. Одно поле для закладок и интернета. Работает ваша поисковая система из настроек Chrome.
> • Оформление. Светлая и тёмная тема, пять спокойных оттенков, три размера, своё фото на фоне.
>
> Приватность: разработчик не получает никаких данных. История, закладки и предпочтения остаются на вашем устройстве. Погода и новости выключены, пока вы их не включите: тогда прогноз приходит от Open-Meteo, а новости прямо с сайтов изданий.

**Описание на английском:**

> A calm new tab with your own sites, bookmarks, weather and short news. No ads, no sign-up.
>
> • My sites. The top shelf holds only what you added yourself. Drag to reorder.
> • Bookmarks. Your real Chrome bookmarks, sorted by folder. Remove what you don't need from the page, and the bookmark stays in Chrome.
> • Groups. Create, collapse, rename, reorder, remove and restore them.
> • Most visited. The list builds itself. A site you removed will not appear again.
> • Weather. A four-day forecast for the city you choose.
> • News. A small picture and a short summary from the feeds you select. See more of the topics you like and remove a source in one click.
> • Search. One field for bookmarks and the web. It uses the search engine selected in Chrome.
> • Appearance. Light and dark themes, five calm tints, three sizes and your own background photo.
>
> Privacy: the developer receives no data. History, bookmarks and preferences stay on your device. Weather and news are off until you turn them on: then the forecast comes from Open-Meteo, and news comes directly from the news sites.

**Картинки:** в папках `store/ru` и `store/en`: `screenshot-1-light.png`, `screenshot-2-dark.png`, `screenshot-3-settings.png`, `screenshot-4-search.png`, `screenshot-5-news.png` (1280×800), малая обложка `promo-440x280.png`.

## Вкладка «Privacy practices»

**Single purpose:** Заменяет новую вкладку стартовой страницей: сайты и закладки пользователя, часто посещаемые сайты, погода и новости из выбранных им лент.

| Разрешение | Обоснование |
| --- | --- |
| `bookmarks` | Показывает закладки пользователя на новой вкладке и меняет их, когда пользователь сам добавляет, правит или переносит закладку, создаёт или переименовывает группу. |
| `topSites` | Берёт готовый список частых сайтов Chrome для группы «Часто посещаемые». |
| `history` | Дополняет группу «Часто посещаемые»: topSites отдаёт около десяти адресов, и список пустеет, когда пользователь закрепляет или убирает сайты. История читается локально, не сохраняется и не передаётся. |
| `favicon` | Показывает значки сайтов рядом со ссылками из кэша Chrome, без запросов к сети. |
| `search` | Выполняет поиск в системе, которую пользователь выбрал в Chrome. |
| `storage` | Хранит настройки страницы на устройстве. |
| Доступ к сайтам (`optional_host_permissions`) | Загружает открытые RSS-ленты изданий из списка. Без этого доступа браузер блокирует чтение лент. Запрашивается, только когда пользователь включает новости или добавляет источник, и отзывается, когда он убирает источник. Если в ленте нет картинки к новости, расширение читает страницу показанной статьи, чтобы узнать адрес её картинки (`og:image`). Больше ничего на этих сайтах оно не читает и не меняет. |

**Remote code:** нет, не используется. Ленты и прогноз читаются как данные, разметка из лент превращается в простой текст.

**Data usage:** отметьте «Web history»: магазин требует указывать и те данные, что обрабатываются только на устройстве. Отметьте и «Location»: координаты выбранного города уходят в Open-Meteo. Подтвердите все три пункта об ограниченном использовании.

**Privacy policy URL:** https://github.com/DimaOgaltsev/quiet-tab/blob/main/PRIVACY.md

Из-за доступа к сайтам проверка может занять больше времени, чем у расширений без него.

## Вкладка «Distribution»

- **Public**: расширение найдёт любой.
- **Unlisted**: установить можно только по ссылке, в поиске его нет.
- **Private**: только для указанных вами людей.
