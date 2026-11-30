// Conservative roles derived from the supplied menu category and dish label.
// An unknown role stays browsable but is never used to fill a meal suggestion.
export function itemRole(dish) {
  const category = dish.category.toLowerCase();
  const name = dish.name.toLowerCase();
  const description = (dish.description || '').toLowerCase();
  if (/\bsauce\b|^spicy garlic$/.test(name)) return 'sauce';
  if (/^(cream|honey|nuts)$/.test(name) || /^extra\s/.test(name)) return 'addon';
  if (/^(mineral |sparkling |fiji )?water\b|\b(cola|sprite|fanta|ginger ale|red bull)\b/.test(name)) return 'drink';
  if (/fruit platter|fruit salad|crepe|pancake|waffle|^desserts?$/.test(category)) return 'dessert';
  if (/acai & smoothies/.test(category)) return /bowl/.test(name) ? 'dessert' : 'drink';
  if (category === 'sweet') return /cream|choco|lotus|nutella|pistachio|bomb|mania/.test(name) ? 'dessert' : 'unknown';
  if (/juice|milkshake|mojito|drinks/.test(category)) return 'drink';
  if (category === 'flamingo') {
    if (/milkshake|smoothie|drink|juice/.test(description)) return 'drink';
    if (/ice cream|dessert/.test(description)) return 'dessert';
    return 'unknown';
  }
  if (/^(soups?|appetizers?)$|hot and cold mezze|salads & appetizers/.test(category)) return 'side';
  if (/side dishes|jaj makeena sauces|rice afghani/.test(category)) return 'side';
  if (/^steamed rice$/.test(name)) return 'side';
  if (/ramen|sushi|hosomaki|hoso maki|sashimi|nigiri|stir fry noodles|yakisoba|main course|^mains$|^meals$|sandwich|shawarma plates|sharing boxes|broasted|^jaj makeena$|mini bites|steamed & thai fried rice/.test(category)) return 'meal';
  if (/^salads?$/.test(category)) return /grilled chicken/.test(name) ? 'meal' : 'side';
  return 'unknown';
}

export function matchesCraving(dish, craving) {
  const role = itemRole(dish);
  const category = dish.category.toLowerCase();
  const text = `${dish.name} ${dish.description || ''}`.toLowerCase();
  if (craving === 'Desserts') return role === 'dessert';
  if (craving === 'Juices') return role === 'drink' && /juice|smoothie|milkshake/.test(`${category} ${text}`);
  if (role !== 'meal') return false;
  if (craving === 'Sushi') return /sushi|hosomaki|hoso maki|sashimi|nigiri/.test(category);
  if (craving === 'Ramen') return /ramen/.test(category);
  if (craving === 'Chicken') return /\bchicken\b/.test(text) || /broasted/.test(category);
  if (craving === 'Shawarma') return /shawarma/.test(text) || /shawarma/.test(category);
  return false;
}

// Only values explicitly supported by a dish's source-derived tags are offered.
export function preferenceGroups(dishes, cravings) {
  const candidates = dishes.filter(d => cravings.length ? cravings.some(c => matchesCraving(d, c)) : itemRole(d) === 'meal');
  const tags = new Set(candidates.flatMap(d => d.tags));
  const groups = [
    { id: 'protein', label: 'Protein', values: ['chicken', 'beef', 'salmon', 'tuna', 'prawn', 'shrimp'] },
    { id: 'preparation', label: 'Preparation', values: ['raw', 'cooked'] },
    { id: 'spice', label: 'Spice preference', values: ['spicy'] },
    { id: 'menu-labels', label: 'Menu labels', values: ['vegan', 'vegetarian'] },
  ];
  return groups.map(group => ({ ...group, values: group.values.filter(value => tags.has(value)) })).filter(group => group.values.length);
}

// Normalise source categories so variants such as "Hosomaki 8 Pieces" and
// "Hoso Maki (8 Pcs)" do not fill a surprise selection with the same dish style.
export function dishFamily(dish) {
  const category=dish.category.toLowerCase(), name=dish.name.toLowerCase();
  if (/ramen/.test(category)) return 'ramen';
  if (/sushi|hosomaki|hoso maki|sashimi|nigiri/.test(category)) return 'sushi';
  if (/yakisoba|stir fry noodles/.test(category)) return 'noodles';
  if (/shawarma|sandwich|saj/.test(`${category} ${name}`)) return 'shawarma-sandwiches';
  if (/curry/.test(name)) return 'curry';
  if (/rice|maklobeh|machboos/.test(`${category} ${name}`)) return 'rice';
  if (/broasted|crispy|^jaj makeena$/.test(category)) return 'chicken';
  return category;
}
