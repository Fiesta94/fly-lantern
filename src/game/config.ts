// Logical world size. The renderer scales this to fit any screen.
export const W = 400;
export const H = 700;

// The firefly circles a lantern along a flat ellipse (a ring seen at an angle).
export const ORBIT_A = 125; // ring half-width
export const ORBIT_B = 34; // ring half-height
export const ORBIT_DY = 34; // ring sits this far below the lantern's center

// Lantern sizes by role (the lantern you are on is drawn big and close; the rest smaller and farther).
export const HELD_SCALE = 2;
export const NEXT_SCALE = 1;
export const FAR_SCALE = 0.8;

export const MAX_FLIGHT = 120; // frames of glow the firefly has once released (~2 seconds)
export const HIT_RX = 50; // touch area of the next lantern (ellipse half-width)
export const HIT_RY = 44; // touch area of the next lantern (ellipse half-height)
export const PERFECT_MISS = 9; // path passes this close to the center = "perfect"
export const CAM_HOLD_Y = 500; // where (in world px from the top) the current lantern sits
