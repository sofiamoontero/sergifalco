export function watchMenuScroll(view, isProjectOpen, setMoving) {
  const awayFromMenu = event => !event.target?.closest?.(".menu");
  let idleTimer;
  let previousTouchY;

  function stopMoving() {
    view.clearTimeout(idleTimer);
    idleTimer = undefined;
    setMoving(false);
  }

  function registerMovement(event) {
    if (!awayFromMenu(event)) return;
    setMoving(true);
    view.clearTimeout(idleTimer);
    idleTimer = view.setTimeout(stopMoving, 240);
  }

  function wheel(event) {
    if (isProjectOpen() && !event.ctrlKey && event.deltaY) registerMovement(event);
  }

  function touchStart(event) {
    previousTouchY = event.touches[0]?.clientY;
  }

  function touchMove(event) {
    const nextY = event.touches[0]?.clientY;
    if (isProjectOpen() && previousTouchY !== undefined && nextY !== undefined && Math.abs(nextY - previousTouchY) >= 2) {
      registerMovement(event);
    }
    previousTouchY = nextY;
  }

  const handlers = { scroll: registerMovement, wheel, touchstart: touchStart, touchmove: touchMove };
  const options = { capture: true, passive: true };
  for (const [type, handler] of Object.entries(handlers)) view.addEventListener(type, handler, options);

  return () => {
    for (const [type, handler] of Object.entries(handlers)) view.removeEventListener(type, handler, options);
    stopMoving();
  };
}
