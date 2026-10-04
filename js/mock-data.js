/**
 * FixMyFlat - Mock Data
 * Realistic residential maintenance data for Greenwood Palms Estate (3,600 apartments)
 */

var INITIAL_RESIDENTS = [
  {
    id: "RES-01",
    name: "Vrutti Patil",
    flat: "A-1204",
    tower: "Tower A",
    floor: "12th Floor",
    phone: "+91 98201 14204",
    email: "vrutti.patil@greenwoodpalms.org",
    role: "Resident",
    since: "March 2022"
  },
  {
    id: "RES-02",
    name: "Ananya Sen",
    flat: "B-402",
    tower: "Tower B",
    floor: "4th Floor",
    phone: "+91 98310 98402",
    email: "ananya.sen@greenwoodpalms.org",
    role: "Resident",
    since: "January 2021"
  },
  {
    id: "RES-03",
    name: "Rajesh Iyer",
    flat: "C-901",
    tower: "Tower C",
    floor: "9th Floor",
    phone: "+91 98450 12901",
    email: "rajesh.iyer@greenwoodpalms.org",
    role: "Resident",
    since: "August 2023"
  }
];

var INITIAL_TECHNICIANS = [
  {
    id: "TECH-1",
    name: "Rahul Verma",
    specialty: "Plumbing",
    phone: "+91 98110 54321",
    activeTasks: 3,
    completedTasks: 142,
    rating: 4.8,
    status: "Available"
  },
  {
    id: "TECH-2",
    name: "Amit Kumar",
    specialty: "Electrical",
    phone: "+91 98220 65432",
    activeTasks: 1,
    completedTasks: 189,
    rating: 4.9,
    status: "Available"
  },
  {
    id: "TECH-3",
    name: "Sameer Khan",
    specialty: "Lifts",
    phone: "+91 98330 76543",
    activeTasks: 2,
    completedTasks: 97,
    rating: 4.7,
    status: "Busy"
  },
  {
    id: "TECH-4",
    name: "Sunita Rao",
    specialty: "Housekeeping",
    phone: "+91 98440 87654",
    activeTasks: 0,
    completedTasks: 215,
    rating: 4.9,
    status: "Available"
  },
  {
    id: "TECH-5",
    name: "Deepak Joshi",
    specialty: "Plumbing & General",
    phone: "+91 98550 98765",
    activeTasks: 2,
    completedTasks: 110,
    rating: 4.6,
    status: "Available"
  }
];

var INITIAL_CATEGORIES = [
  {
    id: "Plumbing",
    name: "Plumbing",
    description: "Taps, pipes, leakages, geysers, toilet flush",
    icon: "droplet",
    slaNormalHours: 48,
    slaEmergencyHours: 4
  },
  {
    id: "Electrical",
    name: "Electrical",
    description: "MCBs, switches, light fixtures, earthing",
    icon: "zap",
    slaNormalHours: 48,
    slaEmergencyHours: 4
  },
  {
    id: "Lifts",
    name: "Lifts",
    description: "Lift doors, intercom, indicators, elevator car",
    icon: "elevator",
    slaNormalHours: 48,
    slaEmergencyHours: 4
  },
  {
    id: "Housekeeping",
    name: "Housekeeping",
    description: "Corridor cleaning, waste chutes, pest control",
    icon: "sparkle",
    slaNormalHours: 48,
    slaEmergencyHours: 4
  }
];

var INITIAL_REQUESTS = [
  {
    id: "FMF-1048",
    title: "Kitchen tap leaking",
    category: "Plumbing",
    priority: "Normal",
    flat: "A-1204",
    tower: "Tower A",
    residentName: "Vrutti Patil",
    residentPhone: "+91 98201 14204",
    description: "The kitchen sink mixer tap is dripping constantly from the base swivel joint. Placed a small container underneath to catch droplets.",
    status: "In Progress",
    technicianId: "TECH-1",
    technicianName: "Rahul Verma",
    technicianSpecialty: "Plumbing",
    createdAt: "Today, 10:32 AM",
    createdTimestamp: Date.now() - 3 * 3600 * 1000,
    targetDeadline: "Within 2 days",
    hasPhoto: true,
    photoData: null, // local photo data or placeholder
    timeline: [
      { status: "Created", title: "Request raised", time: "10:32 AM", done: true },
      { status: "Assigned", title: "Technician assigned (Rahul Verma)", time: "11:05 AM", done: true },
      { status: "Accepted", title: "Technician accepted job", time: "11:30 AM", done: true },
      { status: "In Progress", title: "Work in progress", time: "01:15 PM", current: true },
      { status: "Completed", title: "Completed", time: "--", done: false },
      { status: "Closed", title: "Request Closed", time: "--", done: false }
    ],
    rating: null,
    feedback: null
  },
  {
    id: "FMF-1047",
    title: "Main sewer line backflow in utility",
    category: "Plumbing",
    priority: "Emergency",
    flat: "A-1204",
    tower: "Tower A",
    residentName: "Vrutti Patil",
    residentPhone: "+91 98201 14204",
    description: "Urgent: Drainage water overflowing from utility balcony drain trap. Need immediate line clearance.",
    status: "Escalated",
    technicianId: "TECH-1",
    technicianName: "Rahul Verma",
    technicianSpecialty: "Plumbing",
    createdAt: "Today, 06:15 AM",
    createdTimestamp: Date.now() - 5 * 3600 * 1000, // 5 hrs ago (target was 4 hrs -> Escalated!)
    targetDeadline: "4 hours (Emergency SLA Exceeded)",
    emergencyHoursRemaining: "Limit crossed",
    hasPhoto: false,
    timeline: [
      { status: "Created", title: "Emergency raised", time: "06:15 AM", done: true },
      { status: "Assigned", title: "Technician assigned (Rahul Verma)", time: "06:40 AM", done: true },
      { status: "In Progress", title: "Site inspected", time: "07:30 AM", done: true },
      { status: "Escalated", title: "SLA Exceeded - Escalated to Manager", time: "10:15 AM", current: true },
      { status: "Completed", title: "Completed", time: "--", done: false },
      { status: "Closed", title: "Request Closed", time: "--", done: false }
    ],
    rating: null,
    feedback: null
  },
  {
    id: "FMF-1046",
    title: "Living room MCB repeatedly tripping",
    category: "Electrical",
    priority: "Emergency",
    flat: "B-402",
    tower: "Tower B",
    residentName: "Ananya Sen",
    residentPhone: "+91 98310 98402",
    description: "The 32A distribution board breaker trips whenever air conditioner is switched on. Burning plastic smell detected.",
    status: "In Progress",
    technicianId: "TECH-2",
    technicianName: "Amit Kumar",
    technicianSpecialty: "Electrical",
    createdAt: "Today, 11:15 AM",
    createdTimestamp: Date.now() - 1.5 * 3600 * 1000,
    targetDeadline: "4 hours (Emergency)",
    emergencyHoursRemaining: "02h 30m remaining",
    hasPhoto: false,
    timeline: [
      { status: "Created", title: "Request raised", time: "11:15 AM", done: true },
      { status: "Assigned", title: "Technician assigned (Amit Kumar)", time: "11:30 AM", done: true },
      { status: "Accepted", title: "Technician accepted", time: "11:45 AM", done: true },
      { status: "In Progress", title: "Technician on site", time: "12:10 PM", current: true },
      { status: "Completed", title: "Completed", time: "--", done: false },
      { status: "Closed", title: "Request Closed", time: "--", done: false }
    ],
    rating: null,
    feedback: null
  },
  {
    id: "FMF-1045",
    title: "Passenger Lift 2 door sensor malfunction",
    category: "Lifts",
    priority: "Emergency",
    flat: "Tower A (Common)",
    tower: "Tower A",
    residentName: "Security Desk A",
    residentPhone: "+91 98200 00101",
    description: "Lift car door is reopening repeatedly on floor 8. Safe mode engaged by building supervisor.",
    status: "Assigned",
    technicianId: "TECH-3",
    technicianName: "Sameer Khan",
    technicianSpecialty: "Lifts",
    createdAt: "Today, 12:40 PM",
    createdTimestamp: Date.now() - 40 * 60 * 1000,
    targetDeadline: "4 hours (Emergency)",
    emergencyHoursRemaining: "03h 20m remaining",
    hasPhoto: false,
    timeline: [
      { status: "Created", title: "Emergency raised", time: "12:40 PM", done: true },
      { status: "Assigned", title: "Technician assigned (Sameer Khan)", time: "12:55 PM", current: true },
      { status: "Accepted", title: "Technician accepted", time: "--", done: false },
      { status: "In Progress", title: "In Progress", time: "--", done: false },
      { status: "Completed", title: "Completed", time: "--", done: false },
      { status: "Closed", title: "Request Closed", time: "--", done: false }
    ],
    rating: null,
    feedback: null
  },
  {
    id: "FMF-1043",
    title: "Balcony ceiling fan vibration & humming noise",
    category: "Electrical",
    priority: "Normal",
    flat: "A-1204",
    tower: "Tower A",
    residentName: "Vrutti Patil",
    residentPhone: "+91 98201 14204",
    description: "Ceiling fan speed regulator causes a loud hum and minor blade wobble at speed 4.",
    status: "Completed",
    technicianId: "TECH-2",
    technicianName: "Amit Kumar",
    technicianSpecialty: "Electrical",
    createdAt: "Yesterday, 03:00 PM",
    createdTimestamp: Date.now() - 22 * 3600 * 1000,
    targetDeadline: "Within 2 days",
    hasPhoto: false,
    timeline: [
      { status: "Created", title: "Request raised", time: "Yesterday, 03:00 PM", done: true },
      { status: "Assigned", title: "Technician assigned (Amit Kumar)", time: "Yesterday, 03:20 PM", done: true },
      { status: "Accepted", title: "Technician accepted", time: "Yesterday, 04:00 PM", done: true },
      { status: "In Progress", title: "Work in progress", time: "Today, 09:30 AM", done: true },
      { status: "Completed", title: "Completed by technician", time: "Today, 10:15 AM", current: true },
      { status: "Closed", title: "Awaiting Facility Manager Closure", time: "--", done: false }
    ],
    rating: null,
    feedback: null
  },
  {
    id: "FMF-1040",
    title: "Tower C 7th floor corridor garbage chute jammed",
    category: "Housekeeping",
    priority: "Normal",
    flat: "Tower C (Corridor 7F)",
    tower: "Tower C",
    residentName: "Rajesh Iyer",
    residentPhone: "+91 98450 12901",
    description: "Chute door latch stuck open and bag obstruction at floor 7 intake hopper.",
    status: "Created",
    technicianId: null,
    technicianName: "Unassigned",
    technicianSpecialty: "",
    createdAt: "Today, 01:10 PM",
    createdTimestamp: Date.now() - 20 * 60 * 1000,
    targetDeadline: "Within 2 days",
    hasPhoto: false,
    timeline: [
      { status: "Created", title: "Request raised", time: "01:10 PM", current: true },
      { status: "Assigned", title: "Awaiting assignment", time: "--", done: false },
      { status: "Accepted", title: "Technician accepted", time: "--", done: false },
      { status: "In Progress", title: "In Progress", time: "--", done: false },
      { status: "Completed", title: "Completed", time: "--", done: false },
      { status: "Closed", title: "Request Closed", time: "--", done: false }
    ],
    rating: null,
    feedback: null
  },
  {
    id: "FMF-1035",
    title: "Bathroom geyser thermostat replacement",
    category: "Plumbing",
    priority: "Normal",
    flat: "A-1204",
    tower: "Tower A",
    residentName: "Vrutti Patil",
    residentPhone: "+91 98201 14204",
    description: "Master bathroom 25L water heater was not heating water properly.",
    status: "Closed",
    technicianId: "TECH-1",
    technicianName: "Rahul Verma",
    technicianSpecialty: "Plumbing",
    createdAt: "Sep 28, 09:15 AM",
    createdTimestamp: Date.now() - 6 * 86400 * 1000,
    targetDeadline: "Within 2 days",
    hasPhoto: false,
    timeline: [
      { status: "Created", title: "Request raised", time: "Sep 28, 09:15 AM", done: true },
      { status: "Assigned", title: "Assigned (Rahul Verma)", time: "Sep 28, 09:40 AM", done: true },
      { status: "Accepted", title: "Accepted", time: "Sep 28, 10:10 AM", done: true },
      { status: "In Progress", title: "Thermostat replaced", time: "Sep 28, 02:30 PM", done: true },
      { status: "Completed", title: "Completed", time: "Sep 28, 03:15 PM", done: true },
      { status: "Closed", title: "Request Closed", time: "Sep 28, 04:00 PM", done: true }
    ],
    rating: 5,
    feedback: "Rahul was very courteous, brought genuine OEM parts, and fixed it within an hour."
  },
  {
    id: "FMF-1032",
    title: "Intercom line dead",
    category: "Electrical",
    priority: "Normal",
    flat: "A-1204",
    tower: "Tower A",
    residentName: "Vrutti Patil",
    residentPhone: "+91 98201 14204",
    description: "Intercom unit handset has no dial tone when lifted.",
    status: "Closed",
    technicianId: "TECH-2",
    technicianName: "Amit Kumar",
    technicianSpecialty: "Electrical",
    createdAt: "Sep 24, 11:00 AM",
    createdTimestamp: Date.now() - 10 * 86400 * 1000,
    targetDeadline: "Within 2 days",
    hasPhoto: false,
    timeline: [
      { status: "Created", title: "Request raised", time: "Sep 24, 11:00 AM", done: true },
      { status: "Assigned", title: "Assigned (Amit Kumar)", time: "Sep 24, 11:30 AM", done: true },
      { status: "Accepted", title: "Accepted", time: "Sep 24, 12:00 PM", done: true },
      { status: "In Progress", title: "Cable terminal crimped", time: "Sep 24, 03:45 PM", done: true },
      { status: "Completed", title: "Completed", time: "Sep 24, 04:20 PM", done: true },
      { status: "Closed", title: "Request Closed", time: "Sep 24, 05:00 PM", done: true }
    ],
    rating: 4,
    feedback: "Good response time."
  }
];

var INITIAL_NOTIFICATIONS = [
  {
    id: "NOTIF-1",
    title: "Technician assigned",
    message: "Your request #FMF-1048 has been assigned to Rahul Verma.",
    time: "2 hours ago",
    read: false,
    requestId: "FMF-1048",
    type: "info"
  },
  {
    id: "NOTIF-2",
    title: "Technician started work",
    message: "Rahul Verma has started work on #FMF-1048 (Kitchen tap leaking).",
    time: "45 minutes ago",
    read: false,
    requestId: "FMF-1048",
    type: "info"
  },
  {
    id: "NOTIF-3",
    title: "Work completed",
    message: "Technician Amit Kumar completed work on #FMF-1043. Awaiting Facility Manager closure.",
    time: "1 hour ago",
    read: false,
    requestId: "FMF-1043",
    type: "info"
  },
  {
    id: "NOTIF-4",
    title: "Emergency escalation",
    message: "Request #FMF-1047 was escalated due to emergency 4-hour SLA breach.",
    time: "3 hours ago",
    read: true,
    requestId: "FMF-1047",
    type: "warning"
  },
  {
    id: "NOTIF-5",
    title: "Scheduled Maintenance",
    message: "Tower A lift preventive maintenance scheduled for tomorrow 10 AM to 12 PM.",
    time: "Yesterday",
    read: true,
    requestId: null,
    type: "info"
  }
];

var TOWNSHIP_REPORT_DATA = {
  month: "October 2026",
  totalFlats: 3600,
  monthlyComplaints: 1300,
  activeBacklog: 24,
  escalatedCount: 8,
  avgClosureDays: 1.8,
  normalTargetDays: 2.0,
  emergencyTargetHours: 4.0,
  actualEmergencyHours: 3.2,
  onTimeResolutionRate: "94%",
  residentRating: 4.4,
  categoryBreakdown: [
    { category: "Plumbing", count: 546, percentage: 42, icon: "droplet", color: "#6F8F72" },
    { category: "Electrical", count: 364, percentage: 28, icon: "zap", color: "#D99A3D" },
    { category: "Lifts", count: 234, percentage: 18, icon: "elevator", color: "#5B7B88" },
    { category: "Housekeeping", count: 156, percentage: 12, icon: "sparkle", color: "#6E6B8A" }
  ],
  weeklyClosureTrend: [
    { week: "Week 1", days: 1.9 },
    { week: "Week 2", days: 1.8 },
    { week: "Week 3", days: 1.7 },
    { week: "Week 4", days: 1.8 }
  ]
};
