"""Made-up demo history for the README images: writes a week of TDS and temperature values into the recorder database
of a THROWAWAY Home Assistant test instance.

Run it while Home Assistant is STOPPED, with the database path as argument, after the demo helpers of demo_config.yaml
have been set once (so their rows exist):

    python3 docs/screenshots/demo_history.py <test config dir>/home-assistant_v2.db

Never run it against your own Home Assistant database.
"""

import datetime as dt
import math
import sqlite3
import sys
import time
import zoneinfo

db = sqlite3.connect(sys.argv[1])
now = time.time()
tz = zoneinfo.ZoneInfo("Europe/Amsterdam")
today = dt.datetime.now(tz).replace(hour=11, minute=40, second=0, microsecond=0)
change = (today - dt.timedelta(days=4)).timestamp()  # demo tank: water change 4 days ago
shrimp_change = (today - dt.timedelta(days=8)).timestamp()  # shrimp tank: 8 days ago


def tds(t, base_before, peak_before, after, now_val, ch):
    """TDS rises slowly, drops at the water change and rises again."""
    if t < ch:
        f = 1 - (ch - t) / (7 * 86400)
        return base_before + (peak_before - base_before) * max(0, f)
    if t < ch + 1800:
        return peak_before + (after - peak_before) * (t - ch) / 1800
    return after + (now_val - after) * min(1, (t - ch - 1800) / (now - ch - 1800))


series = {
    "input_number.demo_tank_tds": lambda t: round(tds(t, 228, 266, 181, 212, change) + 1.5 * math.sin(t / 7000)),
    "input_number.demo_tank_temperature": lambda t: round(
        25.0 + 0.35 * math.sin((t / 86400 - 0.3) * 2 * math.pi) + (-0.6 if change <= t < change + 5400 else 0), 1
    ),
    "input_number.demo_shrimp_tds": lambda t: round(tds(t, 158, 186, 150, 162, shrimp_change) + math.sin(t / 9000)),
    "input_number.demo_shrimp_temperature": lambda t: round(23.5 + 0.25 * math.sin((t / 86400 - 0.2) * 2 * math.pi), 1),
}
start = now - 8 * 86400
for eid, f in series.items():
    mid = db.execute("select metadata_id from states_meta where entity_id=?", (eid,)).fetchone()[0]
    first = db.execute("select min(last_updated_ts) from states where metadata_id=?", (mid,)).fetchone()[0]
    attrs = db.execute(
        "select attributes_id from states where metadata_id=? and attributes_id is not null "
        "order by last_updated_ts desc limit 1",
        (mid,),
    ).fetchone()[0]
    t, last, n = start, None, 0
    while t < first - 60:
        v = f(t)
        if v != last:
            db.execute(
                "insert into states (state, last_updated_ts, last_changed_ts, metadata_id, attributes_id, origin_idx) "
                "values (?,?,?,?,?,0)",
                (str(v), t, t, mid, attrs),
            )
            last, n = v, n + 1
        t += 900
    print(eid, n)
db.commit()
