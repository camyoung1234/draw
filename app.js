const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

// UI Elements
const drawModeBtn = document.getElementById('drawModeBtn');
const panModeBtn = document.getElementById('panModeBtn');
const clearBtn = document.getElementById('clearBtn');
const colorPicker = document.getElementById('colorPicker');
const lineWidthPicker = document.getElementById('lineWidthPicker');

// State
let mode = 'draw'; // 'draw' or 'pan'
let isPointerDown = false;

// Infinite Canvas State
let scale = 1;
let offsetX = 0;
let offsetY = 0;

// Drawing State
let lines = [];
let currentLine = null;

// Touch/Pinch Zoom State
let lastPinchDistance = null;
let lastPanPoint = null;

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  draw();
}

window.addEventListener('resize', resize);
resize();

// UI Event Listeners
drawModeBtn.addEventListener('click', () => {
  mode = 'draw';
  drawModeBtn.classList.add('active');
  panModeBtn.classList.remove('active');
});

panModeBtn.addEventListener('click', () => {
  mode = 'pan';
  panModeBtn.classList.add('active');
  drawModeBtn.classList.remove('active');
});

clearBtn.addEventListener('click', () => {
  lines = [];
  offsetX = 0;
  offsetY = 0;
  scale = 1;
  draw();
});

// Helper to get screen to world coordinates
function getPoint(e) {
  const rect = canvas.getBoundingClientRect();
  let clientX = e.clientX;
  let clientY = e.clientY;

  if (e.touches && e.touches.length > 0) {
    clientX = e.touches[0].clientX;
    clientY = e.touches[0].clientY;
  }

  const screenX = clientX - rect.left;
  const screenY = clientY - rect.top;

  return {
    x: (screenX - offsetX) / scale,
    y: (screenY - offsetY) / scale,
    screenX,
    screenY
  };
}

function getPinchDistance(touches) {
  const dx = touches[0].clientX - touches[1].clientX;
  const dy = touches[0].clientY - touches[1].clientY;
  return Math.sqrt(dx * dx + dy * dy);
}

function getPinchCenter(touches) {
  return {
    x: (touches[0].clientX + touches[1].clientX) / 2,
    y: (touches[0].clientY + touches[1].clientY) / 2
  };
}

function handlePointerDown(e) {
  if (e.touches && e.touches.length === 2) {
    // Pinch to zoom started
    lastPinchDistance = getPinchDistance(e.touches);
    return;
  }

  isPointerDown = true;
  const pt = getPoint(e);

  if (mode === 'draw') {
    currentLine = {
      color: colorPicker.value,
      width: lineWidthPicker.value,
      points: [{x: pt.x, y: pt.y}]
    };
    lines.push(currentLine);
  } else if (mode === 'pan') {
    lastPanPoint = { x: pt.screenX, y: pt.screenY };
  }
}

function handlePointerMove(e) {
  if (e.touches && e.touches.length === 2) {
    // Handling pinch zoom
    e.preventDefault();
    const currentDistance = getPinchDistance(e.touches);
    if (lastPinchDistance !== null) {
      const zoomFactor = currentDistance / lastPinchDistance;
      const center = getPinchCenter(e.touches);

      const newScale = Math.min(Math.max(0.1, scale * zoomFactor), 10);
      const zoomRatio = newScale / scale;

      offsetX = center.x - (center.x - offsetX) * zoomRatio;
      offsetY = center.y - (center.y - offsetY) * zoomRatio;
      scale = newScale;
      draw();
    }
    lastPinchDistance = currentDistance;
    return;
  }

  if (!isPointerDown) return;
  e.preventDefault();

  const pt = getPoint(e);

  if (mode === 'draw' && currentLine) {
    currentLine.points.push({x: pt.x, y: pt.y});
    draw();
  } else if (mode === 'pan' && lastPanPoint) {
    const dx = pt.screenX - lastPanPoint.x;
    const dy = pt.screenY - lastPanPoint.y;
    offsetX += dx;
    offsetY += dy;
    lastPanPoint = { x: pt.screenX, y: pt.screenY };
    draw();
  }
}

function handlePointerUp() {
  isPointerDown = false;
  currentLine = null;
  lastPinchDistance = null;
  lastPanPoint = null;
}

// Mouse Events
canvas.addEventListener('mousedown', handlePointerDown);
canvas.addEventListener('mousemove', handlePointerMove);
window.addEventListener('mouseup', handlePointerUp);

// Touch Events
canvas.addEventListener('touchstart', handlePointerDown, { passive: false });
canvas.addEventListener('touchmove', handlePointerMove, { passive: false });
window.addEventListener('touchend', handlePointerUp);
window.addEventListener('touchcancel', handlePointerUp);

// Wheel for zoom / pan
canvas.addEventListener('wheel', (e) => {
  e.preventDefault();

  if (e.ctrlKey) {
    // Zoom
    const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
    const newScale = Math.min(Math.max(0.1, scale * zoomFactor), 10);
    const zoomRatio = newScale / scale;

    offsetX = e.clientX - (e.clientX - offsetX) * zoomRatio;
    offsetY = e.clientY - (e.clientY - offsetY) * zoomRatio;
    scale = newScale;
  } else {
    // Pan
    offsetX -= e.deltaX;
    offsetY -= e.deltaY;
  }

  draw();
}, { passive: false });

function draw() {
  // Clear the screen
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Fill background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.restore();

  // Apply transform for infinite canvas
  ctx.save();
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  // Draw lines
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  lines.forEach(line => {
    if (line.points.length === 0) return;

    ctx.beginPath();
    ctx.moveTo(line.points[0].x, line.points[0].y);
    for (let i = 1; i < line.points.length; i++) {
      ctx.lineTo(line.points[i].x, line.points[i].y);
    }
    ctx.strokeStyle = line.color;
    ctx.lineWidth = line.width;
    ctx.stroke();
  });

  ctx.restore();
}
