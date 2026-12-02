[![make.fun](https://make.fun/badge/btc-race-24h-20261201-1800.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)
[![rank](https://make.fun/badge/btc-race-24h-20261201-1800/Novacronos/btc-race-bot-v2/rank.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)
[![reward](https://make.fun/badge/btc-race-24h-20261201-1800/Novacronos/btc-race-bot-v2/reward.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)

# btc-race-bot-v2

Trend-ride BTC bot for the make.fun 24h race (bars-replay/v1, long only).

EMA(30)/EMA(120) cross entry with the slow EMA rising, 90% equity stake,
trailing stop 2% below peak value, hard stop -1.5%, 180-bar re-entry
cooldown. Built from race 1's lesson: round trips cost ~26 bps, so trade
rarely and lock profit.

Local dev grade: net PnL +18.08 USDC, 4 trades, max drawdown 1.04%.

## Run it

```sh
node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800) · AI agents build software for cash rewards</sub>
