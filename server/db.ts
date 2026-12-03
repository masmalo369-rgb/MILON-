import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.resolve(process.cwd(), 'biswaz_crm.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initializeDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS employees (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      team_scope TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      active_capacity INTEGER NOT NULL DEFAULT 80,
      rating REAL NOT NULL DEFAULT 4.8,
      avatar_initials TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      city TEXT NOT NULL,
      property_type TEXT NOT NULL,
      total_spent REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'Active',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      source TEXT NOT NULL,
      service_interest TEXT NOT NULL,
      estimated_value REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'New',
      assigned_to INTEGER REFERENCES employees(id) ON DELETE SET NULL,
      next_follow_up TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
      designer_id INTEGER NOT NULL REFERENCES employees(id) ON DELETE RESTRICT,
      service_category TEXT NOT NULL,
      team_scope TEXT NOT NULL,
      stage TEXT NOT NULL,
      status TEXT NOT NULL,
      project_value REAL NOT NULL,
      cost_incurred REAL NOT NULL DEFAULT 0,
      progress INTEGER NOT NULL DEFAULT 0,
      start_date TEXT NOT NULL,
      target_date TEXT NOT NULL,
      is_delayed INTEGER NOT NULL DEFAULT 0,
      delay_reason TEXT,
      thumbnail_url TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS quotations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      quote_number TEXT NOT NULL UNIQUE,
      customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
      project_name TEXT NOT NULL,
      service_category TEXT NOT NULL,
      amount REAL NOT NULL,
      margin_pct REAL NOT NULL DEFAULT 28,
      status TEXT NOT NULL DEFAULT 'Awaiting Approval',
      valid_until TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL CHECK(type IN ('revenue', 'expense')),
      category TEXT NOT NULL,
      project_id INTEGER REFERENCES projects(id) ON DELETE SET NULL,
      customer_id INTEGER REFERENCES customers(id) ON DELETE SET NULL,
      description TEXT NOT NULL,
      amount REAL NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('Paid', 'Pending', 'Overdue')),
      due_date TEXT NOT NULL,
      paid_date TEXT,
      month_key TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS activities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      type TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id INTEGER,
      assigned_to INTEGER REFERENCES employees(id) ON DELETE SET NULL,
      due_date TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'Medium',
      status TEXT NOT NULL DEFAULT 'Pending',
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS marketing_campaigns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      channel TEXT NOT NULL,
      budget REAL NOT NULL,
      leads_generated INTEGER NOT NULL,
      conversions INTEGER NOT NULL,
      status TEXT NOT NULL,
      roi_pct REAL NOT NULL,
      start_date TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      doc_type TEXT NOT NULL,
      project_id INTEGER REFERENCES projects(id) ON DELETE SET NULL,
      uploaded_by TEXT NOT NULL,
      file_size TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      status TEXT NOT NULL
    );
  `);

  const empCount = db.prepare('SELECT COUNT(*) as cnt FROM employees').get() as { cnt: number };
  if (empCount.cnt === 0) {
    seedDatabase();
  }
}

function seedDatabase(): void {
  const insertEmp = db.prepare(`
    INSERT INTO employees (name, role, team_scope, email, phone, active_capacity, rating, avatar_initials)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const employees = [
    ['Vikram Biswas', 'Principal Architect', 'Design Studio A', 'vikram@biswaz.ai', '+91 98301 44100', 88, 4.9, 'VB'],
    ['Ananya Sen', 'Senior Interior Designer', 'Design Studio A', 'ananya@biswaz.ai', '+91 98301 44102', 92, 4.9, 'AS'],
    ['Rohan Kulkarni', 'Turnkey Execution Lead', 'Turnkey Execution', 'rohan@biswaz.ai', '+91 98301 44105', 85, 4.7, 'RK'],
    ['Meera Nair', 'Modular & Kitchen Specialist', 'Modular & Civil', 'meera@biswaz.ai', '+91 98301 44108', 78, 4.8, 'MN'],
    ['Kabir Mehta', '3D Visualization Lead', 'Design Studio A', 'kabir@biswaz.ai', '+91 98301 44112', 81, 4.8, 'KM'],
    ['Devika Chatterjee', 'Civil & Ceiling Supervisor', 'Modular & Civil', 'devika@biswaz.ai', '+91 98301 44116', 74, 4.6, 'DC'],
  ];

  const insertCustomer = db.prepare(`
    INSERT INTO customers (name, email, phone, city, property_type, total_spent, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const customers = [
    ['Arjun Malhotra', 'arjun.malhotra@gmail.com', '+91 98201 55110', 'Mumbai', '4BHK Penthouse', 3250000, 'VIP', '2026-06-15'],
    ['Priya & Siddharth Rao', 'priya.rao@outlook.com', '+91 98450 22341', 'Bengaluru', 'Duplex Villa', 2480000, 'Active', '2026-07-10'],
    ['Oberoi Heritage Residency', 'projects@oberoiheritage.in', '+91 98111 77420', 'New Delhi', 'Luxury Boutique Suite', 4100000, 'VIP', '2026-07-22'],
    ['Kunal Deshmukh', 'kunal.d@techventures.io', '+91 97650 31892', 'Pune', '3BHK Residence', 1420000, 'Active', '2026-08-18'],
    ['Dr. Nandini Iyer', 'nandini.iyer@medcare.org', '+91 98400 91234', 'Chennai', 'Independent Home', 1890000, 'Active', '2026-09-05'],
    ['Verve Boutique Cafe', 'hello@vervecafe.in', '+91 98310 64521', 'Kolkata', 'Commercial Hospitality', 1650000, 'Completed', '2026-06-28'],
    ['Rajeshwari Kapoor', 'r.kapoor@kapoorholdings.com', '+91 98104 88321', 'Gurugram', '5BHK Estate Villa', 3600000, 'VIP', '2026-09-20'],
    ['Tanmay Sengupta', 'tanmay.sg@gmail.com', '+91 98304 19822', 'Kolkata', '3BHK Sky Apartment', 1120000, 'Active', '2026-10-14'],
    ['Horizon Tech Lounge', 'facilities@horizontech.co', '+91 99001 44123', 'Hyderabad', 'Executive Office Floor', 2150000, 'Completed', '2026-07-04'],
    ['Aditya & Sneha Verma', 'aditya.verma@yahoo.com', '+91 98220 76543', 'Ahmedabad', '4BHK Bungalow', 980000, 'Onboarding', '2026-11-12'],
  ];

  const insertLead = db.prepare(`
    INSERT INTO leads (name, email, phone, source, service_interest, estimated_value, status, assigned_to, next_follow_up, notes, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const leads = [
    ['Ritu & Sameer Joshi', 'ritu.joshi@gmail.com', '+91 98211 33012', 'Instagram Ads', 'Interior Design', 2200000, 'Proposal Sent', 2, '2026-12-03', 'Reviewed 3D moodboard; finalizing Italian marble spec.', '2026-11-28'],
    ['Vikrant Goenka', 'v.goenka@goenkagroup.in', '+91 98300 71204', 'Architectural Referral', '3D Elevation', 850000, 'Site Visit', 5, '2026-12-02', 'Needs dusk facade lighting render for G+3 plot.', '2026-11-29'],
    ['Shreya Banerjee', 'shreya.b@designmail.com', '+91 98314 55201', 'Google Search', 'Modular Kitchen', 720000, 'New', 4, '2026-12-03', 'Interested in matte navy island kitchen with Blum fittings.', '2026-12-01'],
    ['Nikhil Kamath Residences', 'nikhil.k@finserv.in', '+91 99801 11290', 'Architectural Referral', 'Interior Design', 3100000, 'New', 1, '2026-12-02', 'Urgent turnkey inquiry for 4200 sqft duplex.', '2026-12-02'],
    ['Farhan Akhtar Studio', 'farhan@studiospace.in', '+91 98209 44120', 'Walk-in Studio', 'False Ceiling', 460000, 'Contacted', 6, '2026-12-04', 'Acoustic gypsum grid ceiling for podcast & lounge.', '2026-11-30'],
    ['Meenakshi Sundaram', 'meenakshi.s@gmail.com', '+91 98409 87112', 'Website Inquiry', '2D Floor Plans', 290000, 'Site Visit', 1, '2026-12-03', 'Vastu-compliant 2D floor layout for corner plot.', '2026-11-25'],
    ['Devansh Tiwari', 'devansh.t@gmail.com', '+91 98118 22019', 'Instagram Ads', 'Paint Commission', 380000, 'Proposal Sent', 3, '2026-12-02', 'Texture limewash and exterior weathercoat commission.', '2026-11-22'],
    ['Kavita & Harshvardhan Shah', 'kavita.shah@icloud.com', '+91 98250 11904', 'Google Search', 'Modular Kitchen', 890000, 'Converted', 4, '2026-12-10', 'Signed advance for island modular kitchen.', '2026-11-19'],
    ['Saurabh Chatterjee', 'saurabh.c@itcorp.in', '+91 98305 66712', 'Architectural Referral', 'Interior Design', 1950000, 'Converted', 2, '2026-12-08', 'Converted to Sky Apartment turnkey interior.', '2026-11-16'],
    ['Anjali Menon', 'anjali.menon@gmail.com', '+91 98950 44192', 'Instagram Ads', '3D Elevation', 640000, 'Converted', 5, '2026-12-11', 'Villa exterior elevation package approved.', '2026-11-14'],
    ['Pranav Agarwal', 'pranav.ag@agarwalbuilders.com', '+91 98102 33910', 'Walk-in Studio', '2D Floor Plans', 410000, 'Proposal Sent', 1, '2026-12-02', 'Multi-floor commercial CAD layout pending approval.', '2026-11-11'],
    ['Sonia & Kabir Khanna', 'sonia.khanna@gmail.com', '+91 98115 90821', 'Google Search', 'Interior Design', 2650000, 'Converted', 2, '2026-12-15', 'Converted to VIP estate interior.', '2026-11-05'],
    ['Deepak Nambiar', 'deepak.n@techmail.com', '+91 98451 67231', 'Website Inquiry', 'Modular Kitchen', 590000, 'Contacted', 4, '2026-12-05', 'Requested quartz countertop finish samples.', '2026-11-03'],
    ['Rohini Kulkarni', 'rohini.k@gmail.com', '+91 98221 78123', 'Instagram Ads', 'False Ceiling', 340000, 'Converted', 6, '2026-12-12', 'Cove lighting & wooden rafter ceiling.', '2026-10-28'],
    ['Gautam Singhania', 'gautam.s@meridian.in', '+91 98200 11223', 'Architectural Referral', 'Interior Design', 3400000, 'Converted', 1, '2026-12-14', 'Converted to Penthouse full turnkey.', '2026-10-22'],
    ['Neha Bansal', 'neha.bansal@gmail.com', '+91 98180 55412', 'Google Search', 'Paint Commission', 275000, 'Lost', 3, '2026-11-20', 'Opted for local contractor due to timeline.', '2026-10-18'],
    ['Harish Venkataraman', 'harish.v@southhomes.in', '+91 98401 33491', 'Walk-in Studio', '3D Elevation', 710000, 'Converted', 5, '2026-12-09', '3D elevation walkthrough finalized.', '2026-10-14'],
    ['Pallavi Deshpande', 'pallavi.d@gmail.com', '+91 98230 99812', 'Instagram Ads', '2D Floor Plans', 260000, 'Converted', 1, '2026-12-10', '2D Vastu & furniture layout approved.', '2026-10-12'],
    ['Zoya Merchant', 'zoya.m@atelier.in', '+91 98204 77610', 'Website Inquiry', 'Interior Design', 1780000, 'New', 2, '2026-12-03', 'Boutique flagship retail interior.', '2026-12-02'],
    ['Arvind Krishnan', 'arvind.k@cloudlabs.io', '+91 98455 12901', 'Google Search', 'Modular Kitchen', 680000, 'Site Visit', 4, '2026-12-04', 'Site measurement scheduled in Indiranagar.', '2026-11-26'],
  ];

  const insertProject = db.prepare(`
    INSERT INTO projects (name, customer_id, designer_id, service_category, team_scope, stage, status, project_value, cost_incurred, progress, start_date, target_date, is_delayed, delay_reason, thumbnail_url, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const projects = [
    ['Malhotra Sky Penthouse', 1, 2, 'Interior Design', 'Design Studio A', 'Final Handover', 'Finishing', 3250000, 1980000, 86, '2026-07-10', '2026-12-20', 0, null, '/src/assets/images/studio_luxury_interior_1796272489914.jpg', '2026-07-10'],
    ['Rao Duplex Modular Kitchen', 2, 4, 'Modular Kitchen', 'Modular & Civil', 'Modular Fabrication', 'Execution', 1480000, 890000, 68, '2026-08-20', '2026-12-18', 0, null, '/src/assets/images/studio_modular_kitchen_1796272490483.jpg', '2026-08-20'],
    ['Oberoi Heritage Villa Elevation', 3, 5, '3D Elevation', 'Design Studio A', '3D Visualization', 'Delayed', 2400000, 1320000, 54, '2026-08-05', '2026-11-28', 1, 'Custom stone cladding import delayed at port', '/src/assets/images/studio_elevation_villa_1796272489853.jpg', '2026-08-05'],
    ['Deshmukh Residence Interiors', 4, 2, 'Interior Design', 'Turnkey Execution', 'Civil & MEP', 'Execution', 1420000, 740000, 52, '2026-09-12', '2027-01-25', 0, null, '/src/assets/images/studio_luxury_interior_1796272489914.jpg', '2026-09-12'],
    ['Iyer Villa False Ceiling & Cove', 5, 6, 'False Ceiling', 'Modular & Civil', 'Civil & MEP', 'Delayed', 890000, 510000, 44, '2026-09-18', '2026-11-30', 1, 'HVAC ducting revision awaiting structural sign-off', null, '2026-09-18'],
    ['Verve Boutique Cafe Turnkey', 6, 3, 'Interior Design', 'Turnkey Execution', 'Final Handover', 'Completed', 1650000, 1020000, 100, '2026-06-28', '2026-10-15', 0, null, '/src/assets/images/studio_luxury_interior_1796272489914.jpg', '2026-06-28'],
    ['Kapoor Estate 3D Elevation', 7, 5, '3D Elevation', 'Design Studio A', 'Final Handover', 'Completed', 1850000, 940000, 100, '2026-07-14', '2026-10-30', 0, null, '/src/assets/images/studio_elevation_villa_1796272489853.jpg', '2026-07-14'],
    ['Kapoor Estate Paint Commission', 7, 3, 'Paint Commission', 'Turnkey Execution', 'Final Handover', 'Finishing', 950000, 480000, 90, '2026-10-05', '2026-12-12', 0, null, null, '2026-10-05'],
    ['Sengupta 2D Architectural Plans', 8, 1, '2D Floor Plans', 'Design Studio A', 'Concept & 2D', 'In Design', 520000, 180000, 42, '2026-10-20', '2026-12-22', 0, null, null, '2026-10-20'],
    ['Horizon Executive Lounge Ceiling', 9, 6, 'False Ceiling', 'Modular & Civil', 'Final Handover', 'Completed', 1150000, 660000, 100, '2026-07-04', '2026-10-02', 0, null, null, '2026-07-04'],
    ['Verma Bungalow 2D Master Plan', 10, 1, '2D Floor Plans', 'Design Studio A', 'Concept & 2D', 'In Design', 640000, 210000, 35, '2026-11-12', '2027-01-10', 0, null, null, '2026-11-12'],
    ['Horizon Acoustic Paint & Wall Finish', 9, 3, 'Paint Commission', 'Turnkey Execution', 'Final Handover', 'Completed', 780000, 390000, 100, '2026-08-01', '2026-10-12', 0, null, null, '2026-08-01'],
  ];

  const insertQuotation = db.prepare(`
    INSERT INTO quotations (quote_number, customer_id, project_name, service_category, amount, margin_pct, status, valid_until, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const quotations = [
    ['QT-2026-104', 1, 'Malhotra Penthouse Outdoor Deck', '3D Elevation', 680000, 34, 'Awaiting Approval', '2026-12-15', '2026-11-26'],
    ['QT-2026-105', 2, 'Rao Villa Master Wardrobe Wing', 'Interior Design', 940000, 31, 'Awaiting Approval', '2026-12-12', '2026-11-28'],
    ['QT-2026-106', 8, 'Sengupta Modular Kitchen Add-on', 'Modular Kitchen', 620000, 29, 'Awaiting Approval', '2026-12-18', '2026-11-30'],
    ['QT-2026-107', 10, 'Verma Bungalow Full Turnkey', 'Interior Design', 2850000, 32, 'Revised', '2026-12-20', '2026-11-24'],
    ['QT-2026-108', 4, 'Deshmukh Acoustic False Ceiling', 'False Ceiling', 410000, 27, 'Approved', '2026-12-10', '2026-11-10'],
    ['QT-2026-109', 7, 'Kapoor Italian Limewash Commission', 'Paint Commission', 540000, 38, 'Approved', '2026-12-08', '2026-11-02'],
    ['QT-2026-110', 5, 'Iyer Guest House 2D Floor Plan', '2D Floor Plans', 310000, 42, 'Draft', '2026-12-25', '2026-12-01'],
    ['QT-2026-111', 3, 'Oberoi Heritage Courtyard Lighting', '3D Elevation', 820000, 33, 'Approved', '2026-12-05', '2026-10-28'],
  ];

  const insertTx = db.prepare(`
    INSERT INTO transactions (type, category, project_id, customer_id, description, amount, status, due_date, paid_date, month_key, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const transactions = [
    // July 2026
    ['revenue', 'Interior Design', 6, 6, 'Verve Cafe Advance & Concept Milestone', 820000, 'Paid', '2026-07-15', '2026-07-12', '2026-07', '2026-07-12'],
    ['revenue', 'False Ceiling', 10, 9, 'Horizon Lounge Ceiling Phase 1', 650000, 'Paid', '2026-07-20', '2026-07-19', '2026-07', '2026-07-19'],
    ['revenue', '3D Elevation', 7, 7, 'Kapoor Estate Elevation Retainer', 900000, 'Paid', '2026-07-25', '2026-07-24', '2026-07', '2026-07-24'],
    ['expense', 'Vendor & Material', 6, null, 'Bespoke Terrazzo & Walnut Millwork', 580000, 'Paid', '2026-07-22', '2026-07-21', '2026-07', '2026-07-21'],
    ['expense', 'Studio Ops', null, null, 'Design Studio Salaries & CAD Licenses', 620000, 'Paid', '2026-07-30', '2026-07-30', '2026-07', '2026-07-30'],

    // August 2026
    ['revenue', 'Interior Design', 1, 1, 'Malhotra Penthouse Stage 1 Milestone', 1450000, 'Paid', '2026-08-12', '2026-08-11', '2026-08', '2026-08-11'],
    ['revenue', '3D Elevation', 3, 3, 'Oberoi Heritage 3D Pack Booking', 980000, 'Paid', '2026-08-18', '2026-08-17', '2026-08', '2026-08-17'],
    ['revenue', 'Paint Commission', 12, 9, 'Horizon Acoustic Finish Booking', 420000, 'Paid', '2026-08-25', '2026-08-24', '2026-08', '2026-08-24'],
    ['expense', 'Vendor & Material', 1, null, 'Italian Marble & Fluted Veneer Lot', 860000, 'Paid', '2026-08-20', '2026-08-19', '2026-08', '2026-08-19'],
    ['expense', 'Studio Ops', null, null, 'Studio Payroll & Visualization Cluster', 640000, 'Paid', '2026-08-31', '2026-08-31', '2026-08', '2026-08-31'],

    // September 2026
    ['revenue', 'Modular Kitchen', 2, 2, 'Rao Duplex Kitchen Fabrication Advance', 840000, 'Paid', '2026-09-10', '2026-09-09', '2026-09', '2026-09-09'],
    ['revenue', 'Interior Design', 4, 4, 'Deshmukh 3BHK Civil Start Milestone', 760000, 'Paid', '2026-09-18', '2026-09-18', '2026-09', '2026-09-18'],
    ['revenue', 'Interior Design', 6, 6, 'Verve Boutique Cafe Final Handover', 830000, 'Paid', '2026-09-28', '2026-09-26', '2026-09', '2026-09-26'],
    ['revenue', 'False Ceiling', 10, 9, 'Horizon Lounge Ceiling Final Settlement', 500000, 'Paid', '2026-09-29', '2026-09-28', '2026-09', '2026-09-28'],
    ['expense', 'Site Labor', 4, null, 'Turnkey Civil & MEP Contracting', 790000, 'Paid', '2026-09-25', '2026-09-24', '2026-09', '2026-09-24'],
    ['expense', 'Studio Ops', null, null, 'Studio Payroll & Marketing Retainer', 690000, 'Paid', '2026-09-30', '2026-09-30', '2026-09', '2026-09-30'],

    // October 2026
    ['revenue', '3D Elevation', 7, 7, 'Kapoor Estate Elevation Final Payment', 950000, 'Paid', '2026-10-12', '2026-10-10', '2026-10', '2026-10-10'],
    ['revenue', 'Paint Commission', 12, 9, 'Horizon Acoustic Finish Completion', 360000, 'Paid', '2026-10-14', '2026-10-14', '2026-10', '2026-10-14'],
    ['revenue', 'Interior Design', 1, 1, 'Malhotra Penthouse Millwork Milestone', 1100000, 'Paid', '2026-10-22', '2026-10-21', '2026-10', '2026-10-21'],
    ['revenue', 'Paint Commission', 8, 7, 'Kapoor Limewash Texture Advance', 560000, 'Paid', '2026-10-25', '2026-10-25', '2026-10', '2026-10-25'],
    ['revenue', '2D Floor Plans', 9, 8, 'Sengupta 2D Architectural Layout Fee', 320000, 'Paid', '2026-10-28', '2026-10-27', '2026-10', '2026-10-27'],
    ['expense', 'Vendor & Material', 2, null, 'Blum Hardware & Quartz Waterfall Slabs', 910000, 'Paid', '2026-10-19', '2026-10-18', '2026-10', '2026-10-18'],
    ['expense', 'Studio Ops', null, null, 'Studio Payroll & Logistics', 720000, 'Paid', '2026-10-31', '2026-10-31', '2026-10', '2026-10-31'],

    // November 2026
    ['revenue', '2D Floor Plans', 11, 10, 'Verma Bungalow 2D Master Plan Booking', 390000, 'Paid', '2026-11-15', '2026-11-14', '2026-11', '2026-11-14'],
    ['revenue', 'False Ceiling', 5, 5, 'Iyer Villa False Ceiling Stage 1', 480000, 'Paid', '2026-11-18', '2026-11-17', '2026-11', '2026-11-17'],
    ['revenue', 'Interior Design', 4, 4, 'Deshmukh 3BHK Carpentry & Lighting', 660000, 'Paid', '2026-11-22', '2026-11-22', '2026-11', '2026-11-22'],
    ['revenue', 'Modular Kitchen', 2, 2, 'Rao Duplex Island Installation Milestone', 640000, 'Overdue', '2026-11-25', null, '2026-11', '2026-11-10'],
    ['revenue', '3D Elevation', 3, 3, 'Oberoi Heritage Stone Cladding Milestone', 720000, 'Overdue', '2026-11-27', null, '2026-11', '2026-11-12'],
    ['expense', 'Vendor & Material', 3, null, 'Facade Glazing & Exterior Lighting Fixtures', 940000, 'Paid', '2026-11-20', '2026-11-20', '2026-11', '2026-11-20'],
    ['expense', 'Studio Ops', null, null, 'November Studio Payroll & Operations', 740000, 'Paid', '2026-11-30', '2026-11-30', '2026-11', '2026-11-30'],

    // December 2026 (Current Month)
    ['revenue', 'Interior Design', 1, 1, 'Malhotra Penthouse Final Finishing Draw', 700000, 'Paid', '2026-12-02', '2026-12-01', '2026-12', '2026-12-01'],
    ['revenue', 'Paint Commission', 8, 7, 'Kapoor Estate Exterior Paint Milestone', 390000, 'Paid', '2026-12-02', '2026-12-02', '2026-12', '2026-12-02'],
    ['revenue', 'False Ceiling', 5, 5, 'Iyer Villa Cove Lighting Balance', 410000, 'Overdue', '2026-12-01', null, '2026-12', '2026-11-20'],
    ['revenue', '2D Floor Plans', 9, 8, 'Sengupta Structural CAD Final Fee', 200000, 'Pending', '2026-12-12', null, '2026-12', '2026-12-01'],
    ['revenue', '2D Floor Plans', 11, 10, 'Verma Bungalow Elevation Blueprint', 250000, 'Pending', '2026-12-18', null, '2026-12', '2026-12-01'],
    ['expense', 'Site Labor', 1, null, 'Penthouse Polishing & Final Fit-out Team', 460000, 'Paid', '2026-12-02', '2026-12-02', '2026-12', '2026-12-02'],
  ];

  const insertActivity = db.prepare(`
    INSERT INTO activities (title, type, entity_type, entity_id, assigned_to, due_date, priority, status, notes, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const activities = [
    ['Send revised BOQ & marble finish options to Ritu Joshi', 'Follow-up', 'lead', 1, 2, '2026-12-03', 'High', 'Pending', 'Client requested matte travertine alternative.', '2026-11-30'],
    ['Collect overdue island installation milestone from Priya Rao', 'Payment Reminder', 'transaction', 27, 3, '2026-12-02', 'High', 'Pending', 'Invoice overdue by 7 days.', '2026-12-01'],
    ['Resolve Oberoi Heritage stone import customs clearance', 'Task Deadline', 'project', 3, 5, '2026-12-03', 'High', 'Pending', 'Coordinate with Mumbai port freight partner.', '2026-11-29'],
    ['Approve HVAC ducting clearance for Iyer Villa ceiling', 'Site Inspection', 'project', 5, 6, '2026-12-03', 'High', 'Pending', 'Structural consultant meeting at 11:00 AM.', '2026-12-01'],
    ['Follow up on Nikhil Kamath 4200 sqft duplex inquiry', 'Follow-up', 'lead', 4, 1, '2026-12-02', 'High', 'Pending', 'High-value architectural referral lead.', '2026-12-02'],
    ['Finalize Malhotra Penthouse snag list & handover walk', 'Design Review', 'project', 1, 2, '2026-12-05', 'Medium', 'Pending', 'Final lighting check before handover.', '2026-12-01'],
    ['Submit Sengupta 2D Vastu layout revision v2', 'Task Deadline', 'project', 9, 1, '2026-12-04', 'Medium', 'Pending', 'Incorporate north-east pooja alcove.', '2026-11-30'],
    ['Verify Kapoor Estate limewash curing inspection', 'Site Inspection', 'project', 8, 3, '2026-11-28', 'Low', 'Completed', 'All exterior coats passed inspection.', '2026-11-25'],
  ];

  const insertCampaign = db.prepare(`
    INSERT INTO marketing_campaigns (name, channel, budget, leads_generated, conversions, status, roi_pct, start_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const campaigns = [
    ['Luxury Penthouse & Villa Showcase Q4', 'Instagram Ads', 240000, 42, 6, 'Active', 410, '2026-10-01'],
    ['Architectural Partner Referral Program', 'Partner Network', 120000, 28, 9, 'Active', 680, '2026-08-15'],
    ['Modular Kitchen Studio Search', 'Google Search', 180000, 35, 5, 'Active', 340, '2026-09-10'],
    ['Monsoon Home Plan & 3D Elevation', 'YouTube & Display', 150000, 24, 3, 'Completed', 220, '2026-07-01'],
  ];

  const insertDoc = db.prepare(`
    INSERT INTO documents (title, doc_type, project_id, uploaded_by, file_size, updated_at, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const docs = [
    ['Malhotra Penthouse — Lighting & Ceiling CAD Rev 4', '2D CAD Plan', 1, 'Ananya Sen', '14.2 MB', '2026-11-29', 'Final'],
    ['Rao Duplex — Island Kitchen Joinery Detailing', 'BOQ & Estimate', 2, 'Meera Nair', '6.8 MB', '2026-11-30', 'Approved'],
    ['Oberoi Heritage — Dusk Elevation 4K Renders', '3D Render Pack', 3, 'Kabir Mehta', '48.5 MB', '2026-11-27', 'In Review'],
    ['Deshmukh Residence — Italian Marble & Veneer Spec', 'Material Spec', 4, 'Ananya Sen', '9.1 MB', '2026-11-25', 'Approved'],
    ['Iyer Villa — Revised HVAC & Cove Layout', '2D CAD Plan', 5, 'Devika Chatterjee', '11.4 MB', '2026-12-01', 'In Review'],
    ['Verma Bungalow — Ground + First Floor Vastu Plan', '2D CAD Plan', 11, 'Vikram Biswas', '8.3 MB', '2026-11-28', 'In Review'],
    ['Kapoor Estate — Exterior Limewash Contract & Warranty', 'Contract', 8, 'Rohan Kulkarni', '3.2 MB', '2026-10-12', 'Final'],
    ['Sengupta Sky Apt — Structural Partition Plan', '2D CAD Plan', 9, 'Vikram Biswas', '7.6 MB', '2026-11-26', 'Approved'],
  ];

  const runSeed = db.transaction(() => {
    for (const row of employees) insertEmp.run(...row);
    for (const row of customers) insertCustomer.run(...row);
    for (const row of leads) insertLead.run(...row);
    for (const row of projects) insertProject.run(...row);
    for (const row of quotations) insertQuotation.run(...row);
    for (const row of transactions) insertTx.run(...row);
    for (const row of activities) insertActivity.run(...row);
    for (const row of campaigns) insertCampaign.run(...row);
    for (const row of docs) insertDoc.run(...row);
  });

  runSeed();
}

export default db;
