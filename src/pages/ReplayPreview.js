import React, { useEffect, useRef, useState } from "react";

// Illustrative coordinates and telemetry only. No external map requests.
const course = "M40 216 C95 181 108 220 143 190 S86 133 160 115 S194 184 255 164 S272 81 346 94 S351 160 424 154 S428 81 489 63 S544 104 598 74";
const hill = "M-138 3 C-149 -43 -89 -32 -67 -69 S34 -114 56 -68 S145 -45 137 5 S75 80 30 70 S-20 55 -71 67 S-113 34 -138 3Z";
const contours = Array.from({ length: 24 }, (_, i) => (
  <path key={i} d={hill} transform={`scale(${0.12 + i * 0.105})`}
    vectorEffect="non-scaling-stroke" strokeWidth={i % 5 ? 0.65 : 1.25} />
));
const terrain = (
  <g>
    <rect width="640" height="255" fill="#e9e5cf" />
    <path fill="#cbd5b7" d="M0 0H640V31Q510 10 481 64T399 76T308 65T233 90T145 96T60 165L0 166Z" />
    <path fill="#d4dcbf" d="M640 100Q540 85 520 143T415 188T314 179T230 232L190 255H640Z"/>
    <g fill="none" stroke="#818955" opacity=".48">
      <g transform="translate(65 8) rotate(-22)">{contours}</g>
      <g transform="translate(529 271) rotate(-22)">{contours}</g>
    </g>
    <path d="M-8 280C92 198 187 274 268 226S311 153 392 172S500 195 547 126S603 132 670 87"
      stroke="#96bec1" strokeWidth="15" fill="none" />
    <g stroke="#fffaf0" fill="none" strokeWidth="4">
      <path d="M82 260Q137 155 226 203T402 192T490 147L655 165M245 -5L277 48Q289 77 251 113T177 277M385 -5Q317 24 356 91T333 216L345 264" />
      <path strokeWidth="2" d="M-10 147L100 164Q104 112 165 65L166 -5M430 -5L478 97L571 208L660 180M10 58L198 88L327 39L502 50L555 -10" />
    </g>
    <g fill="none" strokeLinecap="round">
      <path d={course} stroke="#fffaf0" strokeWidth="11" />
      <path d={course} stroke="#b01b35" strokeWidth="5" />
    </g>
    <circle cx="40" cy="216" r="7" fill="#fbf8f1" stroke="#b01b35" strokeWidth="4" />
    <circle cx="598" cy="74" r="8" fill="#b01b35" stroke="#fbf8f1" strokeWidth="4" />
  </g>
);

export default function ReplayPreview() {
  const path = useRef(null);
  const [progress, setProgress] = useState(0.47);
  const [playing, setPlaying] = useState(false);
  const [point, setPoint] = useState(null);
  const progressRef = useRef(0.47);
  const playback = useRef(null);

  useEffect(() => {
    const line = path.current;
    setPoint(line.getPointAtLength(line.getTotalLength() * progress));
  }, [progress]);

  useEffect(() => () => {
    const run = playback.current;
    playback.current = null;
    if (run) cancelAnimationFrame(run.frame);
  }, []);

  const seek = (value) => {
    progressRef.current = value;
    setProgress(value);
  };
  const pause = () => {
    const run = playback.current;
    playback.current = null;
    if (run) cancelAnimationFrame(run.frame);
    setPlaying(false);
  };
  const toggle = () => {
    if (playback.current) {
      pause();
      return;
    }
    if (progressRef.current >= 1) seek(0);
    const run = { frame: null, last: performance.now() };
    playback.current = run;
    setPlaying(true);
    const advance = (now) => {
      if (playback.current !== run) return;
      const dt = Math.max(0, Math.min(now - run.last, 100));
      run.last = now;
      const next = Math.min(1, progressRef.current + dt / 18000);
      seek(next);
      if (next >= 1) {
        pause();
      } else if (playback.current === run) {
        run.frame = requestAnimationFrame(advance);
      }
    };
    run.frame = requestAnimationFrame(advance);
  };
  const effort = Math.sin(progress * 17) + 0.4 * Math.sin(progress * 41);
  return (
    <div className="replayPreview">
      <div className="replayMap">
        <svg className="replayArtwork" viewBox="0 0 640 255" role="img" aria-label="Cyclist on a simulated winding route">
          {terrain}
          <path ref={path} d={course} fill="none" />
          {point && (
            <g transform={`translate(${point.x} ${point.y})`}>
              <circle r="25" fill="#fbf8f1" stroke="#b01b35" strokeWidth="3" />
              <g fill="none" stroke="#29251f" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="-10" cy="7" r="7" /><circle cx="10" cy="7" r="7" />
                <path d="M-10 7L-4 -2L1 7L7 -3L10 7M-10 7H1" />
                <path stroke="#b01b35" strokeWidth="4.5" d="M-5 -3L1 -10L5 -5L10 -5M-5 -3L3 0L1 7" />
                <circle cx="5" cy="-15" r="3.6" fill="#29251f" stroke="none" />
              </g>
            </g>
          )}
        </svg>
      </div>
      <div className="replayControls">
        <button type="button" aria-label={playing ? "Pause preview" : "Play preview"}
          onClick={toggle}>
          {playing ? "Ⅱ" : "▶"}
        </button>
        <input type="range" min="0" max="1000" value={Math.round(progress * 1000)}
          aria-label="Replay progress" aria-valuetext={Math.round(progress * 100) + "%"}
          onChange={(event) => seek(Number(event.target.value) / 1000)} />
        <span>{(18 - 3 * effort).toFixed(1)} mph</span>
        <span>{Math.round(209 + 49 * effort)} W</span>
        <span>{Math.round(145 + 10 * Math.sin(progress * 17 - 0.5))} bpm</span>
      </div>
    </div>
  );
}
