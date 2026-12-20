import { useAudioPlayer } from "expo-audio";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Image,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { GAME, Palette } from "../constants/theme";

type Pipe = {
  id: number;
  x: number;
  gapY: number;
};

type Popup = {
  id: number;
  x: number;
  y: number;
};

// "+10" that punches in next to the bird, holds, then floats up and fades
// out — like the score popups in Call of Duty.
function ScorePopup({
  x,
  y,
  onDone,
}: {
  x: number;
  y: number;
  onDone: () => void;
}) {
  const scale = useRef(new Animated.Value(1.9)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const rise = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.sequence([
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 60,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: 180,
          easing: Easing.out(Easing.back(3)),
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(320),
      Animated.parallel([
        Animated.timing(rise, {
          toValue: -40,
          duration: 450,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 450,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    ]);
    anim.start(({ finished }) => {
      if (finished) onDone();
    });
    return () => anim.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Animated.Text
      pointerEvents="none"
      style={[
        styles.popupText,
        {
          left: x,
          top: y,
          opacity,
          transform: [{ translateY: rise }, { scale }],
        },
      ]}
    >
      +{GAME.pointsPerPipe}
    </Animated.Text>
  );
}

type Status = "ready" | "playing" | "over";

const BACKGROUND = require("../assets/images/background.jpg");
const BACKGROUND_SIZE = Image.resolveAssetSource(BACKGROUND);

const BUTTON_COLORS = {
  primary: {
    base: "#FFC94D",
    border: "#D98E1B",
    sheen: "rgba(255,255,255,0.55)",
    shade: "rgba(150,80,0,0.25)",
  },
  secondary: {
    base: "#7A7A7A",
    border: "#4E4E4E",
    sheen: "rgba(255,255,255,0.3)",
    shade: "rgba(0,0,0,0.25)",
  },
};

function GameButton({
  label,
  onPress,
  variant = "primary",
}: {
  label: string;
  onPress: () => void;
  variant?: keyof typeof BUTTON_COLORS;
}) {
  const colors = BUTTON_COLORS[variant];
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: colors.base,
          borderColor: colors.border,
          transform: [{ scale: pressed ? 0.96 : 1 }],
        },
      ]}
    >
      <View style={[styles.buttonSheen, { backgroundColor: colors.sheen }]} />
      <View style={[styles.buttonShade, { backgroundColor: colors.shade }]} />
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

type Props = {
  palette: Palette;
  soundEnabled: boolean;
  highScore: number;
  onExit: () => void;
  onGameOver: (score: number) => void;
};

function randomGapY(groundY: number) {
  const margin = 70;
  const min = margin + GAME.pipeGap / 2;
  const max = groundY - margin - GAME.pipeGap / 2;
  return min + Math.random() * (max - min);
}

// The bird is drawn as a circle, so it is tested as one: a square hitbox would
// hit pipe corners with the empty space around the bird.
function birdHitsRect(
  birdX: number,
  birdY: number,
  left: number,
  top: number,
  right: number,
  bottom: number
) {
  const radius = GAME.birdSize / 2;
  const cx = birdX + radius;
  const cy = birdY + radius;
  // Distance from the bird's center to the closest point of the rectangle
  const dx = cx - Math.max(left, Math.min(cx, right));
  const dy = cy - Math.max(top, Math.min(cy, bottom));
  return dx * dx + dy * dy < radius * radius;
}

export default function GameScreen({
  palette,
  soundEnabled,
  highScore,
  onExit,
  onGameOver,
}: Props) {
  const { width, height } = useWindowDimensions();
  const groundY = height - GAME.groundHeight;
  const birdX = Math.round(width * 0.28);

  // Background fills the screen height (or width, if the screen is wider);
  // tiles alternate normal / mirrored so the edges always line up.
  const bgScale = Math.max(
    height / BACKGROUND_SIZE.height,
    width / BACKGROUND_SIZE.width
  );
  const bgWidth = BACKGROUND_SIZE.width * bgScale;
  const bgHeight = BACKGROUND_SIZE.height * bgScale;

  const flapPlayer = useAudioPlayer(require("../assets/sounds/flap.wav"));
  const pointPlayer = useAudioPlayer(require("../assets/sounds/point.wav"));
  const hitPlayer = useAudioPlayer(require("../assets/sounds/hit.wav"));

  const [status, setStatus] = useState<Status>("ready");
  const [birdY, setBirdY] = useState(height / 2 - GAME.birdSize / 2);
  const [pipes, setPipes] = useState<Pipe[]>([]);
  const [score, setScore] = useState(0);
  const [popups, setPopups] = useState<Popup[]>([]);
  const [bgOffset, setBgOffset] = useState(0);

  // The loop works on these refs; the matching states only mirror them for
  // rendering.
  const birdYRef = useRef(birdY);
  const pipesRef = useRef<Pipe[]>(pipes);
  const velocityRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const nextPipeIdRef = useRef(0);
  const nextPopupIdRef = useRef(0);
  const scoredIdsRef = useRef<Set<number>>(new Set());

  function removePopup(id: number) {
    setPopups((prev) => prev.filter((p) => p.id !== id));
  }

  function playSound(player: ReturnType<typeof useAudioPlayer>) {
    if (!soundEnabled) return;
    player.seekTo(0);
    player.play();
  }

  function startGame() {
    velocityRef.current = 0;
    scoredIdsRef.current = new Set();
    nextPipeIdRef.current = 1;
    birdYRef.current = height / 2 - GAME.birdSize / 2;
    pipesRef.current = [
      { id: 0, x: width + 140, gapY: randomGapY(groundY) },
    ];
    setBirdY(birdYRef.current);
    setPipes(pipesRef.current);
    setScore(0);
    setPopups([]);
    setStatus("playing");
  }

  function flap() {
    velocityRef.current = GAME.flapVelocity;
    playSound(flapPlayer);
  }

  function handlePress() {
    if (status === "ready") {
      startGame();
    } else if (status === "playing") {
      flap();
    }
  }

  // Scores the pipes that were just passed; returns true if the bird crashed.
  function checkCollisions(y: number, currentPipes: Pipe[]) {
    if (y <= 0 || y + GAME.birdSize >= groundY) return true;

    for (const pipe of currentPipes) {
      const pipeRight = pipe.x + GAME.pipeWidth;
      const gapTop = pipe.gapY - GAME.pipeGap / 2;
      const gapBottom = pipe.gapY + GAME.pipeGap / 2;

      if (
        birdHitsRect(birdX, y, pipe.x, 0, pipeRight, gapTop) ||
        birdHitsRect(birdX, y, pipe.x, gapBottom, pipeRight, groundY)
      ) {
        return true;
      }

      if (!scoredIdsRef.current.has(pipe.id) && pipeRight < birdX) {
        scoredIdsRef.current.add(pipe.id);
        setScore((s) => s + GAME.pointsPerPipe);
        const popup = {
          id: nextPopupIdRef.current++,
          x: birdX + GAME.birdSize + 8,
          y: Math.max(y - 28, 40),
        };
        setPopups((prev) => [...prev, popup]);
        playSound(pointPlayer);
      }
    }
    return false;
  }

  // Physics + collision loop
  useEffect(() => {
    if (status !== "playing") return;
    lastTimeRef.current = null;

    function step(time: number) {
      if (lastTimeRef.current == null) lastTimeRef.current = time;
      const dt = Math.min((time - lastTimeRef.current) / 1000, 0.032);
      lastTimeRef.current = time;

      velocityRef.current = Math.min(
        velocityRef.current + GAME.gravity * dt,
        GAME.maxFallVelocity
      );

      birdYRef.current += velocityRef.current * dt;

      const moved = pipesRef.current
        .map((p) => ({ ...p, x: p.x - GAME.pipeSpeed * dt }))
        .filter((p) => p.x + GAME.pipeWidth > -20);

      const last = moved[moved.length - 1];
      if (!last || width - last.x >= GAME.pipeInterval) {
        moved.push({
          id: nextPipeIdRef.current++,
          x: width + GAME.pipeWidth,
          gapY: randomGapY(groundY),
        });
      }
      pipesRef.current = moved;

      setBirdY(birdYRef.current);
      setPipes(moved);
      setBgOffset((o) => (o + GAME.backgroundSpeed * dt) % (2 * bgWidth));

      // Checked in the same frame as the move, and the loop stops right here,
      // so the frozen "game over" frame is exactly the one where the bird hit.
      if (checkCollisions(birdYRef.current, moved)) {
        setStatus("over");
        return;
      }

      rafRef.current = requestAnimationFrame(step);
    }

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, width, height]);

  useEffect(() => {
    if (status !== "over") return;
    playSound(hitPlayer);
    onGameOver(score);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const rotation = Math.max(
    -25,
    Math.min(70, (velocityRef.current / GAME.maxFallVelocity) * 90)
  );

  return (
    <Pressable style={styles.flex} onPress={handlePress}>
      <View style={[styles.sky, { backgroundColor: palette.sky[0] }]}>
        {[0, 1, 2].map((i) => (
          <Image
            key={i}
            source={BACKGROUND}
            style={[
              styles.background,
              {
                left: Math.round(i * bgWidth - bgOffset),
                // +1 px overlap hides sub-pixel seams between tiles
                width: Math.ceil(bgWidth) + 1,
                height: bgHeight,
                transform: i === 1 ? [{ scaleX: -1 }] : [],
              },
            ]}
          />
        ))}
        <View
          style={[styles.skyOverlay, { backgroundColor: palette.skyOverlay }]}
        />

        {pipes.map((pipe) => {
          const gapTop = pipe.gapY - GAME.pipeGap / 2;
          const gapBottom = pipe.gapY + GAME.pipeGap / 2;
          return (
            <View key={pipe.id}>
              <View
                style={[
                  styles.pipe,
                  {
                    left: pipe.x,
                    top: 0,
                    height: gapTop,
                    width: GAME.pipeWidth,
                    backgroundColor: palette.pipe,
                    borderColor: palette.pipeEdge,
                  },
                ]}
              />
              <View
                style={[
                  styles.pipe,
                  {
                    left: pipe.x,
                    top: gapBottom,
                    height: groundY - gapBottom,
                    width: GAME.pipeWidth,
                    backgroundColor: palette.pipe,
                    borderColor: palette.pipeEdge,
                  },
                ]}
              />
            </View>
          );
        })}

        <View
          style={[
            styles.bird,
            {
              left: birdX,
              top: birdY,
              backgroundColor: palette.bird,
              borderColor: palette.birdWing,
              transform: [{ rotate: `${rotation}deg` }],
            },
          ]}
        />

        <View
          style={[
            styles.ground,
            {
              height: GAME.groundHeight,
              backgroundColor: palette.ground,
              borderTopColor: palette.groundDetail,
            },
          ]}
        />

        {popups.map((p) => (
          <ScorePopup
            key={p.id}
            x={p.x}
            y={p.y}
            onDone={() => removePopup(p.id)}
          />
        ))}

        <View style={styles.scoreWrap} pointerEvents="none">
          <Text style={styles.scoreText}>{score}</Text>
        </View>

        {status === "ready" && (
          <View style={styles.centerOverlay} pointerEvents="none">
            <Text style={styles.hintText}>Touche l'écran pour voler</Text>
          </View>
        )}

        {status === "over" && (
          <View style={styles.centerOverlay}>
            <View style={styles.panel}>
              <Text style={styles.panelTitle}>Perdu !</Text>
              <Text style={styles.panelScore}>Score : {score}</Text>
              <Text style={styles.panelBest}>
                Meilleur score : {Math.max(score, highScore)}
              </Text>
              <GameButton label="Rejouer" onPress={startGame} />
              <GameButton label="Menu" variant="secondary" onPress={onExit} />
            </View>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  sky: { flex: 1, overflow: "hidden" },
  background: {
    position: "absolute",
    top: 0,
  },
  skyOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  pipe: {
    position: "absolute",
    borderWidth: 3,
    borderRadius: 4,
  },
  bird: {
    position: "absolute",
    width: GAME.birdSize,
    height: GAME.birdSize,
    borderRadius: GAME.birdSize / 2,
    borderWidth: 3,
  },
  ground: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: 4,
  },
  scoreWrap: {
    position: "absolute",
    top: 60,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  scoreText: {
    fontSize: 56,
    fontWeight: "800",
    color: "#fff",
    textShadowColor: "rgba(0,0,0,0.35)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 3,
  },
  popupText: {
    position: "absolute",
    fontSize: 30,
    fontWeight: "900",
    letterSpacing: 1,
    color: "#FFE14D",
    textShadowColor: "rgba(0,0,0,0.75)",
    textShadowOffset: { width: 1, height: 2 },
    textShadowRadius: 2,
  },
  centerOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  hintText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#fff",
    backgroundColor: "rgba(0,0,0,0.3)",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    overflow: "hidden",
  },
  panel: {
    backgroundColor: "rgba(20,20,20,0.9)",
    borderRadius: 20,
    paddingVertical: 28,
    paddingHorizontal: 32,
    alignItems: "center",
    minWidth: 260,
  },
  panelTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: "#fff",
    marginBottom: 12,
  },
  panelScore: { fontSize: 18, color: "#fff", marginBottom: 4 },
  panelBest: { fontSize: 16, color: "#ddd", marginBottom: 20 },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 16,
    borderWidth: 3,
    marginTop: 8,
    minWidth: 180,
    alignItems: "center",
    overflow: "hidden",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
  },
  buttonSheen: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "50%",
    borderTopLeftRadius: 13,
    borderTopRightRadius: 13,
  },
  buttonShade: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "30%",
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#222",
    textShadowColor: "rgba(255,255,255,0.4)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 0,
  },
});
