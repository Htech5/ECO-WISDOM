import test from "node:test";
import assert from "node:assert/strict";
import { createMotionResolution } from "../lib/motionResolution.ts";

test("Idle frames and smooth camera moves stay at full resolution", () => {
  const scale = createMotionResolution();
  for (let i = 0; i < 30; i++) assert.equal(scale(i * 66, false), 1);
  for (let i = 0; i < 60; i++) assert.equal(scale(2000 + i * 16.67, true), 1);
});

test("Sustained slow movement lowers resolution once and settling restores it", () => {
  const scale = createMotionResolution();
  for (let i = 0; i < 6; i++) assert.equal(scale(i * 25, true), 1);
  assert.equal(scale(150, true), 0.8);
  for (let i = 1; i <= 10; i++) assert.equal(scale(150 + i * 14, true), 0.8);
  assert.equal(scale(489, false), 0.8);
  assert.equal(scale(490, false), 1);
});

test("Separate short zoom gestures do not accumulate as a slow drag", () => {
  const scale = createMotionResolution();
  for (let i = 0; i < 12; i++) {
    assert.equal(scale(i * 300, true), 1);
    assert.equal(scale(i * 300 + 50, false), 1);
  }
});
