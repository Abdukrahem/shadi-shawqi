import {itemRole, matchesCraving, dishFamily} from './menuRoles.js';
export {matchesCraving} from './menuRoles.js';

export function distance(a, b) {
  const rad = x => x * Math.PI / 180;
  const dLat = rad(b[0] - a[0]), dLon = rad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function matchDishes(dishes, filters = {}, restaurants = {}, branches = []) {
  const {restaurant = '', category = '', query = '', budget = '', branch = '', cravings = [], preferences = [], location = null} = filters;
  return dishes.filter(d =>
    (!restaurant || d.restaurantId === restaurant) &&
    (!category || d.category === category) &&
    (!branch || d.branchIds?.includes(branch)) &&
    (budget === '' || (d.originalPriceAED !== null && d.originalPriceAED <= Number(budget))) &&
    (!query || `${d.name} ${d.description} ${restaurants[d.restaurantId]?.name || ''}`.toLowerCase().includes(query.toLowerCase()))
  ).map(d => {
    const hits = cravings.filter(c => matchesCraving(d, c));
    const prefs = preferences.filter(p => d.tags.includes(p));
    const eligible = branches.filter(b => b.coordinates && d.branchIds?.includes(b.id));
    const km = location && eligible.length ? Math.min(...eligible.map(b => distance(location, b.coordinates))) : null;
    const categoryLabel=d.category.toLowerCase().replace(/\s*\([^)]*\)/g,'').replace(/\b\d+\s*(pieces|pcs)\b/gi,'').replace(/\s+/g,' ').trim();
    const intro=categoryLabel[0].toUpperCase()+categoryLabel.slice(1);
    const cravingLabel=hits.join(' or ').toLowerCase().replace('juices','juice');
    let reason=hits.length?`${intro} for your ${cravingLabel} craving.`:`${intro} from ${restaurants[d.restaurantId]?.name||d.restaurantId}.`;
    if(prefs.length)reason=`${intro}, matching ${prefs.join(' and ')}.`;
    else if(!hits.length&&budget!=='')reason=`${intro} within your AED ${budget} budget.`;
    return {...d, role: itemRole(d), score: hits.length * 3 + prefs.length, distance: km, reason};
  }).sort((a, b) => b.score - a.score || (a.distance ?? Infinity) - (b.distance ?? Infinity) || a.name.localeCompare(b.name));
}

// Guided results are distinct from the complete catalogue. Explicit price and branch
// constraints are applied above; no-match results never borrow items from another role.
export function findMatches(dishes, filters = {}, restaurants = {}, branches = []) {
  const cravings = filters.cravings || [];
  const eligible = matchDishes(dishes, filters, restaurants, branches).filter(d =>
    cravings.length ? cravings.some(c => matchesCraving(d, c)) : d.role === 'meal'
  );
  // Stable variety within an equal preference score: rotate kitchens and categories.
  // A nearby location keeps distance as the tie-breaker, as in normal matching.
  if (filters.location) return eligible;
  const output = [], remaining = [...eligible], kitchenCount = new Map(), categoryCount = new Map();
  while (remaining.length) {
    const topScore = remaining[0].score;
    let best = 0, penalty = Infinity;
    for (let i = 0; i < remaining.length && remaining[i].score === topScore; i++) {
      const d = remaining[i];
      const count = (kitchenCount.get(d.restaurantId) || 0) * 3 + (categoryCount.get(dishFamily(d)) || 0) * 5;
      if (count < penalty) { penalty = count; best = i; }
    }
    const [d] = remaining.splice(best, 1);
    output.push(d);
    kitchenCount.set(d.restaurantId, (kitchenCount.get(d.restaurantId) || 0) + 1);
    categoryCount.set(dishFamily(d), (categoryCount.get(dishFamily(d)) || 0) + 1);
  }
  return output;
}
