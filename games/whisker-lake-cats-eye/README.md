# Whisker Lake: Cat's Eye · ตาแมว 🐾

เกมตกปลา 3 มิติ มุมมองบุคคลที่หนึ่ง นั่งอยู่ในเรือไม้จริงๆ เห็นอุ้งเท้าของแมวที่เลือก เล่นในเบราว์เซอร์ได้เลย
A first-person 3D fishing game. You are the cat in the boat. It runs in the browser, nothing to install.

![Fishing on Maple River](screenshot.jpg)

โลก แผนที่ และแมวทั้ง 5 ตัวเป็นชุดเดียวกับเกมแรก [Whisker Lake](https://github.com/cmku-dft/fishing-cat-game) แต่เป็นคนละเกม และเก็บเซฟแยกกัน
Same world, map and cats as the first game, but a separate game with its own save.

## วิธีเล่น / How to play

| | คอมพิวเตอร์ / Computer | iPad, มือถือ / Touch |
| --- | --- | --- |
| มองไปรอบๆ / Look | ลากเมาส์ / drag | ลากนิ้ว / drag |
| พายเรือ / Paddle | W A S D, ลูกศร / arrows | ปุ่มกลมซ้าย / round pad |
| เหวี่ยงเบ็ด ตวัด กรอสาย / Cast, strike, reel | Space หรือปุ่มอุ้งเท้า / paw button | ปุ่มอุ้งเท้า / paw button |
| ความลึกเหยื่อ / Bait depth | R, F, ล้อเมาส์ / wheel | + − |
| เอนคันสู้ปลา / Lean the rod | A, D หรือลาก / drag | ลากจอ / drag |
| ตาแมว / Cat's eye | C ค้าง / hold C | แตะปุ่มตา / tap the eye |
| ดำน้ำ (ทุกที่ยกเว้นทะเลสาบน้ำแข็ง) / Dive (anywhere but the Frozen Lake) | V, แล้ว W A S D, E ขึ้น / up, Q ลง / down, Space ฉมวก / harpoon | ปุ่มดำน้ำ, ปุ่มกลม, ปุ่มอุ้งเท้า / Dive, round pad, paw |
| เครื่องยนต์ติดเรือ (ซื้อด้วยหอยที่ร้าน) / Boat motor (buy with shells) | G เปิดปิด / on and off | ปุ่มเครื่อง / Motor button |
| แผนที่ สมุดปลา อุปกรณ์ / Map, log, tackle | M, L, B | ปุ่มด้านบน / top buttons |

1. กดค้างแล้วปล่อยเพื่อเหวี่ยงเบ็ดไปทางที่มองอยู่ · Hold and let go to cast where you look.
2. ทุ่นกระตุกเบาๆ แปลว่าปลาแค่ตอด พอทุ่นจมมิดค่อยกด · Small dips are nibbles. When the float goes right under, press.
3. ปลาพักให้กรอ ปลาพุ่งให้หยุดกรอแล้วเอนคันสวนทาง · Reel while it rests. When it runs, stop and lean the other way.
4. ดำน้ำลงไปได้ทุกที่ ยกเว้นทะเลสาบน้ำแข็งอยู่นิ่งๆ ใกล้ซอกหิน พอปลาออกมาให้กดค้างเพื่อเล็ง ปล่อยตอนวงเล็กเป็นสีทอง แล้วกดค้างดึงตอนปลาเหนื่อย ปล่อยตอนปลาพุ่ง ขึ้นมาหายใจก่อนหมดลม แมวเผ่าริเวอร์กลั้นหายใจได้นานกว่า 2 เท่า · Dive anywhere but the Frozen Lake, keep still by a crevice. When a fish comes out, hold to aim and let go when the ring is small and gold. Hold to pull while it is tired, let go while it runs, and go up before your breath runs out. RiverClan cats hold theirs twice as long.
5. แตะแผนที่ แล้วแมวจะพายเรือไปเอง · Tap the chart and the cat paddles there.

ตกปลาครบ 3 ชนิดในที่หนึ่ง ทางไปที่ถัดไปจะเปิด (หรือเปิดทุกที่ได้ในเมนู) · Catch 3 kinds in a place to open the next one, or open every place in the menu.

## ไฟล์ / Files

```
index.html, styles.css
data/   places.js  fish.js  cats.js  text.js   <- ปรับค่าและคำแปลได้ที่นี่ / edit numbers and words here
js/     gfx  sky  water  terrain  plants       <- ภาพ / pictures
        boat  paws  fish  fishing  dive  motor  animals  fx <- การเล่น / play
        sound  chart  ui  main
lib/three.js                                   <- three.js r186 (MIT)
assets/ map, cats, catch poses, music          <- มาจากเกมแรก / from the first game
```

เปิดในเครื่องได้โดยดับเบิลคลิก `index.html` · Double-click `index.html` to play offline.
**เล่น / Play:** https://cmku-dft.github.io/games/whisker-lake-cats-eye/
เวลาอัปเดต ให้เปลี่ยน `?v=8` ใน `index.html` ทุกจุดเป็นเลขใหม่ · When you update, change every `?v=8` in `index.html`.

## Credits

แมว แผนที่ และภาพแมวดีใจ: งานของเจ้าของ repo · Cats, map and catch poses: the owner of this repo. Code, 3D models and sound effects: made with Claude.
