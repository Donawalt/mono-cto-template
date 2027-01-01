import { randomUUID } from 'node:crypto';

export interface StoredProduct {
  id: string;
  name: string;
  description: string;
  priceCents: number;
  currency: string;
  stock: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductInput {
  name: string;
  description: string;
  priceCents: number;
  currency?: string;
  stock?: number;
}

export type ProductPatch = Partial<Omit<ProductInput, 'currency'>> & { currency?: string };

export interface ProductStore {
  create(input: ProductInput): Promise<StoredProduct>;
  findById(id: string): Promise<StoredProduct | null>;
  list(page: number, limit: number, search?: string): Promise<{ data: StoredProduct[]; total: number }>;
  update(id: string, patch: ProductPatch): Promise<StoredProduct | null>;
  remove(id: string): Promise<boolean>;
}

export interface StoredOrderItem {
  productId: string;
  name: string;
  quantity: number;
  unitPriceCents: number;
}

export interface StoredOrder {
  id: string;
  userId: string;
  items: StoredOrderItem[];
  totalCents: number;
  currency: string;
  status: 'pending' | 'paid' | 'failed';
  stripeSessionId: string | null;
  createdAt: Date;
}

export interface OrderInput {
  userId: string;
  items: StoredOrderItem[];
  totalCents: number;
  currency: string;
  status: StoredOrder['status'];
  stripeSessionId: string | null;
}

export interface OrderStore {
  create(input: OrderInput): Promise<StoredOrder>;
  findById(id: string): Promise<StoredOrder | null>;
  listByUser(userId: string): Promise<StoredOrder[]>;
}

export type CartStore = Map<string, Map<string, number>>;

export function createMemoryProductStore(seed: ProductInput[] = []): ProductStore {
  const products = new Map<string, StoredProduct>();
  for (const input of seed) {
    const now = new Date();
    const product: StoredProduct = {
      id: randomUUID(),
      currency: 'usd',
      stock: 0,
      ...input,
      createdAt: now,
      updatedAt: now,
    };
    products.set(product.id, product);
  }

  return {
    async create(input) {
      const now = new Date();
      const product: StoredProduct = {
        id: randomUUID(),
        currency: input.currency ?? 'usd',
        stock: input.stock ?? 0,
        ...input,
        createdAt: now,
        updatedAt: now,
      };
      products.set(product.id, product);
      return product;
    },
    async findById(id) {
      return products.get(id) ?? null;
    },
    async list(page, limit, search) {
      let all = [...products.values()].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
      if (search) {
        const term = search.toLowerCase();
        all = all.filter((p) => p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term));
      }
      return { data: all.slice((page - 1) * limit, page * limit), total: all.length };
    },
    async update(id, patch) {
      const product = products.get(id);
      if (!product) return null;
      const updated: StoredProduct = { ...product, ...patch, updatedAt: new Date() };
      products.set(id, updated);
      return updated;
    },
    async remove(id) {
      return products.delete(id);
    },
  };
}

export function createMemoryOrderStore(): OrderStore {
  const orders = new Map<string, StoredOrder>();

  return {
    async create(input) {
      const order: StoredOrder = { id: randomUUID(), createdAt: new Date(), ...input };
      orders.set(order.id, order);
      return order;
    },
    async findById(id) {
      return orders.get(id) ?? null;
    },
    async listByUser(userId) {
      return [...orders.values()].filter((o) => o.userId === userId);
    },
  };
}

export function createMemoryCartStore(): CartStore {
  return new Map();
}
