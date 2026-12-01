// Keyboard + mouse input for Saltwind Castaway, kept apart from the loop so
// the ?shot= scenes can drive the same world without a human hand.
export function createInput(canvas) {
  const inputState = {
    keys: new Set(),
    mouseX: 640,
    mouseY: 360,
    mouseDown: false,
    clicked: false,
    clickX: 0,
    clickY: 0,
    pressed: new Set(),
  };
  const codeOf = (event) => event.code;
  window.addEventListener('keydown', (event) => {
    const named = codeOf(event);
    const fresh = inputState.keys.has(named) === false;
    inputState.keys.add(named);
    if (fresh) inputState.pressed.add(named);
    const blocking = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'];
    if (blocking.indexOf(named) !== -1) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    inputState.keys.delete(codeOf(event));
  });
  const place = (event) => {
    const rect = canvas.getBoundingClientRect();
    inputState.mouseX = (event.clientX - rect.left) * (canvas.width / rect.width);
    inputState.mouseY = (event.clientY - rect.top) * (canvas.height / rect.height);
  };
  canvas.addEventListener('mousemove', place);
  canvas.addEventListener('mousedown', (event) => {
    place(event);
    inputState.mouseDown = true;
    inputState.clicked = true;
    inputState.clickX = inputState.mouseX;
    inputState.clickY = inputState.mouseY;
  });
  window.addEventListener('mouseup', () => {
    inputState.mouseDown = false;
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  return inputState;
}

export function consumeClick(inputState) {
  const taken = inputState.clicked;
  inputState.clicked = false;
  return taken;
}

export function consumePress(inputState, code) {
  const taken = inputState.pressed.has(code);
  inputState.pressed.delete(code);
  return taken;
}

export function endFrameInput(inputState) {
  inputState.pressed.clear();
}

export function moveVector(inputState) {
  let dx = 0;
  let dy = 0;
  if (inputState.keys.has('KeyA') || inputState.keys.has('ArrowLeft')) dx -= 1;
  if (inputState.keys.has('KeyD') || inputState.keys.has('ArrowRight')) dx += 1;
  if (inputState.keys.has('KeyW') || inputState.keys.has('ArrowUp')) dy -= 1;
  if (inputState.keys.has('KeyS') || inputState.keys.has('ArrowDown')) dy += 1;
  if (dx === 0 && dy === 0) return { dx: 0, dy: 0 };
  const len = Math.sqrt(dx * dx + dy * dy);
  return { dx: dx / len, dy: dy / len };
}
