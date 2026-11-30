// Cargo is the money. Cacao is heavy and pays fat at the far ports; powder
// is light and feeds the guns. Every buy and sell is written into the ledger
// so the debrief tally is built from real trades, never invented numbers.
import { CARGO, SHIP } from './config.js';
import { cargoWeight } from './ballast.js';

export function cargoCount(state) {
  return state.cargo.cacao + state.cargo.powder;
}

export function buyCacao(state, port, n) {
  const cost = port.cacaoBuy * n;
  if (state.gold < cost) return { ok: false, why: 'Not enough gold' };
  if (cargoWeight(state) + n * CARGO.cacao.weight > SHIP.maxCargoWeight) {
    return { ok: false, why: 'Too heavy — dump cargo first' };
  }
  state.gold -= cost;
  state.cargo.cacao += n;
  state.ledger.push({ kind: 'buy', text: 'Bought ' + n + ' cacao at ' + port.name, gold: -cost });
  return { ok: true };
}

export function buyPowder(state, port, n) {
  const cost = port.powderBuy * n;
  if (state.gold < cost) return { ok: false, why: 'Not enough gold' };
  if (cargoWeight(state) + n * CARGO.powder.weight > SHIP.maxCargoWeight) {
    return { ok: false, why: 'Too heavy — dump cargo first' };
  }
  state.gold -= cost;
  state.cargo.powder += n;
  state.ledger.push({ kind: 'buy', text: 'Bought ' + n + ' powder at ' + port.name, gold: -cost });
  return { ok: true };
}

export function sellAllCacao(state, port) {
  const n = state.cargo.cacao;
  if (n === 0) return { ok: false, why: 'Hold is empty' };
  const got = port.cacaoSell * n;
  state.gold += got;
  state.cargo.cacao = 0;
  state.profit += got;
  state.ledger.push({ kind: 'sell', text: 'Sold ' + n + ' cacao at ' + port.name, gold: got });
  return { ok: true, gold: got };
}

export function cacaoTradeLine(port) {
  return 'Buy ' + port.cacaoBuy + 'g · sell ' + port.cacaoSell + 'g / crate (' + CARGO.cacao.weight + 't)';
}

export function powderTradeLine(port) {
  return 'Buy ' + port.powderBuy + 'g / keg (' + CARGO.powder.weight + 't) — feeds the guns';
}
