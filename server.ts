import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("desal_sales.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    contact_person TEXT,
    phone TEXT,
    email TEXT,
    city TEXT,
    country TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category TEXT NOT NULL,
    model TEXT NOT NULL,
    cost_price REAL NOT NULL,
    selling_price REAL NOT NULL,
    stock INTEGER DEFAULT 0,
    specifications TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS quotations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER NOT NULL,
    status TEXT DEFAULT 'Draft',
    total_amount REAL DEFAULT 0,
    total_profit REAL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers (id)
  );

  CREATE TABLE IF NOT EXISTS quotation_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quotation_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price REAL NOT NULL,
    unit_cost REAL NOT NULL,
    subtotal REAL NOT NULL,
    profit REAL NOT NULL,
    FOREIGN KEY (quotation_id) REFERENCES quotations (id),
    FOREIGN KEY (product_id) REFERENCES products (id)
  );
`);

// Seed data if empty
const customerCount = db.prepare("SELECT COUNT(*) as count FROM customers").get() as { count: number };
if (customerCount.count === 0) {
  const insertCustomer = db.prepare("INSERT INTO customers (name, contact_person, phone, email, city, country) VALUES (?, ?, ?, ?, ?, ?)");
  insertCustomer.run("Red Sea Desalination Co.", "Ahmed Hassan", "+966 50 123 4567", "ahmed@redsea-desal.com", "Jeddah", "Saudi Arabia");
  insertCustomer.run("Gulf Water Solutions", "Sarah Miller", "+971 4 555 0199", "s.miller@gulfwater.ae", "Dubai", "UAE");
  insertCustomer.run("Nile Pure Systems", "Mohamed Ali", "+20 100 987 6543", "m.ali@nilepure.eg", "Cairo", "Egypt");

  const insertProduct = db.prepare("INSERT INTO products (category, model, cost_price, selling_price, stock, specifications) VALUES (?, ?, ?, ?, ?, ?)");
  insertProduct.run("RO Membrane", "FilmTec BW30-400", 450, 650, 50, "High rejection brackish water membrane, 400 sq.ft");
  insertProduct.run("RO Membrane", "Toray TM720D-400", 420, 600, 30, "Low energy brackish water membrane");
  insertProduct.run("High Pressure Pump", "Grundfos BM 17-60", 2500, 3800, 12, "Multi-stage centrifugal pump, 15kW");
  insertProduct.run("Pressure Vessel", "Codeline 80S30-4", 800, 1200, 25, "8-inch, 300 psi, 4-element vessel");
  insertProduct.run("Cartridge Filter", "Spun PP 5 Micron 20\"", 2, 5, 500, "Polypropylene sediment filter");
}

const app = express();
app.use(express.json());

// API Routes

// Customers
app.get("/api/customers", (req, res) => {
  const customers = db.prepare("SELECT * FROM customers ORDER BY created_at DESC").all();
  res.json(customers);
});

app.post("/api/customers", (req, res) => {
  const { name, contact_person, phone, email, city, country } = req.body;
  const result = db.prepare("INSERT INTO customers (name, contact_person, phone, email, city, country) VALUES (?, ?, ?, ?, ?, ?)")
    .run(name, contact_person, phone, email, city, country);
  res.json({ id: result.lastInsertRowid });
});

app.put("/api/customers/:id", (req, res) => {
  const { name, contact_person, phone, email, city, country } = req.body;
  db.prepare("UPDATE customers SET name = ?, contact_person = ?, phone = ?, email = ?, city = ?, country = ? WHERE id = ?")
    .run(name, contact_person, phone, email, city, country, req.params.id);
  res.json({ success: true });
});

app.delete("/api/customers/:id", (req, res) => {
  db.prepare("DELETE FROM customers WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

// Products
app.get("/api/products", (req, res) => {
  const products = db.prepare("SELECT * FROM products ORDER BY category, model").all();
  res.json(products);
});

app.post("/api/products", (req, res) => {
  const { category, model, cost_price, selling_price, stock, specifications } = req.body;
  const result = db.prepare("INSERT INTO products (category, model, cost_price, selling_price, stock, specifications) VALUES (?, ?, ?, ?, ?, ?)")
    .run(category, model, cost_price, selling_price, stock || 0, specifications);
  res.json({ id: result.lastInsertRowid });
});

app.put("/api/products/:id", (req, res) => {
  const { category, model, cost_price, selling_price, stock, specifications } = req.body;
  db.prepare("UPDATE products SET category = ?, model = ?, cost_price = ?, selling_price = ?, stock = ?, specifications = ? WHERE id = ?")
    .run(category, model, cost_price, selling_price, stock || 0, specifications, req.params.id);
  res.json({ success: true });
});

app.delete("/api/products/:id", (req, res) => {
  db.prepare("DELETE FROM products WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

// Quotations
app.get("/api/quotations", (req, res) => {
  const quotations = db.prepare(`
    SELECT q.*, c.name as customer_name 
    FROM quotations q 
    JOIN customers c ON q.customer_id = c.id 
    ORDER BY q.created_at DESC
  `).all();
  res.json(quotations);
});

app.get("/api/quotations/:id", (req, res) => {
  const quotation = db.prepare(`
    SELECT q.*, c.name as customer_name, c.email as customer_email, c.phone as customer_phone, c.city as customer_city, c.country as customer_country
    FROM quotations q 
    JOIN customers c ON q.customer_id = c.id 
    WHERE q.id = ?
  `).get(req.params.id);

  if (!quotation) return res.status(404).json({ error: "Quotation not found" });

  const items = db.prepare(`
    SELECT qi.*, p.model as product_model, p.category as product_category
    FROM quotation_items qi
    JOIN products p ON qi.product_id = p.id
    WHERE qi.quotation_id = ?
  `).all(req.params.id);

  res.json({ ...quotation, items });
});

app.post("/api/quotations", (req, res) => {
  const { customer_id, items } = req.body;
  
  const transaction = db.transaction(() => {
    let total_amount = 0;
    let total_profit = 0;

    const quotationResult = db.prepare("INSERT INTO quotations (customer_id, status) VALUES (?, 'Draft')").run(customer_id);
    const quotationId = quotationResult.lastInsertRowid;

    const insertItem = db.prepare(`
      INSERT INTO quotation_items (quotation_id, product_id, quantity, unit_price, unit_cost, subtotal, profit)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    for (const item of items) {
      const product = db.prepare("SELECT cost_price, selling_price FROM products WHERE id = ?").get(item.product_id) as any;
      const subtotal = item.quantity * product.selling_price;
      const profit = item.quantity * (product.selling_price - product.cost_price);
      
      insertItem.run(quotationId, item.product_id, item.quantity, product.selling_price, product.cost_price, subtotal, profit);
      
      total_amount += subtotal;
      total_profit += profit;
    }

    db.prepare("UPDATE quotations SET total_amount = ?, total_profit = ? WHERE id = ?")
      .run(total_amount, total_profit, quotationId);

    return quotationId;
  });

  const id = transaction();
  res.json({ id });
});

app.patch("/api/quotations/:id/status", (req, res) => {
  const { status } = req.body;
  db.prepare("UPDATE quotations SET status = ? WHERE id = ?").run(status, req.params.id);
  res.json({ success: true });
});

// Dashboard Stats
app.get("/api/stats", (req, res) => {
  const totalSales = db.prepare("SELECT SUM(total_amount) as total FROM quotations WHERE status = 'Approved'").get() as any;
  const totalQuotations = db.prepare("SELECT COUNT(*) as count FROM quotations").get() as any;
  
  const topCustomers = db.prepare(`
    SELECT c.name, SUM(q.total_amount) as total
    FROM quotations q
    JOIN customers c ON q.customer_id = c.id
    WHERE q.status = 'Approved'
    GROUP BY c.id
    ORDER BY total DESC
    LIMIT 5
  `).all();

  const topProducts = db.prepare(`
    SELECT p.model, SUM(qi.quantity) as total_qty
    FROM quotation_items qi
    JOIN products p ON qi.product_id = p.id
    JOIN quotations q ON qi.quotation_id = q.id
    WHERE q.status = 'Approved'
    GROUP BY p.id
    ORDER BY total_qty DESC
    LIMIT 5
  `).all();

  const salesByMonth = db.prepare(`
    SELECT strftime('%Y-%m', created_at) as month, SUM(total_amount) as total
    FROM quotations
    WHERE status = 'Approved'
    GROUP BY month
    ORDER BY month ASC
    LIMIT 12
  `).all();

  res.json({
    totalSales: totalSales.total || 0,
    totalQuotations: totalQuotations.count || 0,
    topCustomers,
    topProducts,
    salesByMonth
  });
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

const PORT = 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
