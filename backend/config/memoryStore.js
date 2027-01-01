const mongoose = require("mongoose");
const User = require("../models/User");
const Order = require("../models/Order");

const SAMPLE_ORDERS = [
  {
    customerName: "Aarav Sharma",
    product: "Wireless Noise-Cancelling Headphones",
    amount: 14500,
    status: "completed",
    createdAt: new Date("2026-10-12T10:15:00Z")
  },
  {
    customerName: "Priya Nair",
    product: "Ergonomic Mechanical Keyboard",
    amount: 9800,
    status: "completed",
    createdAt: new Date("2026-10-25T14:30:00Z")
  },
  {
    customerName: "Rohan Verma",
    product: "4K USB-C Monitor",
    amount: 32500,
    status: "completed",
    createdAt: new Date("2026-11-08T09:45:00Z")
  },
  {
    customerName: "Sneha Iyer",
    product: "Smart Fitness Watch",
    amount: 18900,
    status: "completed",
    createdAt: new Date("2026-11-19T16:20:00Z")
  },
  {
    customerName: "Aarav Sharma",
    product: "Portable SSD 2TB",
    amount: 16200,
    status: "completed",
    createdAt: new Date("2026-12-03T11:05:00Z")
  },
  {
    customerName: "Vikram Patel",
    product: "Standing Desk Converter",
    amount: 21400,
    status: "completed",
    createdAt: new Date("2026-12-18T13:50:00Z")
  },
  {
    customerName: "Priya Nair",
    product: "USB-C Docking Station",
    amount: 8400,
    status: "pending",
    createdAt: new Date("2026-12-27T08:10:00Z")
  },
  {
    customerName: "Sneha Iyer",
    product: "Laptop Cooling Stand",
    amount: 3500,
    status: "completed",
    createdAt: new Date("2026-12-30T17:40:00Z")
  }
];

function createOrderDoc(data) {
  if (!data || !data.customerName || !data.product || data.amount === undefined || data.amount === null) {
    throw new Error("Order requires customerName, product, and amount");
  }
  const amount = Number(data.amount);
  if (Number.isNaN(amount)) {
    throw new Error("Order amount must be a number");
  }
  return {
    _id: new mongoose.Types.ObjectId().toString(),
    userId: data.userId || undefined,
    customerName: String(data.customerName),
    product: String(data.product),
    amount,
    status: data.status || "pending",
    createdAt: data.createdAt ? new Date(data.createdAt) : new Date()
  };
}

function createFindQuery(items) {
  let result = [...items];
  const query = {
    sort(sortSpec = {}) {
      if (sortSpec.createdAt) {
        const dir = sortSpec.createdAt < 0 ? -1 : 1;
        result.sort((a, b) => dir * (new Date(a.createdAt) - new Date(b.createdAt)));
      }
      return query;
    },
    limit(n) {
      result = result.slice(0, n);
      return query;
    },
    then(resolve, reject) {
      return Promise.resolve(result).then(resolve, reject);
    }
  };
  return query;
}

function runOrderAggregation(orders, pipeline) {
  const hasMatchStatus = pipeline.find((s) => s.$match && s.$match.status);
  const hasMonthGroup = pipeline.find((s) => s.$group && s.$group._id && s.$group._id.$month);
  const hasCustomerGroup = pipeline.find((s) => s.$group && s.$group._id === "$customerName");

  if (hasMatchStatus) {
    const targetStatus = hasMatchStatus.$match.status;
    const total = orders
      .filter((o) => o.status === targetStatus)
      .reduce((sum, o) => sum + (o.amount || 0), 0);
    return total > 0 ? [{ _id: null, total }] : [];
  }

  if (hasMonthGroup) {
    const byMonth = new Map();
    for (const order of orders) {
      if (!(order.createdAt instanceof Date) || Number.isNaN(order.createdAt.getTime())) continue;
      const month = order.createdAt.getUTCMonth() + 1;
      byMonth.set(month, (byMonth.get(month) || 0) + (order.amount || 0));
    }
    return [...byMonth.entries()]
      .map(([month, total]) => ({ _id: month, total }))
      .sort((a, b) => a._id - b._id);
  }

  if (hasCustomerGroup) {
    const byCustomer = new Map();
    for (const order of orders) {
      const key = order.customerName || "Unknown";
      const prev = byCustomer.get(key) || { _id: key, total: 0, orders: 0 };
      prev.total += order.amount || 0;
      prev.orders += 1;
      byCustomer.set(key, prev);
    }
    return [...byCustomer.values()]
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
  }

  return [];
}

function enableInMemoryStore() {
  const users = [];
  const orders = SAMPLE_ORDERS.map(createOrderDoc);

  User.findOne = async (query) => {
    if (query && query.email instanceof RegExp) {
      return users.find((u) => query.email.test(u.email)) || null;
    }
    return users.find((u) => u.email === query?.email) || null;
  };

  User.create = async (doc) => {
    const created = {
      _id: new mongoose.Types.ObjectId().toString(),
      email: doc.email,
      password: doc.password,
      role: doc.role || "user"
    };
    users.push(created);
    return created;
  };

  Order.create = async (doc) => {
    const created = createOrderDoc(doc);
    orders.push(created);
    return created;
  };

  Order.insertMany = async (docs) => {
    const created = docs.map(createOrderDoc);
    orders.push(...created);
    return created;
  };

  Order.find = () => createFindQuery(orders);
  Order.countDocuments = async () => orders.length;
  Order.aggregate = async (pipeline = []) => runOrderAggregation(orders, pipeline);
}

module.exports = { enableInMemoryStore };
