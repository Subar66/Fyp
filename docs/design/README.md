# App design

The colours and sizes come from `docs/style-guide.md`, and the content comes from the wireframes. The phone
screens are 390 x 844. The administrator screen is 1280 x 800. All names and numbers are examples.

![All phone screens](overview.png)

## Open it in Figma

1. In Figma, create a new design file.
2. Drag the `.svg` files from this folder onto the page. Each one becomes a screen with editable layers.
3. Turn `00-styles` into colour styles, text styles and components.
4. In the Prototype tab, connect the screens in this order:

| Flow            | Screens                                                                     |
| --------------- | --------------------------------------------------------------------------- |
| Account         | `02-sign-up` or `01-log-in`, then `03-profile`                              |
| Rank (the core) | `04-leaderboard`, `05-new-match`, `06-confirm-result`, `07-match-confirmed` |
| Play            | `08-find-players`, `09-open-games`                                          |
| Book            | `10-venues`, `11-pick-a-slot`                                               |
| Shop            | `12-shop`, `13-cart`                                                        |
| Talk            | `14-community`                                                              |
| Admin           | `15-admin-overview`                                                         |

The design uses the Inter font, because it is in Figma. The app uses the device's own font.
