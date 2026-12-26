# Aquarium care card

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/icon-dark.png">
  <img src="docs/images/icon-light.png" alt="Aquarium care card icon: an open tank with a wave and a fish" width="96">
</picture>

[![Marketplace: custom repository](https://img.shields.io/badge/Marketplace-custom%20repository-41BDF5)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=the-cyberspace&repository=aquarium-care-card&category=plugin)
[![Latest release](https://img.shields.io/github/v/release/the-cyberspace/aquarium-care-card?label=release)](https://github.com/the-cyberspace/aquarium-care-card/releases/latest)
[![Minimum Home Assistant version (from hacs.json)](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fthe-cyberspace%2Faquarium-care-card%2Fmain%2Fhacs.json&query=%24.homeassistant&label=Home%20Assistant&prefix=%E2%89%A5%20&color=41BDF5&logo=homeassistant&logoColor=white)](https://github.com/the-cyberspace/aquarium-care-card/blob/main/hacs.json)
[![Validate workflow status](https://img.shields.io/github/actions/workflow/status/the-cyberspace/aquarium-care-card/validate.yml?branch=main&label=validate)](https://github.com/the-cyberspace/aquarium-care-card/actions/workflows/validate.yml)
[![Licence](https://img.shields.io/github/license/the-cyberspace/aquarium-care-card?label=licence)](https://github.com/the-cyberspace/aquarium-care-card/blob/main/LICENSE)

[![GitHub stars](https://img.shields.io/github/stars/the-cyberspace/aquarium-care-card?style=flat&label=stars)](https://github.com/the-cyberspace/aquarium-care-card/stargazers)
[![Downloads of all releases](https://img.shields.io/github/downloads/the-cyberspace/aquarium-care-card/total?label=downloads)](https://github.com/the-cyberspace/aquarium-care-card/releases)
[![Last commit](https://img.shields.io/github/last-commit/the-cyberspace/aquarium-care-card?label=last%20commit)](https://github.com/the-cyberspace/aquarium-care-card/commits/main)
[![Open issues](https://img.shields.io/github/issues/the-cyberspace/aquarium-care-card?label=open%20issues)](https://github.com/the-cyberspace/aquarium-care-card/issues)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/overview-dark.png">
  <img alt="Two Aquarium care cards with made-up demo data. Left: a tank with the last water change 4 days ago, the next one in 3 days, temperature, TDS and pH with their limits, a TDS chart of the last week with the water change marked, and three maintenance tasks, one overdue. Right: a shrimp tank in water change mode, the water change one day overdue, temperature and TDS, and a temperature chart." src="docs/images/overview-light.png">
</picture>

*Example dashboard: two Aquarium care cards with made-up demo data, a tank with its TDS chart and maintenance tasks,
and a shrimp tank in water change mode. Not a real aquarium.*

**See it in action.** Screenshot from a clean Home Assistant 2026.12 test instance, with made-up demo data:
the visual card editor with a live preview. The card appears in **Add card** as **Aquarium care card**.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/card-editor-dark.png">
  <img alt="The visual card editor in Home Assistant: the water change section with the last water change entity, the interval and the water change mode, the other sections folded, with a live preview of the card" src="docs/images/card-editor-light.png" width="560">
</picture>

A Home Assistant dashboard card for **aquarium maintenance**: how long ago you changed the water and when the next
water change is due, a water change mode with a start and end button, your water values (temperature, TDS, pH or
anything else) with your own limits, a chart with the water change marked, and recurring maintenance tasks with a
**Done** button. It works with the entities you already have: helpers, date entities, buttons and any sensor.

## Installation

[![Open your Home Assistant instance and open this repository in the Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=the-cyberspace&repository=aquarium-care-card&category=plugin)

### Home Assistant Marketplace

1. Open **Settings → Marketplace**, search for **Aquarium care card** and install it.
   Until it is listed in the Marketplace catalog, add it from its link: select **Add from link** (top
   right), paste `https://github.com/the-cyberspace/aquarium-care-card` and select **Add**. The type is detected
   automatically. Adding from a link asks you to connect a GitHub account to the Marketplace first (you enter a
   one-time code on GitHub). The Marketplace adds the dashboard resource for you.
2. Reload the browser.

### Manual

1. Download `aquarium-care-card.js` from the [latest release](https://github.com/the-cyberspace/aquarium-care-card/releases/latest).
2. Copy it to `<config>/www/aquarium-care-card.js`.
3. Add a dashboard resource (Settings → Dashboards → ⋮ → Resources). Change the version after `?v=` with every update,
   so browsers load the new file:

```yaml
url: /local/aquarium-care-card.js?v=0.2.0
type: module
```

## What you can do with it

- See at a glance how many days ago you changed the water, and whether the next water change is due tomorrow, today
  or overdue.
- Start the water change mode with one tap (for example to switch off the heater, the pumps or the automatic top-off
  in your own automations) and end it with the next tap. The card shows since when the mode is on.
- Record a water change or a maintenance task with **Done**: the card sets the date of your helper to today, or
  presses your button entity. A second tap confirms, so a stray tap does not reset a date.
- Watch the TDS rise between two water changes, and how much it went up since the last one.
- See on which day the TDS will reach your limit at the current pace, and whether that is before the next water
  change.
- Keep track of cleaning the filter, adding fertiliser, replacing carbon or any other recurring job.

## What you get

- **Water change:** days since the last water change as a large number, a progress bar towards the next one, the date
  of the next water change and the interval. The header line says when the next water change is due.
- **Water change mode:** a banner while the mode is on (with the start time and the duration) and a button to start or
  end it.
- **Water values:** a tile per value with its state, your limits and **OK**, **Too low** or **Too high**. The TDS tile
  also shows the change since the last water change and, from the trend since then, the day the TDS limit is
  reached at the current pace (orange when that is before the next planned water change). The header line counts the
  values that need attention.
- **Fresh water:** on the day of a water change, rising bubbles with "Fresh water!" and the drop of the TDS (for
  example *TDS 400 ppm → 240 ppm (−40 %)*). Devices with "reduce motion" get the text without the bubbles.
- **Chart:** the TDS (or another value) over the last week, with your limits as dashed lines and the water change as a
  dashed marker. Hover or tap the chart for the value at a moment.
- **Maintenance tasks:** per task when it was last done, the interval, when it is due again and a **Done** button.

Tap a value, the date or a task to open its entity in Home Assistant. The card follows your theme (light and dark),
language, number format and time zone, and works in sections and masonry views.

## Configuration

The card has a visual editor (search for "Aquarium" in the card picker). When you add it, it looks for entities
with "water change" and "aquarium", "tank" or "TDS" in their name and fills them in. In YAML:

```yaml
type: custom:aquarium-care-card
name: Living room tank
last_water_change: input_datetime.tank_last_water_change
water_change_interval: 7
water_change_mode: input_boolean.tank_water_change_mode
temperature: sensor.tank_temperature
temperature_min: 24
temperature_max: 26.5
tds: sensor.tank_tds
tds_max: 250
parameters:
  - entity: input_number.tank_ph
    name: pH
    min: 6.5
    max: 7.5
tasks:
  - name: Clean filter
    entity: input_datetime.tank_filter_cleaned
    interval: 30
    icon: mdi:air-filter
  - name: Fertiliser
    entity: input_button.tank_fertiliser
    interval: 7
    icon: mdi:sprout
  - name: Root tabs
    entity: input_datetime.tank_root_tabs_next   # holds the NEXT time
    interval: 30
    next_due: true
    done_entity: script.tank_root_tabs_given   # optional: your own script records it
```

The limits above are only an example. Use the values that fit your own fish, shrimp and plants.

| Option | Default | Description |
|---|---|---|
| `name` | `Aquarium` | Card title. Use `""` to hide the header row. |
| `icon` | `mdi:fishbowl-outline` | Icon in the header. |
| `last_water_change` | – | Date of the last water change: an `input_datetime` (date, or date and time), `date`, `datetime`, a timestamp `sensor`, or an `input_button` / `button` (its state is the moment it was last pressed). |
| `water_change_interval` | `7` | Days between two water changes. |
| `water_change_mode` | – | An `input_boolean` or `switch` for the water change mode. |
| `temperature`, `tds` | – | Sensor, `number` or `input_number` with the water temperature and the TDS. |
| `temperature_min`, `temperature_max`, `tds_min`, `tds_max` | – | Limits; values outside them are marked. A number, or (in YAML) the entity id of an `input_number`, `number` or sensor that holds the limit. |
| `parameters` | – | Other water values: a list of `entity`, optional `name`, `min`, `max`, `icon` and `empty_text`. Without a value yet a parameter shows "Not tested yet" (or your own `empty_text`); an offline sensor shows "Unavailable". |
| `tasks` | – | Maintenance tasks: a list of `name`, `entity` (same kinds as `last_water_change`), `interval` (days), `icon`, `next_due` and `done_entity`. Set `next_due: true` when the entity holds the next due date instead of the last time; **Done** then moves it to today plus the interval. With `done_entity` (an input boolean, button, script or automation) **Done** runs that entity instead, so your own automation records the task (for example with a dose in a log). |
| `show_graph` | `true` | Show the chart. |
| `graph_entity` | `tds`, else `temperature` | The value in the chart. |
| `hours_to_show` | `168` | Hours in the chart. |
| `show_buttons` | `true` | Show the water change and **Done** buttons. |
| `forecast_entity` | – | Your own sensor with the TDS forecast: the number of days (or hours, by its unit) until the limit, a timestamp sensor or an `input_datetime`. The card then shows that one instead of its own calculation, so the dashboard and your automations say the same. |
| `forecast` | `true` | Show the TDS limit forecast on the TDS tile. |
| `celebrate` | `true` | On the day of a water change, show rising bubbles, "Fresh water!" and how much the TDS dropped. |
| `language` | Home Assistant language | `en`, `nl`, `de` or `fr`. |

### What "Done" does

| Entity | Action |
|---|---|
| `input_datetime` with a date only | `input_datetime.set_datetime` with today's date |
| `input_datetime` with date and time | `input_datetime.set_datetime` with now |
| `date` / `datetime` | `date.set_value` / `datetime.set_value` with today / now |
| `input_button` / `button` | `input_button.press` / `button.press` |
| timestamp `sensor` | none: the card only reads it, so it shows no **Done** button |

The water change mode buttons call `homeassistant.turn_on` and `homeassistant.turn_off`. The card never changes
anything without a tap on one of its buttons.

## How the data is updated

The card reads the states of your entities whenever Home Assistant sends new ones, and once a minute for the day
change and the duration of the water change mode. The chart asks the Home Assistant history (recorder) once for
`hours_to_show` hours of one entity, then adds new states as they arrive. Users without history access still see the
card, only without the chart. All dates are counted in calendar days in the time zone of Home Assistant.

## Privacy and data use

The card has **no own data traffic**: it only reads Home Assistant states and the history of one entity through Home
Assistant's own WebSocket API, and calls the Home Assistant actions listed above when you tap a button. It never
contacts another server and stores nothing.

## Known limitations

- With a date-only helper, the water change is drawn at noon of that day in the chart, and "since water change"
  compares with the lowest TDS since the start of that day.
- The TDS change since the last water change needs the TDS in the chart (the default) and its history.
- The limit forecast is a straight line through the values since the lowest value after the last water change. It
  needs at least 12 hours and 4 readings, and only shows a day within the next 90 days. Feeding, dosing or a top-off
  can bend the real curve.
- The card does not create helpers or automations for you. What the water change mode switches is up to your own
  automations.

## Look and theming

The card follows the shared [card style](STYLE.md) of the cards of the-cyberspace: a standard Home Assistant card
with only theme variables, so it works in every theme, light and dark. It has a header row with an icon, the same
spacing and the same loading, error and empty states as the other cards, and one muted accent colour
(`#2F6F7F` in light mode, `#8CC3CE` in dark mode). Change the accent in your theme:

```yaml
my-theme:
  aquarium-care-accent-color: "#2E7D32"
```

The warning and error colours of your theme mark values outside their limits and overdue tasks.

## Languages

The card and its visual editor are available in **English**, **Dutch** (Nederlands), **German** (Deutsch) and
**French** (Français). The card follows the Home Assistant language of the user; set `language` to force one. Other
languages fall back to English.

### Contributing a translation

All texts are in the `I18N` object at the top of [`src/aquarium-care-card.js`](src/aquarium-care-card.js).

1. Copy the `en` block, give it the two-letter language code (for example `es`) and translate the texts. Keep the keys
   and the `{placeholders}` exactly as they are.
2. Add the language to the `language` dropdown in `getConfigForm()`.
3. Run `python3 scripts/check_i18n.py` (missing or extra keys and changed placeholders fail the check, also in CI) and
   `python3 scripts/build.py`, then open a pull request.

Corrections to the existing translations are welcome too. Please follow the wording of the Home Assistant frontend
in your language.

### Nederlands

Een dashboardkaart voor het onderhoud van een aquarium: hoeveel dagen geleden je het water wisselde en wanneer de
volgende waterwissel is, een waterwisselmodus met start- en stopknop, je waterwaarden (temperatuur, TDS, pH of iets
anders) met eigen grenzen, een grafiek met de waterwissel erin en terugkerende onderhoudstaken met een knop
**Gedaan**. Op de TDS-tegel staat op welke dag de TDS-grens in het huidige tempo bereikt is, en op de dag van een
waterwissel viert de kaart dat met bubbels en de daling van de TDS. De kaart werkt met je eigen helpers, datum-entiteiten, knoppen en sensoren en haalt zelf niets op.

- **Installeren:** via de Marketplace (zolang de kaart nog niet in de catalogus staat: voeg deze repository toe via
  **Add from link**) of handmatig, zie [Installation](#installation).
- **Talen:** de kaart en de visuele editor zijn er in het Nederlands, Engels, Duits en Frans en volgen de taal van Home
  Assistant; met `language` kies je zelf een taal.
- **Vertaling bijdragen of verbeteren:** alle teksten staan in het `I18N`-object bovenin
  `src/aquarium-care-card.js`. Controleer je wijziging met `python3 scripts/check_i18n.py` en open een pull request,
  zie [Contributing a translation](#contributing-a-translation).

## Development

The source is `src/aquarium-care-card.js`. Run `python3 scripts/build.py` to copy it to `dist/` and check the version,
the translations and that the card loads nothing itself, and `node --test tests/*.test.mjs` for the behaviour and style
tests. Releases are built by GitHub Actions from a `vX.Y.Z` tag and include `aquarium-care-card.js` as a release asset.
The README images are made in a throwaway test instance, see [docs/screenshots/README.md](docs/screenshots/README.md).

## Support this project

⭐ If this project is useful to you, please give it a star on GitHub. It helps other Home Assistant users find it,
and it keeps me motivated to keep improving it. Bug reports, ideas and pull requests are just as
welcome: open an issue or a discussion.

## Contributing

Bug reports, ideas, translations and pull requests are welcome. Please read the short
[contributing guide](https://github.com/the-cyberspace/.github/blob/main/CONTRIBUTING.md) first.

New ideas and extensions are always welcome. Open a
[feature request](https://github.com/the-cyberspace/aquarium-care-card/issues/new?template=feature_request.yml) and describe what you would like to see.

This project builds on other open source projects and open data. You can find them in
[Why open source](https://the-cyberspace.github.io/open-koppelingen/en/open-source/).

## Licence

MIT, see [LICENSE](LICENSE).
