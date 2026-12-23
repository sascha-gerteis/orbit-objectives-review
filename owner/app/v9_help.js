/* ORBIT 10 — context-specific, offline Read / Watch guidance. */
(function () {
  'use strict';
  const A = window.Orbit, H = A.actionHandlers, e = A.e, t = A.t;
  const guides = {
  "overview": {
    "id": "overview",
    "title": "Owner overview",
    "titleTh": "ภาพรวมเจ้าของ",
    "intro": "Start with the results, then go straight to the people or decision behind them.",
    "introTh": "เริ่มจากผลลัพธ์ แล้วเปิดดูคนหรือเรื่องที่ต้องตัดสินใจ",
    "steps": [
      {
        "title": "Start with what matters",
        "titleTh": "เริ่มจากสิ่งสำคัญ",
        "body": "Choose All hotels or one property. The first row opens Employees, Financial projections, Approvals & issues and the Daily report.",
        "bodyTh": "เลือกทุกโรงแรมหรือโรงแรมเดียว แถวแรกเปิดพนักงาน ประมาณการ อนุมัติและปัญหา และรายงานประจำวัน",
        "at": 0
      },
      {
        "title": "See the property and its team",
        "titleTh": "ดูโรงแรมและทีม",
        "body": "Hotels compares the same capabilities across the three sample properties. People opens the complete searchable employee directory.",
        "bodyTh": "โรงแรมเปรียบเทียบความสามารถเดียวกันทั้งสามแห่ง บุคลากรเปิดรายชื่อพนักงานที่ค้นหาได้",
        "at": 12
      },
      {
        "title": "Understand responsibilities",
        "titleTh": "เข้าใจหน้าที่",
        "body": "Open a person to see their role, reporting manager, responsibilities and active assignments. Operational tickets stay separately labeled.",
        "bodyTh": "เปิดพนักงานเพื่อดูบทบาท ผู้จัดการ หน้าที่ และงานที่เปิด ใบงานปฏิบัติการแสดงแยก",
        "at": 36
      },
      {
        "title": "Follow the same work",
        "titleTh": "ติดตามงานเดียวกัน",
        "body": "Assigned work uses the same records as Team Today. Daily updates shows the team’s submitted goals, achievements and learning.",
        "bodyTh": "งานที่มอบหมายใช้รายการเดียวกับหน้าวันนี้ของทีม สรุปประจำวันแสดงเป้าหมาย ผลงาน และสิ่งที่เรียนรู้ที่ส่งแล้ว",
        "at": 48
      },
      {
        "title": "Plan ahead",
        "titleTh": "วางแผนล่วงหน้า",
        "body": "Open Finance for 12-month revenue and operating-profit projections, editable scenarios, budgets and 13-week cash planning. These remain clearly separate from actual results.",
        "bodyTh": "เปิดการเงินเพื่อดูประมาณการรายได้และกำไรดำเนินงาน 12 เดือน สถานการณ์ งบประมาณ และแผนเงินสด 13 สัปดาห์ ซึ่งแยกจากผลจริง",
        "at": 60
      }
    ],
    "duration": 72,
    "video": "../assets/media/release/owner-10.mp4",
    "poster": "../assets/media/release/owner-10.jpg",
    "captions": {
      "en": "../assets/media/release/owner-10.en.vtt",
      "th": "../assets/media/release/owner-10.th.vtt"
    },
    "release": "10.0"
  },
  "hotels": {
    "id": "hotels",
    "title": "Your hotels",
    "titleTh": "โรงแรมของคุณ",
    "intro": "Compare the properties, then explore the hotel you need.",
    "introTh": "เปรียบเทียบโรงแรม แล้วเปิดโรงแรมที่ต้องการ",
    "steps": [
      {
        "title": "Compare the properties",
        "titleTh": "เปรียบเทียบโรงแรม",
        "body": "Each hotel card brings its occupancy, revenue and current condition together.",
        "bodyTh": "การ์ดโรงแรมแสดงอัตราเข้าพัก รายได้ และสภาพปัจจุบันในที่เดียว"
      },
      {
        "title": "Choose a hotel",
        "titleTh": "เลือกโรงแรม",
        "body": "Open a property card or select the hotel in the top bar. All hotels use the same capabilities.",
        "bodyTh": "เปิดการ์ดหรือเลือกโรงแรมด้านบน ทุกโรงแรมมีความสามารถชุดเดียวกัน"
      },
      {
        "title": "Explore the property",
        "titleTh": "สำรวจโรงแรม",
        "body": "Use the model controls to explore the hotel. Open a department for the operating detail behind the space.",
        "bodyTh": "ใช้ปุ่มแบบจำลองเพื่อสำรวจโรงแรม แล้วเปิดแผนกเพื่อดูรายละเอียดการทำงาน"
      }
    ],
    "selectors": [
      ".v9-hotels,.v7-property-grid",
      ".v9-hotel-card,.v7-property-card",
      ".v9-hotel-card,.v7-properties"
    ],
    "route": "/group/home?view=hotels",
    "department": null,
    "tab": null,
    "tool": null,
    "duration": 18,
    "video": "media/help/hotels.mp4",
    "poster": "media/help/hotels.jpg",
    "captions": {
      "en": "media/help/hotels.en.vtt",
      "th": "media/help/hotels.th.vtt"
    },
    "referenceLayout": true
  },
  "performance": {
    "id": "performance",
    "title": "Hotel performance",
    "titleTh": "ผลการดำเนินงานโรงแรม",
    "intro": "Every department is visible from one page.",
    "introTh": "เห็นทุกแผนกจากหน้าเดียว",
    "steps": [
      {
        "title": "Choose the property scope",
        "titleTh": "เลือกขอบเขตโรงแรม",
        "body": "Keep All hotels to compare the portfolio, or choose a single property.",
        "bodyTh": "เลือกทุกโรงแรมเพื่อดูทั้งกลุ่ม หรือเลือกโรงแรมเดียว"
      },
      {
        "title": "Choose a department",
        "titleTh": "เลือกแผนก",
        "body": "Use the illustrated department cards to open the area you want to understand.",
        "bodyTh": "ใช้การ์ดภาพแผนกเพื่อเปิดด้านที่ต้องการดู"
      },
      {
        "title": "Read the outcome and source",
        "titleTh": "ดูผลลัพธ์และข้อมูลต้นทาง",
        "body": "See the summary first, then open the clearly labelled records for more detail.",
        "bodyTh": "ดูสรุปก่อน แล้วเปิดรายการที่มีชื่อชัดเจนเพื่อดูรายละเอียด"
      }
    ],
    "selectors": [
      ".scope-switch",
      ".v9-department-grid,.v7-department-grid",
      ".v9-department-grid,.v7-department-grid"
    ],
    "route": "/group/departments",
    "department": null,
    "tab": null,
    "tool": null,
    "duration": 18,
    "video": "media/help/performance.mp4",
    "poster": "media/help/performance.jpg",
    "captions": {
      "en": "media/help/performance.en.vtt",
      "th": "media/help/performance.th.vtt"
    },
    "referenceLayout": true
  },
  "department-rooms": {
    "id": "department-rooms",
    "title": "Front office & rooms",
    "titleTh": "บริการส่วนหน้าและห้องพัก",
    "intro": "Track arrivals, departures and room readiness.",
    "introTh": "ติดตามการมาถึง การเช็กเอาต์ และความพร้อมห้องพัก",
    "steps": [
      {
        "title": "Check the room picture",
        "titleTh": "ตรวจภาพรวมห้องพัก",
        "body": "Read the room status and arrivals summary before opening an individual room.",
        "bodyTh": "ดูสถานะห้องและสรุปแขกเข้า ก่อนเปิดห้องรายห้อง"
      },
      {
        "title": "Open a stay or room",
        "titleTh": "เปิดการเข้าพักหรือห้อง",
        "body": "Choose a reservation or room to see dates, service notes and readiness.",
        "bodyTh": "เลือกการจองหรือห้องเพื่อดูวันที่ บันทึกบริการ และความพร้อม"
      },
      {
        "title": "Follow the next owner",
        "titleTh": "ติดตามผู้รับผิดชอบถัดไป",
        "body": "Use the handover or case record when another department must act. A repair alone does not release a room.",
        "bodyTh": "ใช้การส่งต่อหรือเคสเมื่อแผนกอื่นต้องดำเนินการ การซ่อมเสร็จอย่างเดียวยังไม่เปิดห้อง"
      }
    ],
    "selectors": [
      "#main h1",
      ".v9-department-stats,.kpis,.v7-department-page",
      ".v9-dept-tabbar,.tabs,.department-tabs"
    ],
    "route": "/azure/departments/rooms",
    "department": "rooms",
    "tab": null,
    "tool": null,
    "duration": 18,
    "video": "media/help/department-rooms.mp4",
    "poster": "media/help/department-rooms.jpg",
    "captions": {
      "en": "media/help/department-rooms.en.vtt",
      "th": "media/help/department-rooms.th.vtt"
    },
    "referenceLayout": true
  },
  "staff-department-rooms": {
    "id": "staff-department-rooms",
    "title": "My department · Front office & rooms",
    "titleTh": "แผนกของฉัน · บริการส่วนหน้าและห้องพัก",
    "intro": "Track arrivals, departures and room readiness.",
    "introTh": "ติดตามการมาถึง การเช็กเอาต์ และความพร้อมห้องพัก",
    "steps": [
      {
        "title": "Read your department picture",
        "titleTh": "ดูภาพรวมแผนกของคุณ",
        "body": "Start with the department totals and the records that need attention in your hotel.",
        "bodyTh": "เริ่มจากยอดรวมแผนกและรายการที่ต้องดูแลในโรงแรมของคุณ"
      },
      {
        "title": "Open a stay or room",
        "titleTh": "เปิดการเข้าพักหรือห้อง",
        "body": "Choose a reservation or room to see dates, service notes and readiness.",
        "bodyTh": "เลือกการจองหรือห้องเพื่อดูวันที่ บันทึกบริการ และความพร้อม"
      },
      {
        "title": "Use your tools directly",
        "titleTh": "เปิดเครื่องมือได้ตรงนี้",
        "body": "The tools on this page open the checklist, draft or request you need. Your role determines the available actions.",
        "bodyTh": "เครื่องมือในหน้านี้เปิดเช็กลิสต์ แบบร่าง หรือคำขอที่ต้องใช้ได้ทันที การดำเนินการขึ้นกับบทบาทของคุณ"
      }
    ],
    "selectors": [
      ".v9-department",
      ".v9-sales-pipeline,.v9-register-section",
      ".v9-dept-tools"
    ],
    "route": null,
    "department": "rooms",
    "tab": "operations",
    "tool": null,
    "duration": 18,
    "video": "media/help/staff-department-rooms.mp4",
    "poster": "media/help/staff-department-rooms.jpg",
    "captions": {
      "en": "media/help/staff-department-rooms.en.vtt",
      "th": "media/help/staff-department-rooms.th.vtt"
    },
    "referenceLayout": true
  },
  "department-housekeeping": {
    "id": "department-housekeeping",
    "title": "Housekeeping",
    "titleTh": "แม่บ้าน",
    "intro": "See which rooms need cleaning, inspection or release.",
    "introTh": "ดูห้องที่ต้องทำความสะอาด ตรวจรับ หรือเปิดให้บริการ",
    "steps": [
      {
        "title": "Read room readiness",
        "titleTh": "ดูความพร้อมห้อง",
        "body": "Check the room board or timeline for dirty, cleaning, inspection and ready states.",
        "bodyTh": "ดูผังห้องหรือตารางเวลาเพื่อแยกห้องสกปรก กำลังทำ รอตรวจ และพร้อมใช้"
      },
      {
        "title": "Open the room check",
        "titleTh": "เปิดการตรวจห้อง",
        "body": "Choose the room or inspection to see its checklist and recorded exceptions.",
        "bodyTh": "เลือกห้องหรือการตรวจเพื่อดูเช็กลิสต์และข้อผิดปกติที่บันทึกไว้"
      },
      {
        "title": "Keep the handover clear",
        "titleTh": "ส่งต่องานให้ชัดเจน",
        "body": "Record the result and send unresolved maintenance items to the responsible team.",
        "bodyTh": "บันทึกผล แล้วส่งรายการซ่อมที่ยังไม่เสร็จให้ทีมที่รับผิดชอบ"
      }
    ],
    "selectors": [
      "#main h1",
      ".v9-department-stats,.kpis,.v7-department-page",
      ".v9-dept-tabbar,.tabs,.department-tabs"
    ],
    "route": "/azure/departments/housekeeping",
    "department": "housekeeping",
    "tab": null,
    "tool": null,
    "duration": 18,
    "video": "media/help/department-housekeeping.mp4",
    "poster": "media/help/department-housekeeping.jpg",
    "captions": {
      "en": "media/help/department-housekeeping.en.vtt",
      "th": "media/help/department-housekeeping.th.vtt"
    },
    "referenceLayout": true
  },
  "staff-department-housekeeping": {
    "id": "staff-department-housekeeping",
    "title": "My department · Housekeeping",
    "titleTh": "แผนกของฉัน · แม่บ้าน",
    "intro": "See which rooms need cleaning, inspection or release.",
    "introTh": "ดูห้องที่ต้องทำความสะอาด ตรวจรับ หรือเปิดให้บริการ",
    "steps": [
      {
        "title": "Read your department picture",
        "titleTh": "ดูภาพรวมแผนกของคุณ",
        "body": "Start with the department totals and the records that need attention in your hotel.",
        "bodyTh": "เริ่มจากยอดรวมแผนกและรายการที่ต้องดูแลในโรงแรมของคุณ"
      },
      {
        "title": "Open the room or inspection",
        "titleTh": "เปิดห้องหรือการตรวจ",
        "body": "Open an assigned room for its status and timeline. Use Room inspection for its checklist and recorded exceptions.",
        "bodyTh": "เปิดห้องที่มอบหมายเพื่อดูสถานะและตารางเวลา ใช้เครื่องมือตรวจห้องพักเพื่อดูเช็กลิสต์และข้อผิดปกติ"
      },
      {
        "title": "Use your tools directly",
        "titleTh": "เปิดเครื่องมือได้ตรงนี้",
        "body": "The tools on this page open the checklist, draft or request you need. Your role determines the available actions.",
        "bodyTh": "เครื่องมือในหน้านี้เปิดเช็กลิสต์ แบบร่าง หรือคำขอที่ต้องใช้ได้ทันที การดำเนินการขึ้นกับบทบาทของคุณ"
      }
    ],
    "selectors": [
      ".v9-department",
      ".v9-sales-pipeline,.v9-register-section",
      ".v9-dept-tools"
    ],
    "route": null,
    "department": "housekeeping",
    "tab": "operations",
    "tool": null,
    "duration": 18,
    "video": "media/help/staff-department-housekeeping.mp4",
    "poster": "media/help/staff-department-housekeeping.jpg",
    "captions": {
      "en": "media/help/staff-department-housekeeping.en.vtt",
      "th": "media/help/staff-department-housekeeping.th.vtt"
    },
    "referenceLayout": true
  },
  "department-guest": {
    "id": "department-guest",
    "title": "Guest experience & events",
    "titleTh": "ประสบการณ์แขกและอีเวนต์",
    "intro": "Understand guest feedback, service recovery and event readiness.",
    "introTh": "เข้าใจความคิดเห็นแขก การแก้ไขบริการ และความพร้อมอีเวนต์",
    "steps": [
      {
        "title": "Read guest feedback",
        "titleTh": "อ่านความคิดเห็นแขก",
        "body": "Use ratings and sentiment to locate the feedback that needs attention.",
        "bodyTh": "ใช้คะแนนและสรุปความรู้สึกเพื่อหาความคิดเห็นที่ต้องดูแล"
      },
      {
        "title": "Open the source record",
        "titleTh": "เปิดข้อมูลต้นทาง",
        "body": "Read the guest comment or event brief before assigning a follow-up.",
        "bodyTh": "อ่านความคิดเห็นจริงหรือรายละเอียดอีเวนต์ก่อนมอบหมายติดตาม"
      },
      {
        "title": "Track the handover",
        "titleTh": "ติดตามการส่งต่อ",
        "body": "Check the responsible person, event date and outstanding dependencies in the linked work.",
        "bodyTh": "ตรวจผู้รับผิดชอบ วันอีเวนต์ และสิ่งที่ต้องรอในงานที่เชื่อมไว้"
      }
    ],
    "selectors": [
      "#main h1",
      ".v9-department-stats,.kpis,.v7-department-page",
      ".v9-dept-tabbar,.tabs,.department-tabs"
    ],
    "route": "/azure/departments/guest",
    "department": "guest",
    "tab": null,
    "tool": null,
    "duration": 18,
    "video": "media/help/department-guest.mp4",
    "poster": "media/help/department-guest.jpg",
    "captions": {
      "en": "media/help/department-guest.en.vtt",
      "th": "media/help/department-guest.th.vtt"
    },
    "referenceLayout": true
  },
  "staff-department-guest": {
    "id": "staff-department-guest",
    "title": "My department · Guest experience & events",
    "titleTh": "แผนกของฉัน · ประสบการณ์แขกและอีเวนต์",
    "intro": "Understand guest feedback, service recovery and event readiness.",
    "introTh": "เข้าใจความคิดเห็นแขก การแก้ไขบริการ และความพร้อมอีเวนต์",
    "steps": [
      {
        "title": "Read your department picture",
        "titleTh": "ดูภาพรวมแผนกของคุณ",
        "body": "Start with the department totals and the records that need attention in your hotel.",
        "bodyTh": "เริ่มจากยอดรวมแผนกและรายการที่ต้องดูแลในโรงแรมของคุณ"
      },
      {
        "title": "Read the guest or event record",
        "titleTh": "อ่านรายการแขกหรืออีเวนต์",
        "body": "Read the guest comment or event brief before recording follow-up work. Managers can assign a follow-up.",
        "bodyTh": "อ่านความคิดเห็นแขกหรือรายละเอียดอีเวนต์ก่อนบันทึกงานติดตาม ผู้จัดการมอบหมายงานติดตามได้"
      },
      {
        "title": "Use your tools directly",
        "titleTh": "เปิดเครื่องมือได้ตรงนี้",
        "body": "The tools on this page open the checklist, draft or request you need. Your role determines the available actions.",
        "bodyTh": "เครื่องมือในหน้านี้เปิดเช็กลิสต์ แบบร่าง หรือคำขอที่ต้องใช้ได้ทันที การดำเนินการขึ้นกับบทบาทของคุณ"
      }
    ],
    "selectors": [
      ".v9-department",
      ".v9-sales-pipeline,.v9-register-section",
      ".v9-dept-tools"
    ],
    "route": null,
    "department": "guest",
    "tab": "operations",
    "tool": null,
    "duration": 18,
    "video": "media/help/staff-department-guest.mp4",
    "poster": "media/help/staff-department-guest.jpg",
    "captions": {
      "en": "media/help/staff-department-guest.en.vtt",
      "th": "media/help/staff-department-guest.th.vtt"
    },
    "referenceLayout": true
  },
  "department-engineering": {
    "id": "department-engineering",
    "title": "Engineering",
    "titleTh": "วิศวกรรม",
    "intro": "Follow equipment condition, maintenance and repair handovers.",
    "introTh": "ติดตามสภาพอุปกรณ์ การบำรุงรักษา และการส่งต่องานซ่อม",
    "steps": [
      {
        "title": "Check the exceptions",
        "titleTh": "ดูข้อผิดปกติ",
        "body": "Start with maintenance holds, overdue service and equipment needing attention.",
        "bodyTh": "เริ่มจากห้องปิดซ่อม งานบริการเกินกำหนด และอุปกรณ์ที่ต้องดูแล"
      },
      {
        "title": "Open the equipment",
        "titleTh": "เปิดอุปกรณ์",
        "body": "See the asset, location, service schedule and linked repair before acting.",
        "bodyTh": "ดูอุปกรณ์ สถานที่ กำหนดบริการ และงานซ่อมที่เชื่อมไว้ก่อนดำเนินการ"
      },
      {
        "title": "Record and hand over",
        "titleTh": "บันทึกและส่งต่อ",
        "body": "Keep tests, parts and the result with the work record; follow the independent release process.",
        "bodyTh": "เก็บผลทดสอบ อะไหล่ และผลสำเร็จกับงาน แล้วทำตามขั้นตอนตรวจรับโดยผู้รับผิดชอบ"
      }
    ],
    "selectors": [
      "#main h1",
      ".v9-department-stats,.kpis,.v7-department-page",
      ".v9-dept-tabbar,.tabs,.department-tabs"
    ],
    "route": "/azure/departments/engineering",
    "department": "engineering",
    "tab": null,
    "tool": null,
    "duration": 18,
    "video": "media/help/department-engineering.mp4",
    "poster": "media/help/department-engineering.jpg",
    "captions": {
      "en": "media/help/department-engineering.en.vtt",
      "th": "media/help/department-engineering.th.vtt"
    },
    "referenceLayout": true
  },
  "staff-department-engineering": {
    "id": "staff-department-engineering",
    "title": "My department · Engineering",
    "titleTh": "แผนกของฉัน · วิศวกรรม",
    "intro": "Follow equipment condition, maintenance and repair handovers.",
    "introTh": "ติดตามสภาพอุปกรณ์ การบำรุงรักษา และการส่งต่องานซ่อม",
    "steps": [
      {
        "title": "Read your department picture",
        "titleTh": "ดูภาพรวมแผนกของคุณ",
        "body": "Start with the department totals and the records that need attention in your hotel.",
        "bodyTh": "เริ่มจากยอดรวมแผนกและรายการที่ต้องดูแลในโรงแรมของคุณ"
      },
      {
        "title": "Open the equipment or plan",
        "titleTh": "เปิดอุปกรณ์หรือแผน",
        "body": "Open Equipment or Maintenance plan for condition, location and next service. Use Maintenance desk for checks and handovers.",
        "bodyTh": "เปิดอุปกรณ์หรือแผนบำรุงรักษาเพื่อดูสภาพ สถานที่ และบริการครั้งถัดไป ใช้เครื่องมืองานช่างสำหรับการตรวจและส่งต่อ"
      },
      {
        "title": "Use your tools directly",
        "titleTh": "เปิดเครื่องมือได้ตรงนี้",
        "body": "The tools on this page open the checklist, draft or request you need. Your role determines the available actions.",
        "bodyTh": "เครื่องมือในหน้านี้เปิดเช็กลิสต์ แบบร่าง หรือคำขอที่ต้องใช้ได้ทันที การดำเนินการขึ้นกับบทบาทของคุณ"
      }
    ],
    "selectors": [
      ".v9-department",
      ".v9-sales-pipeline,.v9-register-section",
      ".v9-dept-tools"
    ],
    "route": null,
    "department": "engineering",
    "tab": "operations",
    "tool": null,
    "duration": 18,
    "video": "media/help/staff-department-engineering.mp4",
    "poster": "media/help/staff-department-engineering.jpg",
    "captions": {
      "en": "media/help/staff-department-engineering.en.vtt",
      "th": "media/help/staff-department-engineering.th.vtt"
    },
    "referenceLayout": true
  },
  "department-food": {
    "id": "department-food",
    "title": "Food & beverage",
    "titleTh": "อาหารและเครื่องดื่ม",
    "intro": "Connect best sellers and service with ingredient controls.",
    "introTh": "เชื่อมเมนูขายดีและบริการกับการควบคุมวัตถุดิบ",
    "steps": [
      {
        "title": "Review the best sellers",
        "titleTh": "ดูเมนูขายดี",
        "body": "Use the menu photographs and sales figures to see what guests order most.",
        "bodyTh": "ใช้ภาพเมนูและยอดขายเพื่อดูสิ่งที่แขกสั่งมากที่สุด"
      },
      {
        "title": "Open service or stock",
        "titleTh": "เปิดบริการหรือสต็อก",
        "body": "Check order details, ingredient quantities and recorded batch information.",
        "bodyTh": "ตรวจรายละเอียดออเดอร์ จำนวนวัตถุดิบ และข้อมูลล็อต"
      },
      {
        "title": "Follow food exceptions",
        "titleTh": "ติดตามข้อผิดปกติอาหาร",
        "body": "Use the kitchen controls and case handover for shortages, expiry checks and unresolved issues.",
        "bodyTh": "ใช้การควบคุมครัวและการส่งต่อเคสสำหรับของขาด การตรวจวันหมดอายุ และปัญหาค้าง"
      }
    ],
    "selectors": [
      "#main h1",
      ".v9-department-stats,.kpis,.v7-department-page",
      ".v9-dept-tabbar,.tabs,.department-tabs"
    ],
    "route": "/azure/departments/food",
    "department": "food",
    "tab": null,
    "tool": null,
    "duration": 18,
    "video": "media/help/department-food.mp4",
    "poster": "media/help/department-food.jpg",
    "captions": {
      "en": "media/help/department-food.en.vtt",
      "th": "media/help/department-food.th.vtt"
    },
    "referenceLayout": true
  },
  "staff-department-food": {
    "id": "staff-department-food",
    "title": "My department · Food & beverage",
    "titleTh": "แผนกของฉัน · อาหารและเครื่องดื่ม",
    "intro": "Connect best sellers and service with ingredient controls.",
    "introTh": "เชื่อมเมนูขายดีและบริการกับการควบคุมวัตถุดิบ",
    "steps": [
      {
        "title": "Read your department picture",
        "titleTh": "ดูภาพรวมแผนกของคุณ",
        "body": "Start with the department totals and the records that need attention in your hotel.",
        "bodyTh": "เริ่มจากยอดรวมแผนกและรายการที่ต้องดูแลในโรงแรมของคุณ"
      },
      {
        "title": "Open service and stock",
        "titleTh": "เปิดบริการและสต็อก",
        "body": "Open Service orders and Kitchen stock for order details, quantities and expiry dates. Use Kitchen & food controls for batch checks.",
        "bodyTh": "เปิดออเดอร์บริการและสต็อกครัวเพื่อดูรายละเอียด จำนวน และวันหมดอายุ ใช้เครื่องมือครัวและวัตถุดิบเพื่อตรวจล็อต"
      },
      {
        "title": "Use your tools directly",
        "titleTh": "เปิดเครื่องมือได้ตรงนี้",
        "body": "The tools on this page open the checklist, draft or request you need. Your role determines the available actions.",
        "bodyTh": "เครื่องมือในหน้านี้เปิดเช็กลิสต์ แบบร่าง หรือคำขอที่ต้องใช้ได้ทันที การดำเนินการขึ้นกับบทบาทของคุณ"
      }
    ],
    "selectors": [
      ".v9-department",
      ".v9-sales-pipeline,.v9-register-section",
      ".v9-dept-tools"
    ],
    "route": null,
    "department": "food",
    "tab": "operations",
    "tool": null,
    "duration": 18,
    "video": "media/help/staff-department-food.mp4",
    "poster": "media/help/staff-department-food.jpg",
    "captions": {
      "en": "media/help/staff-department-food.en.vtt",
      "th": "media/help/staff-department-food.th.vtt"
    },
    "referenceLayout": true
  },
  "department-security": {
    "id": "department-security",
    "title": "Security",
    "titleTh": "รักษาความปลอดภัย",
    "intro": "Review public-area incidents and the response behind them.",
    "introTh": "ตรวจเหตุการณ์ในพื้นที่ส่วนกลางและการตอบสนอง",
    "steps": [
      {
        "title": "Choose the incident",
        "titleTh": "เลือกเหตุการณ์",
        "body": "Open the public-area case or camera demonstration that needs review.",
        "bodyTh": "เปิดเคสพื้นที่ส่วนกลางหรือตัวอย่างกล้องที่ต้องตรวจ"
      },
      {
        "title": "Review the context",
        "titleTh": "ตรวจบริบท",
        "body": "Read the location, time and evidence before recording a response.",
        "bodyTh": "อ่านสถานที่ เวลา และหลักฐานก่อนบันทึกการตอบสนอง"
      },
      {
        "title": "Track the responsible team",
        "titleTh": "ติดตามทีมรับผิดชอบ",
        "body": "Use the case handover to see who is responding and what remains open.",
        "bodyTh": "ใช้การส่งต่อเคสเพื่อดูผู้ตอบสนองและรายการที่ยังไม่เสร็จ"
      }
    ],
    "selectors": [
      "#main h1",
      ".v9-department-stats,.kpis,.v7-department-page",
      ".v9-dept-tabbar,.tabs,.department-tabs"
    ],
    "route": "/azure/departments/security",
    "department": "security",
    "tab": null,
    "tool": null,
    "duration": 18,
    "video": "media/help/department-security.mp4",
    "poster": "media/help/department-security.jpg",
    "captions": {
      "en": "media/help/department-security.en.vtt",
      "th": "media/help/department-security.th.vtt"
    },
    "referenceLayout": true
  },
  "staff-department-security": {
    "id": "staff-department-security",
    "title": "My department · Security",
    "titleTh": "แผนกของฉัน · รักษาความปลอดภัย",
    "intro": "Review public-area incidents and the response behind them.",
    "introTh": "ตรวจเหตุการณ์ในพื้นที่ส่วนกลางและการตอบสนอง",
    "steps": [
      {
        "title": "Read your department picture",
        "titleTh": "ดูภาพรวมแผนกของคุณ",
        "body": "Start with the department totals and the records that need attention in your hotel.",
        "bodyTh": "เริ่มจากยอดรวมแผนกและรายการที่ต้องดูแลในโรงแรมของคุณ"
      },
      {
        "title": "Review the context",
        "titleTh": "ตรวจบริบท",
        "body": "Read the location, time and evidence before recording a response.",
        "bodyTh": "อ่านสถานที่ เวลา และหลักฐานก่อนบันทึกการตอบสนอง"
      },
      {
        "title": "Use your tools directly",
        "titleTh": "เปิดเครื่องมือได้ตรงนี้",
        "body": "The tools on this page open the checklist, draft or request you need. Your role determines the available actions.",
        "bodyTh": "เครื่องมือในหน้านี้เปิดเช็กลิสต์ แบบร่าง หรือคำขอที่ต้องใช้ได้ทันที การดำเนินการขึ้นกับบทบาทของคุณ"
      }
    ],
    "selectors": [
      ".v9-department",
      ".v9-sales-pipeline,.v9-register-section",
      ".v9-dept-tools"
    ],
    "route": null,
    "department": "security",
    "tab": "operations",
    "tool": null,
    "duration": 18,
    "video": "media/help/staff-department-security.mp4",
    "poster": "media/help/staff-department-security.jpg",
    "captions": {
      "en": "media/help/staff-department-security.en.vtt",
      "th": "media/help/staff-department-security.th.vtt"
    },
    "referenceLayout": true
  },
  "department-purchasing": {
    "id": "department-purchasing",
    "title": "Purchasing & stores",
    "titleTh": "จัดซื้อและคลังสินค้า",
    "intro": "See shortages, suppliers and deliveries together.",
    "introTh": "ดูของขาด ผู้จำหน่าย และการส่งมอบในที่เดียว",
    "steps": [
      {
        "title": "Identify the shortage",
        "titleTh": "ตรวจของขาด",
        "body": "Read available stock and reorder needs before opening a purchase.",
        "bodyTh": "ดูสต็อกพร้อมใช้และความต้องการสั่งซื้อก่อนเปิดใบซื้อ"
      },
      {
        "title": "Review the purchase order",
        "titleTh": "ตรวจใบสั่งซื้อ",
        "body": "Open Purchases to check the supplier, ordered quantities, expected delivery date and approval status.",
        "bodyTh": "เปิดใบสั่งซื้อเพื่อตรวจผู้จำหน่าย จำนวนที่สั่ง วันส่งมอบที่คาดไว้ และสถานะอนุมัติ"
      },
      {
        "title": "Follow receipt progress",
        "titleTh": "ติดตามการรับสินค้า",
        "body": "Check approval and received quantities. Partial deliveries stay visible until complete.",
        "bodyTh": "ดูการอนุมัติและจำนวนรับจริง การส่งบางส่วนแสดงจนกว่าจะครบ"
      }
    ],
    "selectors": [
      "#main h1",
      ".v9-department-stats,.kpis,.v7-department-page",
      ".v9-dept-tabbar,.tabs,.department-tabs"
    ],
    "route": "/azure/departments/purchasing",
    "department": "purchasing",
    "tab": null,
    "tool": null,
    "duration": 18,
    "video": "media/help/department-purchasing.mp4",
    "poster": "media/help/department-purchasing.jpg",
    "captions": {
      "en": "media/help/department-purchasing.en.vtt",
      "th": "media/help/department-purchasing.th.vtt"
    },
    "referenceLayout": true
  },
  "staff-department-purchasing": {
    "id": "staff-department-purchasing",
    "title": "My department · Purchasing & stores",
    "titleTh": "แผนกของฉัน · จัดซื้อและคลังสินค้า",
    "intro": "See shortages, suppliers and deliveries together.",
    "introTh": "ดูของขาด ผู้จำหน่าย และการส่งมอบในที่เดียว",
    "steps": [
      {
        "title": "Read your department picture",
        "titleTh": "ดูภาพรวมแผนกของคุณ",
        "body": "Start with the department totals and the records that need attention in your hotel.",
        "bodyTh": "เริ่มจากยอดรวมแผนกและรายการที่ต้องดูแลในโรงแรมของคุณ"
      },
      {
        "title": "Open the stock or supplier record",
        "titleTh": "เปิดสต็อกหรือผู้จำหน่าย",
        "body": "Open Stock & reorder, Orders & receiving or Suppliers for the source detail. Use Purchasing desk for requests and supplier comparisons.",
        "bodyTh": "เปิดสต็อกและสั่งซื้อ ออเดอร์และรับสินค้า หรือผู้จำหน่ายเพื่อดูข้อมูลต้นทาง ใช้เครื่องมือจัดซื้อสำหรับคำขอและเปรียบเทียบราคา"
      },
      {
        "title": "Use your tools directly",
        "titleTh": "เปิดเครื่องมือได้ตรงนี้",
        "body": "The tools on this page open the checklist, draft or request you need. Your role determines the available actions.",
        "bodyTh": "เครื่องมือในหน้านี้เปิดเช็กลิสต์ แบบร่าง หรือคำขอที่ต้องใช้ได้ทันที การดำเนินการขึ้นกับบทบาทของคุณ"
      }
    ],
    "selectors": [
      ".v9-department",
      ".v9-sales-pipeline,.v9-register-section",
      ".v9-dept-tools"
    ],
    "route": null,
    "department": "purchasing",
    "tab": "operations",
    "tool": null,
    "duration": 18,
    "video": "media/help/staff-department-purchasing.mp4",
    "poster": "media/help/staff-department-purchasing.jpg",
    "captions": {
      "en": "media/help/staff-department-purchasing.en.vtt",
      "th": "media/help/staff-department-purchasing.th.vtt"
    },
    "referenceLayout": true
  },
  "department-commercial": {
    "id": "department-commercial",
    "title": "Sales & marketing",
    "titleTh": "การขายและการตลาด",
    "intro": "Read sales opportunity and marketing performance in one place.",
    "introTh": "ดูโอกาสการขายและผลการตลาดในที่เดียว",
    "steps": [
      {
        "title": "Read the sales pipeline",
        "titleTh": "ดูโอกาสการขาย",
        "body": "Compare deal counts and values by stage, then open the lead that needs attention.",
        "bodyTh": "เทียบจำนวนและมูลค่าดีลตามขั้น แล้วเปิดลีดที่ต้องดูแล"
      },
      {
        "title": "Check marketing performance",
        "titleTh": "ดูผลการตลาด",
        "body": "Use the channel and campaign views for followers, spend, reach and conversion context.",
        "bodyTh": "ใช้มุมมองช่องทางและแคมเปญเพื่อดูผู้ติดตาม ค่าใช้จ่าย การเข้าถึง และบริบทการเปลี่ยนเป็นลูกค้า"
      },
      {
        "title": "Open the next commercial action",
        "titleTh": "เปิดขั้นตอนการขายถัดไป",
        "body": "Open a lead to review its owner, next action and follow-up date. Use Calendar for planned marketing activity.",
        "bodyTh": "เปิดโอกาสขายเพื่อดูผู้รับผิดชอบ ขั้นตอนถัดไป และวันติดตาม ใช้ปฏิทินเพื่อดูแผนกิจกรรมการตลาด"
      }
    ],
    "selectors": [
      "#main h1",
      ".v9-department-stats,.kpis,.v7-department-page",
      ".v9-dept-tabbar,.tabs,.department-tabs"
    ],
    "route": "/azure/departments/commercial",
    "department": "commercial",
    "tab": null,
    "tool": null,
    "duration": 18,
    "video": "media/help/department-commercial.mp4",
    "poster": "media/help/department-commercial.jpg",
    "captions": {
      "en": "media/help/department-commercial.en.vtt",
      "th": "media/help/department-commercial.th.vtt"
    },
    "referenceLayout": true
  },
  "staff-department-commercial": {
    "id": "staff-department-commercial",
    "title": "My department · Sales & marketing",
    "titleTh": "แผนกของฉัน · การขายและการตลาด",
    "intro": "Read sales opportunity and marketing performance in one place.",
    "introTh": "ดูโอกาสการขายและผลการตลาดในที่เดียว",
    "steps": [
      {
        "title": "See the whole sales picture",
        "titleTh": "ดูภาพรวมการขายทั้งหมด",
        "body": "Read the pipeline, stage values and follow-ups. Open an opportunity to see its value, owner and next contact.",
        "bodyTh": "ดูโอกาสการขาย มูลค่าแต่ละขั้น และการติดตาม เปิดโอกาสเพื่อดูมูลค่า ผู้รับผิดชอบ และการติดต่อถัดไป"
      },
      {
        "title": "Open the relevant records",
        "titleTh": "เปิดรายการที่เกี่ยวข้อง",
        "body": "Use the visible sections for opportunities, enquiries, bookings/events and campaigns.",
        "bodyTh": "ใช้ส่วนที่แสดงอยู่เพื่อดูโอกาสการขาย การสอบถาม การจอง/อีเวนต์ และแคมเปญ"
      },
      {
        "title": "Build a quotation or open a tool",
        "titleTh": "สร้างใบเสนอราคาหรือเปิดเครื่องมือ",
        "body": "Build a quotation creates an unsent draft to preview, print or download. Open the other department tools directly from this page.",
        "bodyTh": "สร้างใบเสนอราคาเป็นแบบร่างที่ยังไม่ส่ง เพื่อดูตัวอย่าง พิมพ์ หรือดาวน์โหลด เปิดเครื่องมือแผนกอื่นได้จากหน้านี้"
      }
    ],
    "selectors": [
      ".v9-department",
      ".v9-sales-pipeline,.v9-register-section",
      ".v9-dept-tools"
    ],
    "route": null,
    "department": "commercial",
    "tab": "operations",
    "tool": null,
    "duration": 18,
    "video": "media/help/staff-department-commercial.mp4",
    "poster": "media/help/staff-department-commercial.jpg",
    "captions": {
      "en": "media/help/staff-department-commercial.en.vtt",
      "th": "media/help/staff-department-commercial.th.vtt"
    },
    "referenceLayout": true
  },
  "department-finance": {
    "id": "department-finance",
    "title": "Financial projections",
    "titleTh": "ประมาณการการเงิน",
    "intro": "Explore a financial scenario and see exactly which assumptions change the result.",
    "introTh": "ทดลองสถานการณ์และดูว่าสมมติฐานใดเปลี่ยนผลลัพธ์",
    "steps": [
      {
        "title": "Read the baseline and period",
        "titleTh": "ดูข้อมูลฐานและช่วงเวลา",
        "body": "Projections covers 12 calendar months. The closed historical record supplies seasonal drivers. Actuals, budget targets and forecasts remain separate.",
        "bodyTh": "ประมาณการครอบคลุม 12 เดือน ใช้ข้อมูลปิดบัญชีเป็นฐานฤดูกาล ผลจริง เป้างบ และประมาณการแยกจากกัน",
        "at": 0
      },
      {
        "title": "Change the scenario",
        "titleTh": "เปลี่ยนสถานการณ์",
        "body": "Choose Conservative, Base case or Optimistic. Edit assumptions to change occupancy, room rate, spend and costs; save to recalculate every month.",
        "bodyTh": "เลือกอนุรักษนิยม ฐาน หรือเชิงบวก แก้สมมติฐานอัตราเข้าพัก ราคาห้อง การใช้จ่าย และต้นทุน แล้วบันทึกเพื่อคำนวณใหม่",
        "at": 12
      },
      {
        "title": "Read profit and cash separately",
        "titleTh": "แยกกำไรกับเงินสด",
        "body": "Cash flow models 13 weeks of receipts and payments. Opening balances and payment delays are editable assumptions, not live bank balances.",
        "bodyTh": "กระแสเงินสดจำลองรับและจ่าย 13 สัปดาห์ ยอดต้นงวดและเวลาชำระเป็นสมมติฐานที่แก้ได้ ไม่ใช่ยอดธนาคารจริง",
        "at": 36
      },
      {
        "title": "Compare and check",
        "titleTh": "เปรียบเทียบและตรวจสอบ",
        "body": "Budgets keeps independent targets. Profit & loss reads closed actuals. Reconciliation shows the arithmetic checks and any cash-control exceptions.",
        "bodyTh": "งบประมาณมีเป้าแยกต่างหาก กำไรขาดทุนอ่านข้อมูลจริงปิดบัญชี กระทบยอดแสดงผลตรวจและผลต่างเงินสด",
        "at": 48
      }
    ],
    "duration": 72,
    "video": "../assets/media/release/finance-10.mp4",
    "poster": "../assets/media/release/finance-10.jpg",
    "captions": {
      "en": "../assets/media/release/finance-10.en.vtt",
      "th": "../assets/media/release/finance-10.th.vtt"
    },
    "release": "10.0"
  },
  "staff-department-finance": {
    "id": "staff-department-finance",
    "title": "Financial projections",
    "titleTh": "ประมาณการการเงิน",
    "intro": "Explore a financial scenario and see exactly which assumptions change the result.",
    "introTh": "ทดลองสถานการณ์และดูว่าสมมติฐานใดเปลี่ยนผลลัพธ์",
    "steps": [
      {
        "title": "Read the baseline and period",
        "titleTh": "ดูข้อมูลฐานและช่วงเวลา",
        "body": "Projections covers 12 calendar months. The closed historical record supplies seasonal drivers. Actuals, budget targets and forecasts remain separate.",
        "bodyTh": "ประมาณการครอบคลุม 12 เดือน ใช้ข้อมูลปิดบัญชีเป็นฐานฤดูกาล ผลจริง เป้างบ และประมาณการแยกจากกัน",
        "at": 0
      },
      {
        "title": "Change the scenario",
        "titleTh": "เปลี่ยนสถานการณ์",
        "body": "Choose Conservative, Base case or Optimistic. Edit assumptions to change occupancy, room rate, spend and costs; save to recalculate every month.",
        "bodyTh": "เลือกอนุรักษนิยม ฐาน หรือเชิงบวก แก้สมมติฐานอัตราเข้าพัก ราคาห้อง การใช้จ่าย และต้นทุน แล้วบันทึกเพื่อคำนวณใหม่",
        "at": 12
      },
      {
        "title": "Read profit and cash separately",
        "titleTh": "แยกกำไรกับเงินสด",
        "body": "Cash flow models 13 weeks of receipts and payments. Opening balances and payment delays are editable assumptions, not live bank balances.",
        "bodyTh": "กระแสเงินสดจำลองรับและจ่าย 13 สัปดาห์ ยอดต้นงวดและเวลาชำระเป็นสมมติฐานที่แก้ได้ ไม่ใช่ยอดธนาคารจริง",
        "at": 36
      },
      {
        "title": "Compare and check",
        "titleTh": "เปรียบเทียบและตรวจสอบ",
        "body": "Budgets keeps independent targets. Profit & loss reads closed actuals. Reconciliation shows the arithmetic checks and any cash-control exceptions.",
        "bodyTh": "งบประมาณมีเป้าแยกต่างหาก กำไรขาดทุนอ่านข้อมูลจริงปิดบัญชี กระทบยอดแสดงผลตรวจและผลต่างเงินสด",
        "at": 48
      }
    ],
    "duration": 72,
    "video": "../assets/media/release/finance-10.mp4",
    "poster": "../assets/media/release/finance-10.jpg",
    "captions": {
      "en": "../assets/media/release/finance-10.en.vtt",
      "th": "../assets/media/release/finance-10.th.vtt"
    },
    "release": "10.0"
  },
  "department-people": {
    "id": "department-people",
    "title": "People & culture",
    "titleTh": "บุคลากร",
    "intro": "Understand staffing, coverage, attendance and employee requests.",
    "introTh": "เข้าใจกำลังคน ตารางกะ การลงเวลา และคำขอพนักงาน",
    "steps": [
      {
        "title": "See the people picture",
        "titleTh": "ดูภาพรวมบุคลากร",
        "body": "Compare staffing and coverage for the selected hotel.",
        "bodyTh": "เปรียบเทียบกำลังคนและความครอบคลุมกะของโรงแรมที่เลือก"
      },
      {
        "title": "Open a team or person",
        "titleTh": "เปิดทีมหรือบุคคล",
        "body": "Use the organization chart and profiles to understand reporting lines and responsibilities.",
        "bodyTh": "ใช้ผังองค์กรและโปรไฟล์เพื่อเข้าใจสายรายงานและหน้าที่"
      },
      {
        "title": "Follow requests and training",
        "titleTh": "ติดตามคำขอและการเรียนรู้",
        "body": "Inspect employee forms, review stages and training work in the linked records.",
        "bodyTh": "ตรวจแบบฟอร์มพนักงาน ขั้นตรวจรับ และงานเรียนรู้ในรายการที่เชื่อมไว้"
      }
    ],
    "selectors": [
      "#main h1",
      ".v9-department-stats,.kpis,.v7-department-page",
      ".v9-dept-tabbar,.tabs,.department-tabs"
    ],
    "route": "/azure/departments/people",
    "department": "people",
    "tab": null,
    "tool": null,
    "duration": 18,
    "video": "media/help/department-people.mp4",
    "poster": "media/help/department-people.jpg",
    "captions": {
      "en": "media/help/department-people.en.vtt",
      "th": "media/help/department-people.th.vtt"
    },
    "referenceLayout": true
  },
  "staff-department-people": {
    "id": "staff-department-people",
    "title": "My department · People & culture",
    "titleTh": "แผนกของฉัน · บุคลากร",
    "intro": "Understand staffing, coverage, attendance and employee requests.",
    "introTh": "เข้าใจกำลังคน ตารางกะ การลงเวลา และคำขอพนักงาน",
    "steps": [
      {
        "title": "Read your department picture",
        "titleTh": "ดูภาพรวมแผนกของคุณ",
        "body": "Start with the department totals and the records that need attention in your hotel.",
        "bodyTh": "เริ่มจากยอดรวมแผนกและรายการที่ต้องดูแลในโรงแรมของคุณ"
      },
      {
        "title": "Find the reporting line",
        "titleTh": "ดูสายบังคับบัญชา",
        "body": "Open My Team, then Organization chart to understand reporting lines and responsibilities.",
        "bodyTh": "เปิดทีมของฉัน แล้วเลือกผังองค์กรเพื่อเข้าใจสายบังคับบัญชาและหน้าที่"
      },
      {
        "title": "Use your tools directly",
        "titleTh": "เปิดเครื่องมือได้ตรงนี้",
        "body": "The tools on this page open the checklist, draft or request you need. Your role determines the available actions.",
        "bodyTh": "เครื่องมือในหน้านี้เปิดเช็กลิสต์ แบบร่าง หรือคำขอที่ต้องใช้ได้ทันที การดำเนินการขึ้นกับบทบาทของคุณ"
      }
    ],
    "selectors": [
      ".v9-department",
      ".v9-sales-pipeline,.v9-register-section",
      ".v9-dept-tools"
    ],
    "route": null,
    "department": "people",
    "tab": "operations",
    "tool": null,
    "duration": 18,
    "video": "media/help/staff-department-people.mp4",
    "poster": "media/help/staff-department-people.jpg",
    "captions": {
      "en": "media/help/staff-department-people.en.vtt",
      "th": "media/help/staff-department-people.th.vtt"
    },
    "referenceLayout": true
  },
  "department-management": {
    "id": "department-management",
    "title": "Hotel leadership",
    "titleTh": "ผู้บริหารโรงแรม",
    "intro": "See priorities, department outcomes and accountable owners.",
    "introTh": "ดูงานสำคัญ ผลลัพธ์แต่ละแผนก และผู้รับผิดชอบ",
    "steps": [
      {
        "title": "Read the operating picture",
        "titleTh": "อ่านภาพรวมการทำงาน",
        "body": "Start with results and exceptions for the selected hotel.",
        "bodyTh": "เริ่มจากผลลัพธ์และข้อผิดปกติของโรงแรมที่เลือก"
      },
      {
        "title": "Open the decision",
        "titleTh": "เปิดรายการตัดสินใจ",
        "body": "Check the issue, supporting evidence and responsible manager.",
        "bodyTh": "ตรวจปัญหา หลักฐานประกอบ และผู้จัดการรับผิดชอบ"
      },
      {
        "title": "Follow the outcome",
        "titleTh": "ติดตามผลลัพธ์",
        "body": "Use the linked case or report to follow progress through to the recorded result.",
        "bodyTh": "ใช้เคสหรือรายงานที่เชื่อมไว้เพื่อติดตามความคืบหน้าจนมีผลบันทึก"
      }
    ],
    "selectors": [
      "#main h1",
      ".v9-department-stats,.kpis,.v7-department-page",
      ".v9-dept-tabbar,.tabs,.department-tabs"
    ],
    "route": "/azure/departments/management",
    "department": "management",
    "tab": null,
    "tool": null,
    "duration": 18,
    "video": "media/help/department-management.mp4",
    "poster": "media/help/department-management.jpg",
    "captions": {
      "en": "media/help/department-management.en.vtt",
      "th": "media/help/department-management.th.vtt"
    },
    "referenceLayout": true
  },
  "staff-department-management": {
    "id": "staff-department-management",
    "title": "My department · Hotel leadership",
    "titleTh": "แผนกของฉัน · ผู้บริหารโรงแรม",
    "intro": "See priorities, department outcomes and accountable owners.",
    "introTh": "ดูงานสำคัญ ผลลัพธ์แต่ละแผนก และผู้รับผิดชอบ",
    "steps": [
      {
        "title": "Read your department picture",
        "titleTh": "ดูภาพรวมแผนกของคุณ",
        "body": "Start with the department totals and the records that need attention in your hotel.",
        "bodyTh": "เริ่มจากยอดรวมแผนกและรายการที่ต้องดูแลในโรงแรมของคุณ"
      },
      {
        "title": "Open the decision",
        "titleTh": "เปิดรายการตัดสินใจ",
        "body": "Check the issue, supporting evidence and responsible manager.",
        "bodyTh": "ตรวจปัญหา หลักฐานประกอบ และผู้จัดการรับผิดชอบ"
      },
      {
        "title": "Use your tools directly",
        "titleTh": "เปิดเครื่องมือได้ตรงนี้",
        "body": "The tools on this page open the checklist, draft or request you need. Your role determines the available actions.",
        "bodyTh": "เครื่องมือในหน้านี้เปิดเช็กลิสต์ แบบร่าง หรือคำขอที่ต้องใช้ได้ทันที การดำเนินการขึ้นกับบทบาทของคุณ"
      }
    ],
    "selectors": [
      ".v9-department",
      ".v9-sales-pipeline,.v9-register-section",
      ".v9-dept-tools"
    ],
    "route": null,
    "department": "management",
    "tab": "operations",
    "tool": null,
    "duration": 18,
    "video": "media/help/staff-department-management.mp4",
    "poster": "media/help/staff-department-management.jpg",
    "captions": {
      "en": "media/help/staff-department-management.en.vtt",
      "th": "media/help/staff-department-management.th.vtt"
    },
    "referenceLayout": true
  },
  "department-energy": {
    "id": "department-energy",
    "title": "Energy & water",
    "titleTh": "พลังงานและน้ำ",
    "intro": "Compare utility use with occupancy and meter coverage.",
    "introTh": "เทียบการใช้สาธารณูปโภคกับการเข้าพักและขอบเขตมิเตอร์",
    "steps": [
      {
        "title": "Check the hotel and displayed dates",
        "titleTh": "ตรวจโรงแรมและวันที่แสดง",
        "body": "Choose the hotel, then read the dates shown with each total. Electricity and Water summarize the last 30 closed days.",
        "bodyTh": "เลือกโรงแรม แล้วอ่านวันที่ที่แสดงกับยอดรวมแต่ละรายการ หัวข้อไฟฟ้าและน้ำสรุป 30 วันปิดบัญชีล่าสุด"
      },
      {
        "title": "Read consumption and intensity",
        "titleTh": "อ่านการใช้และอัตราต่อหน่วย",
        "body": "Review total use and the value per occupied room alongside the trend.",
        "bodyTh": "ดูการใช้รวมและค่าต่อห้องที่มีผู้เข้าพัก พร้อมแนวโน้ม"
      },
      {
        "title": "Open meter detail",
        "titleTh": "เปิดรายละเอียดมิเตอร์",
        "body": "Check readings and coverage before interpreting an unusual spike.",
        "bodyTh": "ตรวจค่ามิเตอร์และความครบถ้วนก่อนตีความยอดสูงผิดปกติ"
      }
    ],
    "selectors": [
      "#main h1",
      ".v9-department-stats,.kpis,.v7-department-page",
      ".v9-dept-tabbar,.tabs,.department-tabs"
    ],
    "route": "/azure/departments/energy",
    "department": "energy",
    "tab": null,
    "tool": null,
    "duration": 18,
    "video": "media/help/department-energy.mp4",
    "poster": "media/help/department-energy.jpg",
    "captions": {
      "en": "media/help/department-energy.en.vtt",
      "th": "media/help/department-energy.th.vtt"
    },
    "referenceLayout": true
  },
  "department-it": {
    "id": "department-it",
    "title": "Information technology",
    "titleTh": "เทคโนโลยีสารสนเทศ",
    "intro": "Follow equipment, access requests and service continuity.",
    "introTh": "ติดตามอุปกรณ์ คำขอสิทธิ์ และความต่อเนื่องบริการ",
    "steps": [
      {
        "title": "Check open IT work",
        "titleTh": "ดูงานไอทีที่เปิด",
        "body": "Start with support requests and equipment exceptions in the selected hotel.",
        "bodyTh": "เริ่มจากคำขอสนับสนุนและข้อผิดปกติอุปกรณ์ในโรงแรมที่เลือก"
      },
      {
        "title": "Open the asset or request",
        "titleTh": "เปิดอุปกรณ์หรือคำขอ",
        "body": "Check the owner, location, access scope and next responsible person.",
        "bodyTh": "ตรวจผู้ดูแล สถานที่ ขอบเขตสิทธิ์ และผู้รับผิดชอบถัดไป"
      },
      {
        "title": "Record the result",
        "titleTh": "บันทึกผล",
        "body": "Keep the check and handover with its work record so the team can follow it.",
        "bodyTh": "เก็บผลตรวจและการส่งต่อกับงาน เพื่อให้ทีมติดตามได้"
      }
    ],
    "selectors": [
      "#main h1",
      ".v9-department-stats,.kpis,.v7-department-page",
      ".v9-dept-tabbar,.tabs,.department-tabs"
    ],
    "route": "/azure/departments/it",
    "department": "it",
    "tab": null,
    "tool": null,
    "duration": 18,
    "video": "media/help/department-it.mp4",
    "poster": "media/help/department-it.jpg",
    "captions": {
      "en": "media/help/department-it.en.vtt",
      "th": "media/help/department-it.th.vtt"
    },
    "referenceLayout": true
  },
  "staff-department-it": {
    "id": "staff-department-it",
    "title": "My department · Information technology",
    "titleTh": "แผนกของฉัน · เทคโนโลยีสารสนเทศ",
    "intro": "Follow equipment, access requests and service continuity.",
    "introTh": "ติดตามอุปกรณ์ คำขอสิทธิ์ และความต่อเนื่องบริการ",
    "steps": [
      {
        "title": "Read your department picture",
        "titleTh": "ดูภาพรวมแผนกของคุณ",
        "body": "Start with the department totals and the records that need attention in your hotel.",
        "bodyTh": "เริ่มจากยอดรวมแผนกและรายการที่ต้องดูแลในโรงแรมของคุณ"
      },
      {
        "title": "Open the system or support record",
        "titleTh": "เปิดระบบหรือการสนับสนุน",
        "body": "Open Systems, Equipment or Support cases for status and the responsible person. Use IT support desk for device and access checks.",
        "bodyTh": "เปิดระบบ อุปกรณ์ หรือเคสสนับสนุนเพื่อดูสถานะและผู้รับผิดชอบ ใช้เครื่องมือไอทีสำหรับการตรวจอุปกรณ์และสิทธิ์"
      },
      {
        "title": "Use your tools directly",
        "titleTh": "เปิดเครื่องมือได้ตรงนี้",
        "body": "The tools on this page open the checklist, draft or request you need. Your role determines the available actions.",
        "bodyTh": "เครื่องมือในหน้านี้เปิดเช็กลิสต์ แบบร่าง หรือคำขอที่ต้องใช้ได้ทันที การดำเนินการขึ้นกับบทบาทของคุณ"
      }
    ],
    "selectors": [
      ".v9-department",
      ".v9-sales-pipeline,.v9-register-section",
      ".v9-dept-tools"
    ],
    "route": null,
    "department": "it",
    "tab": "operations",
    "tool": null,
    "duration": 18,
    "video": "media/help/staff-department-it.mp4",
    "poster": "media/help/staff-department-it.jpg",
    "captions": {
      "en": "media/help/staff-department-it.en.vtt",
      "th": "media/help/staff-department-it.th.vtt"
    },
    "referenceLayout": true
  },
  "people": {
    "id": "people",
    "title": "Employees and responsibilities",
    "titleTh": "พนักงานและหน้าที่",
    "intro": "Find everyone and see what each person is responsible for.",
    "introTh": "ค้นหาพนักงานทั้งหมดและดูหน้าที่ของแต่ละคน",
    "steps": [
      {
        "title": "Find the right person",
        "titleTh": "ค้นหาคนที่ต้องการ",
        "body": "Use the hotel selector, then search by name, role, responsibility or manager. Filter by department and work status.",
        "bodyTh": "เลือกโรงแรมแล้วค้นหาชื่อ ตำแหน่ง หน้าที่ หรือผู้จัดการ กรองตามแผนกและสถานะงาน",
        "at": 0
      },
      {
        "title": "Read the employee card",
        "titleTh": "อ่านการ์ดพนักงาน",
        "body": "Each card shows the role, main responsibility, reporting manager, current assignment and daily-update status. Use Next to browse everyone.",
        "bodyTh": "แต่ละการ์ดแสดงตำแหน่ง หน้าที่ ผู้จัดการ งานปัจจุบัน และสถานะสรุป ใช้ถัดไปเพื่อดูทุกคน",
        "at": 12
      },
      {
        "title": "Open the full profile",
        "titleTh": "เปิดโปรไฟล์",
        "body": "View responsibilities, assignments, operational tickets and direct reports. Selecting a manager opens that person’s profile.",
        "bodyTh": "ดูหน้าที่ งานที่มอบหมาย ใบงานปฏิบัติการ และผู้ใต้บังคับบัญชา เลือกผู้จัดการเพื่อเปิดโปรไฟล์",
        "at": 24
      },
      {
        "title": "Review work and daily updates",
        "titleTh": "ติดตามงานและสรุป",
        "body": "Assigned work groups the same team records by status. Daily updates displays submitted results and learning; drafts remain with the employee.",
        "bodyTh": "งานที่มอบหมายจัดกลุ่มตามสถานะ สรุปประจำวันแสดงผลงานและสิ่งที่เรียนรู้ที่ส่งแล้ว ฉบับร่างยังอยู่กับพนักงาน",
        "at": 36
      }
    ],
    "duration": 48,
    "video": "../assets/media/release/people-10.mp4",
    "poster": "../assets/media/release/people-10.jpg",
    "captions": {
      "en": "../assets/media/release/people-10.en.vtt",
      "th": "../assets/media/release/people-10.th.vtt"
    },
    "release": "10.0"
  },
  "reports": {
    "id": "reports",
    "title": "Reports",
    "titleTh": "รายงาน",
    "intro": "Turn the current hotel picture into a clear meeting brief.",
    "introTh": "เปลี่ยนข้อมูลโรงแรมเป็นสรุปประชุมที่ชัดเจน",
    "steps": [
      {
        "title": "Choose the report",
        "titleTh": "เลือกรายงาน",
        "body": "Select the report type, property and date range before generating the brief.",
        "bodyTh": "เลือกประเภทรายงาน โรงแรม และช่วงวันที่ก่อนสร้างสรุป"
      },
      {
        "title": "Review the figures",
        "titleTh": "ตรวจตัวเลข",
        "body": "Read the totals, exceptions and responsible owners in the report preview.",
        "bodyTh": "ตรวจยอดรวม ข้อผิดปกติ และผู้รับผิดชอบในตัวอย่างรายงาน"
      },
      {
        "title": "Save or share the output",
        "titleTh": "บันทึกหรือนำผลลัพธ์ไปใช้",
        "body": "Use the page export or print action to take the reviewed report into your meeting.",
        "bodyTh": "ใช้การส่งออกหรือพิมพ์ในหน้าเพื่อนำรายงานที่ตรวจแล้วไปประชุม"
      }
    ],
    "selectors": [
      "#main h1",
      "#main section:nth-of-type(1)",
      "#main section:nth-of-type(2)"
    ],
    "route": "/group/reports",
    "department": null,
    "tab": null,
    "tool": null,
    "duration": 18,
    "video": "media/help/reports.mp4",
    "poster": "media/help/reports.jpg",
    "captions": {
      "en": "media/help/reports.en.vtt",
      "th": "media/help/reports.th.vtt"
    },
    "referenceLayout": true
  },
  "calendar": {
    "id": "calendar",
    "title": "Calendar",
    "titleTh": "ปฏิทิน",
    "intro": "See upcoming work and open the record behind each date.",
    "introTh": "ดูงานที่จะถึงและเปิดรายการที่อยู่หลังแต่ละวัน",
    "steps": [
      {
        "title": "Choose the period",
        "titleTh": "เลือกช่วงเวลา",
        "body": "Use the calendar controls to move between dates and see planned work.",
        "bodyTh": "ใช้ปุ่มปฏิทินเพื่อเปลี่ยนวันที่และดูงานที่วางแผนไว้"
      },
      {
        "title": "Read the next commitments",
        "titleTh": "ดูสิ่งที่ต้องทำถัดไป",
        "body": "Check the time, hotel and responsible team before opening an item.",
        "bodyTh": "ตรวจเวลา โรงแรม และทีมรับผิดชอบก่อนเปิดรายการ"
      },
      {
        "title": "Open the linked work",
        "titleTh": "เปิดงานที่เชื่อมไว้",
        "body": "Select a calendar item to inspect the underlying task, event or booking.",
        "bodyTh": "เลือกรายการในปฏิทินเพื่อตรวจงาน อีเวนต์ หรือการจองที่เกี่ยวข้อง"
      }
    ],
    "selectors": [
      "#main h1",
      "#main section:nth-of-type(1)",
      "#main section:nth-of-type(2)"
    ],
    "route": "/azure/calendar",
    "department": null,
    "tab": null,
    "tool": null,
    "duration": 18,
    "video": "media/help/calendar.mp4",
    "poster": "media/help/calendar.jpg",
    "captions": {
      "en": "media/help/calendar.en.vtt",
      "th": "media/help/calendar.th.vtt"
    },
    "referenceLayout": true
  },
  "assistant": {
    "id": "assistant",
    "title": "Ask ORBIT",
    "titleTh": "ถาม ORBIT",
    "intro": "Ask a question, then inspect the records used in the answer.",
    "introTh": "ถามคำถาม แล้วตรวจข้อมูลที่ใช้ตอบ",
    "steps": [
      {
        "title": "Keep the right hotel selected",
        "titleTh": "เลือกโรงแรมให้ถูกต้อง",
        "body": "The selected hotel and your role set the scope of the records you can ask about.",
        "bodyTh": "โรงแรมและบทบาทที่เลือกกำหนดขอบเขตข้อมูลที่ถามได้"
      },
      {
        "title": "Ask a focused question",
        "titleTh": "ถามให้เจาะจง",
        "body": "Choose a suggested question or type what you need to know about the work or business.",
        "bodyTh": "เลือกคำถามแนะนำหรือพิมพ์สิ่งที่ต้องรู้เกี่ยวกับงานหรือธุรกิจ"
      },
      {
        "title": "Open the source",
        "titleTh": "เปิดต้นทาง",
        "body": "Read the cited records and open the related work before taking action. This demo uses record-based answers.",
        "bodyTh": "อ่านข้อมูลที่อ้างถึงและเปิดงานที่เกี่ยวข้องก่อนดำเนินการ ตัวอย่างนี้ตอบจากรายการข้อมูล"
      }
    ],
    "selectors": [
      "#main h1",
      "#main section:nth-of-type(1)",
      "#main section:nth-of-type(2)"
    ],
    "route": "/group/assistant",
    "department": null,
    "tab": null,
    "tool": null,
    "duration": 18,
    "video": "media/help/assistant.mp4",
    "poster": "media/help/assistant.jpg",
    "captions": {
      "en": "media/help/assistant.en.vtt",
      "th": "media/help/assistant.th.vtt"
    },
    "referenceLayout": true
  },
  "tasks": {
    "id": "tasks",
    "title": "Tasks & review",
    "titleTh": "งานและการตรวจรับ",
    "intro": "A clear brief, one owner and a recorded result stay together.",
    "introTh": "รายละเอียด ผู้รับผิดชอบ และผลลัพธ์อยู่ด้วยกัน",
    "steps": [
      {
        "title": "Choose the right queue",
        "titleTh": "เลือกคิวงาน",
        "body": "Filter active work, completed work or items waiting for review.",
        "bodyTh": "กรองงานที่เปิด งานเสร็จ หรือรายการรอตรวจ"
      },
      {
        "title": "Open the task",
        "titleTh": "เปิดงาน",
        "body": "Read the brief, deadline, checklist and named reviewer before starting.",
        "bodyTh": "อ่านรายละเอียด กำหนดเวลา เช็กลิสต์ และผู้ตรวจที่ระบุก่อนเริ่ม"
      },
      {
        "title": "Record progress and result",
        "titleTh": "บันทึกความคืบหน้าและผล",
        "body": "Start the task, complete its checks and submit the result. The named reviewer accepts or returns it.",
        "bodyTh": "เริ่มงาน ทำเช็กลิสต์ให้ครบ และส่งผล ผู้ตรวจที่ระบุจะตรวจรับหรือส่งกลับ"
      }
    ],
    "selectors": [
      "#main h1",
      "#main section:nth-of-type(1)",
      "#main section:nth-of-type(2)"
    ],
    "route": null,
    "department": "engineering",
    "tab": "work",
    "tool": null,
    "duration": 18,
    "video": "media/help/tasks.mp4",
    "poster": "media/help/tasks.jpg",
    "captions": {
      "en": "media/help/tasks.en.vtt",
      "th": "media/help/tasks.th.vtt"
    },
    "referenceLayout": true
  },
  "cases": {
    "id": "cases",
    "title": "Cases & handover",
    "titleTh": "เคสและการส่งต่อ",
    "intro": "Follow an issue across the teams that must resolve it.",
    "introTh": "ติดตามปัญหาข้ามทีมที่ต้องร่วมแก้ไข",
    "steps": [
      {
        "title": "Open or report the issue",
        "titleTh": "เปิดหรือแจ้งปัญหา",
        "body": "Choose the relevant case or use Report an issue to record a new situation.",
        "bodyTh": "เลือกเคสที่เกี่ยวข้องหรือแจ้งปัญหาเพื่อบันทึกเหตุการณ์ใหม่"
      },
      {
        "title": "Read the next step",
        "titleTh": "อ่านขั้นตอนถัดไป",
        "body": "Check the next responsible person, required evidence and any blocked dependency.",
        "bodyTh": "ตรวจผู้รับผิดชอบถัดไป หลักฐานที่ต้องใช้ และงานที่ต้องรอ"
      },
      {
        "title": "Record the handover",
        "titleTh": "บันทึกการส่งต่อ",
        "body": "Complete only the steps assigned to your role and leave a useful note for the next team.",
        "bodyTh": "ทำเฉพาะขั้นตอนตามหน้าที่ และบันทึกข้อมูลที่ทีมถัดไปต้องใช้"
      }
    ],
    "selectors": [
      "#main h1",
      "#main section:nth-of-type(1)",
      "#main section:nth-of-type(2)"
    ],
    "route": "/azure/cases",
    "department": null,
    "tab": null,
    "tool": null,
    "duration": 18,
    "video": "media/help/cases.mp4",
    "poster": "media/help/cases.jpg",
    "captions": {
      "en": "media/help/cases.en.vtt",
      "th": "media/help/cases.th.vtt"
    },
    "referenceLayout": true
  },
  "notifications": {
    "id": "notifications",
    "title": "Updates",
    "titleTh": "อัปเดต",
    "intro": "Go from an update straight to the work that needs you.",
    "introTh": "จากอัปเดตไปสู่งานที่ต้องทำได้ทันที",
    "steps": [
      {
        "title": "Read your unread updates",
        "titleTh": "อ่านอัปเดตที่ยังไม่อ่าน",
        "body": "The first list shows new assignments, reviews and handovers addressed to you.",
        "bodyTh": "รายการแรกแสดงงานใหม่ การตรวจ และการส่งต่อที่ถึงคุณ"
      },
      {
        "title": "Open the update",
        "titleTh": "เปิดอัปเดต",
        "body": "Select the item to open its task, form or case directly.",
        "bodyTh": "เลือกรายการเพื่อเปิดงาน แบบฟอร์ม หรือเคสโดยตรง"
      },
      {
        "title": "Use All updates for history",
        "titleTh": "ดูประวัติจากอัปเดตทั้งหมด",
        "body": "Switch to All updates when you need to return to an earlier message.",
        "bodyTh": "เลือกอัปเดตทั้งหมดเมื่อต้องย้อนดูข้อความก่อนหน้า"
      }
    ],
    "selectors": [
      "#main h1",
      "#main section:nth-of-type(1)",
      "#main section:nth-of-type(2)"
    ],
    "route": null,
    "department": "engineering",
    "tab": "notifications",
    "tool": null,
    "duration": 18,
    "video": "media/help/notifications.mp4",
    "poster": "media/help/notifications.jpg",
    "captions": {
      "en": "media/help/notifications.en.vtt",
      "th": "media/help/notifications.th.vtt"
    },
    "referenceLayout": true
  },
  "staff-select": {
    "id": "staff-select",
    "title": "Choose your workspace",
    "titleTh": "เลือกพื้นที่ทำงาน",
    "intro": "Preview the dashboard for a hotel, department and person.",
    "introTh": "ดูตัวอย่างแดชบอร์ดตามโรงแรม แผนก และบุคคล",
    "steps": [
      {
        "title": "Choose the hotel",
        "titleTh": "เลือกโรงแรม",
        "body": "Use the property filter to narrow the list to the correct hotel.",
        "bodyTh": "ใช้ตัวกรองโรงแรมเพื่อให้รายชื่อตรงกับโรงแรมที่ต้องการ"
      },
      {
        "title": "Choose a department or search",
        "titleTh": "เลือกแผนกหรือค้นหา",
        "body": "Filter the team or search by a person’s name and role.",
        "bodyTh": "กรองทีม หรือค้นหาจากชื่อและบทบาทของบุคคล"
      },
      {
        "title": "Open the person",
        "titleTh": "เปิดบุคคล",
        "body": "Their workspace shows the work, department records and tools for that role. The public demo is a role preview.",
        "bodyTh": "พื้นที่ทำงานแสดงงาน ข้อมูลแผนก และเครื่องมือสำหรับบทบาทนั้น ตัวอย่างสาธารณะใช้ดูบทบาท"
      }
    ],
    "selectors": [
      "#main h1",
      "#main section:nth-of-type(1)",
      "#main section:nth-of-type(2)"
    ],
    "route": "/group/staff?tab=select",
    "department": null,
    "tab": null,
    "tool": null,
    "duration": 18,
    "video": "media/help/staff-select.mp4",
    "poster": "media/help/staff-select.jpg",
    "captions": {
      "en": "media/help/staff-select.en.vtt",
      "th": "media/help/staff-select.th.vtt"
    },
    "referenceLayout": true
  },
  "staff-today": {
    "id": "staff-today",
    "title": "Today: your work and daily update",
    "titleTh": "วันนี้ งานและสรุปประจำวัน",
    "intro": "Know your next action, complete your work, and share what you achieved.",
    "introTh": "รู้สิ่งที่ต้องทำ ทำงานให้เสร็จ และส่งสิ่งที่ทำสำเร็จ",
    "steps": [
      {
        "title": "Start at the top",
        "titleTh": "เริ่มด้านบน",
        "body": "Today shows your role, shift, main actions and next task. Open the task for its checklist and reviewer.",
        "bodyTh": "วันนี้แสดงบทบาท กะ ปุ่มหลัก และงานถัดไป เปิดงานเพื่อดูรายการตรวจและผู้ตรวจ",
        "at": 0
      },
      {
        "title": "Complete and submit work",
        "titleTh": "ทำงานและส่งตรวจ",
        "body": "Check each required step, record the result and submit for review. Managers accept the result or request a change using the same record.",
        "bodyTh": "ทำรายการตรวจที่กำหนด บันทึกผล แล้วส่งตรวจ ผู้จัดการรับผลหรือส่งแก้ในรายการเดียวกัน",
        "at": 10
      },
      {
        "title": "Save a real daily update",
        "titleTh": "บันทึกสรุปประจำวัน",
        "body": "Set your goal. At the end of the shift, write what you achieved, learned and need help with. Save a draft or submit it to your manager.",
        "bodyTh": "ตั้งเป้าหมาย ปลายกะเขียนสิ่งที่สำเร็จ เรียนรู้ และต้องการความช่วยเหลือ บันทึกร่างหรือส่งผู้จัดการ",
        "at": 30
      },
      {
        "title": "Use your department",
        "titleTh": "ใช้หน้าแผนก",
        "body": "My Department brings your data, records and most-used tools together. Sales can save quotations and appointments. Schedule and My Team complete the four main pages.",
        "bodyTh": "แผนกรวมข้อมูล รายการ และเครื่องมือหลัก ฝ่ายขายบันทึกใบเสนอราคาและนัดหมายได้ ตารางงานและทีมของฉันเป็นอีกสองหน้าหลัก",
        "at": 40
      }
    ],
    "duration": 80,
    "video": "../assets/media/release/team-10.mp4",
    "poster": "../assets/media/release/team-10.jpg",
    "captions": {
      "en": "../assets/media/release/team-10.en.vtt",
      "th": "../assets/media/release/team-10.th.vtt"
    },
    "release": "10.0"
  },
  "staff-schedule": {
    "id": "staff-schedule",
    "title": "My schedule",
    "titleTh": "ตารางของฉัน",
    "intro": "See your published shifts and upcoming commitments.",
    "introTh": "ดูกะที่ประกาศและสิ่งที่ต้องทำล่วงหน้า",
    "steps": [
      {
        "title": "Read your next shift",
        "titleTh": "ดูกะถัดไป",
        "body": "Start with the dated shift, hotel and working time.",
        "bodyTh": "เริ่มจากวันที่ โรงแรม และเวลาทำงานของกะ"
      },
      {
        "title": "Read the next seven days",
        "titleTh": "ดูกะเจ็ดวันถัดไป",
        "body": "Read the Next 7 days list, then check Attendance history. Planned shifts and recorded hours are separate.",
        "bodyTh": "อ่านรายการเจ็ดวันถัดไป แล้วดูประวัติการลงเวลา กะที่วางแผนและชั่วโมงที่บันทึกแยกจากกัน"
      },
      {
        "title": "Request a change from Today",
        "titleTh": "ขอเปลี่ยนจากหน้าวันนี้",
        "body": "To request leave or a shift change, return to Today and open Staff requests for manager review.",
        "bodyTh": "หากต้องการลาหรือเปลี่ยนกะ ให้กลับหน้าวันนี้แล้วเปิดคำขอพนักงานเพื่อให้ผู้จัดการตรวจ"
      }
    ],
    "selectors": [
      ".v7-staff-schedule,#main h1",
      ".staff-calendar,.v7-staff-panel",
      ".staff-panel"
    ],
    "route": null,
    "department": "commercial",
    "tab": "schedule",
    "tool": null,
    "duration": 18,
    "video": "media/help/staff-schedule.mp4",
    "poster": "media/help/staff-schedule.jpg",
    "captions": {
      "en": "media/help/staff-schedule.en.vtt",
      "th": "media/help/staff-schedule.th.vtt"
    },
    "referenceLayout": true
  },
  "staff-team": {
    "id": "staff-team",
    "title": "My team",
    "titleTh": "ทีมของฉัน",
    "intro": "Find your manager, colleagues and the work your team owns.",
    "introTh": "หาผู้จัดการ เพื่อนร่วมงาน และงานของทีม",
    "steps": [
      {
        "title": "Find your colleagues",
        "titleTh": "หาเพื่อนร่วมทีม",
        "body": "Find colleagues on this page; use Organization chart to see the reporting lines.",
        "bodyTh": "หาเพื่อนร่วมทีมจากหน้านี้ และใช้ผังองค์กรเพื่อดูสายบังคับบัญชา"
      },
      {
        "title": "Open a person or team view",
        "titleTh": "เปิดบุคคลหรือภาพรวมทีม",
        "body": "Use a profile or the organization chart to find the right person.",
        "bodyTh": "ใช้โปรไฟล์หรือผังองค์กรเพื่อหาคนที่รับผิดชอบ"
      },
      {
        "title": "Manage the work you lead",
        "titleTh": "จัดการงานที่คุณดูแล",
        "body": "Managers can review team workload, assign clear work and follow submitted results.",
        "bodyTh": "ผู้จัดการดูภาระงานทีม มอบหมายงานให้ชัดเจน และติดตามผลที่ส่งตรวจได้"
      }
    ],
    "selectors": [
      ".v9-team-home",
      "#main .v9-team-grid,.v7-team-grid",
      ".v9-team-home"
    ],
    "route": null,
    "department": "commercial",
    "tab": "team",
    "tool": null,
    "duration": 18,
    "video": "media/help/staff-team.mp4",
    "poster": "media/help/staff-team.jpg",
    "captions": {
      "en": "media/help/staff-team.en.vtt",
      "th": "media/help/staff-team.th.vtt"
    },
    "referenceLayout": true
  },
  "reservations": {
    "id": "reservations",
    "title": "Reservations",
    "titleTh": "การจอง",
    "intro": "Keep guest dates, room availability and booking detail together.",
    "introTh": "รวมวันที่แขก ความพร้อมห้อง และรายละเอียดการจอง",
    "steps": [
      {
        "title": "Check arrivals and availability",
        "titleTh": "ตรวจแขกเข้าและห้องว่าง",
        "body": "Review the dated arrivals and reservation overview for the chosen hotel.",
        "bodyTh": "ดูแขกเข้าตามวันที่และภาพรวมการจองของโรงแรมที่เลือก"
      },
      {
        "title": "Open a booking",
        "titleTh": "เปิดการจอง",
        "body": "Read stay dates, room type, source and the guest-service context.",
        "bodyTh": "อ่านวันที่เข้าพัก ประเภทห้อง แหล่งจอง และข้อมูลบริการแขก"
      },
      {
        "title": "Follow the booking action",
        "titleTh": "ติดตามขั้นตอนการจอง",
        "body": "Use the available record actions or handover for a change that needs another department.",
        "bodyTh": "ใช้การดำเนินการในรายการหรือส่งต่อเมื่อการเปลี่ยนต้องใช้แผนกอื่น"
      }
    ],
    "selectors": [
      "#main h1",
      "#main section:nth-of-type(1)",
      "#main section:nth-of-type(2)"
    ],
    "route": "/azure/reservations",
    "department": null,
    "tab": null,
    "tool": null,
    "duration": 18,
    "video": "media/help/reservations.mp4",
    "poster": "media/help/reservations.jpg",
    "captions": {
      "en": "media/help/reservations.en.vtt",
      "th": "media/help/reservations.th.vtt"
    },
    "referenceLayout": true
  },
  "coordination": {
    "id": "coordination",
    "title": "Event coordination",
    "titleTh": "ประสานงานอีเวนต์",
    "intro": "See the event commitment and the teams needed to deliver it.",
    "introTh": "ดูสิ่งที่ตกลงสำหรับอีเวนต์และทีมที่ต้องทำให้สำเร็จ",
    "steps": [
      {
        "title": "Choose the event",
        "titleTh": "เลือกอีเวนต์",
        "body": "Open the event date, guest count, venue and brief.",
        "bodyTh": "เปิดวันที่ จำนวนแขก สถานที่ และรายละเอียดอีเวนต์"
      },
      {
        "title": "Check department readiness",
        "titleTh": "ตรวจความพร้อมแผนก",
        "body": "Review the setup, food, purchasing and guest-service dependencies.",
        "bodyTh": "ตรวจงานจัดสถานที่ อาหาร จัดซื้อ และบริการแขกที่ต้องพร้อม"
      },
      {
        "title": "Record the next handover",
        "titleTh": "บันทึกการส่งต่อถัดไป",
        "body": "Keep the owner, deadline and unresolved items visible in the linked work.",
        "bodyTh": "แสดงผู้รับผิดชอบ กำหนดเวลา และสิ่งที่ยังไม่เสร็จในงานที่เชื่อมไว้"
      }
    ],
    "selectors": [
      "#main h1",
      "#main section:nth-of-type(1)",
      "#main section:nth-of-type(2)"
    ],
    "route": "/azure/coordination",
    "department": null,
    "tab": null,
    "tool": null,
    "duration": 18,
    "video": "media/help/coordination.mp4",
    "poster": "media/help/coordination.jpg",
    "captions": {
      "en": "media/help/coordination.en.vtt",
      "th": "media/help/coordination.th.vtt"
    },
    "referenceLayout": true
  },
  "inspections": {
    "id": "inspections",
    "title": "Inspections",
    "titleTh": "การตรวจคุณภาพ",
    "intro": "Read checks, recorded exceptions and reviewer decisions together.",
    "introTh": "ดูรายการตรวจ ข้อผิดปกติ และผลตรวจรับด้วยกัน",
    "steps": [
      {
        "title": "Choose the inspection",
        "titleTh": "เลือกการตรวจ",
        "body": "Filter the checks for the hotel, room or department you need.",
        "bodyTh": "กรองรายการตามโรงแรม ห้อง หรือแผนกที่ต้องการ"
      },
      {
        "title": "Review the checklist",
        "titleTh": "ตรวจเช็กลิสต์",
        "body": "Open the record to read each check and any exception note.",
        "bodyTh": "เปิดรายการเพื่ออ่านผลแต่ละข้อและบันทึกข้อผิดปกติ"
      },
      {
        "title": "Follow the decision",
        "titleTh": "ติดตามผลตรวจรับ",
        "body": "Check who submits the result and who independently accepts or returns it.",
        "bodyTh": "ตรวจผู้ส่งผลและผู้ตรวจรับหรือส่งกลับอย่างอิสระ"
      }
    ],
    "selectors": [
      "#main h1",
      "#main section:nth-of-type(1)",
      "#main section:nth-of-type(2)"
    ],
    "route": "/azure/inspections",
    "department": null,
    "tab": null,
    "tool": null,
    "duration": 18,
    "video": "media/help/inspections.mp4",
    "poster": "media/help/inspections.jpg",
    "captions": {
      "en": "media/help/inspections.en.vtt",
      "th": "media/help/inspections.th.vtt"
    },
    "referenceLayout": true
  },
  "tools": {
    "id": "tools",
    "title": "Department tools",
    "titleTh": "เครื่องมือแผนก",
    "intro": "Open the tool for the job, with its records and next action together.",
    "introTh": "เปิดเครื่องมือที่ตรงงาน พร้อมข้อมูลและขั้นตอนถัดไป",
    "steps": [
      {
        "title": "Choose a tool",
        "titleTh": "เลือกเครื่องมือ",
        "body": "Your department page shows the tools available for your role.",
        "bodyTh": "หน้าแผนกแสดงเครื่องมือที่ใช้ได้ตามบทบาทของคุณ"
      },
      {
        "title": "Open or create a record",
        "titleTh": "เปิดหรือสร้างรายการ",
        "body": "Select an existing draft or check, or use the clear create action.",
        "bodyTh": "เลือกแบบร่างหรือการตรวจที่มีอยู่ หรือใช้ปุ่มสร้างที่แสดงชัดเจน"
      },
      {
        "title": "Save and follow its status",
        "titleTh": "บันทึกและติดตามสถานะ",
        "body": "Use the tool’s owner, review and history fields to keep the next step clear.",
        "bodyTh": "ใช้ผู้รับผิดชอบ การตรวจ และประวัติของเครื่องมือเพื่อให้ขั้นตอนถัดไปชัดเจน"
      }
    ],
    "selectors": [
      "#main h1",
      "#main section:nth-of-type(1)",
      "#main section:nth-of-type(2)"
    ],
    "route": null,
    "department": "commercial",
    "tab": "tools",
    "tool": null,
    "duration": 18,
    "video": "media/help/tools.mp4",
    "poster": "media/help/tools.jpg",
    "captions": {
      "en": "media/help/tools.en.vtt",
      "th": "media/help/tools.th.vtt"
    },
    "referenceLayout": true
  },
  "settings": {
    "id": "settings",
    "title": "Workspace settings",
    "titleTh": "ตั้งค่าพื้นที่ทำงาน",
    "intro": "Review the source, appearance and connection settings for this workspace.",
    "introTh": "ตรวจแหล่งข้อมูล การแสดงผล และการเชื่อมต่อ",
    "steps": [
      {
        "title": "Choose the setting area",
        "titleTh": "เลือกด้านที่ต้องตั้งค่า",
        "body": "Open the relevant appearance, data or connection section.",
        "bodyTh": "เปิดส่วนการแสดงผล ข้อมูล หรือการเชื่อมต่อที่เกี่ยวข้อง"
      },
      {
        "title": "Read the current status",
        "titleTh": "อ่านสถานะปัจจุบัน",
        "body": "Check whether the workspace uses local demo data or a configured shared service.",
        "bodyTh": "ตรวจว่าพื้นที่นี้ใช้ข้อมูลสาธิตในเครื่องหรือบริการร่วมที่ตั้งค่าไว้"
      },
      {
        "title": "Keep a copy before changes",
        "titleTh": "เก็บสำเนาก่อนเปลี่ยน",
        "body": "Use the provided backup and restore controls with the existing workspace instructions.",
        "bodyTh": "ใช้การสำรองและกู้คืนตามคำแนะนำของพื้นที่ทำงาน"
      }
    ],
    "selectors": [
      "#main h1",
      "#main section:nth-of-type(1)",
      "#main section:nth-of-type(2)"
    ],
    "route": "/group/settings",
    "department": null,
    "tab": null,
    "tool": null,
    "duration": 18,
    "video": "media/help/settings.mp4",
    "poster": "media/help/settings.jpg",
    "captions": {
      "en": "media/help/settings.en.vtt",
      "th": "media/help/settings.th.vtt"
    },
    "referenceLayout": true
  },
  "tool-caption-studio": {
    "id": "tool-caption-studio",
    "title": "Caption studio",
    "titleTh": "สตูดิโอแคปชัน",
    "intro": "Open a record, complete the required detail and follow its review.",
    "introTh": "เปิดรายการ กรอกข้อมูลที่ต้องใช้ และติดตามการตรวจ",
    "steps": [
      {
        "title": "Write the brief",
        "titleTh": "เขียนรายละเอียด",
        "body": "Choose the hotel, channel, audience and offer for the post.",
        "bodyTh": "เลือกโรงแรม ช่องทาง กลุ่มเป้าหมาย และข้อเสนอ"
      },
      {
        "title": "Edit the caption",
        "titleTh": "แก้แคปชัน",
        "body": "Open the draft and edit the text so the message and call to action are correct.",
        "bodyTh": "เปิดแบบร่างและแก้ข้อความกับคำชวนให้ดำเนินการให้ถูกต้อง"
      },
      {
        "title": "Send it for review",
        "titleTh": "ส่งให้ตรวจ",
        "body": "Submit to the named reviewer, then copy or export the approved text.",
        "bodyTh": "ส่งให้ผู้ตรวจที่ระบุ แล้วคัดลอกหรือส่งออกข้อความที่อนุมัติ"
      }
    ],
    "selectors": [
      "#main h1",
      ".v8-tool-view,.o8-list,.m8-list",
      ".v8-tool-view .o8-panel,.v8-tool-view .m8-board,.v8-tool-view"
    ],
    "route": null,
    "department": "commercial",
    "tab": "tools",
    "tool": "caption-studio",
    "duration": 18,
    "video": "media/help/tool-caption-studio.mp4",
    "poster": "media/help/tool-caption-studio.jpg",
    "captions": {
      "en": "media/help/tool-caption-studio.en.vtt",
      "th": "media/help/tool-caption-studio.th.vtt"
    },
    "referenceLayout": true
  },
  "tool-content-calendar": {
    "id": "tool-content-calendar",
    "title": "Content calendar",
    "titleTh": "ปฏิทินคอนเทนต์",
    "intro": "Open a record, complete the required detail and follow its review.",
    "introTh": "เปิดรายการ กรอกข้อมูลที่ต้องใช้ และติดตามการตรวจ",
    "steps": [
      {
        "title": "Choose the date",
        "titleTh": "เลือกวันที่",
        "body": "Use the month view to see planned content by channel and owner.",
        "bodyTh": "ใช้มุมมองเดือนเพื่อดูแผนคอนเทนต์ตามช่องทางและผู้รับผิดชอบ"
      },
      {
        "title": "Open the planned post",
        "titleTh": "เปิดโพสต์ที่วางแผน",
        "body": "Review the brief, planned time and approval state.",
        "bodyTh": "ตรวจรายละเอียด เวลาที่วางแผน และสถานะอนุมัติ"
      },
      {
        "title": "Keep the plan current",
        "titleTh": "อัปเดตแผน",
        "body": "Edit the draft or scheduled plan. Planned content is not automatically published.",
        "bodyTh": "แก้แบบร่างหรือแผนเวลา การวางแผนไม่ได้เผยแพร่อัตโนมัติ"
      }
    ],
    "selectors": [
      "#main h1",
      ".v8-tool-view,.o8-list,.m8-list",
      ".v8-tool-view .o8-panel,.v8-tool-view .m8-board,.v8-tool-view"
    ],
    "route": null,
    "department": "commercial",
    "tab": "tools",
    "tool": "content-calendar",
    "duration": 18,
    "video": "media/help/tool-content-calendar.mp4",
    "poster": "media/help/tool-content-calendar.jpg",
    "captions": {
      "en": "media/help/tool-content-calendar.en.vtt",
      "th": "media/help/tool-content-calendar.th.vtt"
    },
    "referenceLayout": true
  },
  "tool-search-studio": {
    "id": "tool-search-studio",
    "title": "SEO & GEO workspace",
    "titleTh": "พื้นที่ SEO และ GEO",
    "intro": "Open a record, complete the required detail and follow its review.",
    "introTh": "เปิดรายการ กรอกข้อมูลที่ต้องใช้ และติดตามการตรวจ",
    "steps": [
      {
        "title": "Define the search need",
        "titleTh": "กำหนดสิ่งที่คนค้นหา",
        "body": "Create a brief with the audience question, page and useful hotel facts.",
        "bodyTh": "สร้างรายละเอียดคำถามกลุ่มเป้าหมาย หน้าเว็บ และข้อเท็จจริงโรงแรม"
      },
      {
        "title": "Review the proposed content",
        "titleTh": "ตรวจเนื้อหาที่เสนอ",
        "body": "Check headings, answers and source facts before review.",
        "bodyTh": "ตรวจหัวข้อ คำตอบ และข้อเท็จจริงก่อนส่งตรวจ"
      },
      {
        "title": "Export the approved brief",
        "titleTh": "ส่งออกรายละเอียดที่อนุมัติ",
        "body": "Use the export for the person who maintains the website or listing.",
        "bodyTh": "ส่งออกให้ผู้ดูแลเว็บไซต์หรือรายการโรงแรม"
      }
    ],
    "selectors": [
      "#main h1",
      ".v8-tool-view,.o8-list,.m8-list",
      ".v8-tool-view .o8-panel,.v8-tool-view .m8-board,.v8-tool-view"
    ],
    "route": null,
    "department": "commercial",
    "tab": "tools",
    "tool": "search-studio",
    "duration": 18,
    "video": "media/help/tool-search-studio.mp4",
    "poster": "media/help/tool-search-studio.jpg",
    "captions": {
      "en": "media/help/tool-search-studio.en.vtt",
      "th": "media/help/tool-search-studio.th.vtt"
    },
    "referenceLayout": true
  },
  "tool-campaign-planner": {
    "id": "tool-campaign-planner",
    "title": "Campaign planner",
    "titleTh": "วางแผนแคมเปญ",
    "intro": "Open a record, complete the required detail and follow its review.",
    "introTh": "เปิดรายการ กรอกข้อมูลที่ต้องใช้ และติดตามการตรวจ",
    "steps": [
      {
        "title": "Create the campaign brief",
        "titleTh": "สร้างรายละเอียดแคมเปญ",
        "body": "Set the objective, audience, dates and proposed budget.",
        "bodyTh": "กำหนดเป้าหมาย กลุ่มเป้าหมาย วันที่ และงบที่เสนอ"
      },
      {
        "title": "Check the commercial details",
        "titleTh": "ตรวจรายละเอียดธุรกิจ",
        "body": "Review the offer, destination and measurement plan together.",
        "bodyTh": "ตรวจข้อเสนอ ปลายทาง และแผนวัดผลพร้อมกัน"
      },
      {
        "title": "Approve the plan",
        "titleTh": "อนุมัติแผน",
        "body": "Route the brief for review. This plan does not launch ads or spend a budget.",
        "bodyTh": "ส่งรายละเอียดให้ตรวจ แผนนี้ยังไม่เปิดโฆษณาหรือใช้งบ"
      }
    ],
    "selectors": [
      "#main h1",
      ".v8-tool-view,.o8-list,.m8-list",
      ".v8-tool-view .o8-panel,.v8-tool-view .m8-board,.v8-tool-view"
    ],
    "route": null,
    "department": "commercial",
    "tab": "tools",
    "tool": "campaign-planner",
    "duration": 18,
    "video": "media/help/tool-campaign-planner.mp4",
    "poster": "media/help/tool-campaign-planner.jpg",
    "captions": {
      "en": "media/help/tool-campaign-planner.en.vtt",
      "th": "media/help/tool-campaign-planner.th.vtt"
    },
    "referenceLayout": true
  },
  "tool-email-studio": {
    "id": "tool-email-studio",
    "title": "Email studio",
    "titleTh": "สตูดิโออีเมล",
    "intro": "Open a record, complete the required detail and follow its review.",
    "introTh": "เปิดรายการ กรอกข้อมูลที่ต้องใช้ และติดตามการตรวจ",
    "steps": [
      {
        "title": "Set the message",
        "titleTh": "กำหนดข้อความ",
        "body": "Choose the audience, subject, offer and call to action.",
        "bodyTh": "เลือกผู้รับ หัวเรื่อง ข้อเสนอ และคำชวนให้ดำเนินการ"
      },
      {
        "title": "Preview and review",
        "titleTh": "ดูตัวอย่างและตรวจ",
        "body": "Open the email preview and check the content before approval.",
        "bodyTh": "เปิดตัวอย่างอีเมลและตรวจเนื้อหาก่อนอนุมัติ"
      },
      {
        "title": "Export the approved email",
        "titleTh": "ส่งออกอีเมลที่อนุมัติ",
        "body": "Download or copy the approved output for the connected email platform.",
        "bodyTh": "ดาวน์โหลดหรือคัดลอกผลที่อนุมัติเพื่อใช้ในแพลตฟอร์มอีเมล"
      }
    ],
    "selectors": [
      "#main h1",
      ".v8-tool-view,.o8-list,.m8-list",
      ".v8-tool-view .o8-panel,.v8-tool-view .m8-board,.v8-tool-view"
    ],
    "route": null,
    "department": "commercial",
    "tab": "tools",
    "tool": "email-studio",
    "duration": 18,
    "video": "media/help/tool-email-studio.mp4",
    "poster": "media/help/tool-email-studio.jpg",
    "captions": {
      "en": "media/help/tool-email-studio.en.vtt",
      "th": "media/help/tool-email-studio.th.vtt"
    },
    "referenceLayout": true
  },
  "tool-media-library": {
    "id": "tool-media-library",
    "title": "Media & brand studio",
    "titleTh": "สื่อและแบรนด์",
    "intro": "Open a record, complete the required detail and follow its review.",
    "introTh": "เปิดรายการ กรอกข้อมูลที่ต้องใช้ และติดตามการตรวจ",
    "steps": [
      {
        "title": "Choose the creative brief",
        "titleTh": "เลือกรายละเอียดชิ้นงาน",
        "body": "Open a creative record with the approved message and required format.",
        "bodyTh": "เปิดชิ้นงานที่มีข้อความอนุมัติและรูปแบบที่ต้องใช้"
      },
      {
        "title": "Check the media",
        "titleTh": "ตรวจสื่อ",
        "body": "Review the selected reference image, brand content and shot list.",
        "bodyTh": "ตรวจภาพอ้างอิง เนื้อหาแบรนด์ และรายการภาพที่ต้องถ่าย"
      },
      {
        "title": "Export the result",
        "titleTh": "ส่งออกผลลัพธ์",
        "body": "Use the graphic or brief download for the content owner.",
        "bodyTh": "ดาวน์โหลดกราฟิกหรือรายละเอียดให้ผู้รับผิดชอบคอนเทนต์"
      }
    ],
    "selectors": [
      "#main h1",
      ".v8-tool-view,.o8-list,.m8-list",
      ".v8-tool-view .o8-panel,.v8-tool-view .m8-board,.v8-tool-view"
    ],
    "route": null,
    "department": "commercial",
    "tab": "tools",
    "tool": "media-library",
    "duration": 18,
    "video": "media/help/tool-media-library.mp4",
    "poster": "media/help/tool-media-library.jpg",
    "captions": {
      "en": "media/help/tool-media-library.en.vtt",
      "th": "media/help/tool-media-library.th.vtt"
    },
    "referenceLayout": true
  },
  "tool-influencer-desk": {
    "id": "tool-influencer-desk",
    "title": "Creator visits",
    "titleTh": "การเยี่ยมชมของครีเอเตอร์",
    "intro": "Open a record, complete the required detail and follow its review.",
    "introTh": "เปิดรายการ กรอกข้อมูลที่ต้องใช้ และติดตามการตรวจ",
    "steps": [
      {
        "title": "Open the visit",
        "titleTh": "เปิดการเยี่ยมชม",
        "body": "Read the creator, visit date and agreed deliverables.",
        "bodyTh": "อ่านชื่อครีเอเตอร์ วันที่มา และผลงานที่ตกลง"
      },
      {
        "title": "Confirm responsibilities",
        "titleTh": "ยืนยันหน้าที่",
        "body": "Check approved benefits, hosts and the hotel teams needed for the visit.",
        "bodyTh": "ตรวจสิทธิประโยชน์ที่อนุมัติ ผู้ดูแล และทีมโรงแรมที่เกี่ยวข้อง"
      },
      {
        "title": "Track delivery",
        "titleTh": "ติดตามผลงาน",
        "body": "Record the result and link the team follow-up or case when needed.",
        "bodyTh": "บันทึกผลและเชื่อมงานติดตามหรือเคสเมื่อจำเป็น"
      }
    ],
    "selectors": [
      "#main h1",
      ".v8-tool-view,.o8-list,.m8-list",
      ".v8-tool-view .o8-panel,.v8-tool-view .m8-board,.v8-tool-view"
    ],
    "route": null,
    "department": "commercial",
    "tab": "tools",
    "tool": "influencer-desk",
    "duration": 18,
    "video": "media/help/tool-influencer-desk.mp4",
    "poster": "media/help/tool-influencer-desk.jpg",
    "captions": {
      "en": "media/help/tool-influencer-desk.en.vtt",
      "th": "media/help/tool-influencer-desk.th.vtt"
    },
    "referenceLayout": true
  },
  "tool-digital-forms": {
    "id": "tool-digital-forms",
    "title": "Digital forms",
    "titleTh": "แบบฟอร์มดิจิทัล",
    "intro": "Open a record, complete the required detail and follow its review.",
    "introTh": "เปิดรายการ กรอกข้อมูลที่ต้องใช้ และติดตามการตรวจ",
    "steps": [
      {
        "title": "Choose the request type",
        "titleTh": "เลือกประเภทคำขอ",
        "body": "Start a leave, expense, equipment or other supported employee form.",
        "bodyTh": "เริ่มคำขอลา ค่าใช้จ่าย อุปกรณ์ หรือแบบฟอร์มที่รองรับ"
      },
      {
        "title": "Add the required detail",
        "titleTh": "เพิ่มรายละเอียดที่ต้องใช้",
        "body": "Read the route and complete the required fields before submitting.",
        "bodyTh": "อ่านเส้นทางการอนุมัติและกรอกข้อมูลที่ต้องใช้ก่อนส่ง"
      },
      {
        "title": "Follow the approval route",
        "titleTh": "ติดตามเส้นทางอนุมัติ",
        "body": "The named reviewers act in order; the employee can acknowledge the recorded decision.",
        "bodyTh": "ผู้ตรวจที่ระบุดำเนินการตามลำดับ พนักงานรับทราบผลที่บันทึกได้"
      }
    ],
    "selectors": [
      "#main h1",
      ".v8-tool-view,.o8-list,.m8-list",
      ".v8-tool-view .o8-panel,.v8-tool-view .m8-board,.v8-tool-view"
    ],
    "route": null,
    "department": "people",
    "tab": "tools",
    "tool": "digital-forms",
    "duration": 18,
    "video": "media/help/tool-digital-forms.mp4",
    "poster": "media/help/tool-digital-forms.jpg",
    "captions": {
      "en": "media/help/tool-digital-forms.en.vtt",
      "th": "media/help/tool-digital-forms.th.vtt"
    },
    "referenceLayout": true
  },
  "tool-asset-register": {
    "id": "tool-asset-register",
    "title": "Assets & QR checks",
    "titleTh": "ทรัพย์สินและคิวอาร์",
    "intro": "Open a record, complete the required detail and follow its review.",
    "introTh": "เปิดรายการ กรอกข้อมูลที่ต้องใช้ และติดตามการตรวจ",
    "steps": [
      {
        "title": "Find the asset",
        "titleTh": "ค้นหาทรัพย์สิน",
        "body": "Search the asset ID or use the supported QR lookup.",
        "bodyTh": "ค้นหารหัสทรัพย์สินหรือใช้การอ่านคิวอาร์ที่รองรับ"
      },
      {
        "title": "Check custody and condition",
        "titleTh": "ตรวจผู้ดูแลและสภาพ",
        "body": "Open the asset to see its location, custodian and verification history.",
        "bodyTh": "เปิดทรัพย์สินเพื่อดูสถานที่ ผู้ดูแล และประวัติการตรวจ"
      },
      {
        "title": "Record a physical check",
        "titleTh": "บันทึกการตรวจจริง",
        "body": "Record the condition and optional scanner location with consent. The location belongs to that check.",
        "bodyTh": "บันทึกสภาพและตำแหน่งเครื่องสแกนเมื่อยินยอม ตำแหน่งเป็นของการตรวจครั้งนั้น"
      }
    ],
    "selectors": [
      "#main h1",
      ".v8-tool-view,.o8-list,.m8-list",
      ".v8-tool-view .o8-panel,.v8-tool-view .m8-board,.v8-tool-view"
    ],
    "route": null,
    "department": "engineering",
    "tab": "tools",
    "tool": "asset-register",
    "duration": 18,
    "video": "media/help/tool-asset-register.mp4",
    "poster": "media/help/tool-asset-register.jpg",
    "captions": {
      "en": "media/help/tool-asset-register.en.vtt",
      "th": "media/help/tool-asset-register.th.vtt"
    },
    "referenceLayout": true
  },
  "tool-purchase-desk": {
    "id": "tool-purchase-desk",
    "title": "Purchasing desk",
    "titleTh": "จัดซื้อและรับสินค้า",
    "intro": "Open a record, complete the required detail and follow its review.",
    "introTh": "เปิดรายการ กรอกข้อมูลที่ต้องใช้ และติดตามการตรวจ",
    "steps": [
      {
        "title": "Open or request the item",
        "titleTh": "เปิดหรือขอซื้อสินค้า",
        "body": "Record the item, quantity, purpose and required timing.",
        "bodyTh": "บันทึกรายการ จำนวน วัตถุประสงค์ และเวลาที่ต้องใช้"
      },
      {
        "title": "Compare and approve",
        "titleTh": "เปรียบเทียบและอนุมัติ",
        "body": "Purchasing records supplier options; an independent approver selects the option.",
        "bodyTh": "จัดซื้อบันทึกตัวเลือกผู้จำหน่าย ผู้อนุมัติที่เป็นอิสระเลือกตัวเลือก"
      },
      {
        "title": "Record delivery",
        "titleTh": "บันทึกรับสินค้า",
        "body": "Enter actual received quantities and a delivery reference; partial receipts remain open.",
        "bodyTh": "กรอกจำนวนรับจริงและเลขส่งมอบ รายการรับบางส่วนยังเปิดอยู่"
      }
    ],
    "selectors": [
      "#main h1",
      ".v8-tool-view,.o8-list,.m8-list",
      ".v8-tool-view .o8-panel,.v8-tool-view .m8-board,.v8-tool-view"
    ],
    "route": null,
    "department": "purchasing",
    "tab": "tools",
    "tool": "purchase-desk",
    "duration": 18,
    "video": "media/help/tool-purchase-desk.mp4",
    "poster": "media/help/tool-purchase-desk.jpg",
    "captions": {
      "en": "media/help/tool-purchase-desk.en.vtt",
      "th": "media/help/tool-purchase-desk.th.vtt"
    },
    "referenceLayout": true
  },
  "tool-room-inspection": {
    "id": "tool-room-inspection",
    "title": "Room inspection",
    "titleTh": "ตรวจห้องพัก",
    "intro": "Open a record, complete the required detail and follow its review.",
    "introTh": "เปิดรายการ กรอกข้อมูลที่ต้องใช้ และติดตามการตรวจ",
    "steps": [
      {
        "title": "Choose the room",
        "titleTh": "เลือกห้อง",
        "body": "Open a room inspection or create the check for the correct room and assignee.",
        "bodyTh": "เปิดการตรวจห้องหรือสร้างการตรวจโดยเลือกห้องและผู้รับผิดชอบให้ถูก"
      },
      {
        "title": "Complete the checks",
        "titleTh": "ทำรายการตรวจ",
        "body": "Check the required cleaning, amenity, safety and maintenance items.",
        "bodyTh": "ตรวจรายการความสะอาด ของใช้ ความปลอดภัย และซ่อมที่ต้องใช้"
      },
      {
        "title": "Submit the result",
        "titleTh": "ส่งผลตรวจ",
        "body": "Add exceptions and submit to the independent reviewer. Room release follows its own workflow.",
        "bodyTh": "เพิ่มข้อผิดปกติและส่งผู้ตรวจอิสระ การเปิดห้องทำตามขั้นตอนของห้อง"
      }
    ],
    "selectors": [
      "#main h1",
      ".v8-tool-view,.o8-list,.m8-list",
      ".v8-tool-view .o8-panel,.v8-tool-view .m8-board,.v8-tool-view"
    ],
    "route": null,
    "department": "housekeeping",
    "tab": "tools",
    "tool": "room-inspection",
    "duration": 18,
    "video": "media/help/tool-room-inspection.mp4",
    "poster": "media/help/tool-room-inspection.jpg",
    "captions": {
      "en": "media/help/tool-room-inspection.en.vtt",
      "th": "media/help/tool-room-inspection.th.vtt"
    },
    "referenceLayout": true
  },
  "tool-maintenance-desk": {
    "id": "tool-maintenance-desk",
    "title": "Maintenance desk",
    "titleTh": "งานช่าง",
    "intro": "Open a record, complete the required detail and follow its review.",
    "introTh": "เปิดรายการ กรอกข้อมูลที่ต้องใช้ และติดตามการตรวจ",
    "steps": [
      {
        "title": "Choose the equipment",
        "titleTh": "เลือกอุปกรณ์",
        "body": "Open the workbench check for the asset that needs service.",
        "bodyTh": "เปิดรายการตรวจของอุปกรณ์ที่ต้องบริการ"
      },
      {
        "title": "Record the service checks",
        "titleTh": "บันทึกการตรวจบริการ",
        "body": "Complete the safety, condition, parts and test-result checks.",
        "bodyTh": "ทำรายการความปลอดภัย สภาพ อะไหล่ และผลทดสอบ"
      },
      {
        "title": "Submit and follow up",
        "titleTh": "ส่งตรวจและติดตาม",
        "body": "Send the result for review and open a follow-up if a repair or purchase remains.",
        "bodyTh": "ส่งผลให้ตรวจและเปิดงานติดตามหากยังต้องซ่อมหรือซื้อ"
      }
    ],
    "selectors": [
      "#main h1",
      ".v8-tool-view,.o8-list,.m8-list",
      ".v8-tool-view .o8-panel,.v8-tool-view .m8-board,.v8-tool-view"
    ],
    "route": null,
    "department": "engineering",
    "tab": "tools",
    "tool": "maintenance-desk",
    "duration": 18,
    "video": "media/help/tool-maintenance-desk.mp4",
    "poster": "media/help/tool-maintenance-desk.jpg",
    "captions": {
      "en": "media/help/tool-maintenance-desk.en.vtt",
      "th": "media/help/tool-maintenance-desk.th.vtt"
    },
    "referenceLayout": true
  },
  "tool-kitchen-desk": {
    "id": "tool-kitchen-desk",
    "title": "Kitchen & food controls",
    "titleTh": "ครัวและวัตถุดิบ",
    "intro": "Open a record, complete the required detail and follow its review.",
    "introTh": "เปิดรายการ กรอกข้อมูลที่ต้องใช้ และติดตามการตรวจ",
    "steps": [
      {
        "title": "Choose the stock check",
        "titleTh": "เลือกการตรวจสต็อก",
        "body": "Open the relevant ingredient or kitchen-control checklist.",
        "bodyTh": "เปิดเช็กลิสต์วัตถุดิบหรือการควบคุมครัวที่เกี่ยวข้อง"
      },
      {
        "title": "Inspect the required controls",
        "titleTh": "ตรวจจุดควบคุม",
        "body": "Read the batch, expiry, storage and hygiene checks and record the actual result.",
        "bodyTh": "อ่านจุดตรวจล็อต วันหมดอายุ การเก็บ และสุขอนามัย แล้วบันทึกผลจริง"
      },
      {
        "title": "Send the exception onward",
        "titleTh": "ส่งต่อข้อผิดปกติ",
        "body": "Submit the checklist and create a follow-up for a shortage or unsafe batch.",
        "bodyTh": "ส่งเช็กลิสต์และสร้างงานติดตามของขาดหรือล็อตที่ใช้ไม่ได้"
      }
    ],
    "selectors": [
      "#main h1",
      ".v8-tool-view,.o8-list,.m8-list",
      ".v8-tool-view .o8-panel,.v8-tool-view .m8-board,.v8-tool-view"
    ],
    "route": null,
    "department": "food",
    "tab": "tools",
    "tool": "kitchen-desk",
    "duration": 18,
    "video": "media/help/tool-kitchen-desk.mp4",
    "poster": "media/help/tool-kitchen-desk.jpg",
    "captions": {
      "en": "media/help/tool-kitchen-desk.en.vtt",
      "th": "media/help/tool-kitchen-desk.th.vtt"
    },
    "referenceLayout": true
  },
  "tool-event-readiness": {
    "id": "tool-event-readiness",
    "title": "Event readiness",
    "titleTh": "ความพร้อมอีเวนต์",
    "intro": "Open a record, complete the required detail and follow its review.",
    "introTh": "เปิดรายการ กรอกข้อมูลที่ต้องใช้ และติดตามการตรวจ",
    "steps": [
      {
        "title": "Choose the event check",
        "titleTh": "เลือกการตรวจอีเวนต์",
        "body": "Read the event date, venue and assigned preparation owner.",
        "bodyTh": "อ่านวันอีเวนต์ สถานที่ และผู้รับผิดชอบการเตรียม"
      },
      {
        "title": "Confirm the dependencies",
        "titleTh": "ยืนยันสิ่งที่ต้องพร้อม",
        "body": "Check setup, equipment, decoration and the agreed service details.",
        "bodyTh": "ตรวจการจัดสถานที่ อุปกรณ์ ตกแต่ง และรายละเอียดบริการที่ตกลง"
      },
      {
        "title": "Submit the readiness result",
        "titleTh": "ส่งผลความพร้อม",
        "body": "Record missing items and submit the check so the reviewer can act.",
        "bodyTh": "บันทึกของที่ขาดแล้วส่งผลเพื่อให้ผู้ตรวจดำเนินการ"
      }
    ],
    "selectors": [
      "#main h1",
      ".v8-tool-view,.o8-list,.m8-list",
      ".v8-tool-view .o8-panel,.v8-tool-view .m8-board,.v8-tool-view"
    ],
    "route": null,
    "department": "guest",
    "tab": "tools",
    "tool": "event-readiness",
    "duration": 18,
    "video": "media/help/tool-event-readiness.mp4",
    "poster": "media/help/tool-event-readiness.jpg",
    "captions": {
      "en": "media/help/tool-event-readiness.en.vtt",
      "th": "media/help/tool-event-readiness.th.vtt"
    },
    "referenceLayout": true
  },
  "tool-finance-desk": {
    "id": "tool-finance-desk",
    "title": "Accounting review",
    "titleTh": "การตรวจบัญชี",
    "intro": "Open a record, complete the required detail and follow its review.",
    "introTh": "เปิดรายการ กรอกข้อมูลที่ต้องใช้ และติดตามการตรวจ",
    "steps": [
      {
        "title": "Open the review",
        "titleTh": "เปิดการตรวจ",
        "body": "Choose the invoice or finance checklist assigned to your role.",
        "bodyTh": "เลือกใบแจ้งหนี้หรือเช็กลิสต์การเงินที่มอบหมายให้คุณ"
      },
      {
        "title": "Check the evidence",
        "titleTh": "ตรวจหลักฐาน",
        "body": "Confirm the reference, amount, supporting record and approval context.",
        "bodyTh": "ยืนยันเลขอ้างอิง จำนวนเงิน ข้อมูลประกอบ และบริบทอนุมัติ"
      },
      {
        "title": "Record the conclusion",
        "titleTh": "บันทึกข้อสรุป",
        "body": "Submit the check with an exception note or accepted result. A review does not collect a payment.",
        "bodyTh": "ส่งการตรวจพร้อมบันทึกข้อผิดปกติหรือผลรับรอง การตรวจไม่ได้เก็บเงิน"
      }
    ],
    "selectors": [
      "#main h1",
      ".v8-tool-view,.o8-list,.m8-list",
      ".v8-tool-view .o8-panel,.v8-tool-view .m8-board,.v8-tool-view"
    ],
    "route": null,
    "department": "finance",
    "tab": "tools",
    "tool": "finance-desk",
    "duration": 18,
    "video": "media/help/tool-finance-desk.mp4",
    "poster": "media/help/tool-finance-desk.jpg",
    "captions": {
      "en": "media/help/tool-finance-desk.en.vtt",
      "th": "media/help/tool-finance-desk.th.vtt"
    },
    "referenceLayout": true
  },
  "tool-people-desk": {
    "id": "tool-people-desk",
    "title": "People & training",
    "titleTh": "บุคลากรและการฝึกอบรม",
    "intro": "Open a record, complete the required detail and follow its review.",
    "introTh": "เปิดรายการ กรอกข้อมูลที่ต้องใช้ และติดตามการตรวจ",
    "steps": [
      {
        "title": "Choose the people check",
        "titleTh": "เลือกการตรวจบุคลากร",
        "body": "Open the assigned induction, training or staff-readiness checklist.",
        "bodyTh": "เปิดเช็กลิสต์ปฐมนิเทศ ฝึกอบรม หรือความพร้อมพนักงานที่มอบหมาย"
      },
      {
        "title": "Read the required steps",
        "titleTh": "อ่านขั้นตอนที่ต้องใช้",
        "body": "Confirm the person, role preparation and required acknowledgement.",
        "bodyTh": "ยืนยันบุคคล การเตรียมบทบาท และการรับทราบที่ต้องใช้"
      },
      {
        "title": "Record progress for review",
        "titleTh": "บันทึกความคืบหน้าให้ตรวจ",
        "body": "Complete the checks and send a useful result to the reviewer.",
        "bodyTh": "ทำรายการตรวจและส่งผลที่เป็นประโยชน์ให้ผู้ตรวจ"
      }
    ],
    "selectors": [
      "#main h1",
      ".v8-tool-view,.o8-list,.m8-list",
      ".v8-tool-view .o8-panel,.v8-tool-view .m8-board,.v8-tool-view"
    ],
    "route": null,
    "department": "people",
    "tab": "tools",
    "tool": "people-desk",
    "duration": 18,
    "video": "media/help/tool-people-desk.mp4",
    "poster": "media/help/tool-people-desk.jpg",
    "captions": {
      "en": "media/help/tool-people-desk.en.vtt",
      "th": "media/help/tool-people-desk.th.vtt"
    },
    "referenceLayout": true
  },
  "tool-security-desk": {
    "id": "tool-security-desk",
    "title": "Security patrol",
    "titleTh": "ตรวจพื้นที่รักษาความปลอดภัย",
    "intro": "Open a record, complete the required detail and follow its review.",
    "introTh": "เปิดรายการ กรอกข้อมูลที่ต้องใช้ และติดตามการตรวจ",
    "steps": [
      {
        "title": "Choose the patrol check",
        "titleTh": "เลือกการตรวจพื้นที่",
        "body": "Open the assigned location and patrol checklist.",
        "bodyTh": "เปิดสถานที่และเช็กลิสต์ตรวจพื้นที่ที่มอบหมาย"
      },
      {
        "title": "Inspect and record",
        "titleTh": "ตรวจและบันทึก",
        "body": "Read the required public-area checks and record any exception.",
        "bodyTh": "อ่านรายการตรวจพื้นที่ส่วนกลางและบันทึกข้อผิดปกติ"
      },
      {
        "title": "Hand over incidents",
        "titleTh": "ส่งต่อเหตุการณ์",
        "body": "Submit the result and open the case workflow for an issue needing another team.",
        "bodyTh": "ส่งผลและเปิดเคสสำหรับปัญหาที่ต้องใช้ทีมอื่น"
      }
    ],
    "selectors": [
      "#main h1",
      ".v8-tool-view,.o8-list,.m8-list",
      ".v8-tool-view .o8-panel,.v8-tool-view .m8-board,.v8-tool-view"
    ],
    "route": null,
    "department": "security",
    "tab": "tools",
    "tool": "security-desk",
    "duration": 18,
    "video": "media/help/tool-security-desk.mp4",
    "poster": "media/help/tool-security-desk.jpg",
    "captions": {
      "en": "media/help/tool-security-desk.en.vtt",
      "th": "media/help/tool-security-desk.th.vtt"
    },
    "referenceLayout": true
  },
  "tool-it-desk": {
    "id": "tool-it-desk",
    "title": "IT support desk",
    "titleTh": "งานสนับสนุนไอที",
    "intro": "Open a record, complete the required detail and follow its review.",
    "introTh": "เปิดรายการ กรอกข้อมูลที่ต้องใช้ และติดตามการตรวจ",
    "steps": [
      {
        "title": "Open the service check",
        "titleTh": "เปิดการตรวจบริการ",
        "body": "Choose the relevant equipment or support checklist.",
        "bodyTh": "เลือกอุปกรณ์หรือเช็กลิสต์สนับสนุนที่เกี่ยวข้อง"
      },
      {
        "title": "Confirm access and result",
        "titleTh": "ยืนยันสิทธิ์และผล",
        "body": "Record the required access, device and service checks without including passwords.",
        "bodyTh": "บันทึกการตรวจสิทธิ์ อุปกรณ์ และบริการที่ต้องใช้ โดยไม่ใส่รหัสผ่าน"
      },
      {
        "title": "Submit and hand over",
        "titleTh": "ส่งตรวจและส่งต่อ",
        "body": "Add the outcome and leave a next action if the issue remains open.",
        "bodyTh": "เพิ่มผลและขั้นตอนถัดไปหากปัญหายังไม่ปิด"
      }
    ],
    "selectors": [
      "#main h1",
      ".v8-tool-view,.o8-list,.m8-list",
      ".v8-tool-view .o8-panel,.v8-tool-view .m8-board,.v8-tool-view"
    ],
    "route": null,
    "department": "it",
    "tab": "tools",
    "tool": "it-desk",
    "duration": 18,
    "video": "media/help/tool-it-desk.mp4",
    "poster": "media/help/tool-it-desk.jpg",
    "captions": {
      "en": "media/help/tool-it-desk.en.vtt",
      "th": "media/help/tool-it-desk.th.vtt"
    },
    "referenceLayout": true
  },
  "tool-guest-desk": {
    "id": "tool-guest-desk",
    "title": "Front-office handover",
    "titleTh": "ส่งต่องานบริการส่วนหน้า",
    "intro": "Open a record, complete the required detail and follow its review.",
    "introTh": "เปิดรายการ กรอกข้อมูลที่ต้องใช้ และติดตามการตรวจ",
    "steps": [
      {
        "title": "Open the guest-service check",
        "titleTh": "เปิดการตรวจบริการแขก",
        "body": "Choose the room or guest-service handover assigned to you.",
        "bodyTh": "เลือกห้องหรือการส่งต่อบริการแขกที่มอบหมายให้คุณ"
      },
      {
        "title": "Confirm the service details",
        "titleTh": "ยืนยันรายละเอียดบริการ",
        "body": "Read the arrival, readiness, guest request and department-handover checks.",
        "bodyTh": "อ่านรายการตรวจแขกเข้า ความพร้อม คำขอแขก และการส่งต่อแผนก"
      },
      {
        "title": "Submit a clear handover",
        "titleTh": "ส่งต่องานอย่างชัดเจน",
        "body": "Record the result and unresolved request so the next person knows what to do.",
        "bodyTh": "บันทึกผลและคำขอที่ค้างเพื่อให้คนถัดไปรู้สิ่งที่ต้องทำ"
      }
    ],
    "selectors": [
      "#main h1",
      ".v8-tool-view,.o8-list,.m8-list",
      ".v8-tool-view .o8-panel,.v8-tool-view .m8-board,.v8-tool-view"
    ],
    "route": null,
    "department": "rooms",
    "tab": "tools",
    "tool": "guest-desk",
    "duration": 18,
    "video": "media/help/tool-guest-desk.mp4",
    "poster": "media/help/tool-guest-desk.jpg",
    "captions": {
      "en": "media/help/tool-guest-desk.en.vtt",
      "th": "media/help/tool-guest-desk.th.vtt"
    },
    "referenceLayout": true
  },
  "staff-org": {
    "id": "staff-org",
    "title": "People & organization",
    "titleTh": "บุคลากรและผังองค์กร",
    "intro": "Understand who leads each hotel and how departments connect.",
    "introTh": "เข้าใจผู้บริหารแต่ละโรงแรมและความเชื่อมโยงของแผนก",
    "steps": [
      {
        "title": "Choose the hotel",
        "titleTh": "เลือกโรงแรม",
        "body": "Select a property to keep the chart focused on the team you need.",
        "bodyTh": "เลือกโรงแรมเพื่อให้ผังแสดงทีมที่ต้องการ"
      },
      {
        "title": "Follow the reporting line",
        "titleTh": "ติดตามสายบังคับบัญชา",
        "body": "Expand the relevant department or manager to see their team and role.",
        "bodyTh": "เปิดแผนกหรือผู้จัดการที่เกี่ยวข้องเพื่อดูทีมและบทบาท"
      },
      {
        "title": "Open a profile",
        "titleTh": "เปิดโปรไฟล์",
        "body": "Choose a person to see their responsibility and reporting context.",
        "bodyTh": "เลือกบุคคลเพื่อดูหน้าที่และสายรายงาน"
      }
    ],
    "selectors": [
      ".scope-switch",
      ".v5-org-page",
      ".v5-org-person,.v5-org-card"
    ],
    "route": null,
    "department": "commercial",
    "tab": "org",
    "tool": null,
    "duration": 18,
    "video": "media/help/staff-org.mp4",
    "poster": "media/help/staff-org.jpg",
    "captions": {
      "en": "media/help/staff-org.en.vtt",
      "th": "media/help/staff-org.th.vtt"
    },
    "referenceLayout": true
  },
  "staff-assistant": {
    "id": "staff-assistant",
    "title": "Ask ORBIT",
    "titleTh": "ถาม ORBIT",
    "intro": "Ask a question, then inspect the records used in the answer.",
    "introTh": "ถามคำถาม แล้วตรวจข้อมูลที่ใช้ตอบ",
    "steps": [
      {
        "title": "Keep the right hotel selected",
        "titleTh": "เลือกโรงแรมให้ถูกต้อง",
        "body": "The selected hotel and your role set the scope of the records you can ask about.",
        "bodyTh": "โรงแรมและบทบาทที่เลือกกำหนดขอบเขตข้อมูลที่ถามได้"
      },
      {
        "title": "Ask a focused question",
        "titleTh": "ถามให้เจาะจง",
        "body": "Choose a suggested question or type what you need to know about the work or business.",
        "bodyTh": "เลือกคำถามแนะนำหรือพิมพ์สิ่งที่ต้องรู้เกี่ยวกับงานหรือธุรกิจ"
      },
      {
        "title": "Open the source",
        "titleTh": "เปิดต้นทาง",
        "body": "Read the cited records and open the related work before taking action. This demo uses record-based answers.",
        "bodyTh": "อ่านข้อมูลที่อ้างถึงและเปิดงานที่เกี่ยวข้องก่อนดำเนินการ ตัวอย่างนี้ตอบจากรายการข้อมูล"
      }
    ],
    "selectors": [
      "#main h1",
      "#main section:nth-of-type(1)",
      "#main section:nth-of-type(2)"
    ],
    "route": null,
    "department": "commercial",
    "tab": "assistant",
    "tool": null,
    "duration": 18,
    "video": "media/help/staff-assistant.mp4",
    "poster": "media/help/staff-assistant.jpg",
    "captions": {
      "en": "media/help/staff-assistant.en.vtt",
      "th": "media/help/staff-assistant.th.vtt"
    },
    "referenceLayout": true
  },
  "staff-cases": {
    "id": "staff-cases",
    "title": "Cases & handover",
    "titleTh": "เคสและการส่งต่อ",
    "intro": "Follow an issue across the teams that must resolve it.",
    "introTh": "ติดตามปัญหาข้ามทีมที่ต้องร่วมแก้ไข",
    "steps": [
      {
        "title": "Open or report the issue",
        "titleTh": "เปิดหรือแจ้งปัญหา",
        "body": "Choose the relevant case or use Report an issue to record a new situation.",
        "bodyTh": "เลือกเคสที่เกี่ยวข้องหรือแจ้งปัญหาเพื่อบันทึกเหตุการณ์ใหม่"
      },
      {
        "title": "Read the next step",
        "titleTh": "อ่านขั้นตอนถัดไป",
        "body": "Check the next responsible person, required evidence and any blocked dependency.",
        "bodyTh": "ตรวจผู้รับผิดชอบถัดไป หลักฐานที่ต้องใช้ และงานที่ต้องรอ"
      },
      {
        "title": "Record the handover",
        "titleTh": "บันทึกการส่งต่อ",
        "body": "Complete only the steps assigned to your role and leave a useful note for the next team.",
        "bodyTh": "ทำเฉพาะขั้นตอนตามหน้าที่ และบันทึกข้อมูลที่ทีมถัดไปต้องใช้"
      }
    ],
    "selectors": [
      "#main h1",
      "#main section:nth-of-type(1)",
      "#main section:nth-of-type(2)"
    ],
    "route": null,
    "department": "engineering",
    "tab": "cases",
    "tool": null,
    "duration": 18,
    "video": "media/help/staff-cases.mp4",
    "poster": "media/help/staff-cases.jpg",
    "captions": {
      "en": "media/help/staff-cases.en.vtt",
      "th": "media/help/staff-cases.th.vtt"
    },
    "referenceLayout": true
  },
  "staff-reservations": {
    "id": "staff-reservations",
    "title": "Reservations",
    "titleTh": "การจอง",
    "intro": "Keep guest dates, room availability and booking detail together.",
    "introTh": "รวมวันที่แขก ความพร้อมห้อง และรายละเอียดการจอง",
    "steps": [
      {
        "title": "Check arrivals and availability",
        "titleTh": "ตรวจแขกเข้าและห้องว่าง",
        "body": "Review the dated arrivals and reservation overview for the chosen hotel.",
        "bodyTh": "ดูแขกเข้าตามวันที่และภาพรวมการจองของโรงแรมที่เลือก"
      },
      {
        "title": "Open a booking",
        "titleTh": "เปิดการจอง",
        "body": "Read stay dates, room type, source and the guest-service context.",
        "bodyTh": "อ่านวันที่เข้าพัก ประเภทห้อง แหล่งจอง และข้อมูลบริการแขก"
      },
      {
        "title": "Follow the booking action",
        "titleTh": "ติดตามขั้นตอนการจอง",
        "body": "Use the available record actions or handover for a change that needs another department.",
        "bodyTh": "ใช้การดำเนินการในรายการหรือส่งต่อเมื่อการเปลี่ยนต้องใช้แผนกอื่น"
      }
    ],
    "selectors": [
      "#main h1",
      "#main section:nth-of-type(1)",
      "#main section:nth-of-type(2)"
    ],
    "route": null,
    "department": "rooms",
    "tab": "reservations",
    "tool": null,
    "duration": 18,
    "video": "media/help/staff-reservations.mp4",
    "poster": "media/help/staff-reservations.jpg",
    "captions": {
      "en": "media/help/staff-reservations.en.vtt",
      "th": "media/help/staff-reservations.th.vtt"
    },
    "referenceLayout": true
  },
  "staff-coordination": {
    "id": "staff-coordination",
    "title": "Event coordination",
    "titleTh": "ประสานงานอีเวนต์",
    "intro": "See the event commitment and the teams needed to deliver it.",
    "introTh": "ดูสิ่งที่ตกลงสำหรับอีเวนต์และทีมที่ต้องทำให้สำเร็จ",
    "steps": [
      {
        "title": "Choose the event",
        "titleTh": "เลือกอีเวนต์",
        "body": "Open the event date, guest count, venue and brief.",
        "bodyTh": "เปิดวันที่ จำนวนแขก สถานที่ และรายละเอียดอีเวนต์"
      },
      {
        "title": "Check department readiness",
        "titleTh": "ตรวจความพร้อมแผนก",
        "body": "Review the setup, food, purchasing and guest-service dependencies.",
        "bodyTh": "ตรวจงานจัดสถานที่ อาหาร จัดซื้อ และบริการแขกที่ต้องพร้อม"
      },
      {
        "title": "Record the next handover",
        "titleTh": "บันทึกการส่งต่อถัดไป",
        "body": "Keep the owner, deadline and unresolved items visible in the linked work.",
        "bodyTh": "แสดงผู้รับผิดชอบ กำหนดเวลา และสิ่งที่ยังไม่เสร็จในงานที่เชื่อมไว้"
      }
    ],
    "selectors": [
      "#main h1",
      "#main section:nth-of-type(1)",
      "#main section:nth-of-type(2)"
    ],
    "route": null,
    "department": "guest",
    "tab": "coordination",
    "tool": null,
    "duration": 18,
    "video": "media/help/staff-coordination.mp4",
    "poster": "media/help/staff-coordination.jpg",
    "captions": {
      "en": "media/help/staff-coordination.en.vtt",
      "th": "media/help/staff-coordination.th.vtt"
    },
    "referenceLayout": true
  },
  "staff-inspections": {
    "id": "staff-inspections",
    "title": "Inspections",
    "titleTh": "การตรวจคุณภาพ",
    "intro": "Read checks, recorded exceptions and reviewer decisions together.",
    "introTh": "ดูรายการตรวจ ข้อผิดปกติ และผลตรวจรับด้วยกัน",
    "steps": [
      {
        "title": "Choose the inspection",
        "titleTh": "เลือกการตรวจ",
        "body": "Filter the checks for the hotel, room or department you need.",
        "bodyTh": "กรองรายการตามโรงแรม ห้อง หรือแผนกที่ต้องการ"
      },
      {
        "title": "Review the checklist",
        "titleTh": "ตรวจเช็กลิสต์",
        "body": "Open the record to read each check and any exception note.",
        "bodyTh": "เปิดรายการเพื่ออ่านผลแต่ละข้อและบันทึกข้อผิดปกติ"
      },
      {
        "title": "Follow the decision",
        "titleTh": "ติดตามผลตรวจรับ",
        "body": "Check who submits the result and who independently accepts or returns it.",
        "bodyTh": "ตรวจผู้ส่งผลและผู้ตรวจรับหรือส่งกลับอย่างอิสระ"
      }
    ],
    "selectors": [
      "#main h1",
      "#main section:nth-of-type(1)",
      "#main section:nth-of-type(2)"
    ],
    "route": null,
    "department": "housekeeping",
    "tab": "inspections",
    "tool": null,
    "duration": 18,
    "video": "media/help/staff-inspections.mp4",
    "poster": "media/help/staff-inspections.jpg",
    "captions": {
      "en": "media/help/staff-inspections.en.vtt",
      "th": "media/help/staff-inspections.th.vtt"
    },
    "referenceLayout": true
  },
  "staff-approvals": {
    "id": "staff-approvals",
    "title": "My reviews & approvals",
    "titleTh": "งานตรวจและอนุมัติของฉัน",
    "intro": "A clear brief, one owner and a recorded result stay together.",
    "introTh": "รายละเอียด ผู้รับผิดชอบ และผลลัพธ์อยู่ด้วยกัน",
    "steps": [
      {
        "title": "Choose the pending decision",
        "titleTh": "เลือกรายการรอตัดสินใจ",
        "body": "Open the task, leave request or case step assigned to you for review.",
        "bodyTh": "เปิดงาน คำขอลา หรือขั้นตอนเคสที่มอบหมายให้คุณตรวจ"
      },
      {
        "title": "Check the supporting detail",
        "titleTh": "ตรวจข้อมูลประกอบ",
        "body": "Read the brief, employee result and required evidence before deciding.",
        "bodyTh": "อ่านรายละเอียด ผลของพนักงาน และหลักฐานที่ต้องใช้ก่อนตัดสินใจ"
      },
      {
        "title": "Record a clear decision",
        "titleTh": "บันทึกผลให้ชัดเจน",
        "body": "Accept the completed work or return it with the change needed. Your review stays with the record.",
        "bodyTh": "ตรวจรับงานที่เสร็จหรือส่งกลับพร้อมสิ่งที่ต้องแก้ ผลตรวจอยู่กับรายการ"
      }
    ],
    "selectors": [
      "#main h1",
      "#main section:nth-of-type(1)",
      "#main section:nth-of-type(2)"
    ],
    "route": null,
    "department": "commercial",
    "tab": "approvals",
    "tool": null,
    "duration": 18,
    "video": "media/help/staff-approvals.mp4",
    "poster": "media/help/staff-approvals.jpg",
    "captions": {
      "en": "media/help/staff-approvals.en.vtt",
      "th": "media/help/staff-approvals.th.vtt"
    },
    "referenceLayout": true
  },
  "staff-requests": {
    "id": "staff-requests",
    "title": "My requests",
    "titleTh": "คำขอของฉัน",
    "intro": "Open a record, complete the required detail and follow its review.",
    "introTh": "เปิดรายการ กรอกข้อมูลที่ต้องใช้ และติดตามการตรวจ",
    "steps": [
      {
        "title": "Choose the request",
        "titleTh": "เลือกคำขอ",
        "body": "Open an existing employee request or start a supported new request.",
        "bodyTh": "เปิดคำขอพนักงานที่มีอยู่หรือเริ่มคำขอใหม่ที่รองรับ"
      },
      {
        "title": "Add dates and reason",
        "titleTh": "เพิ่มวันที่และเหตุผล",
        "body": "Complete the required dates and useful detail for the reviewer.",
        "bodyTh": "กรอกวันที่และรายละเอียดที่ผู้ตรวจต้องใช้"
      },
      {
        "title": "Follow the review",
        "titleTh": "ติดตามการตรวจ",
        "body": "Check the request status and the next responsible person before making further arrangements.",
        "bodyTh": "ตรวจสถานะคำขอและผู้รับผิดชอบถัดไปก่อนจัดการขั้นอื่น"
      }
    ],
    "selectors": [
      "#main h1",
      ".v8-tool-view,.o8-list,.m8-list",
      ".v8-tool-view .o8-panel,.v8-tool-view .m8-board,.v8-tool-view"
    ],
    "route": null,
    "department": "commercial",
    "tab": "requests",
    "tool": null,
    "duration": 18,
    "video": "media/help/staff-requests.mp4",
    "poster": "media/help/staff-requests.jpg",
    "captions": {
      "en": "media/help/staff-requests.en.vtt",
      "th": "media/help/staff-requests.th.vtt"
    },
    "referenceLayout": true
  },
  "finance-projections": {
    "id": "finance-projections",
    "title": "Financial projections",
    "titleTh": "ประมาณการการเงิน",
    "intro": "Explore a financial scenario and see exactly which assumptions change the result.",
    "introTh": "ทดลองสถานการณ์และดูว่าสมมติฐานใดเปลี่ยนผลลัพธ์",
    "steps": [
      {
        "title": "Read the baseline and period",
        "titleTh": "ดูข้อมูลฐานและช่วงเวลา",
        "body": "Projections covers 12 calendar months. The closed historical record supplies seasonal drivers. Actuals, budget targets and forecasts remain separate.",
        "bodyTh": "ประมาณการครอบคลุม 12 เดือน ใช้ข้อมูลปิดบัญชีเป็นฐานฤดูกาล ผลจริง เป้างบ และประมาณการแยกจากกัน",
        "at": 0
      },
      {
        "title": "Change the scenario",
        "titleTh": "เปลี่ยนสถานการณ์",
        "body": "Choose Conservative, Base case or Optimistic. Edit assumptions to change occupancy, room rate, spend and costs; save to recalculate every month.",
        "bodyTh": "เลือกอนุรักษนิยม ฐาน หรือเชิงบวก แก้สมมติฐานอัตราเข้าพัก ราคาห้อง การใช้จ่าย และต้นทุน แล้วบันทึกเพื่อคำนวณใหม่",
        "at": 12
      },
      {
        "title": "Read profit and cash separately",
        "titleTh": "แยกกำไรกับเงินสด",
        "body": "Cash flow models 13 weeks of receipts and payments. Opening balances and payment delays are editable assumptions, not live bank balances.",
        "bodyTh": "กระแสเงินสดจำลองรับและจ่าย 13 สัปดาห์ ยอดต้นงวดและเวลาชำระเป็นสมมติฐานที่แก้ได้ ไม่ใช่ยอดธนาคารจริง",
        "at": 36
      },
      {
        "title": "Compare and check",
        "titleTh": "เปรียบเทียบและตรวจสอบ",
        "body": "Budgets keeps independent targets. Profit & loss reads closed actuals. Reconciliation shows the arithmetic checks and any cash-control exceptions.",
        "bodyTh": "งบประมาณมีเป้าแยกต่างหาก กำไรขาดทุนอ่านข้อมูลจริงปิดบัญชี กระทบยอดแสดงผลตรวจและผลต่างเงินสด",
        "at": 48
      }
    ],
    "duration": 72,
    "video": "../assets/media/release/finance-10.mp4",
    "poster": "../assets/media/release/finance-10.jpg",
    "captions": {
      "en": "../assets/media/release/finance-10.en.vtt",
      "th": "../assets/media/release/finance-10.th.vtt"
    },
    "release": "10.0"
  },
  "finance-cash": {
    "id": "finance-cash",
    "title": "Cash flow and opening balances",
    "titleTh": "กระแสเงินสดและยอดต้นงวด",
    "intro": "A 13-week cash plan makes collection and payment timing visible. Profit is not the cash balance.",
    "introTh": "แผนเงินสด 13 สัปดาห์ทำให้เห็นเวลารับและจ่าย กำไรไม่ใช่ยอดเงินสด",
    "steps": [
      {
        "title": "Read the baseline and period",
        "titleTh": "ดูข้อมูลฐานและช่วงเวลา",
        "body": "Projections covers 12 calendar months. The closed historical record supplies seasonal drivers. Actuals, budget targets and forecasts remain separate.",
        "bodyTh": "ประมาณการครอบคลุม 12 เดือน ใช้ข้อมูลปิดบัญชีเป็นฐานฤดูกาล ผลจริง เป้างบ และประมาณการแยกจากกัน",
        "at": 0
      },
      {
        "title": "Change the scenario",
        "titleTh": "เปลี่ยนสถานการณ์",
        "body": "Choose Conservative, Base case or Optimistic. Edit assumptions to change occupancy, room rate, spend and costs; save to recalculate every month.",
        "bodyTh": "เลือกอนุรักษนิยม ฐาน หรือเชิงบวก แก้สมมติฐานอัตราเข้าพัก ราคาห้อง การใช้จ่าย และต้นทุน แล้วบันทึกเพื่อคำนวณใหม่",
        "at": 12
      },
      {
        "title": "Read profit and cash separately",
        "titleTh": "แยกกำไรกับเงินสด",
        "body": "Cash flow models 13 weeks of receipts and payments. Opening balances and payment delays are editable assumptions, not live bank balances.",
        "bodyTh": "กระแสเงินสดจำลองรับและจ่าย 13 สัปดาห์ ยอดต้นงวดและเวลาชำระเป็นสมมติฐานที่แก้ได้ ไม่ใช่ยอดธนาคารจริง",
        "at": 36
      },
      {
        "title": "Compare and check",
        "titleTh": "เปรียบเทียบและตรวจสอบ",
        "body": "Budgets keeps independent targets. Profit & loss reads closed actuals. Reconciliation shows the arithmetic checks and any cash-control exceptions.",
        "bodyTh": "งบประมาณมีเป้าแยกต่างหาก กำไรขาดทุนอ่านข้อมูลจริงปิดบัญชี กระทบยอดแสดงผลตรวจและผลต่างเงินสด",
        "at": 48
      }
    ],
    "duration": 72,
    "video": "../assets/media/release/finance-10.mp4",
    "poster": "../assets/media/release/finance-10.jpg",
    "captions": {
      "en": "../assets/media/release/finance-10.en.vtt",
      "th": "../assets/media/release/finance-10.th.vtt"
    },
    "release": "10.0"
  },
  "daily-updates": {
    "id": "daily-updates",
    "title": "Daily goals, results and learning",
    "titleTh": "เป้าหมาย ผลงาน และสิ่งที่เรียนรู้",
    "intro": "Know your next action, complete your work, and share what you achieved.",
    "introTh": "รู้สิ่งที่ต้องทำ ทำงานให้เสร็จ และส่งสิ่งที่ทำสำเร็จ",
    "steps": [
      {
        "title": "Start at the top",
        "titleTh": "เริ่มด้านบน",
        "body": "Today shows your role, shift, main actions and next task. Open the task for its checklist and reviewer.",
        "bodyTh": "วันนี้แสดงบทบาท กะ ปุ่มหลัก และงานถัดไป เปิดงานเพื่อดูรายการตรวจและผู้ตรวจ",
        "at": 0
      },
      {
        "title": "Complete and submit work",
        "titleTh": "ทำงานและส่งตรวจ",
        "body": "Check each required step, record the result and submit for review. Managers accept the result or request a change using the same record.",
        "bodyTh": "ทำรายการตรวจที่กำหนด บันทึกผล แล้วส่งตรวจ ผู้จัดการรับผลหรือส่งแก้ในรายการเดียวกัน",
        "at": 10
      },
      {
        "title": "Save a real daily update",
        "titleTh": "บันทึกสรุปประจำวัน",
        "body": "Set your goal. At the end of the shift, write what you achieved, learned and need help with. Save a draft or submit it to your manager.",
        "bodyTh": "ตั้งเป้าหมาย ปลายกะเขียนสิ่งที่สำเร็จ เรียนรู้ และต้องการความช่วยเหลือ บันทึกร่างหรือส่งผู้จัดการ",
        "at": 30
      },
      {
        "title": "Use your department",
        "titleTh": "ใช้หน้าแผนก",
        "body": "My Department brings your data, records and most-used tools together. Sales can save quotations and appointments. Schedule and My Team complete the four main pages.",
        "bodyTh": "แผนกรวมข้อมูล รายการ และเครื่องมือหลัก ฝ่ายขายบันทึกใบเสนอราคาและนัดหมายได้ ตารางงานและทีมของฉันเป็นอีกสองหน้าหลัก",
        "at": 40
      }
    ],
    "duration": 80,
    "video": "../assets/media/release/team-10.mp4",
    "poster": "../assets/media/release/team-10.jpg",
    "captions": {
      "en": "../assets/media/release/team-10.en.vtt",
      "th": "../assets/media/release/team-10.th.vtt"
    },
    "release": "10.0"
  }
};
  A.v9GuideCatalog = guides;
  const staffGuide = {
    select: 'staff-select', today: 'staff-today', work: 'tasks', schedule: 'staff-schedule',
    team: 'staff-team', org: 'staff-org', approvals: 'staff-approvals', requests: 'staff-requests',
    assistant: 'staff-assistant', tools: 'tools', notifications: 'notifications',
    cases: 'staff-cases', reservations: 'staff-reservations', coordination: 'staff-coordination', inspections: 'staff-inspections'
  };
  A.v9HelpContext = () => {
    const r = A.ui.route || A.readRoute(), q = r.q || {};
    let key;
    if (q.tool && guides['tool-' + q.tool]) key = 'tool-' + q.tool;
    else if (r.page === 'staff') {
      const person = A.person(q.staff), tab = q.tab || (person ? 'today' : 'select');
      key = tab === 'operations' && person ? 'staff-department-' + person.departmentCode : staffGuide[tab];
    } else if (r.page === 'home') key = q.view === 'hotels' ? 'hotels' : 'overview';
    else if (r.page === 'departments') key = r.sub==='finance' ? ((q.finance||q.tab)==='cash'?'finance-cash':'finance-projections') : r.sub ? 'department-' + r.sub : 'performance';
    else key = ({ people: 'people', reports: 'reports', assistant: 'assistant', work: 'tasks',
      calendar: 'calendar', settings: 'settings', tools: 'tools', notifications: 'notifications',
      reservations: 'reservations', coordination: 'coordination', inspections: 'inspections', cases: 'cases' })[r.page];
    const guide = guides[key] || guides[r.page === 'staff' ? 'staff-today' : 'overview'];
    return { key: guide.id, title: t(guide.title, guide.titleTh), guide, scope: r.scope };
  };
  A.v9HelpButton = () => `<button type="button" class="v9-help-button" data-action="v9-help" aria-label="${e(t('Help for this page','วิธีใช้หน้านี้'))}" title="${e(t('Read or watch how this page works','อ่านหรือดูวิธีใช้หน้านี้'))}"><span aria-hidden="true">?</span></button>`;
  const words = (x, name) => t(x[name], x[name + 'Th']);
  let current = null;
  const releaseVideo = () => document.querySelectorAll('#overlay-root .v9-help-video').forEach(v => v.pause());
  function showGuide(mode = 'read', seek = 0) {
    if (!current) current = A.v9HelpContext();
    const g = current.guide, title = words(g, 'title'), lang = A.lang() === 'th' ? 'th' : 'en';
    releaseVideo();
    const read = `<section id="v9-help-read" role="tabpanel" aria-labelledby="v9-help-tab-read" tabindex="0"><ol class="v9-help-steps">${g.steps.map((step, i) => `<li><span class="v9-help-step-number" aria-hidden="true">${i + 1}</span><div><h3>${e(words(step, 'title'))}</h3><p>${e(words(step, 'body'))}</p><button type="button" class="v9-help-step-watch" data-action="v9-help-seek" data-second="${g.steps[i].at ?? i * 6}">${A.icon('play')} ${e(t('Watch this step','ดูขั้นตอนนี้'))}</button></div></li>`).join('')}</ol><div class="v9-help-tip">${A.icon('info')}<span>${e(t('Close this guide to return to exactly where you were.','ปิดคู่มือนี้เพื่อกลับไปยังตำแหน่งเดิม'))}</span></div></section>`;
    const watch = `<section id="v9-help-watch" role="tabpanel" aria-labelledby="v9-help-tab-watch" tabindex="0"><div class="v9-help-player"><video class="v9-help-video" controls playsinline preload="metadata" poster="${e(g.poster)}" aria-label="${e(t('Video guide for ','วิดีโอวิธีใช้ ') + title)}"><source src="${e(g.video)}" type="video/mp4"><track kind="captions" src="${e(g.captions.en)}" srclang="en" label="English"><track kind="captions" src="${e(g.captions.th)}" srclang="th" label="ไทย" ${lang === 'th' ? 'default' : ''}>${e(t('Your browser cannot play this video. Use the Read guide above.','เบราว์เซอร์นี้ไม่รองรับวิดีโอ ใช้คู่มืออ่านด้านบน'))}</video><div class="v9-help-video-error" hidden role="status">${e(t('The video could not load. Keep the complete package together, or use the Read guide.','โหลดวิดีโอไม่ได้ โปรดเก็บโฟลเดอร์ media/help ไว้กับแดชบอร์ด หรือใช้คู่มืออ่าน'))}</div></div><div class="v9-help-video-meta"><span>${A.icon('play')}${e(g.referenceLayout?t('Feature guide · earlier layout','คู่มือฟีเจอร์ · หน้าจอรุ่นก่อน'):t('ORBIT 10 screen walkthrough','วิดีโอแนะนำหน้าจอ ORBIT 10'))}</span><span>${g.duration} ${e(t('seconds','วินาที'))} · ${e(t('Demo data','ข้อมูลสาธิต'))}</span></div><div class="v9-help-chapters" aria-label="${e(t('Video chapters','ขั้นตอนในวิดีโอ'))}">${g.steps.map((s,i)=>`<button type="button" data-action="v9-help-seek" data-second="${g.steps[i].at ?? i * 6}"><span>${Math.floor((g.steps[i].at ?? i*6)/60)}:${String((g.steps[i].at ?? i*6)%60).padStart(2,'0')}</span>${e(words(s,'title'))}</button>`).join('')}</div><p class="v9-help-caption-note">${e(t('The clip shows this page with example records. Your hotel, name and current figures may differ. Use CC for English or Thai captions.','วิดีโอแสดงหน้านี้พร้อมข้อมูลตัวอย่าง โรงแรม ชื่อ และตัวเลขของคุณอาจต่างกัน ใช้ CC เพื่อเลือกคำบรรยายอังกฤษหรือไทย'))}</p></section>`;
    A.dialog(t('How to use ','วิธีใช้ ') + title,
      `<div class="v9-help-dialog" data-guide="${e(g.id)}"><div class="v9-help-intro"><span class="v9-help-eyebrow">${e(t('A LITTLE HELP, RIGHT HERE','คู่มือสั้น ๆ อยู่ตรงนี้'))}</span><p>${e(words(g, 'intro'))}</p>${g.referenceLayout?`<p class="v9-help-reference">${e(t('This short feature clip uses the earlier interface. Use the Read steps for the action; the current main walkthroughs are on the Hospitality page.','คลิปฟีเจอร์นี้ใช้หน้าจอรุ่นก่อน อ่านขั้นตอนสำหรับการใช้งาน วิดีโอหลักรุ่นปัจจุบันอยู่ที่หน้า Hospitality'))}</p>`:''}</div><div class="v9-help-tabs" role="tablist" aria-label="${e(t('Guide format','รูปแบบคู่มือ'))}"><button type="button" role="tab" id="v9-help-tab-read" aria-selected="${mode === 'read'}" aria-controls="v9-help-read" tabindex="${mode === 'read' ? 0 : -1}" data-action="v9-help-tab" data-id="read">${A.icon('report')} ${e(t('Read','อ่าน'))}</button><button type="button" role="tab" id="v9-help-tab-watch" aria-selected="${mode === 'watch'}" aria-controls="v9-help-watch" tabindex="${mode === 'watch' ? 0 : -1}" data-action="v9-help-tab" data-id="watch">${A.icon('play')} ${e(t('Watch','ดูวิดีโอ'))}</button></div>${mode === 'read' ? read : watch}</div>`,
      A.button(t('Back to my page','กลับไปที่หน้าเดิม'),'close-overlay',{kind:'primary',icon:'check'}),
      { type:'v9-help', guideKey:g.id, size:'wide' });
    const v = document.querySelector('#overlay-root .v9-help-video');
    if (v) {
      for (const track of v.textTracks) track.mode = lang === 'th' && track.language === 'th' ? 'showing' : 'disabled';
      const start = () => { if (seek) v.currentTime = Math.min(seek, Number.isFinite(v.duration) ? v.duration : seek); v.play().catch(() => {}); };
      v.addEventListener('loadedmetadata', start, { once:true });
      v.addEventListener('error', () => { const error=document.querySelector('.v9-help-video-error');if(error)error.hidden=false; });
      v.querySelector('source')?.addEventListener('error',()=>{const error=document.querySelector('.v9-help-video-error');if(error)error.hidden=false;});
    }
    requestAnimationFrame(() => document.getElementById('v9-help-tab-' + mode)?.focus({preventScroll:true}));
  }
  A.v9OpenHelp = (key, mode = 'read') => {
    current = key && guides[key] ? { key, title:words(guides[key],'title'), guide:guides[key], scope:A.ui.route?.scope } : A.v9HelpContext();
    showGuide(mode);
  };
  H['v9-help'] = () => { A.v9OpenHelp(); return true; };
  H['v9-help-tab'] = node => { showGuide(node.dataset.id === 'watch' ? 'watch' : 'read'); return true; };
  H['v9-help-seek'] = node => {
    const seconds = Math.max(0, Number(node.dataset.second) || 0), v = document.querySelector('#overlay-root .v9-help-video');
    if (v) { v.currentTime = seconds; v.play().catch(() => {}); } else showGuide('watch', seconds);
    return true;
  };
  document.addEventListener('keydown',event=>{
    if(!event.target.closest('.v9-help-tabs')||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
    event.preventDefault();event.stopPropagation();
    const currentTab=event.target.dataset.id,mode=event.key==='Home'?'read':event.key==='End'?'watch':currentTab==='read'?'watch':'read';
    showGuide(mode);
  });
  A.v9HydrateHelp = () => {
    if (document.querySelector('#app .v9-help-button')) return;
    const host = document.querySelector('.topbar-right,.staff-topbar-actions,.v9-topbar-actions,.v9-top-actions');
    if (host) host.insertAdjacentHTML('afterbegin', A.v9HelpButton());
  };
  const previousInstall = A.v5Install;
  A.v5Install = () => {
    previousInstall?.();
    const hydrate=A.hydrateMain;
    A.hydrateMain = function () { const out=hydrate?.apply(this,arguments);A.v9HydrateHelp();return out; };
  };
})();
