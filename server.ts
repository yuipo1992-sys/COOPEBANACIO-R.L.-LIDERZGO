import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("survey.db");

// Initialize database and ensure all columns exist
db.exec(`
  CREATE TABLE IF NOT EXISTS responses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    leader_name TEXT NOT NULL,
    department TEXT NOT NULL,
    transformational REAL NOT NULL,
    transactional REAL NOT NULL,
    servant REAL NOT NULL,
    democratic REAL NOT NULL,
    authoritarian REAL NOT NULL,
    laissez_faire REAL NOT NULL,
    comments TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Simple migration to ensure columns exist (in case table was created with older schema)
const tableInfo = db.prepare("PRAGMA table_info(responses)").all() as any[];
const columnNames = tableInfo.map(c => c.name);
const requiredColumns = [
  { name: 'transformational', type: 'REAL' },
  { name: 'transactional', type: 'REAL' },
  { name: 'servant', type: 'REAL' },
  { name: 'democratic', type: 'REAL' },
  { name: 'authoritarian', type: 'REAL' },
  { name: 'laissez_faire', type: 'REAL' }
];

requiredColumns.forEach(col => {
  if (!columnNames.includes(col.name)) {
    try {
      db.exec(`ALTER TABLE responses ADD COLUMN ${col.name} ${col.type} DEFAULT 0`);
      console.log(`Added missing column: ${col.name}`);
    } catch (err) {
      console.error(`Error adding column ${col.name}:`, err);
    }
  }
});

// Fix for legacy columns if they exist
const legacyColumns = ['communication', 'empathy'];
legacyColumns.forEach(legacyCol => {
  if (columnNames.includes(legacyCol)) {
    try {
      db.exec(`ALTER TABLE responses DROP COLUMN ${legacyCol}`);
      console.log(`Dropped legacy column: ${legacyCol}`);
    } catch (err) {
      console.log(`Could not drop '${legacyCol}' column, likely SQLite version limitation. It will be handled in the INSERT.`);
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post("/api/survey", (req, res) => {
    const { leader_name, department, scores, comments } = req.body;
    
    if (!leader_name || !department || !scores) {
      return res.status(400).json({ error: "Faltan campos obligatorios" });
    }

    try {
      console.log("Saving survey for:", leader_name, "in", department);
      
      // Get current columns to handle legacy fields that might be NOT NULL
      const currentTableInfo = db.prepare("PRAGMA table_info(responses)").all() as any[];
      const currentColumns = currentTableInfo.map(c => c.name);
      
      const insertData: Record<string, any> = {
        leader_name,
        department,
        transformational: scores.transformational || 0,
        transactional: scores.transactional || 0,
        servant: scores.servant || 0,
        democratic: scores.democratic || 0,
        authoritarian: scores.authoritarian || 0,
        laissez_faire: scores.laissez_faire || 0,
        comments: comments || ""
      };

      // Ensure all NOT NULL columns have a value
      currentTableInfo.forEach(col => {
        if (col.notnull === 1 && !insertData.hasOwnProperty(col.name) && col.dflt_value === null && col.name !== 'id') {
          // If it's NOT NULL, has no default value, and we're not providing it, give it a default
          insertData[col.name] = col.type === 'REAL' || col.type === 'INTEGER' ? 0 : "";
          console.log(`Providing default value for NOT NULL column: ${col.name}`);
        }
      });

      const cols = Object.keys(insertData).filter(col => currentColumns.includes(col));
      const placeholders = cols.map(() => "?").join(", ");
      const values = cols.map(col => insertData[col]);

      const stmt = db.prepare(`
        INSERT INTO responses (${cols.join(", ")}) 
        VALUES (${placeholders})
      `);
      
      const result = stmt.run(...values);
      
      console.log("Survey saved successfully, id:", result.lastInsertRowid);
      res.json({ success: true });
    } catch (error) {
      console.error("Database error details:", error);
      res.status(500).json({ 
        error: "Error al guardar en la base de datos",
        message: error instanceof Error ? error.message : "Error desconocido"
      });
    }
  });

  app.get("/api/results", (req, res) => {
    try {
      const rows = db.prepare("SELECT * FROM responses ORDER BY created_at DESC").all();
      res.json(rows);
    } catch (error) {
      console.error("Fetch results error:", error);
      res.status(500).json({ error: "Error al obtener resultados" });
    }
  });

  app.get("/api/stats", (req, res) => {
    try {
      const stats = db.prepare(`
        SELECT 
          COALESCE(AVG(transformational), 0) as avg_transformational,
          COALESCE(AVG(transactional), 0) as avg_transactional,
          COALESCE(AVG(servant), 0) as avg_servant,
          COALESCE(AVG(democratic), 0) as avg_democratic,
          COALESCE(AVG(authoritarian), 0) as avg_authoritarian,
          COALESCE(AVG(laissez_faire), 0) as avg_laissez_faire,
          COUNT(*) as total_responses
        FROM responses
      `).get();
      res.json(stats);
    } catch (error) {
      console.error("Fetch stats error:", error);
      res.status(500).json({ error: "Error al obtener estadísticas" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
