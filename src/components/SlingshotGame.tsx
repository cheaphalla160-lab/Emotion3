import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Music,
  Mic,
  RotateCcw,
  Eye,
  EyeOff,
  Play,
  ArrowRight,
  CheckCircle2,
  Trophy,
} from 'lucide-react';
import {
  EMOTION_DATA,
  EmotionWord,
  GAME_GROUPS,
  GroupId,
  LeaderboardEntry,
  RoundPhase,
  SpeakChallenge,
} from '../types/game';
import { EmotionCharacterSvg } from './EmotionCharacters';
import { drawEmotionTarget, drawHeroBird } from '../utils/canvasSprites';
import {
  audioEngine,
  isSpeechRecognitionSupported,
  speakEmotionWord,
  speakReadAlongPrompt,
  startWordSpeechCheck,
} from '../utils/audioEngine';

interface SlingshotGameProps {
  initialGroupId: GroupId;
  onSaveScore: (entry: Omit<LeaderboardEntry, 'id' | 'createdAt'>) => void;
  onGoToLeaderboard: () => void;
}

const LOGICAL_W = 1080;
const LOGICAL_H = 560;
const GROUND_Y = 486;
const SLING_X = 185;
const SLING_Y = 360;
const MAX_PULL = 108;
const LAUNCH_POWER = 8.5;
const GRAVITY = 840;
const BIRD_RADIUS = 23;
const TARGET_RADIUS = 31;

interface BirdState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  isFlying: boolean;
  restTimer: number;
}

interface TargetEntity {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  emotion: EmotionWord;
  alive: boolean;
  hitFlash: number;
}

interface BlockEntity {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  angle: number;
  va: number;
  kind: 'wood' | 'stone';
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

interface FloatingPopup {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

const BACKDROP_URL = '/src/assets/images/game_meadow_backdrop_1797248268620.jpg';

function buildWaveEntities(emotions: EmotionWord[]): {
  targets: TargetEntity[];
  blocks: BlockEntity[];
} {
  // Build 3 cute wooden forts/pedestals across x=560..960
  // Ensure every emotion in the active group is well represented
  const slots: { x: number; y: number }[] = [
    { x: 600, y: GROUND_Y - 122 },
    { x: 755, y: GROUND_Y - 196 },
    { x: 755, y: GROUND_Y - 32 },
    { x: 920, y: GROUND_Y - 122 },
  ];

  // Shuffle emotions so positions stay fresh each wave
  const pool: EmotionWord[] = [];
  for (let i = 0; i < slots.length; i++) {
    pool.push(emotions[i % emotions.length]);
  }
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const targets: TargetEntity[] = slots.map((pos, idx) => ({
    id: `t-${Date.now()}-${idx}`,
    x: pos.x,
    y: pos.y,
    vx: 0,
    vy: 0,
    radius: TARGET_RADIUS,
    emotion: pool[idx],
    alive: true,
    hitFlash: 0,
  }));

  const blocks: BlockEntity[] = [
    // Left tower
    { id: 'b1', x: 562, y: GROUND_Y - 45, w: 20, h: 90, vx: 0, vy: 0, angle: 0, va: 0, kind: 'wood' },
    { id: 'b2', x: 638, y: GROUND_Y - 45, w: 20, h: 90, vx: 0, vy: 0, angle: 0, va: 0, kind: 'wood' },
    { id: 'b3', x: 600, y: GROUND_Y - 98, w: 112, h: 18, vx: 0, vy: 0, angle: 0, va: 0, kind: 'wood' },

    // Center tall fort
    { id: 'b4', x: 706, y: GROUND_Y - 48, w: 22, h: 96, vx: 0, vy: 0, angle: 0, va: 0, kind: 'stone' },
    { id: 'b5', x: 804, y: GROUND_Y - 48, w: 22, h: 96, vx: 0, vy: 0, angle: 0, va: 0, kind: 'stone' },
    { id: 'b6', x: 755, y: GROUND_Y - 104, w: 130, h: 18, vx: 0, vy: 0, angle: 0, va: 0, kind: 'wood' },
    { id: 'b7', x: 722, y: GROUND_Y - 140, w: 18, h: 54, vx: 0, vy: 0, angle: 0, va: 0, kind: 'wood' },
    { id: 'b8', x: 788, y: GROUND_Y - 140, w: 18, h: 54, vx: 0, vy: 0, angle: 0, va: 0, kind: 'wood' },
    { id: 'b9', x: 755, y: GROUND_Y - 174, w: 108, h: 16, vx: 0, vy: 0, angle: 0, va: 0, kind: 'wood' },

    // Right tower
    { id: 'b10', x: 882, y: GROUND_Y - 45, w: 20, h: 90, vx: 0, vy: 0, angle: 0, va: 0, kind: 'wood' },
    { id: 'b11', x: 958, y: GROUND_Y - 45, w: 20, h: 90, vx: 0, vy: 0, angle: 0, va: 0, kind: 'wood' },
    { id: 'b12', x: 920, y: GROUND_Y - 98, w: 112, h: 18, vx: 0, vy: 0, angle: 0, va: 0, kind: 'wood' },
  ];

  return { targets, blocks };
}

export const SlingshotGame: React.FC<SlingshotGameProps> = ({
  initialGroupId,
  onSaveScore,
  onGoToLeaderboard,
}) => {
  const [groupId, setGroupId] = useState<GroupId>(initialGroupId);
  const [phase, setPhase] = useState<RoundPhase>('READY');
  const [timeLeft, setTimeLeft] = useState<number>(GAME_GROUPS[initialGroupId].durationSec);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [shotsCount, setShotsCount] = useState<number>(0);
  const [hitsCount, setHitsCount] = useState<number>(0);
  const [readAloudCount, setReadAloudCount] = useState<number>(0);
  const [currentTarget, setCurrentTarget] = useState<EmotionWord>(
    GAME_GROUPS[initialGroupId].emotions[0]
  );
  const [showTargetLabels, setShowTargetLabels] = useState<boolean>(true);
  const [showPromptWord, setShowPromptWord] = useState<boolean>(true);
  const [musicOn, setMusicOn] = useState<boolean>(audioEngine.getMusicEnabled());
  const [sfxOn, setSfxOn] = useState<boolean>(audioEngine.getSfxEnabled());
  const [speakChallenge, setSpeakChallenge] = useState<SpeakChallenge | null>(null);
  const [isMicListening, setIsMicListening] = useState<boolean>(false);
  const [micMessage, setMicMessage] = useState<string>('');
  const [studentName, setStudentName] = useState<string>('');
  const [scoreSaved, setScoreSaved] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const backdropImgRef = useRef<HTMLImageElement | null>(null);
  const backdropReadyRef = useRef<boolean>(false);

  // Mutable simulation refs for smooth 60fps Canvas loop
  const phaseRef = useRef<RoundPhase>(phase);
  const groupIdRef = useRef<GroupId>(groupId);
  const targetRef = useRef<EmotionWord>(currentTarget);
  const showLabelsRef = useRef<boolean>(showTargetLabels);
  const streakRef = useRef<number>(streak);

  const birdRef = useRef<BirdState>({
    x: SLING_X,
    y: SLING_Y,
    vx: 0,
    vy: 0,
    angle: 0,
    isFlying: false,
    restTimer: 0,
  });
  const isDraggingRef = useRef<boolean>(false);
  const targetsRef = useRef<TargetEntity[]>([]);
  const blocksRef = useRef<BlockEntity[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const popupsRef = useRef<FloatingPopup[]>([]);
  const shakeRef = useRef<number>(0);

  phaseRef.current = phase;
  groupIdRef.current = groupId;
  targetRef.current = currentTarget;
  showLabelsRef.current = showTargetLabels;
  streakRef.current = streak;

  useEffect(() => {
    setGroupId(initialGroupId);
  }, [initialGroupId]);

  // Preload storybook meadow backdrop
  useEffect(() => {
    const img = new Image();
    img.src = BACKDROP_URL;
    img.onload = () => {
      backdropImgRef.current = img;
      backdropReadyRef.current = true;
    };
  }, []);

  const resetBirdToSling = useCallback(() => {
    birdRef.current = {
      x: SLING_X,
      y: SLING_Y,
      vx: 0,
      vy: 0,
      angle: 0,
      isFlying: false,
      restTimer: 0,
    };
    isDraggingRef.current = false;
  }, []);

  const spawnWave = useCallback((gId: GroupId) => {
    const { targets, blocks } = buildWaveEntities(GAME_GROUPS[gId].emotions);
    targetsRef.current = targets;
    blocksRef.current = blocks;
  }, []);

  // Initialize fort preview when group changes in READY state
  useEffect(() => {
    spawnWave(groupId);
    resetBirdToSling();
    setTimeLeft(GAME_GROUPS[groupId].durationSec);
    setCurrentTarget(GAME_GROUPS[groupId].emotions[0]);
  }, [groupId, spawnWave, resetBirdToSling]);

  const pickNextTarget = useCallback((gId: GroupId, avoid?: EmotionWord): EmotionWord => {
    const emotions = GAME_GROUPS[gId].emotions;
    const aliveEmotions = Array.from(
      new Set(targetsRef.current.filter((t) => t.alive).map((t) => t.emotion))
    );
    const pool = aliveEmotions.length > 0 ? aliveEmotions : emotions;
    const candidates = pool.length > 1 && avoid ? pool.filter((e) => e !== avoid) : pool;
    return candidates[Math.floor(Math.random() * candidates.length)];
  }, []);

  const startRound = useCallback(
    (selectedGroupId: GroupId = groupId) => {
      audioEngine.unlock();
      if (musicOn) {
        audioEngine.startMusic();
      }
      const emotions = GAME_GROUPS[selectedGroupId].emotions;
      const firstTarget = emotions[Math.floor(Math.random() * emotions.length)];
      spawnWave(selectedGroupId);
      resetBirdToSling();
      particlesRef.current = [];
      popupsRef.current = [];
      setGroupId(selectedGroupId);
      setScore(0);
      setStreak(0);
      setShotsCount(0);
      setHitsCount(0);
      setReadAloudCount(0);
      setScoreSaved(false);
      setStudentName('');
      setSpeakChallenge(null);
      setMicMessage('');
      setTimeLeft(GAME_GROUPS[selectedGroupId].durationSec);
      setCurrentTarget(firstTarget);
      setPhase('PLAYING');
      speakEmotionWord(firstTarget, true);
    },
    [groupId, musicOn, resetBirdToSling, spawnWave]
  );

  // 1-minute countdown timer (only ticks while actively aiming/flying in PLAYING)
  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setPhase('ROUND_OVER');
          audioEngine.playRoundOver();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  // Cleanup music when leaving game page
  useEffect(() => {
    return () => {
      audioEngine.stopMusic();
    };
  }, []);

  const spawnBurst = (x: number, y: number, color: string, count = 16) => {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 90 + Math.random() * 230;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        size: 4 + Math.random() * 5,
        color,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35,
      });
    }
  };

  const handleTargetImpact = useCallback(
    (hitTarget: TargetEntity) => {
      hitTarget.alive = false;
      hitTarget.hitFlash = 0.25;
      const expected = targetRef.current;
      const isMatch = hitTarget.emotion === expected;

      const nextStreak = isMatch ? streakRef.current + 1 : 0;
      const earned = isMatch ? 100 + Math.min(nextStreak - 1, 4) * 25 : 20;

      setScore((s) => s + earned);
      setStreak(nextStreak);
      if (isMatch) {
        setHitsCount((h) => h + 1);
        audioEngine.playCorrectHit();
      } else {
        audioEngine.playWrongHit();
      }

      shakeRef.current = isMatch ? 10 : 5;
      spawnBurst(
        hitTarget.x,
        hitTarget.y,
        EMOTION_DATA[hitTarget.emotion].accentHex,
        isMatch ? 22 : 12
      );
      popupsRef.current.push({
        x: hitTarget.x,
        y: hitTarget.y - 24,
        text: isMatch ? `+${earned} ${hitTarget.emotion.toUpperCase()}!` : `${hitTarget.emotion}!`,
        color: isMatch ? '#047857' : '#B45309',
        life: 1.1,
      });

      resetBirdToSling();
      setMicMessage('');
      setIsMicListening(false);
      setSpeakChallenge({
        hitWord: hitTarget.emotion,
        wasTarget: isMatch,
        pointsEarned: earned,
        promptText: isMatch
          ? `Awesome! You hit "${hitTarget.emotion}"!`
          : `Oops! That one is "${hitTarget.emotion}". Let's say it!`,
      });
      setPhase('SPEAK_CHECK');
      speakReadAlongPrompt(hitTarget.emotion);
    },
    [resetBirdToSling]
  );

  const completeReadAloud = useCallback(
    (bonusPoints = 20) => {
      audioEngine.unlock();
      audioEngine.playReadAloudChime();
      setScore((s) => s + bonusPoints);
      setReadAloudCount((c) => c + 1);

      // Ensure wave always has targets of every emotion in the active group
      const aliveTargets = targetsRef.current.filter((t) => t.alive);
      const groupEmotions = GAME_GROUPS[groupIdRef.current].emotions;
      const missingAnyEmotion = groupEmotions.some(
        (em) => !aliveTargets.some((t) => t.emotion === em)
      );
      if (aliveTargets.length <= 1 || missingAnyEmotion) {
        spawnWave(groupIdRef.current);
      }

      const wasTarget = speakChallenge?.wasTarget ?? true;
      const nextTarget = wasTarget
        ? pickNextTarget(groupIdRef.current, targetRef.current)
        : targetRef.current;

      setCurrentTarget(nextTarget);
      setSpeakChallenge(null);
      setMicMessage('');
      setIsMicListening(false);
      setPhase('PLAYING');
      speakEmotionWord(nextTarget, true);
    },
    [pickNextTarget, spawnWave, speakChallenge]
  );

  // Keyboard shortcut: Space/Enter advances read-aloud check quickly
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase === 'SPEAK_CHECK' && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        completeReadAloud(20);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, completeReadAloud]);

  // 60FPS Canvas Animation & Physics Loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.033);
      lastTime = now;

      const bird = birdRef.current;
      const targets = targetsRef.current;
      const blocks = blocksRef.current;

      // Physics updates only when PLAYING
      if (phaseRef.current === 'PLAYING') {
        if (bird.isFlying) {
          bird.vy += GRAVITY * dt;
          bird.x += bird.vx * dt;
          bird.y += bird.vy * dt;
          bird.angle = Math.atan2(bird.vy, bird.vx);

          // Ground bounce
          if (bird.y + BIRD_RADIUS >= GROUND_Y) {
            bird.y = GROUND_Y - BIRD_RADIUS;
            bird.vy = -bird.vy * 0.42;
            bird.vx *= 0.78;
            if (Math.abs(bird.vy) < 55) bird.vy = 0;
            bird.restTimer += dt;
          }

          // Block collisions
          for (const b of blocks) {
            const halfW = b.w / 2;
            const halfH = b.h / 2;
            const closestX = Math.max(b.x - halfW, Math.min(bird.x, b.x + halfW));
            const closestY = Math.max(b.y - halfH, Math.min(bird.y, b.y + halfH));
            const dx = bird.x - closestX;
            const dy = bird.y - closestY;
            const distSq = dx * dx + dy * dy;
            if (distSq < BIRD_RADIUS * BIRD_RADIUS) {
              audioEngine.playWoodHit();
              b.vx += bird.vx * 0.45;
              b.vy += bird.vy * 0.25 - 60;
              b.va += (Math.random() - 0.5) * 5;
              bird.vx *= 0.72;
              bird.vy *= 0.72;
              shakeRef.current = 4;
              spawnBurst(closestX, closestY, '#D97706', 6);
            }
          }

          // Target collisions
          for (const t of targets) {
            if (!t.alive) continue;
            const dx = bird.x - t.x;
            const dy = bird.y - t.y;
            const hitDist = BIRD_RADIUS + t.radius + 6;
            if (dx * dx + dy * dy <= hitDist * hitDist) {
              handleTargetImpact(t);
              break;
            }
          }

          // Out of bounds or settled -> reload bird and gently repeat prompt
          const speed = Math.hypot(bird.vx, bird.vy);
          if (
            bird.x > LOGICAL_W + 70 ||
            bird.x < -70 ||
            bird.restTimer > 0.7 ||
            (bird.y >= GROUND_Y - BIRD_RADIUS - 2 && speed < 35)
          ) {
            resetBirdToSling();
            speakEmotionWord(targetRef.current, false);
          }
        }

        // Update dynamic knocked blocks
        for (const b of blocks) {
          if (Math.abs(b.vx) > 2 || Math.abs(b.vy) > 2) {
            b.vy += GRAVITY * 0.75 * dt;
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            b.angle += b.va * dt;
            if (b.y + b.h / 2 > GROUND_Y) {
              b.y = GROUND_Y - b.h / 2;
              b.vy = -b.vy * 0.2;
              b.vx *= 0.7;
              b.va *= 0.6;
            }
          }
        }
      }

      // Particles & popups
      particlesRef.current = particlesRef.current.filter((p) => {
        p.life += dt;
        p.vy += 450 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        return p.life < p.maxLife;
      });

      popupsRef.current = popupsRef.current.filter((pop) => {
        pop.life -= dt;
        pop.y -= 36 * dt;
        return pop.life > 0;
      });

      if (shakeRef.current > 0) {
        shakeRef.current = Math.max(0, shakeRef.current - 30 * dt);
      }

      // Render Canvas
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          if (canvas.width !== LOGICAL_W * dpr || canvas.height !== LOGICAL_H * dpr) {
            canvas.width = LOGICAL_W * dpr;
            canvas.height = LOGICAL_H * dpr;
          }
          ctx.save();
          ctx.scale(dpr, dpr);

          // Screen shake
          if (shakeRef.current > 0) {
            const sx = (Math.random() - 0.5) * shakeRef.current;
            const sy = (Math.random() - 0.5) * shakeRef.current;
            ctx.translate(sx, sy);
          }

          // Background sky/meadow
          if (backdropReadyRef.current && backdropImgRef.current) {
            ctx.drawImage(backdropImgRef.current, 0, 0, LOGICAL_W, LOGICAL_H);
          } else {
            const skyGrad = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
            skyGrad.addColorStop(0, '#BAE6FD');
            skyGrad.addColorStop(0.75, '#E0F2FE');
            skyGrad.addColorStop(1, '#BBF7D0');
            ctx.fillStyle = skyGrad;
            ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
          }

          // Foreground grass strip & soil
          ctx.fillStyle = '#4ADE80';
          ctx.fillRect(0, GROUND_Y, LOGICAL_W, LOGICAL_H - GROUND_Y);
          ctx.fillStyle = '#22C55E';
          ctx.fillRect(0, GROUND_Y, LOGICAL_W, 12);
          ctx.fillStyle = '#78350F';
          ctx.fillRect(0, GROUND_Y + 26, LOGICAL_W, LOGICAL_H - GROUND_Y - 26);

          // Slingshot grass mound
          ctx.fillStyle = '#22C55E';
          ctx.beginPath();
          ctx.ellipse(SLING_X, GROUND_Y + 4, 72, 18, 0, Math.PI, 0);
          ctx.fill();

          // Slingshot back fork
          ctx.strokeStyle = '#78350F';
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.lineWidth = 14;
          ctx.beginPath();
          ctx.moveTo(SLING_X, GROUND_Y);
          ctx.lineTo(SLING_X, SLING_Y + 46);
          ctx.lineTo(SLING_X + 18, SLING_Y + 4);
          ctx.stroke();

          // Back elastic band (when aiming or at rest)
          if (!bird.isFlying) {
            ctx.strokeStyle = '#451A03';
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.moveTo(SLING_X + 18, SLING_Y + 4);
            ctx.lineTo(bird.x, bird.y);
            ctx.stroke();
          }

          // Trajectory dotted preview while aiming
          if (isDraggingRef.current && !bird.isFlying) {
            const dx = SLING_X - bird.x;
            const dy = SLING_Y - bird.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 18) {
              const vx = dx * LAUNCH_POWER;
              const vy = dy * LAUNCH_POWER;
              for (let stepIdx = 1; stepIdx <= 14; stepIdx++) {
                const t = stepIdx * 0.055;
                const px = bird.x + vx * t;
                const py = bird.y + vy * t + 0.5 * GRAVITY * t * t;
                if (py > GROUND_Y) break;
                ctx.fillStyle = `rgba(255, 255, 255, ${0.95 - stepIdx * 0.055})`;
                ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.arc(px, py, Math.max(3, 6.5 - stepIdx * 0.25), 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
              }
            }
          }

          // Wooden & stone fort blocks
          for (const b of blocks) {
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.rotate(b.angle);
            ctx.fillStyle = b.kind === 'wood' ? '#D97706' : '#94A3B8';
            ctx.strokeStyle = b.kind === 'wood' ? '#78350F' : '#475569';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.roundRect(-b.w / 2, -b.h / 2, b.w, b.h, 4);
            ctx.fill();
            ctx.stroke();
            // Wood grain highlight
            ctx.fillStyle = b.kind === 'wood' ? 'rgba(253, 230, 138, 0.35)' : 'rgba(226, 232, 240, 0.45)';
            ctx.fillRect(-b.w / 2 + 3, -b.h / 2 + 3, Math.max(2, b.w - 6), 4);
            ctx.restore();
          }

          // Emotion Targets
          for (const t of targets) {
            if (!t.alive) continue;
            drawEmotionTarget(
              ctx,
              t.x,
              t.y,
              t.radius,
              t.emotion,
              phaseRef.current === 'PLAYING' && t.emotion === targetRef.current,
              showLabelsRef.current,
              now,
              t.hitFlash
            );
          }

          // Hero Bird
          drawHeroBird(ctx, bird.x, bird.y, BIRD_RADIUS, bird.angle, bird.isFlying, now);

          // Front elastic band + front fork
          if (!bird.isFlying) {
            ctx.strokeStyle = '#5C2406';
            ctx.lineWidth = 6.5;
            ctx.beginPath();
            ctx.moveTo(SLING_X - 18, SLING_Y + 6);
            ctx.lineTo(bird.x, bird.y);
            ctx.stroke();
          }

          ctx.strokeStyle = '#92400E';
          ctx.lineWidth = 14;
          ctx.beginPath();
          ctx.moveTo(SLING_X, SLING_Y + 46);
          ctx.lineTo(SLING_X - 18, SLING_Y + 6);
          ctx.stroke();

          // Particles
          for (const p of particlesRef.current) {
            const alpha = Math.max(0, 1 - p.life / p.maxLife);
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // Floating score popups
          for (const pop of popupsRef.current) {
            ctx.save();
            ctx.globalAlpha = Math.min(1, pop.life * 1.4);
            ctx.font = '800 22px "Outfit", sans-serif';
            ctx.textAlign = 'center';
            ctx.lineWidth = 4;
            ctx.strokeStyle = '#FFFFFF';
            ctx.strokeText(pop.text, pop.x, pop.y);
            ctx.fillStyle = pop.color;
            ctx.fillText(pop.text, pop.x, pop.y);
            ctx.restore();
          }

          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [handleTargetImpact, resetBirdToSling]);

  const toCanvasCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: SLING_X, y: SLING_Y };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * LOGICAL_W,
      y: ((clientY - rect.top) / rect.height) * LOGICAL_H,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== 'PLAYING' || birdRef.current.isFlying) return;
    audioEngine.unlock();
    const pos = toCanvasCoords(e.clientX, e.clientY);
    const dist = Math.hypot(pos.x - SLING_X, pos.y - SLING_Y);
    // Forgiving grab zone across the left side of the slingshot
    if (dist < 145 || pos.x < 330) {
      isDraggingRef.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      updatePullPosition(pos.x, pos.y);
    }
  };

  const updatePullPosition = (px: number, py: number) => {
    let dx = px - SLING_X;
    let dy = py - SLING_Y;
    const dist = Math.hypot(dx, dy);
    if (dist > MAX_PULL) {
      dx = (dx / dist) * MAX_PULL;
      dy = (dy / dist) * MAX_PULL;
    }
    const clampedY = Math.min(GROUND_Y - BIRD_RADIUS - 4, SLING_Y + dy);
    birdRef.current.x = SLING_X + dx;
    birdRef.current.y = clampedY;
    birdRef.current.angle = Math.atan2(SLING_Y - clampedY, SLING_X - (SLING_X + dx));
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDraggingRef.current) return;
    const pos = toCanvasCoords(e.clientX, e.clientY);
    updatePullPosition(pos.x, pos.y);
  };

  const handlePointerUp = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    const bird = birdRef.current;
    const dx = SLING_X - bird.x;
    const dy = SLING_Y - bird.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 18) {
      bird.vx = dx * LAUNCH_POWER;
      bird.vy = dy * LAUNCH_POWER;
      bird.isFlying = true;
      bird.restTimer = 0;
      setShotsCount((c) => c + 1);
      audioEngine.playLaunch();
    } else {
      resetBirdToSling();
    }
  };

  const toggleMusic = () => {
    audioEngine.unlock();
    const next = !musicOn;
    setMusicOn(next);
    audioEngine.setMusicEnabled(next);
  };

  const toggleSfx = () => {
    audioEngine.unlock();
    const next = !sfxOn;
    setSfxOn(next);
    audioEngine.setSfxEnabled(next);
  };

  const handleMicVerify = () => {
    if (!speakChallenge) return;
    audioEngine.unlock();
    setIsMicListening(true);
    setMicMessage(`Listening... say "${speakChallenge.hitWord}"!`);
    startWordSpeechCheck(
      speakChallenge.hitWord,
      (matched, heard) => {
        setIsMicListening(false);
        if (matched) {
          setMicMessage(`Great pronunciation! "${speakChallenge.hitWord}" (+30 bonus)`);
          setTimeout(() => completeReadAloud(30), 650);
        } else {
          setMicMessage(
            heard
              ? `Heard "${heard}". Say "${speakChallenge.hitWord}" or tap Continue!`
              : `Try saying "${speakChallenge.hitWord}" loudly!`
          );
        }
      },
      () => {
        setIsMicListening(false);
        setMicMessage('Microphone unavailable — read it out loud together and tap Continue!');
      }
    );
  };

  const handleSaveResult = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = studentName.trim();
    if (!trimmed || scoreSaved) return;
    const accuracy = shotsCount > 0 ? Math.min(100, Math.round((hitsCount / shotsCount) * 100)) : 0;
    onSaveScore({
      studentName: trimmed,
      groupId,
      groupLabel: GAME_GROUPS[groupId].shortLabel,
      score,
      hits: hitsCount,
      readAloudCount,
      accuracy,
    });
    setScoreSaved(true);
  };

  const activeGroup = GAME_GROUPS[groupId];
  const targetMeta = EMOTION_DATA[currentTarget];
  const micSupported = isSpeechRecognitionSupported();
  const accuracy = shotsCount > 0 ? Math.min(100, Math.round((hitsCount / shotsCount) * 100)) : 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Game Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
        {/* Group Tabs */}
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
          {(['group1', 'group2', 'group3'] as GroupId[]).map((gId) => {
            const grp = GAME_GROUPS[gId];
            return (
              <button
                key={gId}
                type="button"
                onClick={() => {
                  setGroupId(gId);
                  setPhase('READY');
                }}
                className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  groupId === gId
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {grp.shortLabel} ({grp.emotions.join(', ')})
              </button>
            );
          })}
        </div>

        {/* Teacher Toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowTargetLabels((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
          >
            {showTargetLabels ? <Eye className="h-3.5 w-3.5 text-sky-600" /> : <EyeOff className="h-3.5 w-3.5 text-slate-400" />}
            Target Labels: {showTargetLabels ? 'On' : 'Off'}
          </button>

          <button
            type="button"
            onClick={toggleMusic}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
          >
            <Music className={`h-3.5 w-3.5 ${musicOn ? 'text-emerald-600' : 'text-slate-400'}`} />
            Music: {musicOn ? 'On' : 'Off'}
          </button>

          <button
            type="button"
            onClick={toggleSfx}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
          >
            {sfxOn ? <Volume2 className="h-3.5 w-3.5 text-sky-600" /> : <VolumeX className="h-3.5 w-3.5 text-slate-400" />}
            SFX: {sfxOn ? 'On' : 'Off'}
          </button>
        </div>
      </div>

      {/* Live HUD Strip */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => {
              audioEngine.unlock();
              speakEmotionWord(currentTarget, true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-700 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            <Volume2 className="h-4 w-4" />
            Hear Target Word
          </button>

          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-slate-500">Find &amp; Hit:</span>
            {showPromptWord ? (
              <span
                style={{ color: targetMeta.textHex }}
                className="font-display text-2xl font-extrabold tracking-tight"
              >
                {targetMeta.label.toUpperCase()}
              </span>
            ) : (
              <span className="font-display text-lg font-bold text-slate-700">
                Listen carefully!
              </span>
            )}
            <button
              type="button"
              onClick={() => setShowPromptWord((v) => !v)}
              className="text-xs font-medium text-slate-500 underline decoration-slate-300 underline-offset-2 hover:text-slate-800 cursor-pointer"
            >
              {showPromptWord ? 'Hide text' : 'Show text'}
            </button>
          </div>
        </div>

        {/* Clean Unboxed Telemetry with Tabular Numerals */}
        <div className="flex items-center gap-5 text-sm font-semibold text-slate-700 tabular-nums">
          <div>
            Time:{' '}
            <span
              className={`font-display text-xl font-extrabold ${
                timeLeft <= 10 ? 'text-red-600' : 'text-slate-900'
              }`}
            >
              {timeLeft}s
            </span>
          </div>
          <span className="text-slate-300" aria-hidden="true">
            ·
          </span>
          <div>
            Score:{' '}
            <span className="font-display text-xl font-extrabold text-slate-900">{score}</span>
          </div>
          <span className="text-slate-300" aria-hidden="true">
            ·
          </span>
          <div>
            Streak: <span className="font-display text-lg font-bold text-amber-600">{streak}x</span>
          </div>
        </div>
      </div>

      {/* Slingshot Game Stage */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-sky-100 shadow-sm">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="block aspect-[1080/560] w-full touch-none select-none cursor-grab active:cursor-grabbing"
        />

        {/* READY Overlay */}
        {phase === 'READY' && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-[2px]">
            <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xl sm:p-8">
              <p className="text-xs font-semibold text-sky-700">
                {activeGroup.subtitle} · {activeGroup.durationSec} Seconds
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
                {activeGroup.title}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                1. Listen to which emotion the game says. 2. Pull back the bird and hit that character. 3. Every time you hit, read the word aloud together!
              </p>

              <div className="mt-5 flex items-center justify-center gap-6">
                {activeGroup.emotions.map((em) => (
                  <div key={em} className="flex flex-col items-center">
                    <EmotionCharacterSvg emotion={em} size={74} />
                    <span className="mt-1 font-display text-base font-bold text-slate-900">
                      {EMOTION_DATA[em].label}
                    </span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => startRound(groupId)}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-6 py-3.5 text-base font-bold text-white transition-colors hover:bg-sky-700 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
              >
                <Play className="h-5 w-5" />
                Start 1-Minute Round
              </button>
            </div>
          </div>
        )}

        {/* SPEAK_CHECK Follow & Read Aloud Overlay */}
        {phase === 'SPEAK_CHECK' && speakChallenge && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xl">
              <div className="text-xs font-semibold text-slate-500">
                Read Aloud Together · 跟着读! · Timer Paused
              </div>
              <div className="mt-3 flex justify-center">
                <EmotionCharacterSvg emotion={speakChallenge.hitWord} size={96} />
              </div>
              <h3
                style={{ color: EMOTION_DATA[speakChallenge.hitWord].textHex }}
                className="mt-2 font-display text-4xl font-extrabold tracking-tight"
              >
                {EMOTION_DATA[speakChallenge.hitWord].label.toUpperCase()}
              </h3>
              <p className="mt-1 text-sm font-medium text-slate-600">
                {speakChallenge.promptText}
              </p>

              <div className="mt-5 flex flex-col gap-2.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => speakReadAlongPrompt(speakChallenge.hitWord)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer"
                  >
                    <Volume2 className="h-4 w-4 text-sky-600" />
                    Hear Again
                  </button>
                  {micSupported && (
                    <button
                      type="button"
                      onClick={handleMicVerify}
                      disabled={isMicListening}
                      className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold cursor-pointer ${
                        isMicListening
                          ? 'border-sky-300 bg-sky-50 text-sky-800'
                          : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      <Mic className="h-4 w-4 text-rose-500" />
                      {isMicListening ? 'Listening...' : 'Speak (+30)'}
                    </button>
                  )}
                </div>

                {micMessage && (
                  <p className="text-xs font-medium text-sky-700">{micMessage}</p>
                )}

                <button
                  type="button"
                  onClick={() => completeReadAloud(20)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-base font-bold text-white transition-colors hover:bg-emerald-700 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                >
                  <CheckCircle2 className="h-5 w-5" />
                  We Read &ldquo;{speakChallenge.hitWord}&rdquo; Aloud! (+20)
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ROUND_OVER Summary & Save Leaderboard */}
        {phase === 'ROUND_OVER' && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]">
            <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-7">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-sky-700">
                  Time&apos;s Up · {activeGroup.title}
                </span>
                <Trophy className="h-5 w-5 text-amber-500" />
              </div>

              <h2 className="mt-1.5 font-display text-2xl font-extrabold text-slate-900">
                Great Job, Class!
              </h2>

              <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-center tabular-nums">
                <div>
                  <div className="text-xs font-medium text-slate-500">Total Score</div>
                  <div className="mt-0.5 font-display text-2xl font-extrabold text-slate-900">
                    {score}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-medium text-slate-500">Target Hits</div>
                  <div className="mt-0.5 font-display text-2xl font-extrabold text-slate-900">
                    {hitsCount}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-medium text-slate-500">Read Aloud</div>
                  <div className="mt-0.5 font-display text-2xl font-extrabold text-slate-900">
                    {readAloudCount}
                  </div>
                </div>
              </div>

              <p className="mt-2 text-xs text-slate-500 tabular-nums">
                Accuracy: {accuracy}% · {shotsCount} launches
              </p>

              {/* Save to Classroom Leaderboard */}
              {!scoreSaved ? (
                <form onSubmit={handleSaveResult} className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Enter student or team name (e.g. Leo)"
                    maxLength={28}
                    className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!studentName.trim()}
                    className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-45 whitespace-nowrap cursor-pointer"
                  >
                    Save Score
                  </button>
                </form>
              ) : (
                <div className="mt-5 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800">
                  <span>Saved to Classroom Leaderboard!</span>
                  <button
                    type="button"
                    onClick={onGoToLeaderboard}
                    className="font-semibold underline underline-offset-2 hover:text-emerald-950 cursor-pointer"
                  >
                    View Board
                  </button>
                </div>
              )}

              {/* Next Actions */}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => startRound(groupId)}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  Play Again
                </button>

                {groupId === 'group1' && (
                  <button
                    type="button"
                    onClick={() => startRound('group2')}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 whitespace-nowrap cursor-pointer"
                  >
                    Next: Group 2 (Angry &amp; Happy)
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}

                {groupId === 'group2' && (
                  <button
                    type="button"
                    onClick={() => startRound('group3')}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 whitespace-nowrap cursor-pointer"
                  >
                    Next: All Three Bonus
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quick Bottom Aiming Tip */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>
          Tip: Drag back from the slingshot on the left to aim, then release to launch!
        </span>
        <span>
          Active words: {activeGroup.emotions.join(' · ')}
        </span>
      </div>
    </div>
  );
};
