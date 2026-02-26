import { db } from "./db";
import { eq } from "drizzle-orm";
import {
  users, customers, invoices, expenses,
  type User, type InsertUser,
  type Customer, type InsertCustomer,
  type Invoice, type InsertInvoice,
  type Expense, type InsertExpense,
  type UpdateCustomerRequest, type UpdateInvoiceRequest, type UpdateExpenseRequest
} from "@shared/schema";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Customers
  getCustomers(userId: number): Promise<Customer[]>;
  getCustomer(id: number, userId: number): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer & { userId: number }): Promise<Customer>;
  updateCustomer(id: number, userId: number, updates: UpdateCustomerRequest): Promise<Customer | undefined>;
  
  // Invoices
  getInvoices(userId: number): Promise<Invoice[]>;
  getInvoice(id: number, userId: number): Promise<Invoice | undefined>;
  createInvoice(invoice: InsertInvoice & { userId: number }): Promise<Invoice>;
  updateInvoice(id: number, userId: number, updates: UpdateInvoiceRequest): Promise<Invoice | undefined>;
  
  // Expenses
  getExpenses(userId: number): Promise<Expense[]>;
  getExpense(id: number, userId: number): Promise<Expense | undefined>;
  createExpense(expense: InsertExpense & { userId: number }): Promise<Expense>;
  updateExpense(id: number, userId: number, updates: UpdateExpenseRequest): Promise<Expense | undefined>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }
  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }
  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Customers
  async getCustomers(userId: number): Promise<Customer[]> {
    return await db.select().from(customers).where(eq(customers.userId, userId));
  }
  async getCustomer(id: number, userId: number): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.id, id));
    return customer?.userId === userId ? customer : undefined;
  }
  async createCustomer(customer: InsertCustomer & { userId: number }): Promise<Customer> {
    const [newCustomer] = await db.insert(customers).values(customer).returning();
    return newCustomer;
  }
  async updateCustomer(id: number, userId: number, updates: UpdateCustomerRequest): Promise<Customer | undefined> {
    const existing = await this.getCustomer(id, userId);
    if (!existing) return undefined;
    const [updated] = await db.update(customers).set(updates).where(eq(customers.id, id)).returning();
    return updated;
  }

  // Invoices
  async getInvoices(userId: number): Promise<Invoice[]> {
    return await db.select().from(invoices).where(eq(invoices.userId, userId));
  }
  async getInvoice(id: number, userId: number): Promise<Invoice | undefined> {
    const [invoice] = await db.select().from(invoices).where(eq(invoices.id, id));
    return invoice?.userId === userId ? invoice : undefined;
  }
  async createInvoice(invoice: InsertInvoice & { userId: number }): Promise<Invoice> {
    const [newInvoice] = await db.insert(invoices).values(invoice).returning();
    return newInvoice;
  }
  async updateInvoice(id: number, userId: number, updates: UpdateInvoiceRequest): Promise<Invoice | undefined> {
    const existing = await this.getInvoice(id, userId);
    if (!existing) return undefined;
    const [updated] = await db.update(invoices).set(updates).where(eq(invoices.id, id)).returning();
    return updated;
  }

  // Expenses
  async getExpenses(userId: number): Promise<Expense[]> {
    return await db.select().from(expenses).where(eq(expenses.userId, userId));
  }
  async getExpense(id: number, userId: number): Promise<Expense | undefined> {
    const [expense] = await db.select().from(expenses).where(eq(expenses.id, id));
    return expense?.userId === userId ? expense : undefined;
  }
  async createExpense(expense: InsertExpense & { userId: number }): Promise<Expense> {
    const [newExpense] = await db.insert(expenses).values(expense).returning();
    return newExpense;
  }
  async updateExpense(id: number, userId: number, updates: UpdateExpenseRequest): Promise<Expense | undefined> {
    const existing = await this.getExpense(id, userId);
    if (!existing) return undefined;
    const [updated] = await db.update(expenses).set(updates).where(eq(expenses.id, id)).returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
