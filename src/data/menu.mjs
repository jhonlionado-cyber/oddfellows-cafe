// Full menu — transcribed from https://www.oddfellowscafe.co.nz/ (fetched 15 Dec 2026).
// Prices are NZD. Do not edit descriptions casually: they are the café's own words.
// Items marked `source: 'pdf'` appear only on the café's printed Winter 2026 menu (not on the live site).

export const dietaryLegend = {
  GF: 'Gluten free on request',
  DF: 'Dairy free on request',
  VG: 'Vegan on request',
  V: 'Vegetarian on request',
  'GF available': 'Gluten free available',
};

export const menuNotes = ['No half portions.'];

// kind: 'dishes' (name/price/desc/tags/extras) | 'table' (REG/LRG) | 'list' (names with shared price) | 'priced-list'
export const menu = [
  {
    id: 'breakfast',
    name: 'Breakfast',
    kicker: 'Kitchen · Mon – Fri, 7:30am – 2:00pm',
    kind: 'dishes',
    items: [
      { name: 'Granola', price: 18.0, tags: ['VG', 'GF', 'DF'], desc: 'Coconut flakes, nut, superseeds and ginger, berry compote or seasonal fruit, coconut yoghurt and oat milk.' },
      { name: 'Porridge', price: 18.0, tags: ['VG', 'DF', 'V'], desc: 'With berry compote or seasonal fruit, brown sugar and cream.' },
      { name: 'Eggs your way', price: 15.5, tags: ['GF', 'DF', 'V'], desc: 'Free range eggs (poached, scrambled or fried) on a piece of either multigrain sourdough, brioche white loaf or gluten free toast.', extras: [{ label: 'Add bacon', price: 7.5 }] },
      { name: 'Eggs benedict', price: 19.9, tags: ['GF', 'DF', 'V'], desc: 'Free range poached eggs with house-made rosemary potato hash, baby spinach and hollandaise.', extras: [{ label: 'Add bacon / pulled pork / mushroom', price: 7.9 }, { label: 'Add hot smoked Akaroa salmon', price: 9.9 }], image: 'plate' },
      { name: 'French toast', price: 25.0, tags: ['GF', 'DF', 'V'], desc: 'Seasonal fruit, whipped vanilla mascarpone, berry compote, house-made crumble & maple syrup.', extras: [{ label: 'Add bacon', price: 7.5 }, { label: 'Add ice cream', price: 3.0 }] },
      { name: 'Avocado on toast', price: 27.0, tags: ['GF', 'V'], desc: 'Avocado, poached egg, feta, cherry tomato, toasted seed, pickle onion, lemon & balsamic glaze on multigrain sourdough.' },
      { name: 'Portobello mushrooms', price: 27.0, tags: ['GF', 'DF', 'V'], desc: 'Sauteed mushrooms, poached egg, multigrain sourdough, fresh thyme, crispy shallot, lemon & parmesan.' },
      { name: 'Oddfellows big breakfast', price: 34.0, tags: ['GF', 'DF'], desc: 'Bacon, free range eggs (poached, scrambled or fried) with Italian sausage, portobello mushrooms, baby spinach, house-made rosemary potato hash, house relish, hollandaise and multigrain sourdough toast.' },
      { name: 'Vegetarian delight', price: 21.9, tags: ['GF', 'DF', 'V'], desc: 'House-made rosemary potato hash served with a free range poached egg, fresh sliced tomato and avocado with a side of hollandaise.' },
      { name: 'Toasted bagel', price: 12.0, tags: [], desc: 'Plain bagel served with pesto and cream cheese.', extras: [{ label: 'Add bacon / fresh sliced tomato / avocado (market availability)', price: 7.9 }, { label: 'Add hot smoked Akaroa salmon', price: 9.9 }] },
    ],
  },
  {
    id: 'plates',
    name: 'Butties & Plates',
    kicker: 'Kitchen · Mon – Fri, 7:30am – 2:00pm',
    kind: 'dishes',
    items: [
      { name: 'Breakfast butty', price: 19.0, tags: ['GF available'], desc: 'Fried egg and bacon with house-made relish and aioli on toasted brioche white loaf.' },
      { name: 'BLT', price: 21.0, tags: [], desc: 'Bacon, lettuce, tomato and aioli on toasted brioche bun served with fries.', extras: [{ label: 'Add fried egg', price: 4.0 }, { label: 'Add avocado (market availability)', price: 7.5 }] },
      { name: 'Pulled pork burger', price: 21.0, tags: ['GF available'], desc: 'Fresh apple slaw, aioli, toasted brioche bun, served with fries.' },
      { name: 'Fish dish', note: 'market availability', price: 34.0, tags: [], desc: 'See board for the daily Oddfellows fish special.' },
      { name: 'Caesar summer salad', price: 32.0, tags: [], desc: 'Chicken, bacon, cos, croutons, poached egg, and parmesan.' },
      { name: 'Fries', price: 13.0, tags: [], desc: 'Bowl of fries, served with tomato sauce & aioli.' },
    ],
  },
  {
    id: 'extras',
    name: 'Sides & Extras',
    kicker: 'Add something extra',
    kind: 'extras',
    items: [
      { label: 'House relish, hollandaise, aioli, jam', price: 2.0 },
      { label: 'Multigrain sourdough, brioche white loaf or gluten free toast', price: 3.5 },
      { label: 'Bacon, portobello mushrooms, tomato (grilled or fresh), wilted spinach, house-made rosemary potato hash, Italian sausage, halloumi, pulled pork, avocado (market availability)', price: 7.5 },
      { label: 'Hot smoked Akaroa salmon', price: 9.9 },
    ],
  },
  {
    id: 'kids',
    name: 'Kids',
    kicker: 'For under 12s only',
    kind: 'dishes',
    items: [
      { name: 'Kids nuggets', price: 13.5, tags: [], desc: 'Chicken nuggets, fries with tomato sauce.' },
      { name: 'Kids French toast', price: 15.5, tags: ['GF available'], desc: 'Berry compote, whip cream & maple syrup.', extras: [{ label: 'Add bacon', price: 7.5 }, { label: 'Add ice cream', price: 3.0 }] },
    ],
  },
  {
    id: 'coffee',
    name: 'Coffee',
    kicker: 'Hot drinks · Regular & Large',
    kind: 'table',
    cols: ['Reg', 'Lrg'],
    items: [
      { name: 'Short Black', prices: [5.5, 5.5] },
      { name: 'Long Black', prices: [5.5, 5.5] },
      { name: 'Americano', prices: [5.5, 5.5] },
      { name: 'Short Macchiato', prices: [5.5, 5.5] },
      { name: 'Long Macchiato', prices: [5.5, 5.5] },
      { name: 'Piccolo', prices: [5.5, 5.5] },
      { name: 'Flat White', prices: [6.0, 7.0] },
      { name: 'Latte', prices: [6.0, 7.0] },
      { name: 'Cappuccino', prices: [6.0, 7.0] },
      { name: 'Mocha', prices: [6.0, 7.0] },
      { name: 'Hot Chocolate', prices: [6.0, 7.0] },
      { name: 'Chai Latte', prices: [6.0, 7.0] },
      { name: 'Matcha Latte', prices: [7.5, 7.5] },
      { name: 'Single Origin Plunger', prices: [7.5, 7.5] },
    ],
    footnote: [{ label: 'Extra shot, oat, soy, almond, coconut, cream, decaf', price: 1.0 }], // "cream" is from the printed Winter menu
  },
  {
    id: 'hot',
    name: 'Hot Drinks & Tea',
    kicker: 'Not coffee',
    kind: 'groups',
    groups: [
      {
        title: 'Hot drinks',
        items: [
          { name: 'Hot Blackcurrant', price: 7.0 },
          { name: 'Honey Lemon Ginger', price: 7.0 },
        ],
      },
      {
        title: 'Tea · by the pot',
        flat: 7.5,
        items: ['English Breakfast', 'Earl Grey', 'Sencha', 'Chamomile', 'Peppermint', 'Lemongrass, Kawakawa & Ginger', 'Lime Green', 'Mango Green', 'Raspberry & Vanilla Rooibos', 'Lemon, Lime & Apple', 'Strawberry & Kiwifruit', 'Wildberry'].map((name) => ({ name })),
      },
    ],
  },
  {
    id: 'cold',
    name: 'Cold Drinks',
    kicker: 'Juice, soft drinks, smoothies & iced',
    kind: 'groups',
    groups: [
      {
        title: 'Cold drinks',
        flat: 7.0,
        items: ['OJ — by the glass', 'Orange, Mango & Apple', 'Apple & Blackcurrant', 'Apple', 'Apple & Guava', 'Coke', 'Coke Zero', 'Lemonade — Bundaberg Traditional', 'Lemon, Lime and Bitters — Bundaberg', 'Ginger Beer — Bundaberg'].map((name) => ({ name })),
      },
      {
        title: 'Smoothies',
        flat: 12.0,
        items: ['Berry', 'Banana', 'Mango'].map((name) => ({ name })),
      },
      {
        title: 'Iced drinks',
        items: [
          { name: 'Iced Latte', price: 7.5 },
          { name: 'Iced Americano', price: 6.0 },
          { name: 'Iced Chocolate', price: 12.5 },
          { name: 'Iced Coffee', price: 12.5 },
          { name: 'Iced Mocha', price: 12.5 },
          { name: 'Iced Matcha', price: 8.0 },
        ],
      },
    ],
  },
  {
    id: 'takehome',
    name: 'Take Home',
    kicker: 'From the café’s printed menu',
    kind: 'groups',
    source: 'pdf',
    groups: [
      {
        title: 'From the hoppers · coffee beans',
        note: 'BYO containers welcome',
        items: [
          { name: '1kg', price: 54.0 },
          { name: '500g', price: 27.0 },
          { name: '250g', price: 13.5 },
        ],
      },
      {
        title: 'From the freezer · Oddfellows Café baked goods',
        note: 'Flavours: Cheese, Buttermilk Date and Cinnamon Pinwheel',
        items: [{ name: 'Par-baked 4 pack scones', price: 24.0 }],
      },
    ],
  },
];

// The café's printed Winter 2026 menu (Oddfellows_Winter_2026_Menu_v4.pdf), food page — transcribed as printed,
// including its own prices. Several dishes and prices differ from the current menu above, so this is shown as
// its own clearly-labelled section. Drinks, sides & extras and Take Home are identical to the sections above.
export const winterMenu = {
  id: 'winter',
  name: 'Winter 2026 menu',
  kicker: 'Our printed winter menu',
  intro: 'This is our printed Winter 2026 menu. We change dishes and prices with the seasons — the sections above are what we are serving now. If you are unsure, just ask us. Drinks, sides and extras are the same as above.',
  kind: 'dishes',
  source: 'pdf',
  items: [
    { name: 'Granola', price: 17.9, tags: ['VG', 'GF', 'DF', 'V'], desc: 'Coconut flakes, nuts, superseeds and ginger, black doris plum or freshly sliced banana, coconut yoghurt and oat milk.' },
    { name: 'Porridge', price: 17.9, tags: ['VG', 'DF', 'V'], desc: 'With black doris plum or freshly sliced banana, brown sugar and cream.' },
    { name: 'Eggs your way', price: 14.9, tags: ['GF', 'DF', 'V'], desc: 'Free range eggs (2x poached, scrambled or fried) on a piece of either multigrain sourdough, brioche white loaf or gluten free toast.', extras: [{ label: 'Add bacon', price: 7.5 }] },
    { name: 'Eggs benedict', price: 19.9, tags: ['GF', 'DF', 'V'], desc: 'Free range poached eggs with house-made rosemary potato hash, baby spinach and hollandaise.', extras: [{ label: 'Add bacon / mushroom / pulled pork', price: 7.9 }, { label: 'Add hot smoked Akaroa salmon', price: 9.9 }] },
    { name: 'Cinnamon French toast', price: 25.0, tags: ['GF', 'DF', 'V'], desc: 'With either black doris plum or freshly sliced banana, coconut yoghurt and maple syrup.', extras: [{ label: 'Add bacon', price: 7.5 }, { label: 'Add ice cream', price: 3.0 }] },
    { name: 'Portobello mushrooms', price: 21.0, tags: ['VG', 'GF', 'DF', 'V'], desc: 'Served on multigrain sourdough toast with fresh thyme and lemon.' },
    { name: 'Oddfellows big breakfast', price: 32.0, tags: ['GF', 'DF'], desc: 'Bacon, free range eggs (2x poached, scrambled or fried) with Italian sausage, portobello mushrooms, baby spinach, house-made rosemary potato hash, house relish, hollandaise and multigrain sourdough toast.' },
    { name: 'Vegetarian delight', price: 21.9, tags: ['GF', 'DF', 'V'], desc: 'House-made rosemary potato hash served with a free range poached egg, fresh sliced tomato and avocado with a side of hollandaise.' },
    { name: 'Toasted bagel', price: 12.0, tags: [], desc: 'Plain bagel served with pesto and cream cheese.', extras: [{ label: 'Add bacon / fresh sliced tomato / avocado (market availability)', price: 7.9 }, { label: 'Add hot smoked Akaroa salmon', price: 9.9 }] },
    { name: 'Breakfast butty', price: 19.0, tags: ['GF'], desc: 'Fried egg and bacon with house-made relish and aioli on toasted brioche white loaf.' },
    { name: 'BLT', price: 19.0, tags: ['GF'], desc: 'Bacon, lettuce, tomato and aioli on toasted brioche bun.', extras: [{ label: 'Add fried egg', price: 4.0 }, { label: 'Add avocado (market availability)', price: 7.5 }] },
    { name: 'Pulled pork burger', price: 19.5, tags: ['GF'], desc: 'Fresh apple slaw and aioli on toasted brioche bun.' },
    { name: 'Fish dish', note: 'market availability', price: 32.0, tags: [], desc: 'See board for the daily Oddfellows fish special.' },
    { name: 'Caesar summer salad', price: 32.0, tags: [], desc: 'Served with chicken, bacon, lettuce, croutons, and parmesan.', extras: [{ label: 'Add poached egg', price: 4.0 }] },
    { name: 'Kids French toast', note: 'for under 12s only', price: 12.5, tags: ['GF'], desc: 'Served with cream and maple syrup.', extras: [{ label: 'Add bacon', price: 7.5 }, { label: 'Add ice cream', price: 3.0 }] },
    { name: 'Kids egg', note: 'for under 12s only', price: 12.5, tags: ['GF'], desc: 'A fried egg served on a piece of brioche white loaf.', extras: [{ label: 'Add bacon', price: 7.5 }] },
  ],
};

// Selected "signature" plates for the home page — all real items, real prices (see `menu`).
export const signatureNames = ['Eggs benedict', 'Oddfellows big breakfast', 'French toast', 'Pulled pork burger'];

// Drinks highlighted on the home page board (real prices).
export const boardDrinks = [
  { name: 'Flat White', prices: ['6.00', '7.00'] },
  { name: 'Latte', prices: ['6.00', '7.00'] },
  { name: 'Cappuccino', prices: ['6.00', '7.00'] },
  { name: 'Mocha', prices: ['6.00', '7.00'] },
  { name: 'Chai Latte', prices: ['6.00', '7.00'] },
  { name: 'Hot Chocolate', prices: ['6.00', '7.00'] },
  { name: 'Matcha Latte', prices: ['7.50', '7.50'] },
  { name: 'Single Origin Plunger', prices: ['7.50', '7.50'] },
];
