export async function loadSrm() {
  try {
    const req = (0, eval)("require") as NodeRequire;
    return req("srm-academia-api") as unknown;
  } catch {
    return null;
  }
}

export const fixtureUser = {
  regNumber: "RA2111003010001",
  name: "Demo Student",
  department: "CSE",
  semester: "4",
  section: "A",
  program: "B.Tech",
  batch: "2021-2025",
};

export const fixtureTimetable = {
  dayOrder: "1",
  class: [
    {
      slot: "A",
      isClass: true,
      courseTitle: "Database Management Systems",
      courseCode: "18CSE302T",
      courseType: "Theory",
      courseCategory: "PC",
      courseRoomNo: "AB2-507",
      time: "10:00 AM - 11:00 AM",
    },
    {
      slot: "B",
      isClass: true,
      courseTitle: "Operating Systems Lab",
      courseCode: "18CSE302P",
      courseType: "Practical",
      courseCategory: "PC",
      courseRoomNo: "TP-201",
      time: "02:00 PM - 04:00 PM",
    },
  ],
};

export const fixtureAttendance = [
  {
    courseCode: "18CSE302T",
    courseTitle: "DBMS",
    courseCategory: "PC",
    courseFaculty: "Dr. A",
    courseSlot: "A",
    courseConducted: 40,
    courseAbsent: 8,
    courseAttendance: "80",
  },
  {
    courseCode: "18CSE301T",
    courseTitle: "Physics",
    courseCategory: "BS",
    courseFaculty: "Dr. B",
    courseSlot: "C",
    courseConducted: 36,
    courseAbsent: 12,
    courseAttendance: "66.67",
  },
];

export const fixtureMarks = [
  {
    course: "DBMS",
    category: "Theory",
    marks: [
      { exam: "CT1", obtained: 18, maxMark: 20 },
      { exam: "CT2", obtained: 17, maxMark: 20 },
    ],
    total: { obtained: 44, maxMark: 60 },
  },
];

export const fixtureCalendar = [
  {
    month: "May",
    days: [
      { date: "12", day: "Mon", event: "CT2 Week", dayOrder: "1" },
      { date: "20", day: "Tue", event: "DBMS Internal", dayOrder: "2" },
    ],
  },
];
