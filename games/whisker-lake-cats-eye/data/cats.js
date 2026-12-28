// The five cats. fur/dark/light: colours of the paws you see in the boat. perk values are used in js/fishing.js and js/boat.js.
G.CATS = [
  { id: 'sapstar', name: 'Sapstar', rank: ['Leader of ThunderClan', 'หัวหน้าเผ่าธันเดอร์'], perk: ['Reels in 25% faster', 'กรอสายเร็วขึ้น 25%'], mods: { reel: 1.25 }, fur: '#e88a3c', dark: '#6e3f1a', light: '#f3b070', pattern: 'half' },
  { id: 'leafpelt', name: 'Leafpelt', rank: ['Warrior of ShadowClan', 'นักรบเผ่าชาโดว์'], perk: ['The line strains 35% less', 'สายตึงช้าลง 35%'], mods: { tension: .65 }, fur: '#ea8f45', dark: '#7a4a22', light: '#f6b983', pattern: 'patch' },
  { id: 'haretail', name: 'Haretail', rank: ['Warrior of WindClan', 'นักรบเผ่าวินด์'], perk: ['Paddles 40% faster, and drives 20% faster', 'พายเรือเร็วขึ้น 40% ขับเรือเครื่องเร็วขึ้น 20%'], mods: { boat: 1.4 }, fur: '#8a5240', dark: '#2e1d1a', light: '#a86a54', pattern: 'back' },
  { id: 'eelfur', name: 'Eelfur', rank: ['Deputy of RiverClan', 'รองหัวหน้าเผ่าริเวอร์'], perk: ['Fish come from farther away. Can hold a breath twice as long.', 'ปลาได้กลิ่นเหยื่อจากไกลกว่าเดิม และกลั้นหายใจได้นานกว่า 2 เท่า'], mods: { notice: 1.5, breath: 2 }, fur: '#94756e', dark: '#6d524c', light: '#f3f1ee', pattern: 'mane' },
  { id: 'squirrelstripe', name: 'Squirrelstripe', rank: ['Deputy of RiverClan', 'รองหัวหน้าเผ่าริเวอร์'], perk: ['Rare fish come 3 times as often. Can hold a breath twice as long.', 'เจอปลาหายากบ่อยขึ้น 3 เท่า และกลั้นหายใจได้นานกว่า 2 เท่า'], mods: { rare: 3, breath: 2 }, fur: '#77767a', dark: '#242428', light: '#98979c', pattern: 'stripes' }
];
