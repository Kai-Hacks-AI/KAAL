// engineering/F258: the composition hands the observed Cases to the judge it is given and returns the judge's answer unchanged.
// The judge is injected (Engineering imports no Controls code). With no judge handed over it blocks: nothing is judged by default.
import { observe } from './observe.mjs';

export function compose(report, { baseline, previous, judgeRedRatchet } = {}) {
  if (typeof judgeRedRatchet !== 'function') return { verdict: 'UNKNOWN', blocked: true, reason: 'no-judge' };
  const { complete, observed } = observe(report);
  return judgeRedRatchet({ complete, observed, baseline, previous });
}
