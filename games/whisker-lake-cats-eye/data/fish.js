// Every fish in the game. Change numbers here freely; add new fish at the end of a place's list.
// p: place. sh: body shape (see js/fish.js). cm: shortest and longest. kg: weight of the longest. d: depth it lives at, in metres.
// t: how active it is at dawn, day, dusk, night. b: how much it likes worm, shrimp, spoon, glow grub. str: strength 0-1. val: shells it is worth. rare: 1 common, small numbers are rarer.
// col: back, belly, fins, pattern (spots, bars, stripe, koi, mottle, plates, none), pattern colour, second colour. jump: leaps when hooked. glow: shines in the dark.
G.FISH = [
  { id: 'minnow', p: 'whisker', n: ['Minnow', 'ปลาซิว'], sh: 'small', cm: [6, 12], kg: .03, d: [.4, 3], t: [1, 1.2, 1, .5], b: [1.3, .8, .2, .4], str: .06, val: 6, rare: 1, school: 5, col: ['#5f7a6a', '#e8efe6', '#a9b89a', 'stripe', '#2f4540', '#d9e6d8'] },
  { id: 'perch', p: 'whisker', n: ['Sunny Perch', 'ปลาเพิร์ชแดดอุ่น'], sh: 'perch', cm: [15, 38], kg: 1.1, d: [.8, 6], t: [1.2, 1.2, 1, .3], b: [1.4, 1, .7, .4], str: .2, val: 16, rare: 1, col: ['#8a8a2e', '#f6e39a', '#e8772a', 'bars', '#3c4a1c', '#ffd75a'] },
  { id: 'bass', p: 'whisker', n: ['Largemouth Bass', 'ปลากะพงปากกว้าง'], sh: 'bass', cm: [28, 62], kg: 4.6, d: [1, 7], t: [1.4, .8, 1.5, .5], b: [.7, 1, 1.6, .4], str: .45, val: 42, rare: .7, jump: 1, col: ['#4d6334', '#ece9cd', '#5f7044', 'stripe', '#23301a', '#8aa05a'] },
  { id: 'salmon', p: 'whisker', n: ['Lake Salmon', 'แซลมอนทะเลสาบ'], sh: 'trout', cm: [45, 95], kg: 11, d: [6, 13], t: [1.5, .8, 1.3, .4], b: [.4, 1.5, 1.4, .5], str: .62, val: 70, rare: .55, jump: 1, col: ['#4a5f74', '#eef1f4', '#5d6d7c', 'spots', '#1f2a34', '#c9d3dc'] },
  { id: 'eel', p: 'whisker', n: ['River Eel', 'ปลาไหลแม่น้ำ'], sh: 'eel', cm: [50, 110], kg: 3.4, d: [9, 18], t: [.6, .2, 1, 1.8], b: [1.5, 1, .1, 1.3], str: .5, val: 60, rare: .5, col: ['#3a4030', '#c9c08a', '#4a4d38', 'none', '#222', '#6d7048'] },
  { id: 'koi', p: 'whisker', n: ['Golden Koi', 'ปลาคาร์ปทองคำ'], sh: 'carp', cm: [40, 85], kg: 9, d: [1.5, 10], t: [1.6, .7, 1.6, .7], b: [1, 1, .5, 1], str: .6, val: 260, rare: .07, col: ['#f0a01c', '#ffe9a0', '#ffc24a', 'scales', '#c06a08', '#fff2c0'], shine: 1 },

  { id: 'browntrout', p: 'maple', n: ['Brown Trout', 'เทราต์สีน้ำตาล'], sh: 'trout', cm: [22, 62], kg: 3.2, d: [.8, 4], t: [1.4, .9, 1.5, .8], b: [1.4, .8, 1.1, .5], str: .36, val: 28, rare: 1, jump: 1, col: ['#7a5b2c', '#f1d99a', '#8a6a35', 'spots', '#3a2412', '#d4472c'] },
  { id: 'rainbow', p: 'maple', n: ['Rainbow Trout', 'เทราต์สายรุ้ง'], sh: 'trout', cm: [25, 70], kg: 4.8, d: [.8, 5], t: [1.3, 1.1, 1.3, .3], b: [.9, 1.3, 1.4, .3], str: .46, val: 40, rare: .8, jump: 1.6, col: ['#5f7a52', '#eef0e4', '#7d8f66', 'rainbow', '#e25c78', '#2b3324'] },
  { id: 'grayling', p: 'maple', n: ['Arctic Grayling', 'ปลาเกรย์ลิงครีบใบเรือ'], sh: 'sail', cm: [20, 50], kg: 1.6, d: [.6, 3.5], t: [1, 1.4, 1, .2], b: [1.3, 1, .7, .3], str: .3, val: 45, rare: .55, col: ['#6b6f7c', '#e3e3ea', '#7d5a8a', 'spots', '#2b2d36', '#c0507a'] },
  { id: 'pike', p: 'maple', n: ['Northern Pike', 'ปลาไพก์'], sh: 'pike', cm: [50, 120], kg: 14, d: [1, 5], t: [1.2, 1, 1.4, .3], b: [.2, .7, 1.8, .4], str: .68, val: 85, rare: .45, jump: .6, col: ['#4e6a3a', '#e8e6c4', '#8a7a3a', 'beans', '#d8d6a0', '#2c3d20'] },
  { id: 'chubsucker', p: 'maple', n: ['Rock Sucker', 'ปลาเกาะหิน'], sh: 'catfish', cm: [18, 42], kg: 1.2, d: [2.5, 7], t: [.9, .9, 1, 1.1], b: [1.6, .8, .1, .8], str: .3, val: 24, rare: .8, col: ['#6a6452', '#cbbf9a', '#a0603c', 'mottle', '#3b382e', '#8a7f66'] },
  { id: 'sturgeon', p: 'maple', n: ['Lake Sturgeon', 'ปลาสเตอร์เจียน'], sh: 'sturgeon', cm: [110, 230], kg: 75, d: [4, 7], t: [.8, .4, 1, 1.4], b: [1.4, 1.2, .05, .9], str: .92, val: 320, rare: .1, col: ['#5c5a4e', '#d9d4c0', '#4f4c42', 'plates', '#e6e0c8', '#3d3b33'] },

  { id: 'cavefish', p: 'cave', n: ['Blind Cavefish', 'ปลาถ้ำตาบอด'], sh: 'small', cm: [8, 18], kg: .08, d: [.5, 5], t: [1, 1, 1, 1], b: [1.3, 1.2, .1, 1], str: .1, val: 22, rare: 1, school: 3, blind: 1, col: ['#e9c0ba', '#f8ece8', '#efd4cf', 'none', '#fff', '#fff'] },
  { id: 'loach', p: 'cave', n: ['Lantern Loach', 'ปลาหมูโคมไฟ'], sh: 'catfish', cm: [14, 32], kg: .4, d: [2, 8], t: [1, 1, 1, 1], b: [1.2, 1, .2, 1.4], str: .22, val: 36, rare: .9, glow: '#7ff7ff', dim: .5, col: ['#2f6f7a', '#bff3f0', '#3d8c96', 'spots', '#9ffcff', '#e0ffff'] },
  { id: 'ghostcat', p: 'cave', n: ['Ghost Catfish', 'ปลาดุกวิญญาณ'], sh: 'catfish', cm: [35, 90], kg: 8, d: [5, 13], t: [1, 1, 1, 1], b: [1.3, 1.1, .1, 1], str: .52, val: 72, rare: .6, blind: 1, col: ['#c4cfdd', '#f2f6fa', '#dfe7f0', 'none', '#fff', '#fff'] },
  { id: 'gloweel', p: 'cave', n: ['Glow Eel', 'ปลาไหลเรืองแสง'], sh: 'eel', cm: [55, 130], kg: 4.5, d: [6, 14], t: [1, 1, 1, 1], b: [.9, 1, .3, 1.7], str: .58, val: 95, rare: .45, glow: '#9dff8a', dim: .5, col: ['#1f5a35', '#b8ffa8', '#58d070', 'spots', '#d8ffc0', '#9dff8a'] },
  { id: 'crystalsun', p: 'cave', n: ['Crystal Sunfish', 'ปลาพระอาทิตย์คริสตัล'], sh: 'disc', cm: [35, 80], kg: 16, d: [4, 11], t: [1, 1, 1, 1], b: [.3, 1.3, .8, 1.5], str: .7, val: 190, rare: .2, glow: '#bfe0ff', dim: .28, col: ['#6f8fe0', '#e6f1ff', '#b9c8ff', 'facets', '#ffffff', '#a8c8ff'] },
  { id: 'axolotl', p: 'cave', n: ['Crystal Axolotl', 'แอกโซลอเติลคริสตัล'], sh: 'axolotl', cm: [30, 65], kg: 3, d: [8, 14], t: [1, 1, 1, 1], b: [1, .9, .1, 1.8], str: .66, val: 420, rare: .07, glow: '#a8f4ff', dim: .16, col: ['#f08cb0', '#ffc6da', '#ff6f9f', 'spots', '#ffffff', '#a8f4ff'] },

  { id: 'cisco', p: 'frozen', n: ['Cisco', 'ปลาซิสโก'], sh: 'small', cm: [14, 34], kg: .5, d: [1, 6], t: [1.2, 1.2, 1.1, .6], b: [1.1, 1.2, .8, .6], str: .16, val: 18, rare: 1, school: 4, col: ['#5f7f96', '#eef3f6', '#a9bccb', 'none', '#fff', '#dfe9f0'] },
  { id: 'whitefish', p: 'frozen', n: ['Lake Whitefish', 'ปลาไวต์ฟิช'], sh: 'trout', cm: [28, 65], kg: 4, d: [4, 12], t: [1, 1.1, 1, .8], b: [1.4, 1.2, .6, .7], str: .38, val: 34, rare: .9, col: ['#8a98a3', '#f4f6f7', '#c3ccd2', 'none', '#fff', '#e8eef2'] },
  { id: 'char', p: 'frozen', n: ['Arctic Char', 'ปลาชาร์อาร์กติก'], sh: 'trout', cm: [30, 78], kg: 6, d: [3, 11], t: [1.3, 1, 1.5, .5], b: [.7, 1.4, 1.4, .6], str: .5, val: 62, rare: .6, jump: .8, col: ['#4f6070', '#e8583c', '#d9533a', 'spots', '#f2d6c8', '#fff'] },
  { id: 'burbot', p: 'frozen', n: ['Burbot', 'ปลาเบอร์บอต'], sh: 'eelcat', cm: [40, 95], kg: 7, d: [8, 16], t: [.6, .3, .9, 1.8], b: [1.5, 1, .2, 1.1], str: .5, val: 66, rare: .55, col: ['#6a5a36', '#d8cc9c', '#5f5232', 'mottle', '#3a311c', '#8f7c4c'] },
  { id: 'icefish', p: 'frozen', n: ['Icefish', 'ปลาน้ำแข็ง'], sh: 'pike', cm: [22, 50], kg: 1.2, d: [6, 14], t: [.8, .7, 1, 1.3], b: [.6, 1.4, .8, 1.2], str: .34, val: 88, rare: .3, glow: '#a8dcff', dim: .25, col: ['#bfe0ee', '#f4fbff', '#e3f4fb', 'none', '#fff', '#fff'] },
  { id: 'laketrout', p: 'frozen', n: ['Giant Lake Trout', 'เทราต์ยักษ์ทะเลสาบ'], sh: 'trout', cm: [60, 125], kg: 24, d: [9, 16], t: [1.2, .7, 1.3, .6], b: [.3, 1.2, 1.7, .7], str: .82, val: 230, rare: .15, col: ['#4b5a5a', '#e9ecea', '#6a7a74', 'worms', '#d8e2dc', '#aab8b0'] },

  { id: 'stickleback', p: 'ducky', n: ['Stickleback', 'ปลาหลังหนาม'], sh: 'small', cm: [4, 9], kg: .015, d: [.3, 1.6], t: [1, 1.2, 1, .4], b: [1.4, .9, .1, .5], str: .04, val: 8, rare: 1, school: 4, col: ['#6a7f3e', '#e8b8a0', '#7d8c4c', 'bars', '#2c3a18', '#e06048'] },
  { id: 'shiner', p: 'ducky', n: ['Golden Shiner', 'ปลาทองระยิบ'], sh: 'small', cm: [9, 24], kg: .2, d: [.4, 2.2], t: [1.2, 1.2, 1.1, .3], b: [1.3, 1, .6, .3], str: .1, val: 14, rare: 1, school: 4, shine: 1, col: ['#b39a3c', '#f8eab0', '#e0a640', 'scales', '#8a6a18', '#fff0b0'] },
  { id: 'bluegill', p: 'ducky', n: ['Bluegill', 'ปลาแก้มน้ำเงิน'], sh: 'perch', cm: [12, 28], kg: .7, d: [.6, 2.8], t: [1.1, 1.3, 1, .3], b: [1.5, 1, .5, .4], str: .2, val: 22, rare: .9, col: ['#4d6a5c', '#f0b45a', '#5a7a68', 'bars', '#1e323c', '#2f7fd0'] },
  { id: 'chub', p: 'ducky', n: ['Creek Chub', 'ปลาชับลำธาร'], sh: 'trout', cm: [14, 34], kg: .5, d: [.6, 3], t: [1, 1, 1.1, .5], b: [1.3, .9, .9, .4], str: .2, val: 18, rare: .9, col: ['#6b6a5a', '#efe8d8', '#b78a6a', 'stripe', '#38342c', '#d8b890'] },
  { id: 'catfish', p: 'ducky', n: ['Channel Catfish', 'ปลาดุกลำธาร'], sh: 'catfish', cm: [35, 95], kg: 12, d: [1.6, 3.4], t: [.6, .4, 1.1, 1.9], b: [1.4, 1.2, .1, 1.2], str: .6, val: 80, rare: .45, col: ['#6c7480', '#e6e8ea', '#5d636c', 'spots', '#2b3038', '#9aa2ae'] },
  { id: 'mirrorcarp', p: 'ducky', n: ['Old Mirror Carp', 'ปลาคาร์ปเกล็ดกระจก'], sh: 'carp', cm: [50, 100], kg: 18, d: [1.2, 3.2], t: [1.4, .7, 1.4, .8], b: [1.5, .9, .05, .8], str: .74, val: 210, rare: .14, col: ['#6a5630', '#e8cf8e', '#7d5a34', 'mirror', '#fff3c8', '#3f3218'] },

  { id: 'blossomtrout', p: 'guardian', n: ['Blossom Trout', 'เทราต์กลีบซากุระ'], sh: 'trout', cm: [24, 60], kg: 3, d: [.8, 6], t: [1.4, 1, 1.4, .5], b: [1.2, 1, 1.1, .5], str: .38, val: 40, rare: 1, jump: 1, col: ['#6a7f8a', '#fbe6ec', '#e7a6b8', 'spots', '#f39ab5', '#fff'] },
  { id: 'jadeperch', p: 'guardian', n: ['Jade Perch', 'ปลาเพิร์ชหยก'], sh: 'perch', cm: [18, 44], kg: 1.8, d: [1.5, 9], t: [1.1, 1.2, 1.1, .5], b: [1.2, 1.2, .8, .6], str: .32, val: 38, rare: 1, col: ['#2f8a6a', '#cff0dc', '#3aa27c', 'bars', '#0c4630', '#a0ffd8'] },
  { id: 'butterfly', p: 'guardian', n: ['Butterflyfish', 'ปลาผีเสื้อ'], sh: 'butterfly', cm: [12, 26], kg: .4, d: [1, 6], t: [1, 1.5, 1, .2], b: [.9, 1.6, .2, .6], str: .22, val: 75, rare: .4, col: ['#ffd34d', '#fff8e0', '#ffe28a', 'eyebar', '#23222c', '#ff9a3c'] },
  { id: 'lotuskoi', p: 'guardian', n: ['Lotus Koi', 'ปลาคาร์ปดอกบัว'], sh: 'carp', cm: [38, 82], kg: 8.5, d: [.6, 5], t: [1.4, 1, 1.5, .6], b: [1.4, 1.1, .2, .9], str: .55, val: 88, rare: .6, col: ['#f6f1ec', '#ffffff', '#f7d5dc', 'koi', '#e9607a', '#2a2430'] },
  { id: 'mooncarp', p: 'guardian', n: ['Moon Carp', 'ปลาคาร์ปจันทรา'], sh: 'carp', cm: [50, 105], kg: 19, d: [8, 18], t: [.5, .15, .9, 1.9], b: [.8, 1, .4, 1.7], str: .74, val: 190, rare: .3, glow: '#dfe9ff', dim: .5, col: ['#b9c4d6', '#f6f8fc', '#d6dcea', 'scales', '#ffffff', '#fff'] },
  { id: 'dragon', p: 'guardian', n: ['The Guardian Dragon', 'มังกรผู้พิทักษ์'], sh: 'dragon', cm: [280, 420], kg: 160, d: [10, 22], t: [1, .3, 1.4, 1.6], b: [.5, 1, 1, 1.6], str: 1.05, val: 2000, rare: .035, glow: '#ffd98a', dim: .5, legend: 1, col: ['#1f7a6e', '#ffe6a8', '#ffb43c', 'dragon', '#ffd977', '#c8452e'] }
];
G.JUNK = [
  { id: 'boot', n: ['Old Boot', 'รองเท้าบูตเก่า'], val: 5, cm: [30, 30], kg: .8 }, { id: 'can', n: ['Rusty Can', 'กระป๋องขึ้นสนิม'], val: 3, cm: [12, 12], kg: .1 }, { id: 'kettle', n: ['Lost Kettle', 'กาน้ำที่หายไป'], val: 12, cm: [24, 24], kg: .9 }
];
G.BAITS = [
  { id: 'worm', n: ['Worm', 'ไส้เดือน'], cost: 0, d: ['Most small fish, eels and catfish like it.', 'ปลาเล็กเกือบทุกชนิด ปลาไหล และปลาดุกชอบ'] },
  { id: 'shrimp', n: ['Shrimp', 'กุ้งฝอย'], cost: 90, d: ['Salmon, char and butterflyfish come for it.', 'แซลมอน ปลาชาร์ และปลาผีเสื้อชอบมาก'] },
  { id: 'spoon', n: ['Shiny Spoon', 'เหยื่อช้อนวิบวับ'], cost: 200, d: ['For hunters: bass, pike, big trout. Tap to make it flash.', 'สำหรับปลานักล่า เช่น ปลากะพง ปลาไพก์ เทราต์ใหญ่ แตะเบาๆ ให้เหยื่อวูบวาบ'] },
  { id: 'grub', n: ['Glow Grub', 'หนอนเรืองแสง'], cost: 380, d: ['For deep and dark water. The strangest fish take it.', 'ใช้ในน้ำลึกและที่มืด ปลาแปลกๆ ชอบกิน'] }
];
G.GEAR = [
  { id: 'rod', n: ['Rod', 'คันเบ็ด'], cost: [0, 140, 420, 1100], d: ['Casts farther and tires fish sooner.', 'เหวี่ยงได้ไกลขึ้น ปลาหมดแรงเร็วขึ้น'] },
  { id: 'line', n: ['Line', 'สายเบ็ด'], cost: [0, 120, 380, 1000], d: ['Holds stronger fish before it snaps.', 'รับแรงปลาตัวใหญ่ได้มากขึ้นก่อนจะขาด'] },
  { id: 'reel', n: ['Reel', 'รอก'], cost: [0, 130, 400, 1050], d: ['Brings the line in faster.', 'กรอสายเข้ามาได้เร็วขึ้น'] }
];
