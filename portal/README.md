# PLAYROOM

เว็บรวมเกมที่อ่านรายการเกมเผยแพร่จาก News Intake และเก็บ build ของเกมไว้ใน `public/games/<slug>` ก่อนฝังผ่าน iframe

## Local development

1. คัดลอก `.env.example` เป็น `.env.local` แล้วใส่ consumer API key ใน `NEWS_INTAKE_API_KEY` เท่านั้น ห้ามใช้ตัวแปร `NEXT_PUBLIC_` กับ key นี้
2. ดึงเกมที่เผยแพร่และตรวจ SHA-256:

   ```bash
   npm run sync:games
   ```

3. เปิด static host ของไฟล์เกมใน terminal แรก:

   ```bash
   npm run serve:games
   ```

4. เปิดเว็บหลักใน terminal อีกหน้าต่าง:

   ```bash
   npm run dev
   ```

5. ระหว่างพัฒนา หากต้องการให้เช็กเกมใหม่อัตโนมัติทุก 10 นาที ให้เปิด terminal เพิ่มแล้วรัน:

   ```bash
   npm run sync:games:watch
   ```

เว็บอยู่ที่ `http://localhost:3001` และ static game host อยู่ที่ `http://localhost:4173` เกมจึงเปิดจากคนละ origin กับเว็บหลักภายใน iframe ที่จำกัดสิทธิ์ `sandbox` ตั้ง `GAMES_ORIGIN` เป็น subdomain แยกเมื่อ deploy จริง

## API behavior

- เว็บเรียก `GET /v1/games?limit=100` ฝั่ง server และไม่ส่ง `category` เพราะ API key จำกัดรายการตาม consumer อยู่แล้ว
- API key ไม่ถูกส่งไป browser และเก็บไว้ใน `.env.local` ซึ่ง Git ignore
- ตัว sync โหลด ZIP, ตรวจ response SHA header และ SHA-256 จริง, ตรวจ `root_prefix`/entry, ปฏิเสธ path traversal และ symbolic link, แล้วสลับไฟล์ติดตั้งหลังตรวจผ่าน
- เกมเก่าจะถูกนำออกหลังจากรายการเกมใหม่ sync สำเร็จครบเท่านั้น
- กรณี `401` หรือ `403` sync จะหยุดและคงเกมเดิมไว้ ตรวจ API key และสิทธิ์ consumer ก่อนเริ่มใหม่

Production ควรตั้ง cron/worker ให้รัน `node scripts/sync-games.mjs` ทุก 5–15 นาที และใช้ environment variables ของ server แทน `.env.local` ควรเสิร์ฟ bundle เกมจาก subdomain แยกเมื่อขึ้นจริง

ดูขั้นตอน deploy ด้วย GitHub Actions, Nginx และ systemd ที่ [`deploy/README.md`](deploy/README.md)
