const express = require('express');
const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();
const XLSX = require('xlsx');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'submissions.db');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const db = new sqlite3.Database(DB_PATH, err => {
  if (err) {
    console.error('Failed to open database', err);
    process.exit(1);
  }
});

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS submissions (
    phone TEXT PRIMARY KEY,
    applicantType TEXT,
    submittedAt TEXT,
    record TEXT
  );`);
});

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function safeJsonParse(value) {
  try {
    return JSON.parse(value);
  } catch (err) {
    return null;
  }
}

app.get('/api/submission/:phone', (req, res) => {
  const phone = req.params.phone;
  db.get('SELECT record FROM submissions WHERE phone = ?', [phone], (err, row) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Database error' });
    }
    if (!row) {
      return res.status(404).json({});
    }
    const record = safeJsonParse(row.record);
    if (record === null) {
      return res.status(500).json({ error: 'Invalid record' });
    }
    res.json(record);
  });
});

app.get('/api/submissions', (req, res) => {
  db.all('SELECT record FROM submissions ORDER BY submittedAt DESC', (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Database error' });
    }
    const records = rows.map(r => safeJsonParse(r.record)).filter(Boolean);
    res.json(records);
  });
});

app.post('/api/submission', (req, res) => {
  const { phoneKey, record } = req.body;
  if (!phoneKey || !record || typeof record !== 'object') {
    return res.status(400).json({ error: 'phoneKey and record are required' });
  }

  const submittedAt = new Date().toISOString();
  const storedRecord = {
    ...record,
    phone: phoneKey,
    phoneKey,
    submittedAt,
  };

  const json = JSON.stringify(storedRecord);
  db.run(
    `INSERT INTO submissions(phone, applicantType, submittedAt, record)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(phone) DO UPDATE SET applicantType=excluded.applicantType, submittedAt=excluded.submittedAt, record=excluded.record;`,
    [phoneKey, storedRecord.applicantType || 'individual', submittedAt, json],
    err => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'Could not save record' });
      }
      res.json({ ok: true, phone: phoneKey });
    }
  );
});

function buildApplicantRows(records) {
  return records.flatMap(rec => {
    const applicantRole = rec.applicantType === 'couple' ? 'Husband' : 'Applicant';
    const rows = [createPersonRow(rec, applicantRole, rec.husband)];
    if (rec.wife) {
      rows.push(createPersonRow(rec, 'Wife', rec.wife));
    }
    return rows;
  });
}

function createPersonRow(record, role, person) {
  return {
    'Phone (Record ID)': record.phone || record.phoneKey,
    'Submitted At': record.submittedAt,
    'Applicant Type': record.applicantType,
    Role: role,
    'First Name': person.firstName,
    'Last Name': person.lastName,
    'Driver License #': person.dl,
    'DL State': person.dlState,
    'Immigration Status': person.immStatus,
    'Visa Type': person.visaType,
    'Visa Entry Date': person.visaEntry,
    SSN: person.ssn,
    'Phone Number': person.phone,
    Email: person.email,
    DOB: person.dob,
    'Country of Birth': person.birthCountry,
    'State of Birth': person.birthState,
    'Home Address': person.address,
    Employer: person.employer,
    'Working Since': person.workingSince,
    'Business Type': person.bizType,
    'Role/Position': person.role,
  };
}

function buildBeneficiaryRows(records) {
  return records.flatMap(rec => {
    const applicantRole = rec.applicantType === 'couple' ? 'Husband' : 'Applicant';
    const rows = [];
    rows.push(...createBeneficiaryRows(rec, applicantRole, rec.husband));
    if (rec.wife) {
      rows.push(...createBeneficiaryRows(rec, 'Wife', rec.wife));
    }
    return rows;
  });
}

function createBeneficiaryRows(record, role, person) {
  return ['primary', 'contingent'].flatMap(type => {
    return (person[type] || []).map((bene, index) => ({
      'Phone (Record ID)': record.phone || record.phoneKey,
      'Applicant Role': role,
      'Beneficiary Type': type === 'primary' ? 'Primary' : 'Contingent',
      '#': index + 1,
      Name: bene.name,
      DOB: bene.dob,
      SSN: bene.ssn,
      Relationship: bene.relationship,
      Email: bene.email,
      Phone: bene.phone,
      'Share %': bene.share,
      Address: bene.address,
    }));
  });
}

app.get('/api/export', (req, res) => {
  db.all('SELECT record FROM submissions ORDER BY submittedAt DESC', (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Database error' });
    }

    const records = rows.map(r => safeJsonParse(r.record)).filter(Boolean);
    const applicantRows = buildApplicantRows(records);
    const beneficiaryRows = buildBeneficiaryRows(records);

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      workbook,
      XLSX.utils.json_to_sheet(applicantRows.length ? applicantRows : [{ Note: 'No submissions yet' }]),
      'Applicants'
    );
    XLSX.utils.book_append_sheet(
      workbook,
      XLSX.utils.json_to_sheet(beneficiaryRows.length ? beneficiaryRows : [{ Note: 'No beneficiaries submitted yet' }]),
      'Beneficiaries'
    );

    const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });
    const stamp = new Date().toISOString().slice(0, 10);

    res.setHeader(
      'Content-Disposition',
      `attachment; filename="trial-applications-${stamp}.xlsx"`
    );
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.send(buffer);
  });
});

app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'Not found' });
  }
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
