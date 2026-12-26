// The six places, in the order they open. Same world and same map picture as Whisker Lake.
// map: pin position on assets/map.jpg in percent. deep: deepest water in metres. start: x, z, heading of the boat.
G.PLACES = [
  { id: 'whisker', n: 1, name: ['Whiskers Lake', 'ทะเลสาบวิสเกอร์'], map: [27.6, 22.5], deep: 18, start: [-8, 62, 0.12], hour: 8.3, music: 'music.mp3',
    blurb: ['A wide blue lake in the pine forest, with an island in the middle. A good place to learn.', 'ทะเลสาบกว้างกลางป่าสน มีเกาะอยู่ตรงกลาง เหมาะกับการหัดตกปลา'],
    water: '#1c5a62', absorb: [.46, .17, .15], ground: ['#4f5a2c', '#6d6338', '#7d776c'], bed: '#8a7a56', mount: ['#66707a', '#53644a', 330, .72], cloud: .46, wind: .5 },
  { id: 'maple', n: 2, name: ['Maple River', 'แม่น้ำเมเปิล'], map: [82, 32], deep: 7, start: [0, 72, 0], hour: 15.4, music: 'music-maple.mp3',
    blurb: ['Red maples, round boulders and a current that carries your boat. A bear fishes from the bank.', 'ต้นเมเปิลแดง โขดหินกลม และกระแสน้ำที่พัดเรือไปเรื่อยๆ มีหมีมาจับปลาอยู่ริมฝั่ง'],
    water: '#2c4f45', absorb: [.42, .22, .26], ground: ['#7a5a2a', '#8a4e22', '#77726a'], bed: '#7d6a4c', mount: ['#6f6a68', '#8a5a30', 250, 2], cloud: .38, wind: .6, current: .55 },
  { id: 'cave', n: 3, name: ['The Luminous Cave', 'ถ้ำเรืองแสง'], map: [58.2, 54.6], deep: 14, start: [6, 24, 0.35], hour: 12, music: 'music-cave.mp3', indoor: true,
    blurb: ['Behind the waterfall, crystals light the dark water. Fish here glow, or have no eyes at all.', 'หลังม่านน้ำตก ผลึกแก้วส่องแสงในความมืด ปลาที่นี่เรืองแสงได้ บางตัวไม่มีตาเลย'],
    water: '#0a4450', absorb: [.34, .1, .08], ground: ['#4a4a55', '#3c3f48', '#565864'], bed: '#4c5560', mount: null, cloud: 0, wind: .05 },
  { id: 'frozen', n: 4, name: ['The Frozen Lake', 'ทะเลสาบน้ำแข็ง'], map: [28.5, 49], deep: 16, start: [4, 34, -0.2], hour: 16.6, music: 'music.mp3',
    blurb: ['Snow, floating ice and a narrow patch of open water. On clear nights the sky dances.', 'หิมะ แพน้ำแข็ง และผืนน้ำแคบๆ ที่ยังไม่แข็งตัว คืนฟ้าใสจะเห็นแสงเหนือ'],
    water: '#164a5e', absorb: [.42, .14, .1], ground: ['#e8eef4', '#dfe7ee', '#767d86'], bed: '#6d7a80', mount: ['#79828e', '#c9d3dd', 420, .25], cloud: .5, wind: .35, snow: 1 },
  { id: 'ducky', n: 5, name: ['The Ducky Stream', 'ลำธารเป็ดน้อย'], map: [22, 84.5], deep: 3.4, start: [0, 30, 0.05], hour: 10, music: 'music.mp3',
    blurb: ['A shallow, sunny stream over the moors. You can see every fish, and every fish can see you.', 'ลำธารตื้นกลางทุ่งหญ้า แดดจ้า มองเห็นปลาทุกตัว และปลาก็มองเห็นเราเหมือนกัน'],
    water: '#3b5f3c', absorb: [.32, .16, .3], ground: ['#5f7a2e', '#6f8036', '#8a8576'], bed: '#8f7f50', mount: ['#7d8770', '#6f8a48', 90, 3], cloud: .42, wind: .8, current: .18 },
  { id: 'guardian', n: 6, name: ["The Guardian's Lake", 'ทะเลสาบผู้พิทักษ์'], map: [84.5, 87], deep: 22, start: [0, 60, 0], hour: 17.6, music: 'music.mp3',
    blurb: ['Stone cliffs, lotus and blossom trees around very deep water. Something old lives at the bottom.', 'หน้าผาหิน ดอกบัว และต้นซากุระล้อมน้ำที่ลึกมาก มีบางอย่างอาศัยอยู่ก้นทะเลสาบมานานแล้ว'],
    water: '#125a70', absorb: [.4, .12, .09], ground: ['#5d7036', '#6e7a44', '#8b8880'], bed: '#a39a78', mount: ['#6f7a80', '#5f7a4a', 240, 1.4], cloud: .4, wind: .25 }
];
