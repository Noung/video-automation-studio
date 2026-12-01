# สถานะการพัฒนา — v1.0.1

รุ่นแรกของ Local Windows Studio. เจ้าของโครงการยืนยันการทำงานโดยรวมตาม requirement รวมถึง OBS recording ก่อนปรับ UI สำหรับ Release. เอกสารนี้เป็น baseline สำหรับการพัฒนารุ่นถัดไป ไม่ใช่การรับรองความปลอดภัยสำหรับ public hosting

| ระยะ | ผลงาน | สถานะ |
|---|---|---|
| 1 | Playwright engine, smooth cursor, Thai typing, local fixture | เสร็จ |
| 2 | Project manager, scenario editor, runner | เสร็จ |
| 3 | Login Session, Visual Picker, Manual Pause, conditional waits | เสร็จ |
| 4 | AutoHotkey Manual Navigation | เสร็จ |
| 5.1 | AI Provider settings และ dotBLUE compatibility | เสร็จ |
| 5.2 | Element Library, fallback selectors, persistence | เสร็จ |
| 5.3 | AI Scenario Generator และ preview | เสร็จ |
| 5.4 | JSON import/export | เสร็จ |
| 5.5 | Scenario Validation และ preflight | เสร็จ |
| 6 | OBS WebSocket recording | เสร็จ |
| UI | Impeccable, PSU Summer Color, OAR, PSU Stidti, About, alerts | เสร็จ |
| Release | เอกสารไทย, regression, release notes และ Git baseline | v1.0.0 |

## การทดสอบ

ชุด npm test ครอบคลุม local fixture, project API, scenario, auth, picker, AI mock, AI scenario mock, JSON transfer, validation, OBS mock, UI, blank start และ library UI. ใช้ Chrome headless และข้อมูลทดสอบ ไม่ใช้บัญชีหรือ OBS recording จริงในรอบ regression

Release regression: PASS ทั้ง 13 ชุด (รันคำสั่งเดียวกับชุด npm test ทีละรายการใน release branch ก่อน commit). UI ตรวจ Desktop 1440px, Mobile 390px, การโหลดแบรนด์และ fallback, About และการซ่อนสถานะ. ไม่ได้ทดสอบติดตั้งใหม่บนเครื่องอื่นหรือ deploy Web Server จริง

การทดสอบโดยเจ้าของโครงการก่อน Release: Login Session, Manual Navigation, Element Library, dotBLUE AI, JSON import/export, Validation และ OBS recording ผ่านตามรายงานการใช้งาน. การทดสอบจริงขึ้นกับเว็บไซต์, บัญชี, desktop และ OBS configuration ของแต่ละเครื่อง

## ข้อจำกัดและงานต่อยอด

- Single-user localhost, Windows interactive desktop; ไม่มี remote agent หรือ subdirectory runtime deployment
- ไม่แจกจ่าย PSU/OAR logo และ font binaries จนกว่าจะยืนยันสิทธิ์
- AI/OBS settings เป็น local plaintext; Chrome profile ใช้ร่วมกันทุกโปรเจกต์
- Picker ไม่รองรับ iframe/Shadow DOM; CSS validation ไม่ใช่ live-site validation; การประเมินเวลาเป็นค่าประมาณ
- Impeccable มีข้อยกเว้นพื้นหลังสีครีมตาม PSU Summer Color และข้อจำกัดการสแกน Bootstrap ที่ serve ผ่าน Express

พิจารณา installer, credential encryption, profile แยกโปรเจกต์, timing และ selector support ตามความต้องการจริง. หากเผยแพร่ผ่าน Web Server ให้เริ่มจาก static distribution portal ตาม DEPLOYMENT.th.md; remote control/multi-user ต้องออกแบบความปลอดภัยและสถาปัตยกรรมใหม่

## งานเผยแพร่หลัง Release v1.0.0

จัดทำ Static Project Portal ใน portal/ พร้อมแผนภาพ SVG ที่ใช้ร่วมกับ README.md และ README.th.md. ใช้ PSU Summer Color, รองรับมือถือ, มีคู่มือติดตั้งและลิงก์ไปยัง private GitHub Release. ไม่เปลี่ยน runtime หรือ tag v1.0.0; ยังไม่ได้อัปโหลด Web Server จริง. ทดสอบด้วย node scripts/test-portal.js

ผลทดสอบ Portal: PASS ที่ 1440, 390 และ 320px บน Chrome headless ผ่าน subdirectory จำลอง /vidauto-studio/; ตรวจการโหลด CSS/SVG, navigation anchors, ลิงก์ Release, การไม่มี request ภายนอกเมื่อเปิดหน้า และ preview จากไฟล์โดยตรง. ยังไม่ได้ทดสอบดาวน์โหลดด้วยบัญชีผู้ใช้รายอื่นหรือ Web Server จริง

Portal brand polish: เพิ่มโลโก้ OAR เดียวกับแอป, Hero photo overlay แบบ CSS, SVG icons ในเมนูทั้ง 4 รายการ และใช้ชื่อผลิตภัณฑ์โดยไม่มีชื่อรุ่นย่อยด้านแบรนด์. ภาพเฉพาะเครื่องอยู่ใน portal/assets/brand-local/ ซึ่งไม่ติด Git. คง tag ของ Release เดิมในช่วงปรับ Portal

ผลทดสอบ brand polish: PASS ทั้ง 3 viewport, โหลดโลโก้ OAR จริงจากเครื่อง, ใช้ภาพจำลองทดสอบ Hero เนื่องจากไฟล์ภาพแนบยังต้องคัดลอกเข้าเครื่อง Windows, ทดสอบ fallback เมื่อไม่มีภาพทั้งสอง. ยังไม่ได้ตรวจภาพนักศึกษาจริงใน Portal หรืออัปโหลดการปรับปรุงขึ้น Server

Portal release CTA: ปรับเฉพาะกล่อง Stable release เป็น cosmic gradient สีน้ำเงินเข้ม–คราม–ม่วง พร้อมจุดแสงเล็ก ๆ ด้วย CSS, ข้อความสีขาว และปุ่มหลักพื้นขาว. ไม่เพิ่มไฟล์ภาพหรือ dependency และไม่เปลี่ยน runtime หรือ Release v1.0.0

## Release v1.0.1

ปรับชื่อผลิตภัณฑ์ในเอกสารและ Release ให้เป็น Video Automation Studio เท่านั้น รวม Portal และแผนภาพที่ปรับปรุงหลัง v1.0.0. คง PSU Brand และ OAR logo ตามเดิม ไม่เปลี่ยนฟังก์ชัน runtime. เก็บ tag v1.0.0 เป็นประวัติเดิมโดยไม่ rewrite Git history
