# Soraya

![Soraya logo](logo.png)

Soraya is a chat theme for [SillyTavern](https://github.com/SillyTavern/SillyTavern) **1.19**. It replaces the default layout with a sidebar, an Explore page for your characters, and card-style messages. It does not modify SillyTavern's core files.

The interface follows the language selected in SillyTavern. Persian uses a right-to-left layout and Persian labels. Every other language, including English, uses a left-to-right layout and English labels.

## What's new

- **Explore** — redesigned with two-column cards that show each character's tags and the time of its last chat, and a sort switch between last chat and name.
- **Chats (mobile)** — "Chats" and "Characters" tabs with a search field.
- **Chat header (mobile)** — the character's name and picture, the current persona, a back button and a character panel button.
- **Message box** — a quick persona picker, a shortcut to the AI Response PRO extension, and a toggle that shows or hides quick replies.
- **Messages (mobile)** — new message styling, a blurred background, and updated regenerate, continue and message tool buttons.
- **Profile (mobile)** — shortcuts to settings, the current chat, personas, World Info and the Soraya Store; the store shortcut shows only while its extension is enabled.
- **Sidebar** — a create-character button; last-chat times now show minutes and hours, in Persian numerals when the interface is Persian.

## Install

In SillyTavern, open **Extensions** and install this address:

```
https://github.com/mohammadtondar/soraya-theme
```

Or clone the folder into the user extensions directory:

```
data/<user>/extensions/soraya-theme
```

Restart the server and reload the page. To restore the original interface, disable the extension in the Extensions panel or delete its folder.

## Compatibility

The layout is built against the SillyTavern 1.19 page structure. A newer SillyTavern release can break the layout.

The Persian font is [Vazirmatn](https://github.com/rastikerdar/vazirmatn), bundled under its own license in `fonts/OFL.txt`. The rest of this project is licensed under the GNU AGPL-3.0. See `LICENSE`.
