// Reference: Replit Auth blueprint and PostgreSQL database blueprint
import {
  users,
  categories,
  products,
  services,
  customers,
  sales,
  saleItems,
  inventoryAdjustments,
  type User,
  type UpsertUser,
  type Category,
  type InsertCategory,
  type Product,
  type InsertProduct,
  type Service,
  type InsertService,
  type Customer,
  type InsertCustomer,
  type Sale,
  type InsertSale,
  type SaleItem,
  type InsertSaleItem,
  type InsertInventoryAdjustment,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and, gte } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Category operations
  getCategories(): Promise<Category[]>;
  createCategory(category: InsertCategory): Promise<Category>;
  
  // Product operations
  getProducts(): Promise<Product[]>;
  getProduct(id: number): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: number, product: Partial<InsertProduct>): Promise<Product>;
  deleteProduct(id: number): Promise<void>;
  
  // Service operations
  getServices(): Promise<Service[]>;
  getService(id: number): Promise<Service | undefined>;
  createService(service: InsertService): Promise<Service>;
  updateService(id: number, service: Partial<InsertService>): Promise<Service>;
  deleteService(id: number): Promise<void>;
  
  // Customer operations
  getCustomers(): Promise<Customer[]>;
  getCustomer(id: number): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  updateCustomer(id: number, customer: Partial<InsertCustomer>): Promise<Customer>;
  deleteCustomer(id: number): Promise<void>;
  
  // Sales operations
  getSales(): Promise<Sale[]>;
  getSale(id: number): Promise<Sale | undefined>;
  createSale(sale: InsertSale): Promise<Sale>;
  createSaleItem(saleItem: InsertSaleItem): Promise<SaleItem>;
  getSaleItems(saleId: number): Promise<SaleItem[]>;
  
  // Inventory operations
  adjustInventory(adjustment: InsertInventoryAdjustment): Promise<void>;
  
  // Dashboard and reports
  getLowStockProducts(): Promise<Product[]>;
  getTodayStats(): Promise<any>;
  getRecentSales(limit: number): Promise<any[]>;
  getSalesReport(startDate: Date, endDate: Date): Promise<any>;
  getRevenueByDate(startDate: Date, endDate: Date): Promise<any[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Category operations
  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories).orderBy(categories.name);
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const [newCategory] = await db.insert(categories).values(category).returning();
    return newCategory;
  }

  // Product operations
  async getProducts(): Promise<Product[]> {
    return await db.select().from(products).orderBy(products.name);
  }

  async getProduct(id: number): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [newProduct] = await db.insert(products).values(product).returning();
    return newProduct;
  }

  async updateProduct(id: number, productData: Partial<InsertProduct>): Promise<Product> {
    const [updated] = await db
      .update(products)
      .set({ ...productData, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();
    return updated;
  }

  async deleteProduct(id: number): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  // Service operations
  async getServices(): Promise<Service[]> {
    return await db.select().from(services).orderBy(services.name);
  }

  async getService(id: number): Promise<Service | undefined> {
    const [service] = await db.select().from(services).where(eq(services.id, id));
    return service;
  }

  async createService(service: InsertService): Promise<Service> {
    const [newService] = await db.insert(services).values(service).returning();
    return newService;
  }

  async updateService(id: number, serviceData: Partial<InsertService>): Promise<Service> {
    const [updated] = await db
      .update(services)
      .set({ ...serviceData, updatedAt: new Date() })
      .where(eq(services.id, id))
      .returning();
    return updated;
  }

  async deleteService(id: number): Promise<void> {
    await db.delete(services).where(eq(services.id, id));
  }

  // Customer operations
  async getCustomers(): Promise<Customer[]> {
    return await db.select().from(customers).orderBy(customers.name);
  }

  async getCustomer(id: number): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.id, id));
    return customer;
  }

  async createCustomer(customer: InsertCustomer): Promise<Customer> {
    const [newCustomer] = await db.insert(customers).values(customer).returning();
    return newCustomer;
  }

  async updateCustomer(id: number, customerData: Partial<InsertCustomer>): Promise<Customer> {
    const [updated] = await db
      .update(customers)
      .set({ ...customerData, updatedAt: new Date() })
      .where(eq(customers.id, id))
      .returning();
    return updated;
  }

  async deleteCustomer(id: number): Promise<void> {
    await db.delete(customers).where(eq(customers.id, id));
  }

  // Sales operations
  async getSales(): Promise<Sale[]> {
    return await db.select().from(sales).orderBy(desc(sales.createdAt));
  }

  async getSale(id: number): Promise<Sale | undefined> {
    const [sale] = await db.select().from(sales).where(eq(sales.id, id));
    return sale;
  }

  async createSale(sale: InsertSale): Promise<Sale> {
    const [newSale] = await db.insert(sales).values(sale).returning();
    return newSale;
  }

  async createSaleItem(saleItem: InsertSaleItem): Promise<SaleItem> {
    const [newItem] = await db.insert(saleItems).values(saleItem).returning();
    return newItem;
  }

  async getSaleItems(saleId: number): Promise<SaleItem[]> {
    return await db.select().from(saleItems).where(eq(saleItems.saleId, saleId));
  }

  // Inventory operations
  async adjustInventory(adjustment: InsertInventoryAdjustment): Promise<void> {
    await db.transaction(async (tx) => {
      // Record the adjustment
      await tx.insert(inventoryAdjustments).values(adjustment);
      
      // Update product stock
      const [product] = await tx.select().from(products).where(eq(products.id, adjustment.productId));
      if (product) {
        await tx
          .update(products)
          .set({ stock: product.stock + adjustment.quantity, updatedAt: new Date() })
          .where(eq(products.id, adjustment.productId));
      }
    });
  }

  // Dashboard and reports
  async getLowStockProducts(): Promise<Product[]> {
    return await db
      .select()
      .from(products)
      .where(sql`${products.stock} <= COALESCE(${products.lowStockThreshold}, 10)`)
      .orderBy(products.stock);
  }

  async getTodayStats(): Promise<any> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todaySales = await db
      .select({
        count: sql<number>`count(*)::int`,
        total: sql<string>`COALESCE(sum(${sales.total})::text, '0.00')`,
        items: sql<number>`COALESCE(sum((SELECT sum(quantity) FROM ${saleItems} WHERE sale_id = ${sales.id}))::int, 0)`,
      })
      .from(sales)
      .where(gte(sales.createdAt, today));

    const lowStock = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(products)
      .where(sql`${products.stock} <= COALESCE(${products.lowStockThreshold}, 10)`);

    const customerCount = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(customers);

    const stats = todaySales[0] || { count: 0, total: "0.00", items: 0 };
    const avgOrder = stats.count > 0 ? (parseFloat(stats.total) / stats.count).toFixed(2) : "0.00";

    return {
      todayRevenue: stats.total,
      todayTransactions: stats.count,
      todayItemsSold: stats.items,
      lowStockCount: lowStock[0]?.count || 0,
      totalCustomers: customerCount[0]?.count || 0,
      averageOrderValue: avgOrder,
    };
  }

  async getRecentSales(limit: number): Promise<any[]> {
    const recentSales = await db
      .select({
        id: sales.id,
        transactionNumber: sales.transactionNumber,
        customerId: sales.customerId,
        total: sales.total,
        paymentMethod: sales.paymentMethod,
        createdAt: sales.createdAt,
        customerName: customers.name,
      })
      .from(sales)
      .leftJoin(customers, eq(sales.customerId, customers.id))
      .orderBy(desc(sales.createdAt))
      .limit(limit);

    // Get item counts for each sale
    const salesWithCounts = await Promise.all(
      recentSales.map(async (sale) => {
        const items = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(saleItems)
          .where(eq(saleItems.saleId, sale.id));
        return {
          ...sale,
          itemCount: items[0]?.count || 0,
        };
      })
    );

    return salesWithCounts;
  }

  async getSalesReport(startDate: Date, endDate: Date): Promise<any> {
    const salesData = await db
      .select({
        count: sql<number>`count(*)::int`,
        revenue: sql<string>`COALESCE(sum(${sales.total})::text, '0.00')`,
      })
      .from(sales)
      .where(and(gte(sales.createdAt, startDate), sql`${sales.createdAt} <= ${endDate}`));

    const topProducts = await db
      .select({
        productId: saleItems.productId,
        productName: saleItems.name,
        quantitySold: sql<number>`sum(${saleItems.quantity})::int`,
        revenue: sql<string>`sum(${saleItems.subtotal})::text`,
      })
      .from(saleItems)
      .innerJoin(sales, eq(saleItems.saleId, sales.id))
      .where(
        and(
          gte(sales.createdAt, startDate),
          sql`${sales.createdAt} <= ${endDate}`,
          sql`${saleItems.productId} IS NOT NULL`
        )
      )
      .groupBy(saleItems.productId, saleItems.name)
      .orderBy(desc(sql`sum(${saleItems.quantity})`))
      .limit(10);

    const stats = salesData[0] || { count: 0, revenue: "0.00" };
    const avgOrder = stats.count > 0 ? (parseFloat(stats.revenue) / stats.count).toFixed(2) : "0.00";

    return {
      totalRevenue: stats.revenue,
      totalSales: stats.count,
      averageOrderValue: avgOrder,
      topProducts,
    };
  }

  async getRevenueByDate(startDate: Date, endDate: Date): Promise<any[]> {
    return await db
      .select({
        date: sql<string>`DATE(${sales.createdAt})`,
        revenue: sql<string>`sum(${sales.total})::text`,
        salesCount: sql<number>`count(*)::int`,
      })
      .from(sales)
      .where(and(gte(sales.createdAt, startDate), sql`${sales.createdAt} <= ${endDate}`))
      .groupBy(sql`DATE(${sales.createdAt})`)
      .orderBy(sql`DATE(${sales.createdAt})`);
  }
}

export const storage = new DatabaseStorage();
