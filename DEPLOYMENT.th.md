# แนวทางเผยแพร่ Video Automation Studio v1.0.0

เป้าหมาย: https://secret.oas.psu.ac.th/vidauto-studio/

## 1. แนวทางที่แนะนำ

ใช้ Web Server เป็นหน้าแนะนำโครงการ คู่มือ และช่องทางดาวน์โหลด ให้ Studio รันบน Windows ของผู้ผลิตสื่อแต่ละคน

![Local-first architecture](portal/assets/architecture.svg)

FTP/SFTP เป็นการส่งไฟล์ ไม่ได้ติดตั้ง Node.js หรือเริ่ม process. รุ่นนี้ Express bind ที่ 127.0.0.1:3210 และหน้าเว็บใช้ root-relative URLs เช่น /api/run, /vendor/bootstrap, /app.js และ /about.html. จึงไม่รองรับการนำ public/ ไปวางใต้ /vidauto-studio/ โดยตรง ทั้ง frontend, API และ assets จะไม่ชี้ไปยังตำแหน่งที่ถูกต้อง

## 2. เผยแพร่หน้าแนะนำผ่าน FTP/SFTP

1. ให้ผู้ดูแลยืนยัน document root ของ virtual host, สิทธิ์เขียนไฟล์, HTTPS, access control และช่องทาง SFTP/FTPS. ยังไม่ได้ตรวจการตั้งค่าเครื่องจริง
2. สร้าง subdirectory vidauto-studio ใน document root ที่ได้รับอนุญาต เช่น public_html/vidauto-studio/ หากผู้ดูแลยืนยันว่า public_html เป็น document root
3. ใช้หน้า static ที่จัดทำไว้ใน portal/ แยกจาก public/index.html ของ Studio. ใช้ relative paths และรวมคู่มือไว้ในหน้าเดียว ไม่ต้องใช้ Node.js บน Web Server
4. ให้ลิงก์ไปยัง private GitHub Release: https://github.com/Noung/video-automation-studio/releases/tag/v1.0.0. ผู้ดาวน์โหลดต้องมีสิทธิ์ GitHub. หากจะ mirror ZIP ต้องได้รับอนุญาตและมี access control ก่อน
5. ใช้ FileZilla เชื่อมต่อ SFTP หรือ FTPS ตามที่ผู้ดูแลกำหนด (หลีกเลี่ยง FTP ไม่เข้ารหัส) แล้วอัปโหลด **ไฟล์และโฟลเดอร์ภายใน portal/** ไปยัง vidauto-studio/ โดยไม่สร้าง portal/ ซ้อนอีกชั้น
6. เปิด https://secret.oas.psu.ac.th/vidauto-studio/ ตรวจ HTTPS, links, สิทธิ์เข้าถึงและการแสดงผลบนมือถือ

โครงสร้างไฟล์พร้อมอัปโหลด (อยู่ใน portal/ ของ repository):

```text
<document-root>/vidauto-studio/
  index.html
  assets/
    style.css
    architecture.svg
    brand-local/
      oar-white.png
      hero-students.webp
```

ห้ามอัปโหลด .git/, node_modules/, chrome-profile/, projects/, local-settings/, recordings/, .env หรือทรัพยากร PSU ที่ยังไม่ได้รับอนุญาตให้เผยแพร่. ไม่ควรอัปโหลด server.js หรือ source ทั้งโครงการลงใน public document root

ทดสอบหน้า Portal บนเครื่องด้วยการเปิด portal/index.html ใน Chrome หรือรัน node scripts/test-portal.js หลัง npm ci เพื่อทดสอบการโหลดที่ subdirectory /vidauto-studio/ ทั้ง Desktop และ Mobile. Portal ใช้ PSU Summer Color และ font fallback.

ทรัพยากรภาพเฉพาะเครื่อง: สร้าง portal/assets/brand-local/ แล้วคัดลอก public/brand-local/oar-white.png (โลโก้เดียวกับ Studio ที่เตรียมด้วย npm run setup:brand) และภาพกลุ่มนักศึกษาที่เจ้าของโครงการให้มาในชื่อ hero-students.webp. อัปโหลดทั้งสองภาพพร้อมหน้า Portal เมื่อมีสิทธิ์เผยแพร่. โฟลเดอร์นี้ไม่อยู่ใน Git เพื่อไม่แจกจ่ายโลโก้หรือภาพบุคคลผ่าน Source ZIP; หากไม่มีภาพ หน้าเว็บแสดงข้อความชื่อสำนักและพื้นหลังสีครีมแทน. ไม่ต้องติดตั้งฟอนต์เพิ่ม

## 3. หากต้องการรัน Studio ผ่าน URL บน Web Server จริง

ยังไม่รองรับใน v1.0.0. ต้องพัฒนาต่อ ไม่ใช่เพียงเปลี่ยน base URL

| ประเด็น | สิ่งที่ต้องเตรียม |
|---|---|
| Runtime | Node.js process ที่ดูแลได้และ reverse proxy (Apache/Nginx หรือระบบของผู้ดูแล) |
| Subdirectory | Base path /vidauto-studio/ สำหรับ frontend, assets, API, About, redirect และ proxy routing |
| Browser / OBS | Windows ที่มี desktop session, Chrome, AutoHotkey และ OBS จริง; process บน Linux server จะไม่ควบคุม Chrome/OBS บนเครื่องผู้ใช้โดยอัตโนมัติ |
| Security | Authentication/authorization, CSRF protection, จำกัด URL/การเข้าถึงเครือข่ายและไฟล์, isolation, secrets, logging, TLS และ security testing |
| Data | แยก project, Chrome profile, OBS recording และ credential ต่อผู้ใช้ |

ทางเลือกในอนาคต: Web portal + local Windows agent ที่ยืนยันตัวตนและอนุญาตคำสั่งอย่างรัดกุม หรือ dedicated Windows workstation ที่ผู้มีสิทธิ์เข้าผ่าน Remote Desktop. ไม่แนะนำเปิด port 3210 หรือ 4455 ต่ออินเทอร์เน็ตหรือ reverse proxy API ปัจจุบันโดยตรง เพราะไม่มี login/authorization สำหรับบริการหลายผู้ใช้ และสามารถสั่งเปิดเว็บ/ไฟล์และทำงานใน browser session ได้

## 4. ติดตั้งบนเครื่องผู้ใช้

ดาวน์โหลด Source ZIP ที่ได้รับอนุญาต แตกไฟล์นอก document root แล้วทำตาม [README.th.md](README.th.md). ติดตั้ง Node.js 22, Chrome และ OBS/AutoHotkey ตามการใช้งาน รัน npm ci, npm run setup:browser, npm start และเปิด http://127.0.0.1:3210

การอัปเดต: สำรอง projects/ และ Export Project JSON, หยุด Studio, ดาวน์โหลดรุ่นใหม่จาก Release, ติดตั้ง dependencies ตาม lockfile แล้วทดสอบกับโปรเจกต์ตัวอย่างก่อนใช้ข้อมูลจริง ไม่เผยแพร่ credential หรือ profile

## 5. สถานะ

หน้า Portal พร้อมอัปโหลดจาก portal/ ใน main. ยังไม่ได้เชื่อมต่อ FTP, แก้ DNS, reverse proxy, document root หรืออัปโหลดไฟล์ไปยังเครื่อง secret.oas.psu.ac.th. ต้องให้ผู้ดูแลยืนยันสภาพแวดล้อมและสิทธิ์ก่อนดำเนินการจริง. Tag v1.0.0 คงเดิม; Portal เป็นงานเผยแพร่หลัง Release ไม่ได้แก้ runtime
