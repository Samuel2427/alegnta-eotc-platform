import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export function createDatabase(dbPath?: string): DatabaseSync {
  const resolvedPath =
    dbPath ?? process.env.DB_PATH ?? path.resolve(process.cwd(), 'data', 'alegnta.sqlite');

  if (resolvedPath !== ':memory:') {
    fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });
  }

  const db = new DatabaseSync(resolvedPath);
  db.exec('PRAGMA foreign_keys = ON;');
  initializeSchema(db);
  return db;
}

export function initializeSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS dioceses (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      name_am TEXT NOT NULL,
      region TEXT NOT NULL,
      archbishop_name TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS parishes (
      id TEXT PRIMARY KEY,
      diocese_id TEXT NOT NULL REFERENCES dioceses(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      name_am TEXT NOT NULL,
      city TEXT NOT NULL,
      tabot_name TEXT NOT NULL,
      priest_in_charge TEXT NOT NULL,
      member_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      full_name_am TEXT,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('NATIONAL_ADMIN','DIOCESE_ADMIN','PARISH_ADMIN','TEACHER','MEMBER')),
      diocese_id TEXT REFERENCES dioceses(id),
      parish_id TEXT REFERENCES parishes(id),
      preferred_language TEXT NOT NULL DEFAULT 'am' CHECK(preferred_language IN ('en','am')),
      monthly_tithe_commitment_etb REAL NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contributions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id),
      donor_name TEXT NOT NULL,
      parish_id TEXT NOT NULL REFERENCES parishes(id),
      type TEXT NOT NULL CHECK(type IN ('TITHE','OFFERING','VOW','BUILDING')),
      amount_etb REAL NOT NULL CHECK(amount_etb > 0),
      payment_method TEXT NOT NULL CHECK(payment_method IN ('TELEBIRR','CBE_BIRR','CHAPA','BANK_TRANSFER')),
      payment_reference TEXT NOT NULL,
      receipt_code TEXT NOT NULL UNIQUE,
      ethiopian_date TEXT NOT NULL,
      ethiopian_month_key TEXT NOT NULL,
      vow_purpose TEXT,
      notes TEXT,
      status TEXT NOT NULL DEFAULT 'COMPLETED',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS charity_campaigns (
      id TEXT PRIMARY KEY,
      parish_id TEXT REFERENCES parishes(id),
      diocese_id TEXT REFERENCES dioceses(id),
      title TEXT NOT NULL,
      title_am TEXT NOT NULL,
      description TEXT NOT NULL,
      description_am TEXT NOT NULL,
      category TEXT NOT NULL CHECK(category IN ('CLERGY_ELDER_CARE','ABINET_EDUCATION','ORPHAN_FAMILY_AID','EMERGENCY_RELIEF')),
      target_amount_etb REAL NOT NULL CHECK(target_amount_etb > 0),
      raised_amount_etb REAL NOT NULL DEFAULT 0,
      disbursed_amount_etb REAL NOT NULL DEFAULT 0,
      beneficiary_count INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK(status IN ('ACTIVE','COMPLETED')),
      verified_by TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS charity_donations (
      id TEXT PRIMARY KEY,
      campaign_id TEXT NOT NULL REFERENCES charity_campaigns(id) ON DELETE CASCADE,
      user_id TEXT REFERENCES users(id),
      donor_name TEXT NOT NULL,
      amount_etb REAL NOT NULL CHECK(amount_etb > 0),
      payment_method TEXT NOT NULL CHECK(payment_method IN ('TELEBIRR','CBE_BIRR','CHAPA','BANK_TRANSFER')),
      receipt_code TEXT NOT NULL UNIQUE,
      ethiopian_date TEXT NOT NULL,
      message TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS charity_disbursements (
      id TEXT PRIMARY KEY,
      campaign_id TEXT NOT NULL REFERENCES charity_campaigns(id) ON DELETE CASCADE,
      amount_etb REAL NOT NULL CHECK(amount_etb > 0),
      recipient_group TEXT NOT NULL,
      purpose TEXT NOT NULL,
      approved_by TEXT NOT NULL,
      reference_doc TEXT NOT NULL,
      ethiopian_date TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS courses (
      id TEXT PRIMARY KEY,
      track TEXT NOT NULL CHECK(track IN ('DOGMA','MEZMUR','CHURCH_HISTORY','GEEZ','YOUTH_ETHICS')),
      level TEXT NOT NULL CHECK(level IN ('BEGINNER','INTERMEDIATE','ADVANCED')),
      title TEXT NOT NULL,
      title_am TEXT NOT NULL,
      description TEXT NOT NULL,
      description_am TEXT NOT NULL,
      instructor_name TEXT NOT NULL,
      parish_id TEXT REFERENCES parishes(id),
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS lessons (
      id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      order_index INTEGER NOT NULL,
      title TEXT NOT NULL,
      title_am TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL DEFAULT 20,
      content TEXT NOT NULL,
      content_am TEXT NOT NULL,
      scripture_reference TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS quiz_questions (
      id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      question TEXT NOT NULL,
      question_am TEXT NOT NULL,
      options_json TEXT NOT NULL,
      options_am_json TEXT NOT NULL,
      correct_index INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS enrollments (
      id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      progress_percent INTEGER NOT NULL DEFAULT 0,
      completed_lesson_ids_json TEXT NOT NULL DEFAULT '[]',
      quiz_score INTEGER,
      certificate_code TEXT,
      enrolled_at TEXT NOT NULL,
      completed_at TEXT,
      UNIQUE(course_id, user_id)
    );

    CREATE TABLE IF NOT EXISTS attendance_records (
      id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      parish_id TEXT NOT NULL REFERENCES parishes(id),
      student_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      session_date TEXT NOT NULL,
      ethiopian_date TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('PRESENT','ABSENT','EXCUSED')),
      recorded_by TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS announcements (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      title_am TEXT NOT NULL,
      summary TEXT NOT NULL,
      summary_am TEXT NOT NULL,
      category TEXT NOT NULL,
      ethiopian_date TEXT NOT NULL,
      image_url TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_contributions_user ON contributions(user_id);
    CREATE INDEX IF NOT EXISTS idx_contributions_parish ON contributions(parish_id);
    CREATE INDEX IF NOT EXISTS idx_contributions_receipt ON contributions(receipt_code);
    CREATE INDEX IF NOT EXISTS idx_charity_donations_campaign ON charity_donations(campaign_id);
    CREATE INDEX IF NOT EXISTS idx_lessons_course ON lessons(course_id);
    CREATE INDEX IF NOT EXISTS idx_enrollments_user ON enrollments(user_id);
  `);

  ensureColumn(db, 'contributions', 'proof_file_name', 'TEXT');
  ensureColumn(db, 'contributions', 'proof_data_url', 'TEXT');
  ensureColumn(db, 'charity_donations', 'proof_file_name', 'TEXT');
  ensureColumn(db, 'charity_donations', 'proof_data_url', 'TEXT');
  ensureColumn(db, 'users', 'age', 'INTEGER');
  ensureColumn(db, 'users', 'knowledge_level', "TEXT DEFAULT 'BEGINNER'");
  ensureColumn(db, 'courses', 'age_group', "TEXT DEFAULT 'ALL_AGES'");
  ensureColumn(db, 'courses', 'min_age', 'INTEGER DEFAULT 5');
  ensureColumn(db, 'courses', 'max_age', 'INTEGER DEFAULT 99');
  ensureColumn(db, 'lessons', 'media_file_name', 'TEXT');
  ensureColumn(db, 'lessons', 'media_data_url', 'TEXT');
}

function ensureColumn(db: DatabaseSync, table: string, column: string, definition: string): void {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition};`);
  }
}
