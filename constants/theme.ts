export type Palette = {
  sky: [string, string];
  // Tint laid over the background image (keeps pipe/bird contrast per palette)
  skyOverlay: string;
  pipe: string;
  pipeEdge: string;
  bird: string;
  birdWing: string;
  ground: string;
  groundDetail: string;
};

export const NORMAL_PALETTE: Palette = {
  sky: ["#4EC0CA", "#82D6DE"],
  skyOverlay: "transparent",
  pipe: "#4CAF50",
  pipeEdge: "#2E7D32",
  bird: "#FFC94D",
  birdWing: "#F2A900",
  ground: "#DED895",
  groundDetail: "#C6BF6D",
};

// Blue / orange combo stays distinguishable across all common forms of
// color-vision deficiency (protanopia, deuteranopia, tritanopia).
export const COLORBLIND_PALETTE: Palette = {
  sky: ["#1B2A4A", "#3A5A8C"],
  skyOverlay: "rgba(27,42,74,0.8)",
  pipe: "#005FA3",
  pipeEdge: "#003D6B",
  bird: "#FF7A00",
  birdWing: "#CC5F00",
  ground: "#8A8A8A",
  groundDetail: "#5F5F5F",
};

export const GAME = {
  gravity: 1500, // px/s^2
  flapVelocity: -430, // px/s
  maxFallVelocity: 700,
  pipeSpeed: 140, // px/s
  pipeGap: 190,
  pipeWidth: 68,
  pipeInterval: 260, // horizontal px between pipe spawns
  birdSize: 34,
  groundHeight: 90,
  pointsPerPipe: 10,
  backgroundSpeed: 30, // px/s, slower than pipes for a parallax effect
};
