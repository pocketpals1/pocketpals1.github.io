// Every shop and the wardrobe use this so things always go from cheap to expensive
// and the things you can't get yet sit at the very end.
// priceOf(id) gives the price, lockedOf(id) is true when you can't get it yet.
// Same price keeps the order the list already had

function shopOrder(ids, priceOf, lockedOf = () => false) {
  return ids
    .map((id, i) => ({ id, i, locked: lockedOf(id) ? 1 : 0, price: Number(priceOf(id)) || 0 }))
    .sort((a, b) => a.locked - b.locked || a.price - b.price || a.i - b.i)
    .map(x => x.id);
}
