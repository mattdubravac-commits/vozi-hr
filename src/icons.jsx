// Jednostavne linijske ikone (24x24, stroke) umjesto emojija.
const c = (x, y, r) => `M${x - r},${y}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0`;
const P = {
  home: ["M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"],
  search: [c(11, 11, 7), "m20 20-3.5-3.5"],
  heart: ["M12 20.5s-8-4.9-8-11A4.5 4.5 0 0 1 12 6.6a4.5 4.5 0 0 1 8 2.9c0 6.1-8 11-8 11z"],
  user: [c(12, 8, 4), "M4 21a8 8 0 0 1 16 0"],
  plus: ["M12 5v14M5 12h14"],
  back: ["M19 12H5M12 19l-7-7 7-7"],
  arrow: ["M5 12h14M13 5l7 7-7 7"],
  phone: ["M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"],
  mail: ["M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z", "m3 7 9 6 9-6"],
  share: [c(18, 5, 2.5), c(6, 12, 2.5), c(18, 19, 2.5), "m8.2 13.3 7.6 4.4M15.8 6.3l-7.6 4.4"],
  trash: ["M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"],
  pin: ["M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z", c(12, 10, 2.5)],
  cal: ["M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z", "M3 10h18M8 3v4M16 3v4"],
  gauge: ["M3.5 18a9 9 0 1 1 17 0", "m12 14 4-4"],
  fuel: ["M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M4 10h10", "M14 9h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V8l-3-3"],
  gear: ["M6 4v16M12 4v16M18 4v8M6 12h12"],
  clock: [c(12, 12, 9), "M12 7v5l3 2"],
  camera: ["M4 8a2 2 0 0 1 2-2h2l1.5-2h5L16 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z", c(12, 13, 3.5)],
  check: ["M5 12.5 10 17l9-10"],
  down: ["m6 9 6 6 6-6"],
  x: ["M6 6l12 12M18 6 6 18"],
  star: ["M12 3.5l2.6 5.3 5.9.9-4.25 4.1 1 5.8L12 16.9l-5.25 2.7 1-5.8L3.5 9.7l5.9-.9z"],
  eye: ["M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z", c(12, 12, 3)],
  sun: [c(12, 12, 4), "M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"],
  moon: ["M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"],
  auto: [c(12, 12, 9), "M12 3v18a9 9 0 0 0 0-18z"],
  out: ["M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"],
};
export const Ic = ({ n, s = 20, fill = "none", w = 2 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none" }}>
    {P[n].map((d, i) => <path key={i} d={d} />)}
  </svg>
);
