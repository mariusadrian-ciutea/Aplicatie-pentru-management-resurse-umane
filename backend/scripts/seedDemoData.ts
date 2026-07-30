import dotenv from "dotenv";
import { randomUUID } from "node:crypto";
import { Pool } from "pg";
import { hashPassword } from "../src/security.js";

dotenv.config();

if (!process.env.DATABASE_URL) {
  throw new Error("Missing DATABASE_URL.");
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const ids = {
  profiles: {
    hr: "11111111-1111-4111-8111-111111111111",
    manager: "22222222-2222-4222-8222-222222222222",
    employee: "33333333-3333-4333-8333-333333333333",
    ana: "44444444-4444-4444-8444-444444444444",
    vlad: "55555555-5555-4555-8555-555555555555",
  },
  employees: {
    hr: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    manager: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    employee: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    ana: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
    vlad: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
  },
  departments: {
    hr: "10101010-1010-4010-8010-101010101010",
    engineering: "20202020-2020-4020-8020-202020202020",
    marketing: "30303030-3030-4030-8030-303030303030",
  },
};

const profiles = [
  [ids.profiles.hr, "sarah.johnson@hr.com", "Sarah Johnson", "hr"],
  [ids.profiles.manager, "michael.chen@manager.com", "Michael Chen", "employee"],
  [ids.profiles.employee, "emily.rodriguez@employee.com", "Emily Rodriguez", "employee"],
  [ids.profiles.ana, "ana.popa@employee.com", "Ana Popa", "employee"],
  [ids.profiles.vlad, "vlad.marin@employee.com", "Vlad Marin", "employee"],
];

const departments = [
  [ids.departments.hr, "Human Resources", "briefcase-business", "Employee administration and internal communication"],
  [ids.departments.engineering, "Engineering", "laptop", "Product development and technical delivery"],
  [ids.departments.marketing, "Marketing", "megaphone", "Campaigns and employer branding"],
];

const employees = [
  [ids.employees.hr, ids.profiles.hr, "EMP001", "Sarah", "Johnson", "1960101010001", "sarah.johnson@hr.com", "0712345678", "Bucuresti", ids.departments.hr, "HR Specialist", 6000, 3500, "2021-03-15", 8, 21, null],
  [ids.employees.manager, ids.profiles.manager, "EMP002", "Michael", "Chen", "1950505050005", "michael.chen@manager.com", "0756789012", "Cluj", ids.departments.engineering, "Manager", 9000, 5200, "2020-06-10", 8, 25, null],
  [ids.employees.employee, ids.profiles.employee, "EMP003", "Emily", "Rodriguez", "2960808080008", "emily.rodriguez@employee.com", "0789012345", "Arad", ids.departments.engineering, "Developer", 8000, 4700, "2022-09-01", 8, 21, ids.employees.manager],
  [ids.employees.ana, ids.profiles.ana, "EMP004", "Ana", "Popa", "1950909090009", "ana.popa@employee.com", "0723456789", "Brasov", ids.departments.engineering, "QA Engineer", 7000, 4200, "2023-02-20", 8, 21, ids.employees.manager],
  [ids.employees.vlad, ids.profiles.vlad, "EMP005", "Vlad", "Marin", "1950707070007", "vlad.marin@employee.com", "0778901234", "Oradea", ids.departments.marketing, "Designer", 6500, 3800, "2023-11-06", 8, 21, ids.employees.manager],
];

const accounts = [
  { profileId: ids.profiles.hr, email: "sarah.johnson@hr.com", password: "albah23" },
  { profileId: ids.profiles.manager, email: "michael.chen@manager.com", password: "gigi11" },
  { profileId: ids.profiles.employee, email: "emily.rodriguez@employee.com", password: "locked202" },
];

async function seedProfiles() {
  for (const [id, email, fullName, role] of profiles) {
    await pool.query(
      `
        INSERT INTO profiles (id, email, full_name, role, preferred_language, preferred_theme)
        VALUES ($1, $2, $3, $4, 'ro', 'light')
        ON CONFLICT (id) DO UPDATE
        SET email = EXCLUDED.email,
            full_name = EXCLUDED.full_name,
            role = EXCLUDED.role,
            updated_at = now()
      `,
      [id, email, fullName, role],
    );
  }
}

async function seedDepartments() {
  for (const [id, name, iconKey, description] of departments) {
    await pool.query(
      `
        INSERT INTO departments (id, name, icon_key, description)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (id) DO UPDATE
        SET name = EXCLUDED.name,
            icon_key = EXCLUDED.icon_key,
            description = EXCLUDED.description,
            updated_at = now()
      `,
      [id, name, iconKey, description],
    );
  }
}

async function seedEmployees() {
  for (const employee of employees) {
    await pool.query(
      `
        INSERT INTO employees (
          id, profile_id, employee_code, first_name, last_name, cnp, email,
          phone, address, department_id, position, salary_gross, salary_net,
          hire_date, work_norm_hours, annual_leave_days, manager_id, status
        )
        VALUES (
          $1, $2, $3, $4, $5, $6, $7,
          $8, $9, $10, $11, $12, $13,
          $14, $15, $16, $17, 'active'
        )
        ON CONFLICT (id) DO UPDATE
        SET profile_id = EXCLUDED.profile_id,
            employee_code = EXCLUDED.employee_code,
            first_name = EXCLUDED.first_name,
            last_name = EXCLUDED.last_name,
            cnp = EXCLUDED.cnp,
            email = EXCLUDED.email,
            phone = EXCLUDED.phone,
            address = EXCLUDED.address,
            department_id = EXCLUDED.department_id,
            position = EXCLUDED.position,
            salary_gross = EXCLUDED.salary_gross,
            salary_net = EXCLUDED.salary_net,
            hire_date = EXCLUDED.hire_date,
            work_norm_hours = EXCLUDED.work_norm_hours,
            annual_leave_days = EXCLUDED.annual_leave_days,
            manager_id = EXCLUDED.manager_id,
            status = EXCLUDED.status,
            updated_at = now()
      `,
      employee,
    );
  }

  await pool.query("UPDATE departments SET manager_id = $1 WHERE id = $2", [ids.employees.hr, ids.departments.hr]);
  await pool.query("UPDATE departments SET manager_id = $1 WHERE id = $2", [ids.employees.manager, ids.departments.engineering]);
}

async function seedWorkSchedules() {
  for (const employeeId of Object.values(ids.employees)) {
    await pool.query(
      `
        INSERT INTO employee_work_schedules (employee_id)
        VALUES ($1)
        ON CONFLICT (employee_id) DO NOTHING
      `,
      [employeeId],
    );
  }
}

async function seedLocalAuthUsers() {
  for (const account of accounts) {
    const { passwordHash, passwordSalt } = hashPassword(account.password);
    await pool.query(
      `
        INSERT INTO local_auth_users (id, profile_id, email, password_hash, password_salt, password_reset_required)
        VALUES ($1, $2, $3, $4, $5, false)
        ON CONFLICT (profile_id) DO UPDATE
        SET email = EXCLUDED.email,
            password_hash = EXCLUDED.password_hash,
            password_salt = EXCLUDED.password_salt,
            password_reset_required = false,
            updated_at = now()
      `,
      [randomUUID(), account.profileId, account.email, passwordHash, passwordSalt],
    );
  }
}

async function seedRequestsAndNotifications() {
  await pool.query(
    `
      INSERT INTO requests (id, employee_id, type, status, details, start_date, end_date, routed_to_role, assigned_to_employee_id)
      VALUES
        ('77777777-7777-4777-8777-777777777777', $1, 'paid_leave', 'pending', 'Cerere concediu de odihna', CURRENT_DATE + INTERVAL '7 days', CURRENT_DATE + INTERVAL '9 days', 'manager', $2),
        ('88888888-8888-4888-8888-888888888888', $3, 'salary_raise', 'pending', 'Solicitare marire salariala', NULL, NULL, 'hr', NULL)
      ON CONFLICT (id) DO NOTHING
    `,
    [ids.employees.employee, ids.employees.manager, ids.employees.manager],
  );

  await pool.query(
    `
      INSERT INTO announcements (id, author_id, title, content, target)
      VALUES ('99999999-9999-4999-8999-999999999999', $1, 'Bine ai venit in OpalHR', 'Acesta este un set initial de date pentru testarea aplicatiei.', 'all')
      ON CONFLICT (id) DO NOTHING
    `,
    [ids.profiles.hr],
  );

  for (const profileId of Object.values(ids.profiles)) {
    await pool.query(
      `
        INSERT INTO notifications (recipient_profile_id, title, body)
        VALUES ($1, 'Bine ai venit in OpalHR', 'Datele demo au fost incarcate si aplicatia este gata de testare.')
        ON CONFLICT DO NOTHING
      `,
      [profileId],
    );
  }
}

async function main() {
  const { rows } = await pool.query("SELECT COUNT(*)::int AS count FROM profiles");
  const shouldSeedDemoData = Number(rows[0]?.count ?? 0) === 0;

  if (shouldSeedDemoData) {
    await seedProfiles();
    await seedDepartments();
    await seedEmployees();
    await seedWorkSchedules();
    await seedRequestsAndNotifications();
    console.log("Demo data inserted.");
  } else {
    console.log("Existing data found. Demo data insert skipped.");
  }

  await seedLocalAuthUsers();
  console.log("Demo login accounts are ready.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
