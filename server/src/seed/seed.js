require("dotenv").config();
const mongoose    = require("mongoose");
const bcrypt      = require("bcryptjs");
const User        = require("../models/User");
const CompanySettings  = require("../models/CompanySettings");
const Designation      = require("../models/Designation");
const HRPolicy         = require("../models/HRPolicy");
const DocumentTemplate = require("../models/DocumentTemplate");

const WD = "Monday – Friday";
const WH = "9:00 AM – 6:00 PM";
const WO = "Sunday";
const PP = "3 months";
const NP = "30 days";

const DESIGNATIONS = [
  { name:"Business Development Executive", roleCode:"BDE", department:"Business Development",
    description:"Drive business growth through lead generation and client acquisition.",
    responsibilities:["Generate leads through cold calling and networking","Manage client relationships","Achieve monthly business targets","Prepare proposals and presentations","Coordinate with delivery teams"],
    ft:{monthlySalary:15000,monthlyTarget:5,workingDays:WD,workingHours:WH,weeklyOff:WO,probationPeriod:PP,noticePeriod:NP},
    pt:{monthlySalary:8000,monthlyTarget:3,workingDays:"Monday – Wednesday, Friday",workingHours:"9:00 AM – 2:00 PM",weeklyOff:WO,probationPeriod:PP,noticePeriod:"15 days"},
    performance:{companyCommissionPct:10,selfCommissionPct:15,eligibility:"On successful project closure",calculation:"Percentage of project value",payoutFrequency:"Monthly",payoutConditions:"On payment receipt from client",projectClosure:"Full payment received"}},
  { name:"Developer", roleCode:"DEV", department:"Engineering",
    description:"Design, develop, and maintain software applications.",
    responsibilities:["Develop and maintain web/mobile applications","Write clean, maintainable code","Collaborate with design and product teams","Perform code reviews","Participate in agile ceremonies"],
    ft:{monthlySalary:35000,monthlyTarget:4,workingDays:WD,workingHours:WH,weeklyOff:WO,probationPeriod:PP,noticePeriod:"60 days"},
    pt:{monthlySalary:18000,monthlyTarget:2,workingDays:"Monday – Wednesday, Friday",workingHours:"9:00 AM – 2:00 PM",weeklyOff:WO,probationPeriod:PP,noticePeriod:"30 days"},
    performance:{companyCommissionPct:8,selfCommissionPct:12,eligibility:"On project delivery",calculation:"Percentage of project value",payoutFrequency:"Monthly",payoutConditions:"On client sign-off",projectClosure:"Client acceptance received"}},
  { name:"Project Manager", roleCode:"PM", department:"Delivery",
    description:"Lead project delivery ensuring quality, timeline and budget.",
    responsibilities:["Plan and manage project scope and timelines","Coordinate cross-functional teams","Manage client communication","Track and report project progress","Handle risk management"],
    ft:{monthlySalary:60000,monthlyTarget:3,workingDays:WD,workingHours:WH,weeklyOff:WO,probationPeriod:PP,noticePeriod:"60 days"},
    pt:{monthlySalary:30000,monthlyTarget:1,workingDays:"Monday – Wednesday, Friday",workingHours:"9:00 AM – 2:00 PM",weeklyOff:WO,probationPeriod:PP,noticePeriod:"30 days"},
    performance:{companyCommissionPct:5,selfCommissionPct:8,eligibility:"On successful project delivery",calculation:"Percentage of project value",payoutFrequency:"Monthly",payoutConditions:"On project closure",projectClosure:"Project signed off by client"}},
  { name:"Manager", roleCode:"MGR", department:"Management",
    description:"Oversee team operations and drive organizational goals.",
    responsibilities:["Lead and mentor team members","Set departmental KPIs and goals","Report to senior management","Handle escalations","Conduct performance reviews"],
    ft:{monthlySalary:70000,monthlyTarget:3,workingDays:WD,workingHours:WH,weeklyOff:WO,probationPeriod:PP,noticePeriod:"60 days"},
    pt:{monthlySalary:35000,monthlyTarget:1,workingDays:"Monday – Wednesday, Friday",workingHours:"9:00 AM – 2:00 PM",weeklyOff:WO,probationPeriod:PP,noticePeriod:"30 days"},
    performance:{companyCommissionPct:5,selfCommissionPct:8,eligibility:"Based on team performance",calculation:"Percentage of team revenue",payoutFrequency:"Quarterly",payoutConditions:"On target achievement",projectClosure:"Quarterly review"}},
  { name:"Director", roleCode:"DIR", department:"Leadership",
    description:"Drive strategic direction and organizational leadership.",
    responsibilities:["Define organizational strategy","Lead senior management team","Manage P&L","Build executive client relationships","Drive business development at leadership level"],
    ft:{monthlySalary:120000,monthlyTarget:2,workingDays:WD,workingHours:WH,weeklyOff:WO,probationPeriod:PP,noticePeriod:"90 days"},
    pt:{monthlySalary:60000,monthlyTarget:1,workingDays:"Monday – Wednesday, Friday",workingHours:"9:00 AM – 2:00 PM",weeklyOff:WO,probationPeriod:PP,noticePeriod:"60 days"},
    performance:{companyCommissionPct:3,selfCommissionPct:5,eligibility:"On strategic milestones",calculation:"Percentage of revenue generated",payoutFrequency:"Quarterly",payoutConditions:"On board approval",projectClosure:"Board sign-off"}},
  { name:"Digital Marketer", roleCode:"DM", department:"Marketing",
    description:"Drive digital presence and lead generation through online channels.",
    responsibilities:["Manage SEO, SEM, and social media campaigns","Create and optimize content","Analyze marketing metrics","Run paid advertising campaigns","Generate inbound leads"],
    ft:{monthlySalary:25000,monthlyTarget:6,workingDays:WD,workingHours:WH,weeklyOff:WO,probationPeriod:PP,noticePeriod:NP},
    pt:{monthlySalary:12000,monthlyTarget:3,workingDays:"Monday – Wednesday, Friday",workingHours:"9:00 AM – 2:00 PM",weeklyOff:WO,probationPeriod:PP,noticePeriod:"15 days"},
    performance:{companyCommissionPct:10,selfCommissionPct:15,eligibility:"On qualified lead conversion",calculation:"Percentage of converted lead value",payoutFrequency:"Monthly",payoutConditions:"On payment received",projectClosure:"Lead-to-client conversion"}},
  { name:"Accountant", roleCode:"ACC", department:"Finance",
    description:"Manage financial records, reporting and compliance.",
    responsibilities:["Maintain accurate financial records","Prepare monthly financial reports","Manage accounts payable and receivable","Ensure tax compliance","Support audit processes"],
    ft:{monthlySalary:28000,monthlyTarget:4,workingDays:WD,workingHours:WH,weeklyOff:WO,probationPeriod:PP,noticePeriod:NP},
    pt:{monthlySalary:14000,monthlyTarget:2,workingDays:"Monday – Wednesday, Friday",workingHours:"9:00 AM – 2:00 PM",weeklyOff:WO,probationPeriod:PP,noticePeriod:"15 days"},
    performance:{companyCommissionPct:5,selfCommissionPct:8,eligibility:"On process improvement",calculation:"Percentage of cost savings",payoutFrequency:"Quarterly",payoutConditions:"On management approval",projectClosure:"Financial audit passed"}},
  { name:"Human Resources", roleCode:"HR", department:"Human Resources",
    description:"Manage talent acquisition, HR operations and employee relations.",
    responsibilities:["Recruit and onboard new employees","Manage HR policies and documentation","Handle employee relations","Coordinate performance reviews","Maintain HR compliance"],
    ft:{monthlySalary:25000,monthlyTarget:3,workingDays:WD,workingHours:WH,weeklyOff:WO,probationPeriod:PP,noticePeriod:NP},
    pt:{monthlySalary:12000,monthlyTarget:2,workingDays:"Monday – Wednesday, Friday",workingHours:"9:00 AM – 2:00 PM",weeklyOff:WO,probationPeriod:PP,noticePeriod:"15 days"},
    performance:{companyCommissionPct:5,selfCommissionPct:8,eligibility:"On successful placement",calculation:"Percentage of annual CTC",payoutFrequency:"Monthly",payoutConditions:"On employee joining",projectClosure:"Employee completes 3-month probation"}},
];

const POLICIES = [
  { name:"Fixed Salary Performance Policy", category:"Compensation Policy",
    compensationModels:["Fixed Salary"],
    content:`For the fixed monthly salary model, the assigned monthly targets are mandatory performance expectations.\n\nIf the assigned targets are not achieved, the monthly compensation may be reviewed and reduced based on the level of target achievement and the company's performance policy, subject to applicable employment laws and the agreed written terms.\n\nPlease understand that choosing a fixed monthly salary also means accepting the associated business targets and performance expectations.`},
  { name:"Commission Policy", category:"Compensation Policy",
    compensationModels:["Performance-Based"],
    content:`Commissions are calculated as a percentage of the project value and are paid out on receipt of full payment from the client. Commission eligibility is subject to successful project closure as defined in your offer letter. The company reserves the right to adjust commission rates with 30 days' notice.`},
  { name:"Confidentiality Agreement", category:"Confidentiality",
    content:`You agree to maintain strict confidentiality of all proprietary information, trade secrets, client data, business strategies, financial information, and any other confidential information belonging to SabariyaTech or its clients. This obligation survives termination of employment.`},
  { name:"Intellectual Property Rights", category:"Intellectual Property",
    content:`All work products, inventions, software, creative works, and intellectual property created during your employment using company resources or related to company business are the exclusive property of SabariyaTech Private Limited.`},
  { name:"Code of Conduct", category:"Code of Conduct",
    content:`You are expected to conduct yourself professionally at all times. This includes maintaining punctuality, respecting colleagues and clients, adhering to company policies, maintaining a harassment-free workplace, and representing SabariyaTech positively in all interactions.`},
  { name:"Data Protection Policy", category:"Data Protection",
    content:`You are required to handle all personal data and sensitive information in accordance with applicable data protection laws. Unauthorized access, disclosure, or misuse of personal or client data will result in disciplinary action including immediate termination.`},
  { name:"Working Conditions", category:"Working Conditions",
    content:`Your working conditions, including hours, location, and facilities, are as specified in this offer letter. SabariyaTech provides a safe, healthy, and inclusive work environment. Any workplace concerns should be reported to HR promptly.`},
  { name:"Leave Policy", category:"Leave Policy",
    content:`You are entitled to leaves as per company policy: 12 days annual leave, 7 days sick leave, and applicable public holidays per year. Leave requests must be submitted with appropriate notice. Excessive unplanned absences may affect performance review.`},
  { name:"Notice Period Policy", category:"Notice Period",
    content:`The notice period for resignation or termination is as specified in your employment details. During the notice period, you are expected to complete pending work, transfer knowledge, and return all company property and access credentials.`},
  { name:"Termination Conditions", category:"Termination Conditions",
    content:`Employment may be terminated by either party with the stipulated notice period. Immediate termination without notice may occur in cases of gross misconduct, breach of confidentiality, or violation of company policy. Final settlement will be processed within 30 days of the last working day.`},
  { name:"Offer Acceptance Terms", category:"Offer Acceptance",
    content:`This offer is conditional upon successful completion of background verification and submission of required documents. By accepting this offer, you confirm that all information provided is accurate and that you are not bound by any non-compete agreement that would prevent you from joining SabariyaTech.`},
];

async function run() {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/sabariyatech_olm");
  }

  const results = { designations: 0, policies: 0, templates: 0, users: 0, company: false };

  // Company Settings
  const co = await CompanySettings.getSingleton();
  if (!co.companyName || co.companyName === "SabariyaTech") {
    co.companyName = "SabariyaTech";
    co.address = { line1: "123 Tech Park, Whitefield", city: "Bengaluru", state: "Karnataka", pincode: "560066", country: "India" };
    co.email   = "hr@sabariyatech.com";
    co.phone   = "+91 80 1234 5678";
    co.website = "www.sabariyatech.com";
    co.signatoryName = "Sabariya Kumar";
    co.signatoryDesignation = "Chief Executive Officer";
    co.acceptanceDays = 7;
    co.footerNote = "This offer letter is generated by SabariyaTech HR Management System. For queries contact hr@sabariyatech.com";
    await co.save();
    results.company = true;
  }

  // Admin user
  const adminEmail = process.env.ADMIN_EMAIL || "admin@sabariyatech.com";
  const adminExists = await User.findOne({ email: adminEmail });
  if (!adminExists) {
    const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || "Admin@123456", 12);
    await User.create({ name: process.env.ADMIN_NAME || "Administrator", email: adminEmail, passwordHash, role: "admin" });
    results.users = 1;
  }

  // Designations (upsert by roleCode)
  for (const d of DESIGNATIONS) {
    await Designation.findOneAndUpdate({ roleCode: d.roleCode }, d, { upsert: true, setDefaultsOnInsert: true });
    results.designations++;
  }

  // Policies (upsert by name)
  for (const p of POLICIES) {
    await HRPolicy.findOneAndUpdate({ name: p.name }, { ...p, designations: p.designations || [], employmentTypes: p.employmentTypes || [] }, { upsert: true, setDefaultsOnInsert: true });
    results.policies++;
  }

  // Default template
  const tplExists = await DocumentTemplate.findOne({ name: "Default Template" });
  if (!tplExists) {
    await DocumentTemplate.create({
      name: "Default Template",
      introParagraph: "We are delighted to extend this offer of employment to you at SabariyaTech Private Limited. After reviewing your profile and assessing your skills, we believe you will be an excellent addition to our growing team. This offer is extended with great enthusiasm and we look forward to your contribution.",
      closingParagraph: "<p>We look forward to welcoming you to the SabariyaTech family. If you have any questions regarding this offer, please do not hesitate to contact our HR team at hr@sabariyatech.com.</p><p><strong>Warm Regards,</strong></p>",
      footerNote: "SabariyaTech Private Limited | hr@sabariyatech.com | www.sabariyatech.com",
      signatureLayout: "side-by-side",
      acceptanceDays: 7,
      isActive: true,
    });
    results.templates = 1;
  }

  console.log("Seed complete:", results);
  return results;
}

module.exports = { run };

// Run directly
if (require.main === module) {
  run().then(() => process.exit(0)).catch(err => { console.error(err); process.exit(1); });
}
