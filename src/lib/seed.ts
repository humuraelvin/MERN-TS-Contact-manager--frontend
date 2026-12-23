import type { Contact, User } from "./types";

const t = (daysAgo: number, hour = 9) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
};

export const DEMO_USER_ID = "u_demo";
export const DEMO_ADMIN_ID = "u_admin";

export const seedUsers: User[] = [
  {
    id: DEMO_USER_ID,
    firstName: "Elvin",
    lastName: "Humura",
    email: "demo@contacts.app",
    role: "user",
    createdAt: t(120),
  },
  {
    id: DEMO_ADMIN_ID,
    firstName: "Ada",
    lastName: "Mwiza",
    email: "admin@contacts.app",
    role: "admin",
    createdAt: t(200),
  },
  {
    id: "u_3",
    firstName: "Jean",
    lastName: "Niyonzima",
    email: "jean@contacts.app",
    role: "user",
    createdAt: t(40),
  },
];

type Row = [
  string, string, string, string, Contact["gender"], string, string, Contact["group"], boolean, string, number,
];

const rows: Row[] = [
  ["Aline", "Uwase", "aline.uwase@gmail.com", "+250 788 123 456", "female", "", "", "Family", true, "Sister. Birthday 14 March.", 3],
  ["Patrick", "Habimana", "patrick.h@kigalitech.rw", "+250 782 445 901", "male", "Kigali Tech Hub", "Product Manager", "Work", true, "Runs the Wednesday product sync.", 1],
  ["Grace", "Mukamana", "grace.m@outlook.com", "+250 783 220 118", "female", "", "", "Friends", false, "Met at the hackathon in 2023.", 9],
  ["Eric", "Nsabimana", "eric@nsabimana.dev", "+250 785 901 334", "male", "Freelance", "Backend Engineer", "Work", false, "Node and Mongo contractor.", 15],
  ["Chantal", "Ingabire", "c.ingabire@bk.rw", "+250 788 601 777", "female", "Bank of Kigali", "Account Manager", "Clients", true, "Prefers calls over email.", 2],
  ["Samuel", "Mugisha", "sam.mugisha@yahoo.com", "+250 781 333 020", "male", "", "", "Family", false, "Cousin, lives in Musanze.", 30],
  ["Diane", "Umutoni", "diane.umutoni@irembo.rw", "+250 784 110 905", "female", "Irembo", "UX Designer", "Work", false, "Owns the design system.", 6],
  ["Olivier", "Rukundo", "olivier.r@gmail.com", "+250 787 778 441", "male", "", "", "Friends", false, "Football on Saturdays.", 22],
  ["Nadia", "Karangwa", "nadia@karangwa.co", "+250 782 909 118", "female", "Karangwa & Co", "Founder", "Clients", true, "Quarterly review in January.", 4],
  ["Thierry", "Ndayisaba", "thierry.n@mtn.rw", "+250 788 455 672", "male", "MTN Rwanda", "Solutions Architect", "Work", false, "", 11],
  ["Josiane", "Mutesi", "josiane.mutesi@gmail.com", "+250 783 666 215", "female", "", "", "Family", false, "Aunt.", 48],
  ["Kevin", "Iradukunda", "kevin@iradukunda.dev", "+250 785 212 909", "male", "AC Group", "Mobile Engineer", "Friends", false, "Flutter enthusiast.", 7],
  ["Beatrice", "Nyirahabimana", "beatrice.n@rdb.rw", "+250 788 342 100", "female", "Rwanda Development Board", "Programme Lead", "Clients", false, "Government tender contact.", 18],
  ["Yves", "Bizimana", "yves.bizimana@proton.me", "+250 781 540 377", "male", "", "", "Other", false, "Landlord.", 60],
  ["Sandrine", "Uwimana", "sandrine@uwimana.me", "+250 784 777 318", "female", "Andela", "Engineering Manager", "Work", true, "Mentor.", 0],
  ["Fabrice", "Tuyishime", "fabrice.t@gmail.com", "+250 782 101 882", "male", "", "", "Friends", false, "", 27],
];

export const seedContacts: Contact[] = rows.map((r, i) => ({
  id: `c_${i + 1}`,
  ownerId: i % 5 === 4 ? "u_3" : DEMO_USER_ID,
  firstName: r[0],
  lastName: r[1],
  email: r[2],
  phone: r[3],
  gender: r[4],
  company: r[5],
  jobTitle: r[6],
  group: r[7],
  favourite: r[8],
  notes: r[9],
  createdAt: t(r[10] + 2),
  updatedAt: t(r[10]),
}));
