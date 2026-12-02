// BTC 24h race bot v2: trend ride with trailing profit lock, long only.
//
// Lessons from race 1 (dev +$6.15, race -$7.13) and this dev window's
// baselines (buy-and-hold +$25.26, 1-trade momentum +$29.67, churners
// -$14..-$107): a round trip pays ~26 bps, so the bot trades rarely and
// rides one direction. Entry: EMA(20) crosses above EMA(60) on closes with
// the slow EMA rising. Stake 90% of equity (impact stays small at this
// pool depth). Exit: trailing stop 1.2% below the position's peak value
// (locks profit), hard stop -1.5% of cost, or EMA cross back down.
// Deterministic: float64 EMA on + - * / only, no clock, no randomness.

import { runBars, type BuyInput, type SellInput } from './vendor/makefun-bars.ts';

const FAST = 30;
const SLOW = 120;
const STAKE_BPS = 9000n; // 90% of equity per buy
const STOP_NUM = 985n; // hard stop: sell at <= 98.5% of cost
const STOP_DEN = 1000n;
const TRAIL_NUM = 980n; // trailing: sell at <= 98.0% of peak value
const TRAIL_DEN = 1000n;
const COOLDOWN_BARS = 180; // bars to wait after an exit before re-entry
const MAX_SLIPPAGE_BPS = 100;

interface Ema { span: number; value: number | null }
function step(e: Ema, close: number): void {
  e.value = e.value === null ? close : e.value + (2 / (e.span + 1)) * (close - e.value);
}

const fast: Ema = { span: FAST, value: null };
const slow: Ema = { span: SLOW, value: null };
let barsSeen = 0;
let prevGap: number | null = null;
let prevSlow: number | null = null;
let peakValue: bigint | null = null;
let lastExitBar = -1000000;

await runBars({
  onBatch(state, batch) {
    const orders: (BuyInput | SellInput)[] = [];
    for (const bar of batch.bars) {
      const close = Number(bar.c);
      step(fast, close);
      step(slow, close);
      barsSeen++;
    }
    if (state.warmingUp || fast.value === null || slow.value === null) return orders;
    const gap = fast.value - slow.value;
    const held = state.positions.get('CBBTC');

    if (held !== undefined) {
      const value = state.value('CBBTC', held.qty);
      if (peakValue === null || value > peakValue) peakValue = value;
      const stopped = value * STOP_DEN <= held.cost * STOP_NUM;
      const trailed = peakValue !== null && value * TRAIL_DEN <= peakValue * TRAIL_NUM;
      const crossedDown = prevGap !== null && prevGap >= 0 && gap < 0;
      if (stopped || trailed || crossedDown) {
        orders.push({ side: 'sell', symbol: 'CBBTC', qty: held.qty, max_slippage_bps: MAX_SLIPPAGE_BPS });
        peakValue = null;
        lastExitBar = barsSeen;
      }
    } else if (
      barsSeen >= SLOW &&
      barsSeen - lastExitBar >= COOLDOWN_BARS &&
      prevGap !== null && prevGap <= 0 && gap > 0 &&
      prevSlow !== null && slow.value > prevSlow
    ) {
      const { fees, caps } = state.hello;
      let stake = (state.equity * STAKE_BPS) / 10000n;
      const byWeight = (state.equity * BigInt(caps.max_weight_bps)) / 10000n;
      if (stake > byWeight) stake = byWeight;
      if (stake > state.cash) stake = state.cash;
      if (stake >= BigInt(fees.min_notional_quote_units)) {
        orders.push({ side: 'buy', symbol: 'CBBTC', notional_quote_units: stake, max_slippage_bps: MAX_SLIPPAGE_BPS });
      }
    }
    prevGap = gap;
    prevSlow = slow.value;
    return orders;
  },
});
