import React, { useState } from "react";
import ReplayPreview from "./ReplayPreview";
import snapshot from "./projectData.json";
import portrait from "../images/headshot.jpeg";
import ratios from "../images/ratios.png";
import urls from "../config/siteUrls";
import "./HomePage.css";

function Source({ repo }) {
  return (
    <a
      target="_blank"
      rel="noopener noreferrer"
      className="source"
      href={"https://github.com/mpaustin/" + repo}
    >
      View code <span aria-hidden="true" className="arrow" />
    </a>
  );
}

const clock = (n) => Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");

function Ride() {
  const [focus, setFocus] = useState(false);
  const ride = snapshot?.ride;
  if (!ride) return <p>Private ride preview unavailable.</p>;
  const [start, end] = focus ? ride.trio : ride.range;
  const rows = ride.points.filter(([t]) => t >= start && t < end);
  const duration = end - start;
  const recorded = rows.reduce((n, r) => n + r[1], 0);
  const average = (k) =>
    Math.round(rows.reduce((s, r) => s + r[k] * r[1], 0) / recorded);
  const x = (t) => ((t - start) * 810) / duration;
  const gaps = ride.pauses.filter((t) => t > start && t < end);
  const lines = [[]];
  for (const row of rows) {
    if (gaps.includes(row[0])) lines.push([]);
    lines[lines.length - 1].push(row);
  }
  return (
    <div className="ride">
      <div className="rideHead">
        <span className="micro">Latest ride</span>
        <div className="switch" role="group" aria-label="Ride interval">
          {["30 minutes", "Three climbs"].map((label, i) => (
            <button
              key={label}
              aria-pressed={focus === !!i}
              onClick={() => setFocus(!!i)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="metrics" aria-live="polite">
        <div>
          <small>
            <i />
            Avg power
          </small>
          {average(2)} <em>W</em>
        </div>
        <div>
          <small>
            <i />
            Avg heart rate
          </small>
          {average(3)} <em>bpm</em>
        </div>
      </div>
      <svg
        viewBox="0 0 810 200"
        preserveAspectRatio="none"
        role="img"
        aria-label={
          "Power and heart rate from " +
          clock(start) +
          " to " +
          clock(end) +
          ". Three climbs shaded. " +
          gaps.length +
          " recording breaks."
        }
      >
        {ride.climbs.map(([a, b]) => (
          <rect
            key={a}
            x={x(a)}
            y="0"
            width={x(b) - x(a)}
            height="200"
            fill="#f0e3d384"
          />
        ))}
        {[0, 50, 100, 150, 200].map((y) => (
          <path key={y} d={"M0 " + y + "h810"} stroke="#e0d7c8" />
        ))}
        {lines.map((line) => (
          <g key={line[0][0]}>
            {["#9566c8", "#d75d58"].map((color, k) => (
              <polyline
                key={color}
                points={line
                  .map(([t, n, w, h]) =>
                    [
                      x(t + n / 2),
                      k ? 190 - (h - 100) * 2.25 : 190 - (w * 180) / 800,
                    ].join(","),
                  )
                  .join(" ")}
                stroke={color}
                strokeWidth="1.7"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                fill="none"
              />
            ))}
          </g>
        ))}
        {gaps.map((t) => (
          <rect key={t} x={x(t) - 5} width="10" height="200" fill="#fbf8f1" />
        ))}
      </svg>
      <div className="axis">
        {[0, 0.25, 0.5, 0.75, 1].map((f) => (
          <span key={f}>{clock(start + Math.round(duration * f))}</span>
        ))}
      </div>
      <div className="note">
        Shaded climbs · 5s averages · 0–800 W / 100–180 bpm
        {(!gaps.length || ride.elapsed) && (
          <>
            <br />
            {gaps.length
              ? "Recording gaps shown to scale"
              : "Uninterrupted recording, including both descents"}
          </>
        )}
      </div>
    </div>
  );
}

function Trades() {
  const rows = snapshot?.portfolioReturns;
  const [active, setActive] = useState(null);
  if (!rows?.length) return <div className="trades" />;
  const label = (date) =>
    new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });
  const percent = (value) => value.toFixed(2).replace("-", "−") + "%";
  // The Returns page spaces daily observations equally, including the current-day mark.
  const values = rows.flatMap(([, portfolio, voo]) => [portfolio, voo]);
  const low = Math.min(0, ...values),
    high = Math.max(0, ...values);
  const y = (v) => 10 + (80 * (high - v)) / (high - low || 1);
  const points = rows.map(([date, portfolio, voo], i) => ({
    x: (100 * i) / (rows.length - 1 || 1),
    portfolio: y(portfolio),
    voo: y(voo),
    date: label(date),
    title:
      label(date) +
      ", " +
      date.slice(0, 4) +
      " · Portfolio " +
      percent(portfolio) +
      " · VOO " +
      percent(voo),
  }));
  return (
    <div className="trades">
      <div className="returnLegend">
        <span>Portfolio</span>
        <span>VOO matched</span>
      </div>
      <div className="returnsChart" onMouseLeave={() => setActive(null)}>
        {[high, low].map((v, i) => (
          <div key={i} className="returnGuide" style={{ top: y(v) + "%" }}>
            <span>{percent(v)}</span>
          </div>
        ))}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          {["voo", "portfolio"].map((k) => (
            <polyline
              key={k}
              vectorEffect="non-scaling-stroke"
              strokeWidth="2.3"
              fill="none"
              stroke={k === "portfolio" ? "#8b4b2b" : "#52754a"}
              strokeDasharray={k === "voo" ? "7 5" : undefined}
              strokeLinecap="round"
              strokeLinejoin="round"
              points={points.map((p) => p.x + "," + p[k]).join(" ")}
            />
          ))}
        </svg>
        {points.map(({ x, portfolio, voo, title }, i) => (
          <React.Fragment key={rows[i][0]}>
            <i className="vooMark" style={{ left: x + "%", top: voo + "%" }} />
            <i
              className="portfolioMark"
              style={{ left: x + "%", top: portfolio + "%" }}
            />
            <button
              className="returnPoint"
              style={{ left: x + "%", width: 100 / rows.length + "%" }}
              aria-label={title}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              onClick={() => setActive(i)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setActive(null);
              }}
            />
          </React.Fragment>
        ))}
        {active !== null && (
          <div
            className="returnHint"
            style={{
              left: "clamp(71px, " + points[active].x + "%, 100% - 71px)",
              top: points[active].portfolio > 52 ? "0%" : "52%",
            }}
          >
            <strong>{rows[active][0]}</strong>
            <span>Portfolio {percent(rows[active][1])}</span>
            <span>VOO {percent(rows[active][2])}</span>
          </div>
        )}
        <div className="axis">
          {points.map(
            ({ date, x }, i) =>
              i % 2 === 0 && (
                <span key={date} style={{ left: x + "%" }}>
                  {date}
                </span>
              ),
          )}
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="portfolio">
      <header>
        <img alt="" src={portrait} />
        <div>
          <h1>Matt Austin</h1>
          <p>Software Engineer</p>
        </div>
        <nav>
          <a href="/resume">Résumé</a>
          <a target="_blank" rel="noopener noreferrer" href={urls.github}>
            GitHub <span aria-hidden="true" className="arrow" />
          </a>
          <a target="_blank" rel="noopener noreferrer" href={urls.linkedIn}>
            LinkedIn <span aria-hidden="true" className="arrow" />
          </a>
        </nav>
      </header>
      <h2>Selected projects</h2>
      <article className="feature">
        <div className="intro">
          <h3>Cadence</h3>
          <p>
            {
              'A private cycling log. Pulls metrics from Garmin and Strava and displays in pretty ways. Also tracks an in-house metric I call "power load".'
            }
          </p>
          <Source repo="cadence" />
        </div>
        <Ride />
      </article>
      <article className="feature replayFeature">
        <div className="intro">
          <h3>VeloReplay</h3>
          <p>
            I built VeloReplay to revisit rides in 3D. Follow the cyclist over
            each climb and see how speed, power and heart rate change along the way.
          </p>
          {urls.veloreplay && (
            <a className="source" href={urls.veloreplay} target="_blank" rel="noopener noreferrer">
              Open with Cadence <span aria-hidden="true" className="arrow" />
            </a>
          )}
        </div>
        <ReplayPreview />
      </article>
      <div className="pair">
        <article>
          <Trades />
          <div className="copy">
            <h3>Congress Trades</h3>
            <p>Trading like members of congress, automated via Quiver Quant.</p>
            <Source repo="congress-trades" />
          </div>
        </article>
        <article>
          <div className="map">
            <img
              src={ratios}
              alt="Illustrative county rent-to-price ratios across the United States"
            />
            <div>
              Lower <i /> Higher
            </div>
          </div>
          <div className="copy">
            <h3>Rent Price Map</h3>
            <p>
              An illustrative county comparison of rent relative to home prices
              across the United States.
            </p>
            <Source repo="rent-price-map" />
          </div>
        </article>
      </div>
      <footer>
        Matt Austin
        <a href="mailto:mpaustin13@gmail.com">
          mpaustin13@gmail.com <span aria-hidden="true" className="arrow" />
        </a>
      </footer>
    </main>
  );
}
