// SLICE STAGE - the tab on a share picture (feature: slice-stage): the same word and colours as the tab on the screen, drawn on the canvas.
// stage: { word, stage } (the picture's own copy of Slice Stage); right: where the tab's right edge goes; y: its top. font: the picture's mono font.

const FILL = { refined: null, building: '#1d6fa5', built: '#1a8f4a', partlyBuilt: '#b45f06', verified: '#1a8f4a', needsLook: '#c0392b' };

export function drawStageTab(ctx, stage, right, y, t, font) {
  if (!stage) return;
  ctx.save();
  ctx.font = `700 11px ${font}`;
  ctx.letterSpacing = '1px';
  const label = stage.word.toUpperCase();
  const w = Math.ceil(ctx.measureText(label).width) + 16, h = 18;
  const x = right - w;
  const solid = stage.stage in FILL;
  const fill = stage.stage === 'refined' ? t.text : FILL[stage.stage];
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 5); ctx.quadraticCurveTo(x, y, x + 5, y); ctx.lineTo(x + w - 5, y); ctx.quadraticCurveTo(x + w, y, x + w, y + 5); ctx.lineTo(x + w, y + h); ctx.closePath();
  if (solid) { ctx.fillStyle = fill; ctx.fill(); } else { ctx.setLineDash([3, 2]); ctx.strokeStyle = t.muted; ctx.lineWidth = 1; ctx.stroke(); }
  ctx.fillStyle = solid ? (stage.stage === 'refined' ? t.bg || '#fffaf0' : '#fff') : t.muted;
  ctx.textBaseline = 'top';
  ctx.fillText(label, x + 8, y + 4);
  ctx.restore();
}
