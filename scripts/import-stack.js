
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { parse } = require('csv-parse');

const ROOT = path.join(__dirname, '..');
const DATASETS = path.join(ROOT, 'Datasets');
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, 'data');

fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new DatabaseSync(path.join(DATA_DIR, 'echo.sqlite'));

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA synchronous = NORMAL;

  CREATE TABLE IF NOT EXISTS so_questions (
    id INTEGER PRIMARY KEY,
    title TEXT,
    body TEXT,
    score INTEGER,
    creation_date TEXT
  );

  CREATE TABLE IF NOT EXISTS so_answers (
    id INTEGER PRIMARY KEY,
    question_id INTEGER,
    body TEXT,
    score INTEGER,
    creation_date TEXT
  );

  CREATE TABLE IF NOT EXISTS so_tags (
    question_id INTEGER,
    tag TEXT,
    PRIMARY KEY (question_id, tag)
  );
`);

const insertQuestion = db.prepare(`
  INSERT OR IGNORE INTO so_questions
  VALUES (?, ?, ?, ?, ?)
`);

const insertAnswer = db.prepare(`
  INSERT OR IGNORE INTO so_answers
  VALUES (?, ?, ?, ?, ?)
`);

const insertTag = db.prepare(`
  INSERT OR IGNORE INTO so_tags VALUES (?, ?)
`);

async function importCsv(filename, insert, mapRow) {
  const filePath = path.join(DATASETS, filename);

  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  const parser = fs.createReadStream(filePath).pipe(
    parse({
      columns: true,
      bom: true,
      skip_empty_lines: true,
      relax_quotes: true
    })
  );

  let batch = [];
  let count = 0;

  function saveBatch() {
    if (!batch.length) return;

    db.exec('BEGIN');
    try {
      for (const row of batch) {
        insert.run(...row);
      }
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }

    count += batch.length;
    batch = [];

    console.log(`${filename}: ${count} records imported`);
  }

  try {
    for await (const row of parser) {
      const values = mapRow(row);
      if (!values) continue;

      batch.push(values);

      if (batch.length >= 1000) {
        saveBatch();
      }
    }

    saveBatch();
    console.log(`Finished ${filename}: ${count} records`);
  } finally {
    parser.destroy();
  }
}

async function main() {
  try {
    console.log('Starting StackSample import...');

    await importCsv('Questions.csv', insertQuestion, row => {
      if (!row.Id) return null;
      return [
        Number(row.Id),
        row.Title || '',
        row.Body || '',
        Number(row.Score) || 0,
        row.CreationDate || ''
      ];
    });

    await importCsv('Answers.csv', insertAnswer, row => {
      if (!row.Id || !row.ParentId) return null;
      return [
        Number(row.Id),
        Number(row.ParentId),
        row.Body || '',
        Number(row.Score) || 0,
        row.CreationDate || ''
      ];
    });

    await importCsv('Tags.csv', insertTag, row => {
      if (!row.Id || !row.Tag) return null;
      return [Number(row.Id), row.Tag];
    });

    console.log('Creating search indexes...');

    db.exec(`
      CREATE INDEX IF NOT EXISTS idx_so_answers_question
      ON so_answers(question_id);

      CREATE INDEX IF NOT EXISTS idx_so_tags_question
      ON so_tags(question_id);

      CREATE INDEX IF NOT EXISTS idx_so_questions_score
      ON so_questions(score);
    `);

    console.log('StackSample import completed successfully!');
  } catch (error) {
    console.error('Import failed:', error);
    process.exitCode = 1;
  } finally {
    db.close();
  }
}

main();
