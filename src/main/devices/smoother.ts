// Rolling average of trainer readings for display. Recorded samples stay raw.
import { TrainerReading } from './types';

const KEEP_MS = 10_000;

export class TrainerSmoother {
  private readings: TrainerReading[] = [];

  /** Feed the latest reading as often as you like: repeats of the same message are ignored. */
  add(r: TrainerReading | null) {
    if (!r) return;
    const last = this.readings[this.readings.length - 1];
    if (last && r.at <= last.at) return;
    this.readings.push(r);
    const cutoff = r.at - KEEP_MS;
    while (this.readings.length && this.readings[0].at < cutoff) this.readings.shift();
  }

  /** Mean power and cadence over the last windowS seconds, or the latest reading when the window is 0 or empty. */
  value(now: number, windowS: number): { power: number; cadence: number } | null {
    const latest = this.readings[this.readings.length - 1];
    if (!latest) return null;
    const recent = windowS > 0 ? this.readings.filter((r) => r.at > now - windowS * 1000) : [];
    if (recent.length === 0) return { power: latest.power, cadence: latest.cadence };
    let p = 0;
    let c = 0;
    for (const r of recent) {
      p += r.power;
      c += r.cadence;
    }
    return { power: Math.round(p / recent.length), cadence: Math.round(c / recent.length) };
  }

  clear() {
    this.readings = [];
  }
}
