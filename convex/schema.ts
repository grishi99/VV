import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  donations: defineTable({
    donorName: v.string(),
    donorEmail: v.string(),
    donorPhone: v.optional(v.string()),
    treesPlanted: v.number(),
    treesAdopted: v.number(),
    adoptionDuration: v.number(), // in years
    totalAmount: v.number(),
    paymentType: v.union(v.literal("full"), v.literal("yearly")),
    paymentStatus: v.union(v.literal("pending"), v.literal("completed"), v.literal("partial")),
    yearlyInstallments: v.optional(v.array(v.object({
      year: v.number(),
      amount: v.number(),
      paid: v.boolean(),
      paidAt: v.optional(v.number())
    }))),
    notes: v.optional(v.string())
  }).index("by_email", ["donorEmail"])
    .index("by_status", ["paymentStatus"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
