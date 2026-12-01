# Video Automation Studio v1.0.0 — PSU Edition

[English README](README.md) · [สถานะการพัฒนา](DEVELOPMENT-STATUS.md) · [ประวัติรุ่น](CHANGELOG.md) · [คู่มือเผยแพร่](DEPLOYMENT.th.md)

เครื่องมือผลิตวิดีโอสาธิตเว็บแอปพลิเคชันสำหรับสำนักวิทยบริการ มหาวิทยาลัยสงขลานครินทร์ วิทยาเขตปัตตานี แยกการควบคุมหน้าจอออกจากการบรรยายเสียง ลดข้อผิดพลาดและทำซ้ำจาก Scenario เดิมได้

## สถาปัตยกรรมระบบ

![สถาปัตยกรรม Local-first: Portal เชื่อมไปยัง GitHub Release เพื่อดาวน์โหลดและติดตั้ง Studio บน Windows; Chrome, AutoHotkey และ OBS ทำงานในเครื่อง ส่วน AI Provider เชื่อมผ่าน HTTPS เมื่อเลือกใช้](portal/assets/architecture.svg)

Web Portal เป็นหน้าให้ข้อมูลและดาวน์โหลด ไม่ได้ควบคุมเครื่องผู้ใช้จาก Server. ไฟล์หน้า Portal อยู่ใน [portal/](portal/) พร้อมเผยแพร่ตาม [คู่มือ Deployment](DEPLOYMENT.th.md) ที่ URL เป้าหมาย https://secret.oas.psu.ac.th/vidauto-studio/ (ยังไม่ได้อัปโหลด)

## ความสามารถ

- จัดการโปรเจกต์, Scenario Editor, นำเข้า/ส่งออก JSON
- Playwright ควบคุม Chrome: เคลื่อนเมาส์ คลิก พิมพ์ภาษาไทยแบบ grapheme เลื่อนหน้าจอ เลือก Dropdown กดปุ่ม และรอเงื่อนไข
- Direct Access หรือ Manual Navigation ผ่าน AutoHotkey v2
- Login Session สำหรับ SSO/MFA ด้วยตนเอง, Visual Element Picker และ Element Library พร้อม Fallback Selectors
- AI Scenario Generator รองรับ OpenAI-compatible Chat Completions API เช่น dotBLUE AI
- Scenario Validation, Run Demo และ Run & Record ผ่าน OBS WebSocket v5
- UI ภาษาไทย, PSU Summer Color, รองรับโลโก้ OAR และ PSU Stidti จากทรัพยากรที่ได้รับอนุญาต

## ความต้องการและการติดตั้ง

Studio เป็น Local-first Windows application: Vue 3 / Bootstrap 5 + Node.js / Express ทำงานบนเครื่องเดียวกับ Chrome, AutoHotkey และ OBS ไม่ใช่เว็บไซต์ PHP หรือบริการ SaaS หลายผู้ใช้

| เครื่องมือ | รายละเอียด |
|---|---|
| Windows | Windows 11 (สภาพแวดล้อมที่ใช้ทดสอบ) |
| Node.js / npm | Node.js 22 ที่ใช้ทดสอบ |
| Chrome | Google Chrome ติดตั้งบนเครื่อง |
| OBS Studio | รองรับ WebSocket v5 สำหรับบันทึกอัตโนมัติ |
| AutoHotkey | v2 สำหรับ Manual Navigation (ทางเลือก) |
| AI API | API Key ของผู้ให้บริการ (ทางเลือก อาจมีโควตา/ค่าใช้จ่าย) |
| Git | สำหรับ clone; ไม่จำเป็นหากใช้ ZIP |

ขอสิทธิ์เข้าถึง private repository แล้วดาวน์โหลด Source code ZIP จาก [GitHub Release v1.0.0](https://github.com/Noung/video-automation-studio/releases/tag/v1.0.0) หรือ clone:

```powershell
git clone https://github.com/Noung/video-automation-studio.git
cd video-automation-studio
git checkout v1.0.0
npm ci
npm run setup:browser
```

กรณี ZIP ให้แตกไฟล์ เปิด Terminal ในโฟลเดอร์ที่มี package.json แล้วเริ่มจาก npm ci. เมื่อ Chrome เปิดหน้า Appearance ให้เลือก Light แล้วกลับ Terminal กด Enter เพื่อปิดและบันทึกการตั้งค่า

หากต้องการ Manual Navigation:

```powershell
winget install --id AutoHotkey.AutoHotkey --exact
```

หากมีชุดทรัพยากร PSU ที่ได้รับอนุญาต วางใน psu-brand/ แล้วรัน npm run setup:brand. Release ไม่รวมโลโก้หรือฟอนต์ ระบบยังใช้งานได้ด้วยฟอนต์สำรอง

```powershell
npm start
```

เปิด http://127.0.0.1:3210 ใน Chrome และเปิด Terminal ค้างไว้ หน้า About มีคู่มือภาษาไทยเพิ่มเติม เมื่อเลิกใช้ให้หยุดงาน ปิด Chrome สาธิต แล้วกด Ctrl+C ใน Terminal

## การตั้งค่า

**AI Provider:** เปิดเมนู AI Provider ระบุ Provider, Base URL, Model ID และ API Key ของตนเอง ทดสอบและบันทึก สำหรับ dotBLUE AI ค่าเริ่มต้นคือ https://ai.psu.blue/v1 และ PSU-LLM/psu-gemma. การสร้าง Scenario ส่ง URL คำสั่งและ metadata ขององค์ประกอบไปยัง AI ไม่ส่ง CSS Selector หรือ Cookie ในคำขอสร้าง Scenario

**OBS:** เปิด OBS Studio > Tools > WebSocket Server Settings เปิด Enable WebSocket server และ Authentication. ใน Studio เปิด OBS Settings กรอก Port (ปกติ 4455) และ Password ทดสอบและบันทึก ตั้ง Scene, Capture Source, Recording Path, รูปแบบไฟล์และ Audio Mixer ใน OBS เอง ตรวจ Preview และปิดเสียงที่ไม่ต้องการก่อนบันทึก Studio เชื่อมต่อ OBS บน 127.0.0.1 เท่านั้น

## ขั้นตอนผลิตวิดีโอ

1. สร้างโปรเจกต์ ระบุชื่อ URL และ Navigation Mode แล้วบันทึก
2. หากต้อง Login เลือก Manual Login / MFA และ Prepare Login Session เข้าสู่ระบบเอง แล้ว Close Login Browser โดยไม่ Logout
3. เพิ่มองค์ประกอบใน Element Library และใช้ Pick Element; Alt+P สลับโหมดเลือก/นำทาง
4. สร้าง Scenario เองหรือให้ AI สร้างจากคำสั่งภาษาไทย ตรวจ Preview ก่อนนำมาใช้
5. บันทึกและ Validate Scenario แก้ข้อผิดพลาด ตรวจคำเตือน แล้ว Run Demo เพื่อซ้อม
6. ปิด Chrome รอบซ้อมด้วย Stop / Close เตรียม OBS แล้ว Run & Record
7. ตรวจไฟล์ที่ OBS บันทึก ปิด Chrome และนำวิดีโอไปบรรยายเสียง/ตัดต่อ

## ข้อมูลและการสำรอง

| โฟลเดอร์ | ข้อมูล |
|---|---|
| projects/ | โปรเจกต์และ Scenario |
| chrome-profile/ | Chrome profile และ Login Session ร่วมกันทุกโปรเจกต์ |
| local-settings/ | AI API Key และ OBS Password (ไฟล์ไม่ได้เข้ารหัส) |
| psu-brand/, public/brand-local/ | ทรัพยากรแบรนด์เฉพาะเครื่อง |
| node_modules/ | Dependencies ที่ติดตั้งด้วย npm ci |

ข้อมูลเหล่านี้ไม่อยู่ใน Git/Source ZIP. สำรองด้วย Export Project JSON หรือสำรอง projects/ หลังหยุดงาน ตรวจข้อมูลลับใน JSON ก่อนแชร์ ห้ามใส่รหัสผ่านหรือ OTP ใน Scenario ใช้บัญชีทดสอบเมื่อทำได้

## ข้อจำกัด

- ใช้บน Windows interactive desktop แบบผู้ใช้เดียว; ไม่รองรับ shared hosting หรือ multi-user
- Picker จำกัด main document ของแท็บเดิม ไม่รองรับ iframe / Shadow DOM
- Validation ตรวจโครงสร้างและไวยากรณ์ CSS ไม่รับประกันองค์ประกอบจริงหรือ Session
- AI อาจสร้างขั้นตอนผิดความหมาย ต้องตรวจและซ้อมก่อนรัน
- OBS ต้องเปิดอยู่แล้ว Studio ไม่กำหนด Scene/เสียง/ตำแหน่งไฟล์แทนผู้ใช้ หากคำสั่ง OBS ไม่สำเร็จให้ตรวจสถานะด้วยตนเอง
- ทรัพยากร PSU/OAR ต้องได้รับอนุญาตก่อนแจกจ่าย; repository เป็น private

## การเผยแพร่และทดสอบ

แนะนำใช้ Web Server เป็นหน้าคู่มือและดาวน์โหลด ส่วน Studio ทำงานบน Windows ของผู้ใช้ ดู [DEPLOYMENT.th.md](DEPLOYMENT.th.md). ห้ามเปิด API ควบคุมเครื่องออกสู่อินเทอร์เน็ตโดยตรง

รัน npm test เพื่อทดสอบ regression แบบอัตโนมัติ ใช้ Chrome headless และ mock AI/OBS ไม่เรียก AI จริงหรือบันทึกวิดีโอจริง ส่วน Manual Navigation, SSO/MFA และ OBS จริงต้องทดสอบบน desktop ตามสภาพแวดล้อมผู้ใช้

สำนักวิทยบริการ มหาวิทยาลัยสงขลานครินทร์ วิทยาเขตปัตตานี

© 2569 สงวนลิขสิทธิ์ทุกประการ
