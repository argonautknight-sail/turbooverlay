import { describe, expect, it } from 'vitest';
import { TrainerSmoother } from '../src/main/devices/smoother';

const r = (at: number, power: number, cadence = 90) => ({ at, power, cadence });

describe('TrainerSmoother', () => {
  it('returns null before any reading', () => {
    expect(new TrainerSmoother().value(0, 3)).toBeNull();
  });

  it('averages readings inside the window', () => {
    const s = new TrainerSmoother();
    [r(0, 400), r(1000, 180, 80), r(1500, 220, 100), r(2000, 200, 90)].forEach((x) => s.add(x));
    // The 400 W reading at t=0 is outside a 2 s window ending at 2000.
    expect(s.value(2000, 2)).toEqual({ power: 200, cadence: 90 });
    expect(s.value(2000, 3)).toEqual({ power: 250, cadence: 90 });
  });

  it('ignores the same message fed twice', () => {
    const s = new TrainerSmoother();
    const a = r(1000, 100);
    s.add(a);
    s.add(a);
    s.add(r(1250, 200));
    expect(s.value(1250, 3)?.power).toBe(150);
  });

  it('shows the latest reading when smoothing is off or the window is empty', () => {
    const s = new TrainerSmoother();
    s.add(r(0, 100));
    s.add(r(250, 300));
    expect(s.value(250, 0)?.power).toBe(300);
    expect(s.value(5000, 3)?.power).toBe(300);
  });

  it('starts again after clear', () => {
    const s = new TrainerSmoother();
    s.add(r(0, 100));
    s.clear();
    expect(s.value(0, 3)).toBeNull();
    s.add(r(0, 50));
    expect(s.value(0, 3)?.power).toBe(50);
  });
});
