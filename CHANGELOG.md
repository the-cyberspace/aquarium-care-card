# Changelog

All notable changes to this project are documented in this file. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [semantic versioning](https://semver.org/).

## Unreleased

## 0.5.1 (unreleased)

### Fixed

- **Done** on a task recorded an earlier task as soon as a task before it pointed at an entity that does not exist
  (for example a renamed helper). The buttons now keep the task's own position in `tasks`.
- With `tds`, the chart and a `last_water_change` entity that does not exist, the card stopped rendering once the
  history had loaded (the spinner stayed). The missing entity is now skipped.

## 0.5.0 (2026-12-27)

### Added

- Limit forecast on the TDS tile: from the trend since the last water change the card tells on which day the TDS limit
  is reached at the current pace. The line turns orange when that day comes before the next planned water change.
  `forecast_entity` shows your own forecast sensor instead (days or hours until the limit, a timestamp or an
  `input_datetime`), so the dashboard and your automations agree; `forecast: false` hides the line.
- A small celebration on the day of a water change: rising bubbles, "Fresh water!" and how much the TDS dropped
  (from, to and the percentage). It respects the "reduce motion" setting of the device and can be turned off with
  `celebrate: false`.

## 0.4.0 (2026-12-25)

### Added

- `empty_text` per parameter: your own text for a water value that has no value yet.

### Changed

- A water value without a value yet (state `unknown` or empty) no longer shows "Unavailable": a parameter shows "Not tested yet",
  temperature and TDS show "No reading yet". "Unavailable" is now only used when the sensor itself is offline.

## 0.3.1 (2026-12-25)

### Changed

- Weekdays are written in full ("Next: Monday 28 Dec"); on a narrow chart the axis shows the date instead of a short weekday.
- When the water change is overdue the card no longer shows a "Next" date in the past, but "Overdue since Friday 18 December".

## 0.3.0 (2026-12-23)

### Added

- Limits (`temperature_min`, `temperature_max`, `tds_min`, `tds_max` and `min`/`max` of a parameter) can also be the entity id
  of an `input_number`, `number` or sensor that holds the limit, so the card and your automations use the same value.
  Set this in YAML; the visual editor still offers plain numbers.

## 0.2.0 (2026-12-22)

### Added

- Tasks can use an entity that holds the **next** due date (`next_due: true`, also in the visual editor), for example
  a helper that an automation moves on. **Done** then sets it to today plus the interval.
- Tasks can run their own entity on **Done** (`done_entity`: input boolean, button, script or automation) instead of
  writing the date, so an existing automation keeps doing the bookkeeping.

## 0.1.0 (2026-12-22)

### Added

- First version: days since the last water change and when the next one is due, water change mode with a start and
  end button, temperature, TDS and other water values with your own limits, a chart with the water change marked,
  recurring maintenance tasks with a "Done" button, visual editor, English, Dutch, German and French.
  Water values can be a sensor, a `number` or an `input_number`.
