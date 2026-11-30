// Crew are hands on deck. More hands means the guns reload faster and the
// ship answers the helm quicker — but every hand draws wages at the end of
// the voyage, and the tally charges them honestly.
import { CREW } from './config.js';

export function reloadSeconds(state) {
  const t = CREW.reloadBase - state.crew * CREW.reloadPerHand;
  return Math.max(CREW.reloadFloor, t);
}

export function hireCrew(state, port, batches) {
  const hands = batches * CREW.hireBatch;
  const cost = batches * CREW.hireBatch * 10 + port.crewWage;
  if (state.gold < cost) return { ok: false, why: 'Not enough gold' };
  state.gold -= cost;
  state.crew += hands;
  state.ledger.push({ kind: 'hire', text: 'Hired ' + hands + ' hands at ' + port.name, gold: -cost });
  return { ok: true, hands };
}

export function wageBill(state) {
  return state.crew * CREW.wagePerHand;
}

export function payWages(state) {
  const bill = wageBill(state);
  state.gold -= bill;
  state.ledger.push({ kind: 'wages', text: 'Crew wages — ' + state.crew + ' hands', gold: -bill });
  return bill;
}
