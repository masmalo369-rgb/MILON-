import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import db, { initializeDatabase } from './server/db.ts';
import { buildDatabaseSnapshotForAI, computeDashboardData } from './server/analytics.ts';
import type { DashboardFilters } from './src/types.ts';

initializeDatabase();

const app = express();
app.use(express.json());

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// --- Dashboard & Search Endpoints ---
app.get('/api/dashboard', (req, res) => {
  try {
    const filters: DashboardFilters = {
      timeframe: (req.query.timeframe as DashboardFilters['timeframe']) || 'all',
      projectStatus: (req.query.projectStatus as DashboardFilters['projectStatus']) || 'all',
      teamScope: (req.query.teamScope as DashboardFilters['teamScope']) || 'all',
      revenueCategory: (req.query.revenueCategory as DashboardFilters['revenueCategory']) || 'all',
    };
    const data = computeDashboardData(filters);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

app.get('/api/search', (req, res) => {
  try {
    const q = String(req.query.q || '').trim();
    if (!q) return res.json([]);
    const like = `%${q}%`;

    const leads = db
      .prepare(`SELECT id, name, service_interest, status, estimated_value FROM leads WHERE name LIKE ? OR email LIKE ? OR service_interest LIKE ? LIMIT 5`)
      .all(like, like, like) as Array<{ id: number; name: string; service_interest: string; status: string; estimated_value: number }>;

    const customers = db
      .prepare(`SELECT id, name, city, property_type, status FROM customers WHERE name LIKE ? OR city LIKE ? OR property_type LIKE ? LIMIT 5`)
      .all(like, like, like) as Array<{ id: number; name: string; city: string; property_type: string; status: string }>;

    const projects = db
      .prepare(`SELECT id, name, service_category, status, stage FROM projects WHERE name LIKE ? OR service_category LIKE ? OR stage LIKE ? LIMIT 5`)
      .all(like, like, like) as Array<{ id: number; name: string; service_category: string; status: string; stage: string }>;

    const quotations = db
      .prepare(`SELECT id, quote_number, project_name, status, amount FROM quotations WHERE quote_number LIKE ? OR project_name LIKE ? LIMIT 5`)
      .all(like, like) as Array<{ id: number; quote_number: string; project_name: string; status: string; amount: number }>;

    const results = [
      ...leads.map((l) => ({
        id: l.id,
        type: 'lead' as const,
        title: l.name,
        subtitle: `${l.service_interest} · Est. ₹${(l.estimated_value / 100000).toFixed(1)}L`,
        badge: l.status,
        section: 'leads' as const,
      })),
      ...customers.map((c) => ({
        id: c.id,
        type: 'customer' as const,
        title: c.name,
        subtitle: `${c.property_type} · ${c.city}`,
        badge: c.status,
        section: 'customers' as const,
      })),
      ...projects.map((p) => ({
        id: p.id,
        type: 'project' as const,
        title: p.name,
        subtitle: `${p.service_category} · ${p.stage}`,
        badge: p.status,
        section: 'projects' as const,
      })),
      ...quotations.map((qt) => ({
        id: qt.id,
        type: 'quotation' as const,
        title: `${qt.quote_number} — ${qt.project_name}`,
        subtitle: `₹${(qt.amount / 100000).toFixed(2)}L`,
        badge: qt.status,
        section: 'quotations' as const,
      })),
    ];

    res.json(results);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// --- Leads CRUD ---
app.get('/api/leads', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT l.*, e.name as assigned_name FROM leads l LEFT JOIN employees e ON l.assigned_to = e.id ORDER BY l.created_at DESC, l.id DESC`
    )
    .all();
  res.json(rows);
});

app.post('/api/leads', (req, res) => {
  try {
    const { name, email, phone, source, service_interest, estimated_value, status, assigned_to, next_follow_up, notes } = req.body;
    if (!name || !service_interest) {
      return res.status(400).json({ error: 'Lead name and service interest are required.' });
    }
    const today = new Date().toISOString().slice(0, 10);
    const info = db
      .prepare(
        `INSERT INTO leads (name, email, phone, source, service_interest, estimated_value, status, assigned_to, next_follow_up, notes, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        name,
        email || '',
        phone || '',
        source || 'Website Inquiry',
        service_interest,
        Number(estimated_value) || 0,
        status || 'New',
        assigned_to || 1,
        next_follow_up || today,
        notes || '',
        today
      );
    res.status(201).json({ id: info.lastInsertRowid });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

app.patch('/api/leads/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { status, next_follow_up, notes, estimated_value } = req.body;
    const existing = db.prepare('SELECT * FROM leads WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    if (!existing) return res.status(404).json({ error: 'Lead not found' });

    db.prepare(
      `UPDATE leads SET status = ?, next_follow_up = ?, notes = ?, estimated_value = ? WHERE id = ?`
    ).run(
      status ?? existing.status,
      next_follow_up ?? existing.next_follow_up,
      notes ?? existing.notes,
      estimated_value !== undefined ? Number(estimated_value) : existing.estimated_value,
      id
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

app.delete('/api/leads/:id', (req, res) => {
  db.prepare('DELETE FROM leads WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// --- Customers CRUD ---
app.get('/api/customers', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT c.*, (SELECT COUNT(*) FROM projects p WHERE p.customer_id = c.id) as project_count
       FROM customers c ORDER BY c.total_spent DESC`
    )
    .all();
  res.json(rows);
});

app.post('/api/customers', (req, res) => {
  try {
    const { name, email, phone, city, property_type, total_spent, status } = req.body;
    if (!name) return res.status(400).json({ error: 'Customer name is required.' });
    const today = new Date().toISOString().slice(0, 10);
    const info = db
      .prepare(
        `INSERT INTO customers (name, email, phone, city, property_type, total_spent, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        name,
        email || '',
        phone || '',
        city || 'Mumbai',
        property_type || '3BHK Residence',
        Number(total_spent) || 0,
        status || 'Active',
        today
      );
    res.status(201).json({ id: info.lastInsertRowid });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// --- Projects CRUD ---
app.get('/api/projects', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT p.*, c.name as customer_name, e.name as designer_name
       FROM projects p
       JOIN customers c ON p.customer_id = c.id
       JOIN employees e ON p.designer_id = e.id
       ORDER BY p.is_delayed DESC, p.id DESC`
    )
    .all();
  res.json(rows);
});

app.post('/api/projects', (req, res) => {
  try {
    const { name, customer_id, designer_id, service_category, team_scope, stage, status, project_value, target_date } = req.body;
    if (!name || !customer_id) {
      return res.status(400).json({ error: 'Project name and customer are required.' });
    }
    const today = new Date().toISOString().slice(0, 10);
    const info = db
      .prepare(
        `INSERT INTO projects (name, customer_id, designer_id, service_category, team_scope, stage, status, project_value, cost_incurred, progress, start_date, target_date, is_delayed, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        name,
        Number(customer_id),
        Number(designer_id) || 1,
        service_category || 'Interior Design',
        team_scope || 'Design Studio A',
        stage || 'Concept & 2D',
        status || 'In Design',
        Number(project_value) || 500000,
        0,
        status === 'Completed' ? 100 : 15,
        today,
        target_date || today,
        status === 'Delayed' ? 1 : 0,
        today
      );
    res.status(201).json({ id: info.lastInsertRowid });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

app.patch('/api/projects/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { status, stage, progress, is_delayed, delay_reason } = req.body;
    const existing = db.prepare('SELECT * FROM projects WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    if (!existing) return res.status(404).json({ error: 'Project not found' });

    const nextStatus = status ?? existing.status;
    const nextProgress = progress !== undefined ? Number(progress) : nextStatus === 'Completed' ? 100 : existing.progress;
    const nextDelayed = is_delayed !== undefined ? Number(is_delayed) : nextStatus === 'Delayed' ? 1 : 0;

    db.prepare(
      `UPDATE projects SET status = ?, stage = ?, progress = ?, is_delayed = ?, delay_reason = ? WHERE id = ?`
    ).run(
      nextStatus,
      stage ?? existing.stage,
      nextProgress,
      nextDelayed,
      delay_reason !== undefined ? delay_reason : existing.delay_reason,
      id
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// --- Quotations CRUD ---
app.get('/api/quotations', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT q.*, c.name as customer_name
       FROM quotations q
       JOIN customers c ON q.customer_id = c.id
       ORDER BY q.created_at DESC, q.id DESC`
    )
    .all();
  res.json(rows);
});

app.post('/api/quotations', (req, res) => {
  try {
    const { customer_id, project_name, service_category, amount, margin_pct, valid_until } = req.body;
    if (!customer_id || !project_name) {
      return res.status(400).json({ error: 'Customer and project name are required.' });
    }
    const today = new Date().toISOString().slice(0, 10);
    const countRow = db.prepare('SELECT COUNT(*) as cnt FROM quotations').get() as { cnt: number };
    const quoteNumber = `QT-2026-${104 + countRow.cnt + 1}`;
    const info = db
      .prepare(
        `INSERT INTO quotations (quote_number, customer_id, project_name, service_category, amount, margin_pct, status, valid_until, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 'Awaiting Approval', ?, ?)`
      )
      .run(
        quoteNumber,
        Number(customer_id),
        project_name,
        service_category || 'Interior Design',
        Number(amount) || 500000,
        Number(margin_pct) || 30,
        valid_until || today,
        today
      );
    res.status(201).json({ id: info.lastInsertRowid, quote_number: quoteNumber });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

app.patch('/api/quotations/:id', (req, res) => {
  const { status } = req.body;
  db.prepare('UPDATE quotations SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ ok: true });
});

// --- Finance / Transactions CRUD ---
app.get('/api/transactions', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT t.*, p.name as project_name, c.name as customer_name
       FROM transactions t
       LEFT JOIN projects p ON t.project_id = p.id
       LEFT JOIN customers c ON t.customer_id = c.id
       ORDER BY t.due_date DESC, t.id DESC`
    )
    .all();
  res.json(rows);
});

app.post('/api/transactions', (req, res) => {
  try {
    const { type, category, project_id, customer_id, description, amount, status, due_date } = req.body;
    if (!description || !amount) {
      return res.status(400).json({ error: 'Description and amount are required.' });
    }
    const today = new Date().toISOString().slice(0, 10);
    const effectiveDue = due_date || today;
    const monthKey = effectiveDue.slice(0, 7);
    const effectiveStatus = status || 'Paid';
    const info = db
      .prepare(
        `INSERT INTO transactions (type, category, project_id, customer_id, description, amount, status, due_date, paid_date, month_key, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        type || 'revenue',
        category || 'Interior Design',
        project_id || null,
        customer_id || null,
        description,
        Number(amount),
        effectiveStatus,
        effectiveDue,
        effectiveStatus === 'Paid' ? today : null,
        monthKey,
        today
      );
    res.status(201).json({ id: info.lastInsertRowid });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

app.patch('/api/transactions/:id', (req, res) => {
  const { status } = req.body;
  const paidDate = status === 'Paid' ? new Date().toISOString().slice(0, 10) : null;
  db.prepare('UPDATE transactions SET status = ?, paid_date = ? WHERE id = ?').run(status, paidDate, req.params.id);
  res.json({ ok: true });
});

// --- Activities CRUD ---
app.get('/api/activities', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT a.*, e.name as assigned_name
       FROM activities a
       LEFT JOIN employees e ON a.assigned_to = e.id
       ORDER BY CASE WHEN a.status = 'Pending' THEN 0 ELSE 1 END, a.due_date ASC`
    )
    .all();
  res.json(rows);
});

app.post('/api/activities', (req, res) => {
  try {
    const { title, type, assigned_to, due_date, priority, notes } = req.body;
    if (!title) return res.status(400).json({ error: 'Activity title is required.' });
    const today = new Date().toISOString().slice(0, 10);
    const info = db
      .prepare(
        `INSERT INTO activities (title, type, entity_type, assigned_to, due_date, priority, status, notes, created_at)
         VALUES (?, ?, 'general', ?, ?, ?, 'Pending', ?, ?)`
      )
      .run(
        title,
        type || 'Follow-up',
        assigned_to || 1,
        due_date || today,
        priority || 'Medium',
        notes || '',
        today
      );
    res.status(201).json({ id: info.lastInsertRowid });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

app.patch('/api/activities/:id', (req, res) => {
  const { status } = req.body;
  db.prepare('UPDATE activities SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ ok: true });
});

// --- Employees, Marketing, Documents ---
app.get('/api/employees', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT e.*, (SELECT COUNT(*) FROM projects p WHERE p.designer_id = e.id AND p.status != 'Completed') as active_projects
       FROM employees e ORDER BY e.id ASC`
    )
    .all();
  res.json(rows);
});

app.get('/api/marketing', (_req, res) => {
  const rows = db.prepare('SELECT * FROM marketing_campaigns ORDER BY roi_pct DESC').all();
  res.json(rows);
});

app.get('/api/documents', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT d.*, p.name as project_name
       FROM documents d
       LEFT JOIN projects p ON d.project_id = p.id
       ORDER BY d.updated_at DESC`
    )
    .all();
  res.json(rows);
});

app.get('/api/reports/export', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT p.name, c.name as customer_name, p.service_category, p.status, p.project_value, p.cost_incurred, p.progress, p.target_date
       FROM projects p
       JOIN customers c ON p.customer_id = c.id
       ORDER BY p.id DESC`
    )
    .all() as Array<{
      name: string;
      customer_name: string;
      service_category: string;
      status: string;
      project_value: number;
      cost_incurred: number;
      progress: number;
      target_date: string;
    }>;

  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const headers = ['Project', 'Customer', 'Service', 'Status', 'Value', 'Cost', 'Progress', 'Target Date'];
  const csvLines = [
    headers.join(','),
    ...rows.map((p) =>
      [
        esc(p.name),
        esc(p.customer_name),
        esc(p.service_category),
        esc(p.status),
        p.project_value,
        p.cost_incurred,
        `${p.progress}%`,
        esc(p.target_date),
      ].join(',')
    ),
  ];

  const today = new Date().toISOString().slice(0, 10);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="biswaz-executive-report-${today}.csv"`);
  res.send(csvLines.join('\n'));
});

// --- Gemini AI Business Intelligence Endpoints ---
app.post('/api/ai/chat', async (req, res) => {
  try {
    const { question, history } = req.body as {
      question: string;
      history?: Array<{ role: 'user' | 'assistant'; text: string }>;
    };
    if (!question?.trim()) {
      return res.status(400).json({ error: 'Please enter a question for BISWAZ AI.' });
    }

    const ai = getGeminiClient();
    const dbSnapshot = buildDatabaseSnapshotForAI();
    const recentHistory = (history || [])
      .slice(-6)
      .map((m) => `${m.role === 'user' ? 'Executive' : 'BISWAZ AI'}: ${m.text}`)
      .join('\n');

    const prompt = `Live Database Snapshot (JSON):\n${dbSnapshot}\n\n${
      recentHistory ? `Recent Conversation:\n${recentHistory}\n\n` : ''
    }Executive Question: ${question}`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are BISWAZ AI, the executive business intelligence analyst for BISWAZ Interior & Home Plan ("Design Smart. Build Better."). Answer strictly using the verified live SQLite database snapshot provided in the prompt. Cite exact project names, client names, rupee values (use ₹ and Lakhs/Crores or exact figures), percentages, and concrete action steps. Keep answers crisp, executive, well-structured, and under 180 words unless detailed breakdown is requested. Never invent statistics not present in the database snapshot.',
      },
    });

    res.json({ answer: response.text || 'No response generated.' });
  } catch (err) {
    const message = (err as Error).message || 'AI request failed.';
    res.status(500).json({ error: message });
  }
});

app.get('/api/ai/daily-summary', async (_req, res) => {
  try {
    const ai = getGeminiClient();
    const dbSnapshot = buildDatabaseSnapshotForAI();

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Generate today's executive morning briefing for BISWAZ Interior & Home Plan based strictly on this database snapshot:\n${dbSnapshot}`,
      config: {
        systemInstruction:
          'Write a concise 3-sentence executive daily summary for BISWAZ Interior & Home Plan. Sentence 1: revenue & project momentum. Sentence 2: highest-performing service & top profit driver. Sentence 3: immediate priority risks (overdue invoices or delayed sites) with exact names and ₹ amounts. Never use markdown headers or filler.',
      },
    });

    res.json({ summary: response.text || '', source: 'gemini' });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

async function startServer() {
  const PORT = 3000;
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.resolve(process.cwd(), 'dist'));

  if (isProd) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BISWAZ AI Command Center listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
