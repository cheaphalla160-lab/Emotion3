import { EmotionWord } from '../types/game';

export function drawHeroBird(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  angle: number,
  isFlying: boolean,
  timeMs: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Subtle wing flap when flying
  const flap = isFlying ? Math.sin(timeMs * 0.025) * 0.25 : 0;

  // Tail feathers
  ctx.fillStyle = '#0369A1';
  ctx.strokeStyle = '#0C4A6E';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-radius * 0.85, -radius * 0.1);
  ctx.lineTo(-radius * 1.35, -radius * 0.35);
  ctx.lineTo(-radius * 1.1, 0);
  ctx.lineTo(-radius * 1.35, radius * 0.28);
  ctx.lineTo(-radius * 0.85, radius * 0.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Top crest
  ctx.fillStyle = '#0EA5E9';
  ctx.beginPath();
  ctx.moveTo(-radius * 0.15, -radius * 0.9);
  ctx.quadraticCurveTo(-radius * 0.25, -radius * 1.45, radius * 0.08, -radius * 1.15);
  ctx.quadraticCurveTo(radius * 0.25, -radius * 1.38, radius * 0.25, -radius * 0.92);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Body
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.stroke();

  // Belly highlight
  ctx.fillStyle = '#E0F2FE';
  ctx.beginPath();
  ctx.ellipse(radius * 0.05, radius * 0.45, radius * 0.62, radius * 0.38, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing
  ctx.save();
  ctx.translate(-radius * 0.35, radius * 0.12);
  ctx.rotate(flap - 0.2);
  ctx.fillStyle = '#0284C7';
  ctx.beginPath();
  ctx.ellipse(0, 0, radius * 0.38, radius * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.restore();

  // Eyes
  const eyeY = -radius * 0.16;
  const eyeR = radius * 0.26;
  ctx.fillStyle = '#FFFFFF';
  ctx.lineWidth = 2.2;

  ctx.beginPath();
  ctx.arc(radius * 0.18, eyeY, eyeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(radius * 0.56, eyeY, eyeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Pupils
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(radius * 0.23, eyeY, eyeR * 0.45, 0, Math.PI * 2);
  ctx.arc(radius * 0.61, eyeY, eyeR * 0.45, 0, Math.PI * 2);
  ctx.fill();

  // Eye shine
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(radius * 0.26, eyeY - eyeR * 0.2, eyeR * 0.16, 0, Math.PI * 2);
  ctx.arc(radius * 0.64, eyeY - eyeR * 0.2, eyeR * 0.16, 0, Math.PI * 2);
  ctx.fill();

  // Cute determined eyebrows when flying
  if (isFlying) {
    ctx.strokeStyle = '#0C4A6E';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(radius * 0.02, eyeY - eyeR * 1.1);
    ctx.lineTo(radius * 0.34, eyeY - eyeR * 0.78);
    ctx.moveTo(radius * 0.72, eyeY - eyeR * 1.1);
    ctx.lineTo(radius * 0.44, eyeY - eyeR * 0.78);
    ctx.stroke();
  }

  // Beak
  ctx.fillStyle = '#FBBF24';
  ctx.strokeStyle = '#92400E';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(radius * 0.32, radius * 0.06);
  ctx.lineTo(radius * 1.05, radius * 0.18);
  ctx.lineTo(radius * 0.32, radius * 0.38);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawEmotionTarget(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  emotion: EmotionWord,
  isTarget: boolean,
  showWordLabel: boolean,
  timeMs: number,
  hitFlash: number
) {
  ctx.save();

  // Subtle idle animation per emotion
  let offsetX = 0;
  let offsetY = 0;
  if (emotion === 'scared') {
    offsetX = Math.sin(timeMs * 0.045) * 1.6;
  } else if (emotion === 'happy') {
    offsetY = -Math.abs(Math.sin(timeMs * 0.005)) * 4;
  } else if (emotion === 'angry') {
    offsetY = Math.sin(timeMs * 0.012) * 1.5;
  }

  ctx.translate(x + offsetX, y + offsetY);

  // Subtle pulsing target ring ONLY when highlighted as active target (helpful visual affordance without giving away everything if teacher disables labels)
  if (isTarget) {
    const pulse = 1 + Math.sin(timeMs * 0.007) * 0.06;
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, radius * 1.24 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (emotion === 'scared') {
    // Ears
    ctx.fillStyle = '#6366F1';
    ctx.strokeStyle = '#312E81';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(-radius * 0.68, -radius * 0.72, radius * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(radius * 0.68, -radius * 0.72, radius * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Body
    ctx.fillStyle = hitFlash > 0 ? '#FFFFFF' : '#818CF8';
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Belly
    ctx.fillStyle = 'rgba(199, 210, 254, 0.65)';
    ctx.beginPath();
    ctx.ellipse(0, radius * 0.36, radius * 0.6, radius * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sweat drop
    ctx.fillStyle = '#38BDF8';
    ctx.strokeStyle = '#0369A1';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(radius * 0.88, -radius * 0.68);
    ctx.quadraticCurveTo(radius * 1.12, -radius * 0.36, radius * 0.88, -radius * 0.24);
    ctx.quadraticCurveTo(radius * 0.64, -radius * 0.36, radius * 0.88, -radius * 0.68);
    ctx.fill();
    ctx.stroke();

    // Raised worried eyebrows
    ctx.strokeStyle = '#312E81';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-radius * 0.58, -radius * 0.45);
    ctx.quadraticCurveTo(-radius * 0.38, -radius * 0.62, -radius * 0.2, -radius * 0.5);
    ctx.moveTo(radius * 0.58, -radius * 0.45);
    ctx.quadraticCurveTo(radius * 0.38, -radius * 0.62, radius * 0.2, -radius * 0.5);
    ctx.stroke();

    // Wide eyes
    const eyeR = radius * 0.27;
    ctx.fillStyle = '#FFFFFF';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-radius * 0.36, -radius * 0.14, eyeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(radius * 0.36, -radius * 0.14, eyeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1E1B4B';
    ctx.beginPath();
    ctx.arc(-radius * 0.36, -radius * 0.12, eyeR * 0.42, 0, Math.PI * 2);
    ctx.arc(radius * 0.36, -radius * 0.12, eyeR * 0.42, 0, Math.PI * 2);
    ctx.fill();

    // Open 'O' mouth
    ctx.fillStyle = '#312E81';
    ctx.beginPath();
    ctx.ellipse(0, radius * 0.36, radius * 0.22, radius * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FDA4AF';
    ctx.beginPath();
    ctx.ellipse(0, radius * 0.46, radius * 0.12, radius * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (emotion === 'angry') {
    // Spiky hair crest
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = '#7F1D1D';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-radius * 0.28, -radius * 0.88);
    ctx.lineTo(-radius * 0.12, -radius * 1.28);
    ctx.lineTo(0, -radius * 0.96);
    ctx.lineTo(radius * 0.22, -radius * 1.24);
    ctx.lineTo(radius * 0.3, -radius * 0.88);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Body
    ctx.fillStyle = hitFlash > 0 ? '#FFFFFF' : '#F87171';
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Belly
    ctx.fillStyle = 'rgba(254, 202, 202, 0.55)';
    ctx.beginPath();
    ctx.ellipse(0, radius * 0.38, radius * 0.58, radius * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    const eyeR = radius * 0.24;
    ctx.fillStyle = '#FFFFFF';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-radius * 0.36, -radius * 0.12, eyeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(radius * 0.36, -radius * 0.12, eyeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(-radius * 0.32, -radius * 0.1, eyeR * 0.45, 0, Math.PI * 2);
    ctx.arc(radius * 0.32, -radius * 0.1, eyeR * 0.45, 0, Math.PI * 2);
    ctx.fill();

    // Furrowed V-brows
    ctx.strokeStyle = '#450A0A';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-radius * 0.65, -radius * 0.48);
    ctx.lineTo(-radius * 0.14, -radius * 0.24);
    ctx.moveTo(radius * 0.65, -radius * 0.48);
    ctx.lineTo(radius * 0.14, -radius * 0.24);
    ctx.stroke();

    // Grumpy frown
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, radius * 0.58, radius * 0.34, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else {
    // Happy
    ctx.fillStyle = hitFlash > 0 ? '#FFFFFF' : '#FBBF24';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Belly
    ctx.fillStyle = 'rgba(254, 243, 199, 0.7)';
    ctx.beginPath();
    ctx.ellipse(0, radius * 0.38, radius * 0.6, radius * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rosy cheeks
    ctx.fillStyle = 'rgba(251, 113, 133, 0.62)';
    ctx.beginPath();
    ctx.ellipse(-radius * 0.58, radius * 0.1, radius * 0.18, radius * 0.12, 0, 0, Math.PI * 2);
    ctx.ellipse(radius * 0.58, radius * 0.1, radius * 0.18, radius * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Happy curved eyes
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-radius * 0.36, -radius * 0.1, radius * 0.2, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(radius * 0.36, -radius * 0.1, radius * 0.2, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();

    // Big smile
    ctx.fillStyle = '#991B1B';
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, radius * 0.12, radius * 0.44, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.ellipse(0, radius * 0.42, radius * 0.2, radius * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Optional clean word label below target for classroom scaffolding
  if (showWordLabel) {
    const labelText = emotion.toUpperCase();
    ctx.font = '700 13px "Outfit", sans-serif';
    const textW = ctx.measureText(labelText).width;
    const padX = 10;
    const boxW = textW + padX * 2;
    const boxH = 22;
    const boxY = radius + 8;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-boxW / 2, boxY, boxW, boxH, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, 0, boxY + boxH / 2 + 0.5);
  }

  ctx.restore();
}
