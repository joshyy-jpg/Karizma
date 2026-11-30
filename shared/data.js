/* Karizma Lounge: shared content for all three directions.
   Facts from the client brief: address, phone, email, Instagram, hours.
   Menu items are from Karizma's public OpenTable listing; prices, cocktail names,
   events, packages and the Google rating are placeholders until the owner confirms. */
window.KZ = window.KZ || {};
KZ.info = {
  name: 'Karizma Lounge',
  street: '244 East 51st Street',
  city: 'New York, NY 10022',
  cross: 'Between Second and Third Avenue, Midtown East',
  phone: '(212) 605-9988',
  tel: '+12126059988',
  email: 'karizmaloungeny@gmail.com',
  ig: '@karizmalounge',
  igUrl: 'https://www.instagram.com/karizmalounge/',
  map: 'https://maps.google.com/?q=244+E+51st+St,+New+York,+NY+10022',
  age: 'Guests must be 21 or older with a valid photo ID for hookah and bar service.',
  dress: 'Upscale evening attire. No athletic wear, slides or baseball caps after 9 PM.',
  gratuity: 'An 18% service charge is added to every bill.'
};
/* 0 = Sunday. open/close in 24h; close past midnight is next morning. */
KZ.hours = [
  { d: 'Sunday', open: 14, close: 4 },
  { d: 'Monday', open: 16, close: 4 },
  { d: 'Tuesday', open: 16, close: 4 },
  { d: 'Wednesday', open: 16, close: 4 },
  { d: 'Thursday', open: 16, close: 4 },
  { d: 'Friday', open: 14, close: 4 },
  { d: 'Saturday', open: 14, close: 4 }
];
KZ.menu = [
  { id: 'hookah', name: 'Hookah', note: 'Every bowl is packed to order and tended through the night. Swap the water base for wine, vodka, champagne, mojito or milk for $5.', img: 'img/hookah-velvet.webp', items: [
    { n: 'Classic', d: 'Al Fakher. Double apple, mint, grape mint, lemon mint, watermelon, blueberry.', p: 40 },
    { n: 'Premium', d: 'Starbuzz. Blue mist, pirate’s cave, white gummy bear, pink lemonade.', p: 50 },
    { n: 'Fruit head', d: 'Served in a hollowed pineapple or grapefruit, with a blend of your choosing.', p: 70 },
    { n: 'Karizma house blend', d: 'The house mix, finished with fresh mint and a champagne base.', p: 75 }
  ]},
  { id: 'mezze', name: 'Mezze', note: 'Plates to share across the table.', img: 'img/mezze-dips.webp', items: [
    { n: 'Hummus', d: 'Tahini, lemon, olive oil, warm pita.', p: 12 },
    { n: 'Falafel', d: 'Chickpea and herb, tahini sauce, pickled turnip.', p: 13 },
    { n: 'Mezza combo', d: 'Hummus, baba ghanoush, tabbouleh, falafel, grape leaves.', p: 26 },
    { n: 'Meatball sliders', d: 'Spiced beef, tomato, soft brioche.', p: 16 },
    { n: 'Buffalo wings', d: 'Crisp wings, house hot sauce, blue cheese.', p: 16 },
    { n: 'Nachos', d: 'Melted cheese, jalapeño, pico de gallo, sour cream.', p: 15 }
  ]},
  { id: 'grill', name: 'From the grill', note: 'Charcoal-grilled, served with rice, salad and garlic sauce.', img: 'img/kebab.webp', items: [
    { n: 'Chicken kebab', d: 'Marinated in yogurt, garlic and sumac.', p: 26 },
    { n: 'Lamb chops', d: 'Rosemary, black pepper, grilled lemon.', p: 38 },
    { n: 'Salmon', d: 'Charred, with herb rice and lemon butter.', p: 32 },
    { n: 'Karizma mix', d: 'Chicken, kofta and lamb for two, with all the sides.', p: 58 }
  ]},
  { id: 'sweets', name: 'Sweets', note: 'Best with mint tea or a Turkish coffee.', img: 'img/baklava.webp', items: [
    { n: 'Baklava', d: 'Pistachio, honey syrup, rose.', p: 11 },
    { n: 'Konafa', d: 'Shredded pastry, warm sweet cheese, orange blossom.', p: 14 },
    { n: 'Red velvet cake', d: 'Cream cheese frosting.', p: 12 },
    { n: 'Tiramisu', d: 'Espresso, mascarpone, cocoa.', p: 12 }
  ]},
  { id: 'bar', name: 'Bar', note: 'Cocktails, champagne and bottle service.', img: 'img/cocktail-red.webp', items: [
    { n: 'Gold Mask', d: 'Aged rum, date syrup, cardamom, lime.', p: 18 },
    { n: 'Nile Sour', d: 'Bourbon, pomegranate, lemon, egg white.', p: 18 },
    { n: 'Rose of Giza', d: 'Gin, rose, lychee, prosecco.', p: 17 },
    { n: 'Champagne by the bottle', d: 'Moët, Veuve Clicquot, Dom Pérignon.', p: 150 },
    { n: 'Bottle service', d: 'Premium spirits with mixers and sparkler presentation.', p: 350 }
  ]}
];
KZ.events = [
  { day: 'Mon–Fri', time: '4–7 PM', t: 'Happy hour', d: 'Selected hookah flavors at $15, with discounted cocktails and beer at the bar.', tag: 'Every weekday' },
  { day: 'Thursday', time: '10 PM–4 AM', t: 'Midnight in Cairo', d: 'Arabic house and Afro beats with a resident DJ upstairs.', tag: 'Weekly' },
  { day: 'Friday', time: '10 PM–4 AM', t: 'Karizma Fridays', d: 'Hip hop and R&B on both floors. Reserve ahead for booths.', tag: 'Weekly' },
  { day: 'Saturday', time: '11:30 PM', t: 'Belly dance performance', d: 'A live set downstairs between DJ sets, followed by open format until close.', tag: 'Weekly' },
  { day: 'Sunday', time: 'From 2 PM', t: 'Sunday sessions', d: 'An early start with mezze, mint tea and slower music into the evening.', tag: 'Weekly' }
];
KZ.packages = [
  { id: 'golden', n: 'Golden hour birthday', p: 150, per: 'per table', d: 'Reserved booth, sparkler dessert presentation for the guest of honor, a premium hookah and a printed name card at the table.' },
  { id: 'treasury', n: 'The treasury', p: 450, per: 'per table', d: 'A bottle of Veuve Clicquot with sparklers, two premium hookahs, mezze for the table and a dedicated host.' },
  { id: 'court', n: 'The royal court', p: 0, per: 'inquire', d: 'Take the upper floor for 15 to 60 guests. Custom menu, private DJ and a set minimum spend.' }
];
KZ.reviews = [
  { q: 'An elegant, two-story hookah bar.', a: 'Time Out New York', real: true },
  { q: 'Awesome hookah lounge. Great music and ambiance.', a: 'OpenTable guest review', real: true },
  { q: 'Drinks was on point, red velvet cake amazing and the hookah was great.', a: 'OpenTable guest review', real: true }
];
KZ.rating = { score: '4.6', count: '1,200+', sample: true };
KZ.gallery = ['hookah-velvet', 'cocktail-red', 'mezze-table', 'lantern-gold', 'club-red', 'hookah-smoke', 'martini', 'baklava', 'dj', 'hookah-bokeh'];
KZ.sampleNote = 'Prices, cocktail names, events, packages and the Google rating are placeholders until Karizma confirms them. Photos are Unsplash stand-ins.';
