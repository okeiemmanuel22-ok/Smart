import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import cookieParser from "cookie-parser";

const JWT_SECRET = process.env.SESSION_SECRET || "super_secret_jwt_key_12345";

// Middleware to extract user from JWT
function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies.token;
  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: number };
    // @ts-ignore
    req.userId = decoded.id;
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid token" });
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.use(cookieParser());

  // === AUTH ROUTES ===
  app.post(api.auth.register.path, async (req, res) => {
    try {
      const input = api.auth.register.input.parse(req.body);
      const existingUser = await storage.getUserByEmail(input.email);
      if (existingUser) {
        return res.status(400).json({ message: "Email already in use", field: "email" });
      }
      
      const hashedPassword = await bcrypt.hash(input.password, 10);
    const user = await storage.createUser({ email: input.email, password: hashedPassword });
    
    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
    res.cookie('token', token, { 
      httpOnly: true, 
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? 'none' : 'lax',
      path: '/'
    });
    res.status(201).json(user);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      res.status(500).json({ message: "Internal error" });
    }
  });

  app.post(api.auth.login.path, async (req, res) => {
    try {
      const input = api.auth.login.input.parse(req.body);
      const user = await storage.getUserByEmail(input.email);
      console.log(`Login attempt for: ${input.email}, user found: ${!!user}`);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      const valid = await bcrypt.compare(input.password, user.password);
      console.log(`Password valid: ${valid}`);
      if (!valid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
    res.cookie('token', token, { 
      httpOnly: true, 
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? 'none' : 'lax',
      path: '/'
    });
    res.json(user);
    } catch (err) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  app.post(api.auth.logout.path, (req, res) => {
    res.clearCookie('token');
    res.json({ message: "Logged out" });
  });

  app.get(api.auth.me.path, authMiddleware, async (req, res) => {
    // @ts-ignore
    const user = await storage.getUser(req.userId);
    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    res.json(user);
  });

  // === DASHBOARD ROUTES ===
  app.get(api.dashboard.stats.path, authMiddleware, async (req, res) => {
    // @ts-ignore
    const userId = req.userId;
    const invoices = await storage.getInvoices(userId);
    const expenses = await storage.getExpenses(userId);

    const totalSales = invoices.reduce((sum, inv) => sum + Number(inv.amount), 0);
    const totalExpenses = expenses.reduce((sum, exp) => sum + Number(exp.amount), 0);
    const profit = totalSales - totalExpenses;

    res.json({ totalSales, totalExpenses, profit });
  });

  // === CUSTOMERS ROUTES ===
  app.get(api.customers.list.path, authMiddleware, async (req, res) => {
    // @ts-ignore
    const customers = await storage.getCustomers(req.userId);
    res.json(customers);
  });

  app.get(api.customers.get.path, authMiddleware, async (req, res) => {
    // @ts-ignore
    const customer = await storage.getCustomer(Number(req.params.id), req.userId);
    if (!customer) return res.status(404).json({ message: "Customer not found" });
    res.json(customer);
  });

  app.post(api.customers.create.path, authMiddleware, async (req, res) => {
    try {
      const input = api.customers.create.input.parse(req.body);
      // @ts-ignore
      const customer = await storage.createCustomer({ ...input, userId: req.userId });
      res.status(201).json(customer);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
    }
  });

  app.put(api.customers.update.path, authMiddleware, async (req, res) => {
    try {
      const input = api.customers.update.input.parse(req.body);
      // @ts-ignore
      const customer = await storage.updateCustomer(Number(req.params.id), req.userId, input);
      if (!customer) return res.status(404).json({ message: "Customer not found" });
      res.json(customer);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
    }
  });

  // === INVOICES ROUTES ===
  app.get(api.invoices.list.path, authMiddleware, async (req, res) => {
    // @ts-ignore
    const invoices = await storage.getInvoices(req.userId);
    res.json(invoices);
  });

  app.post(api.invoices.create.path, authMiddleware, async (req, res) => {
    try {
      const input = api.invoices.create.input.parse(req.body);
      // @ts-ignore
      const invoice = await storage.createInvoice({ ...input, userId: req.userId });
      res.status(201).json(invoice);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
    }
  });

  app.put(api.invoices.update.path, authMiddleware, async (req, res) => {
    try {
      const input = api.invoices.update.input.parse(req.body);
      // @ts-ignore
      const invoice = await storage.updateInvoice(Number(req.params.id), req.userId, input);
      if (!invoice) return res.status(404).json({ message: "Invoice not found" });
      res.json(invoice);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
    }
  });

  // === EXPENSES ROUTES ===
  app.get(api.expenses.list.path, authMiddleware, async (req, res) => {
    // @ts-ignore
    const expenses = await storage.getExpenses(req.userId);
    res.json(expenses);
  });

  app.post(api.expenses.create.path, authMiddleware, async (req, res) => {
    try {
      const input = api.expenses.create.input.parse(req.body);
      // @ts-ignore
      const expense = await storage.createExpense({ ...input, userId: req.userId });
      res.status(201).json(expense);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
    }
  });

  app.put(api.expenses.update.path, authMiddleware, async (req, res) => {
    try {
      const input = api.expenses.update.input.parse(req.body);
      // @ts-ignore
      const expense = await storage.updateExpense(Number(req.params.id), req.userId, input);
      if (!expense) return res.status(404).json({ message: "Expense not found" });
      res.json(expense);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
    }
  });

  // Run seed script in background
  seedDatabase().catch(console.error);

  return httpServer;
}

async function seedDatabase() {
  const adminEmail = "admin@example.com";
  let user = await storage.getUserByEmail(adminEmail);
  if (!user) {
    const hashedPassword = await bcrypt.hash("password", 10);
    user = await storage.createUser({ email: adminEmail, password: hashedPassword });
    
    const customer = await storage.createCustomer({ userId: user.id, name: "Acme Corp", email: "contact@acmecorp.com", phone: "555-0199", address: "123 Business St", notes: "VIP Client" });
    const customer2 = await storage.createCustomer({ userId: user.id, name: "Globex", email: "info@globex.com", phone: "555-0200", address: "456 Enterprise Way", notes: "" });
    
    await storage.createInvoice({ userId: user.id, customerId: customer.id, amount: "1500.00", status: "paid", notes: "Q1 Retainer" });
    await storage.createInvoice({ userId: user.id, customerId: customer2.id, amount: "3500.00", status: "draft", notes: "Website redesign" });
    
    await storage.createExpense({ userId: user.id, amount: "200.00", category: "Software", description: "Replit subscription" });
    await storage.createExpense({ userId: user.id, amount: "50.00", category: "Office", description: "Printer paper" });
  }
}
