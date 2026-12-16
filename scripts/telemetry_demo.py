"""Genera la demo web de latencia de routers.

Qué hace:
  1. Simula 20 minutos de lecturas (una por segundo y router) con un patrón
     parecido al observado en la práctica de InfluxDB 3: router1 con media baja
     y picos frecuentes; router2 más estable y con picos raros.
  2. Carga las lecturas en SQLite (en memoria).
  3. Ejecuta, para cada ventana de 5 minutos, las mismas consultas de la
     práctica (máximo, media + desviación y anomalías con media + 2σ), pero con
     límites de tiempo explícitos en lugar de NOW(). Añade un recuento con
     umbral fijo de 100 ms para comparar las dos reglas.
  4. Escribe static/data/telemetria-demo.json, que la web solo lee y dibuja.

Los datos son sintéticos y se generan con una semilla fija: no son las lecturas
originales de la práctica. Uso: python3 scripts/telemetry_demo.py
"""

import json
import math
import random
import sqlite3
from datetime import datetime, timedelta, timezone
from pathlib import Path

SEED = 41
DURATION_S = 20 * 60
WINDOW_S = 5 * 60
STEP_S = 60
START = datetime(2026, 12, 1, 10, 0, 0, tzinfo=timezone.utc)
OUT = Path(__file__).resolve().parent.parent / "static" / "data" / "telemetria-demo.json"


def simulate():
    rng = random.Random(SEED)
    rows = []
    for second in range(DURATION_S):
        ts = START + timedelta(seconds=second)
        # router1: base baja y variable, picos más frecuentes
        lat1 = rng.lognormvariate(math.log(16), 0.35)
        if rng.random() < 0.012:
            lat1 = rng.uniform(90, 260)
        # router2: base algo más alta y estable, picos raros
        lat2 = max(5.0, rng.gauss(27, 4.5))
        if rng.random() < 0.004:
            lat2 = rng.uniform(110, 250)
        for device, lat, base_in in (("router1", lat1, 120), ("router2", lat2, 160)):
            traffic_in = max(0.0, rng.gauss(base_in, 18))
            traffic_out = max(0.0, traffic_in * rng.uniform(0.55, 0.75))
            rows.append((ts.isoformat().replace("+00:00", "Z"), second, device,
                         round(traffic_in, 2), round(traffic_out, 2), round(lat, 2)))
    return rows


class SampleStdDev:
    """STDDEV muestral, como el STDDEV de DataFusion/InfluxDB 3 (SQLite no lo trae)."""

    def __init__(self):
        self.values = []

    def step(self, value):
        if value is not None:
            self.values.append(value)

    def finalize(self):
        n = len(self.values)
        if n < 2:
            return None
        mean = sum(self.values) / n
        return math.sqrt(sum((v - mean) ** 2 for v in self.values) / (n - 1))


QUERY_MAX = """
SELECT device, MAX(latency) AS latencia_maxima
FROM routers
WHERE time >= :desde AND time < :hasta
GROUP BY device ORDER BY device;"""

QUERY_STATS = """
SELECT device, ROUND(AVG(latency), 2) AS media,
       ROUND(STDDEV(latency), 2) AS desviacion
FROM routers
WHERE time >= :desde AND time < :hasta
GROUP BY device ORDER BY device;"""

QUERY_ANOMALIES = """
WITH stats AS (
  SELECT device, AVG(latency) AS media, STDDEV(latency) AS desviacion
  FROM routers
  WHERE time >= :desde AND time < :hasta
  GROUP BY device)
SELECT r.device, COUNT(*) AS anomalias,
       ROUND(s.media + 2 * s.desviacion, 2) AS umbral
FROM routers r JOIN stats s ON r.device = s.device
WHERE r.time >= :desde AND r.time < :hasta
  AND r.latency > s.media + 2 * s.desviacion
GROUP BY r.device ORDER BY r.device;"""

QUERY_FIXED = """
SELECT device, SUM(latency > 100) AS lecturas_sobre_100ms
FROM routers
WHERE time >= :desde AND time < :hasta
GROUP BY device ORDER BY device;"""


def main():
    rows = simulate()
    db = sqlite3.connect(":memory:")
    db.create_aggregate("STDDEV", 1, SampleStdDev)
    db.execute("""CREATE TABLE routers (
        time TEXT NOT NULL, second INTEGER NOT NULL, device TEXT NOT NULL,
        traffic_in REAL, traffic_out REAL, latency REAL,
        PRIMARY KEY (device, time))""")
    db.executemany("INSERT INTO routers VALUES (?,?,?,?,?,?)", rows)

    def iso(second):
        return (START + timedelta(seconds=second)).isoformat().replace("+00:00", "Z")

    windows = []
    for end in range(WINDOW_S, DURATION_S + 1, STEP_S):
        params = {"desde": iso(end - WINDOW_S), "hasta": iso(end)}
        result = {d: {} for d in ("router1", "router2")}
        for device, peak in db.execute(QUERY_MAX, params):
            result[device]["max"] = peak
        for device, mean, std in db.execute(QUERY_STATS, params):
            result[device]["mean"] = mean
            result[device]["std"] = std
        for device in result:
            result[device]["anomalies"] = 0
        for device, count, threshold in db.execute(QUERY_ANOMALIES, params):
            result[device]["anomalies"] = count
            result[device]["threshold"] = threshold
        for device, count in db.execute(QUERY_FIXED, params):
            result[device]["over100"] = count
        # Umbral aunque no haya anomalías, para dibujarlo
        for device in result:
            if "threshold" not in result[device]:
                r = result[device]
                result[device]["threshold"] = round(r["mean"] + 2 * r["std"], 2)
        windows.append({"start": end - WINDOW_S, "end": end,
                        "desde": params["desde"], "hasta": params["hasta"],
                        "results": result})

    series = {d: [lat for (_, _, dev, _, _, lat) in rows if dev == d]
              for d in ("router1", "router2")}
    winners = [max(("router1", "router2"), key=lambda d: w["results"][d]["max"]) for w in windows]
    payload = {
        "meta": {
            "seed": SEED,
            "start": iso(0),
            "duration_s": DURATION_S,
            "window_s": WINDOW_S,
            "step_s": STEP_S,
            "rows": len(rows),
            "engine": "SQLite " + sqlite3.sqlite_version,
            "note": "Serie sintética generada para la web; no son los datos de la práctica.",
            "wins": {d: winners.count(d) for d in ("router1", "router2")},
        },
        "queries": {"max": QUERY_MAX.strip(), "stats": QUERY_STATS.strip(),
                    "anomalies": QUERY_ANOMALIES.strip(), "fixed": QUERY_FIXED.strip()},
        "windows": windows,
        "series": series,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{len(rows)} lecturas, {len(windows)} ventanas -> {OUT}")
    print("Ventanas ganadas por mayor pico:", payload["meta"]["wins"])
    for w in windows:
        r = w["results"]
        print(w["hasta"][11:16], {d: (r[d]["max"], r[d]["mean"], r[d]["std"], r[d]["anomalies"], r[d]["over100"]) for d in r})


if __name__ == "__main__":
    main()
