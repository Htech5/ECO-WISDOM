export const villageDpr: [number, number] = [1, 1.5];

// Measure only frames with camera movement. Idle animation intentionally runs at a lower rate.
export function createMotionResolution() {
  let lastMovement = -Infinity;
  let sampleStart = 0;
  let sampleFrames = 0;
  let reduced = false;

  return (time: number, moved: boolean) => {
    if (!moved) {
      sampleFrames = 0;
      if (time - lastMovement >= 200) reduced = false;
    } else {
      if (time - lastMovement > 200) sampleFrames = 0;
      if (sampleFrames === 0) sampleStart = time;
      lastMovement = time;
      // Six intervals slower than 50 FPS on average. Hold the lower resolution
      // until the camera settles so resizing doesn't oscillate during a drag.
      if (++sampleFrames === 7) {
        if (time - sampleStart > 120) reduced = true;
        sampleFrames = 0;
      }
    }
    return reduced ? 0.8 : 1;
  };
}
