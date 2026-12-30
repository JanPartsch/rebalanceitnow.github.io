(function (global) {
  'use strict';

  // Amounts below half a cent are treated as zero.
  const CENT_TOLERANCE = 0.005;
  const WEIGHT_TOLERANCE = 0.005;
  const MAX_ITERATIONS = 100;

  function sum(list, pick) {
    return list.reduce((total, item) => total + pick(item), 0);
  }

  function mergeRows(rows, field, issues) {
    const entries = new Map();
    let unnamed = 0;

    rows.forEach((row) => {
      const name = String(row.name || '').trim();
      const amount = Number(row[field]) || 0;

      if (!name) {
        if (amount) unnamed++;
        return;
      }

      const key = name.toLocaleLowerCase();
      if (entries.has(key)) {
        entries.get(key).amount += amount;
        issues.push({ level: 'warning', key: 'notice.duplicate', params: { name } });
      } else {
        entries.set(key, { name, amount });
      }
    });

    return { entries, unnamed };
  }

  function orderFee(amount, settings) {
    if (!amount) return 0;
    return settings.fixedFee + Math.abs(amount) * settings.percentFee / 100;
  }

  function totalFees(assets, settings) {
    return sum(assets, (asset) => orderFee(asset.trade, settings));
  }

  // Distributes the investable amount across all assets that are not frozen.
  // Orders smaller than the minimum order size freeze the asset at its current value.
  function allocate(assets, investable, frozen, minTrade) {
    for (;;) {
      const free = assets.filter((asset) => !frozen.has(asset));
      const reserved = sum(assets, (asset) => (frozen.has(asset) ? asset.current : 0));
      const available = investable - reserved;
      const freeWeight = sum(free, (asset) => asset.weight);

      if (available < 0 && frozen.size) {
        frozen.clear();
        minTrade = 0;
        continue;
      }

      assets.forEach((asset) => {
        if (frozen.has(asset)) {
          asset.trade = 0;
          return;
        }
        const target = freeWeight > 0 ? available * asset.weight / freeWeight : 0;
        const trade = target - asset.current;
        asset.trade = Math.abs(trade) < CENT_TOLERANCE ? 0 : trade;
      });

      const tooSmall = free.filter((asset) => asset.trade && Math.abs(asset.trade) < minTrade);
      if (!tooSmall.length) return freeWeight > 0 ? 0 : available;
      tooSmall.forEach((asset) => frozen.add(asset));
    }
  }

  function rebalanceFull(assets, settings, issues) {
    const currentTotal = sum(assets, (asset) => asset.current);
    const frozen = new Set();
    let fees = 0;
    let cash = 0;

    for (let i = 0; i < MAX_ITERATIONS; i++) {
      const investable = currentTotal + settings.cashFlow - fees;
      if (investable < 0) {
        issues.push({ level: 'error', key: 'notice.exceeds' });
        return null;
      }

      cash = allocate(assets, investable, frozen, settings.minTrade);
      const nextFees = totalFees(assets, settings);
      if (Math.abs(nextFees - fees) < 1e-9) break;
      fees = nextFees;
    }

    // A withdrawal can force sales below the minimum order size, see allocate().
    if (assets.some((asset) => asset.trade && Math.abs(asset.trade) < settings.minTrade)) {
      issues.push({ level: 'info', key: 'notice.minTradeIgnored' });
    }

    return cash;
  }

  // Raises the most underweight assets to a common level (value / target weight)
  // until the budget is spent.
  function fillUp(assets, budget) {
    const sorted = assets.slice().sort((a, b) => a.current / a.weight - b.current / b.weight);
    let weightSum = 0;
    let valueSum = 0;
    let level = 0;

    for (let i = 0; i < sorted.length; i++) {
      weightSum += sorted[i].weight;
      valueSum += sorted[i].current;
      level = (budget + valueSum) / weightSum;
      const next = sorted[i + 1];
      if (!next || level <= next.current / next.weight) break;
    }

    assets.forEach((asset) => {
      asset.trade = Math.max(0, asset.weight * level - asset.current);
    });
  }

  function rebalanceBuyOnly(assets, settings, issues) {
    const deposit = settings.cashFlow;
    const rate = settings.percentFee / 100;

    if (deposit < 0) {
      issues.push({ level: 'error', key: 'notice.buyWithdrawal' });
      return null;
    }
    if (deposit === 0) {
      issues.push({ level: 'info', key: 'notice.buyNoDeposit' });
      return 0;
    }

    let candidates = assets.filter((asset) => asset.weight > 0);

    while (candidates.length) {
      // With n orders the fees are n * fixed + rate * (deposit - fees).
      const fees = (candidates.length * settings.fixedFee + rate * deposit) / (1 + rate);
      const budget = deposit - fees;

      assets.forEach((asset) => { asset.trade = 0; });

      if (budget <= 0) {
        candidates.sort((a, b) => a.current / a.weight - b.current / b.weight);
        candidates.pop();
        continue;
      }

      fillUp(candidates, budget);
      const minimum = Math.max(settings.minTrade, CENT_TOLERANCE);
      const dropped = candidates.filter((asset) => asset.trade < minimum);
      if (!dropped.length) return 0;
      candidates = candidates.filter((asset) => !dropped.includes(asset));
    }

    assets.forEach((asset) => { asset.trade = 0; });
    return deposit;
  }

  function compute(input) {
    const issues = [];
    const settings = input.settings;
    const holdings = mergeRows(input.holdings, 'value', issues);
    const targets = mergeRows(input.targets, 'weight', issues);
    const unnamed = holdings.unnamed + targets.unnamed;

    if (unnamed) issues.push({ level: 'warning', key: 'notice.unnamed', params: { n: unnamed } });

    const keys = new Set([...holdings.entries.keys(), ...targets.entries.keys()]);
    const assets = Array.from(keys, (key) => {
      const holding = holdings.entries.get(key);
      const target = targets.entries.get(key);
      return {
        name: (holding || target).name,
        current: holding ? holding.amount : 0,
        weight: target ? target.amount / 100 : 0,
        trade: 0,
        fee: 0,
        after: 0,
        currentShare: 0,
        afterShare: 0,
        targetValue: 0
      };
    });

    const currentTotal = sum(assets, (asset) => asset.current);
    const weightSum = sum(Array.from(targets.entries.values()), (entry) => entry.amount);
    const result = {
      ok: false,
      issues,
      assets,
      totals: {
        current: currentTotal,
        cashFlow: settings.cashFlow,
        fees: 0,
        after: 0,
        cash: 0,
        volume: 0,
        orders: 0,
        weightSum
      },
      maxDeviationBefore: 0,
      maxDeviationAfter: 0
    };

    if (!targets.entries.size || (currentTotal <= 0 && settings.cashFlow <= 0)) {
      issues.unshift({ level: 'info', key: 'notice.empty' });
      return result;
    }
    if (Math.abs(weightSum - 100) > WEIGHT_TOLERANCE) {
      issues.unshift({ level: 'error', key: 'notice.weights', params: { sum: weightSum } });
      return result;
    }

    const cash = settings.mode === 'buy'
      ? rebalanceBuyOnly(assets, settings, issues)
      : rebalanceFull(assets, settings, issues);
    if (cash === null) return result;

    assets.forEach((asset) => {
      asset.fee = orderFee(asset.trade, settings);
      asset.after = asset.current + asset.trade;
    });

    const totals = result.totals;
    totals.fees = sum(assets, (asset) => asset.fee);
    totals.volume = sum(assets, (asset) => Math.abs(asset.trade));
    totals.orders = assets.filter((asset) => asset.trade).length;
    totals.cash = cash > CENT_TOLERANCE ? cash : 0;
    totals.after = sum(assets, (asset) => asset.after) + totals.cash;

    assets.forEach((asset) => {
      asset.currentShare = currentTotal > 0 ? asset.current / currentTotal : 0;
      asset.afterShare = totals.after > 0 ? asset.after / totals.after : 0;
      asset.targetValue = asset.weight * totals.after;
    });

    if (currentTotal > 0) {
      result.maxDeviationBefore = Math.max(...assets.map((asset) => Math.abs(asset.currentShare - asset.weight)));
    }
    result.maxDeviationAfter = Math.max(...assets.map((asset) => Math.abs(asset.afterShare - asset.weight)));

    if (totals.cash) issues.push({ level: 'info', key: 'notice.residual', params: { amount: totals.cash } });

    result.ok = true;
    return result;
  }

  global.Rebalance = { compute };
})(window);
