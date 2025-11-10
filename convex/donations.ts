import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Pricing constants
const TREE_PLANTING_COST = 100; // ₹100 per tree planted
const TREE_ADOPTION_COST_PER_YEAR = 50; // ₹50 per tree per year

export const calculateDonation = query({
  args: {
    treesPlanted: v.number(),
    treesAdopted: v.number(),
    adoptionDuration: v.number()
  },
  handler: async (ctx, args) => {
    const plantingCost = args.treesPlanted * TREE_PLANTING_COST;
    const adoptionCost = args.treesAdopted * args.adoptionDuration * TREE_ADOPTION_COST_PER_YEAR;
    const totalAmount = plantingCost + adoptionCost;
    
    return {
      plantingCost,
      adoptionCost,
      totalAmount,
      breakdown: {
        treesPlanted: args.treesPlanted,
        treesAdopted: args.treesAdopted,
        adoptionDuration: args.adoptionDuration,
        plantingRate: TREE_PLANTING_COST,
        adoptionRate: TREE_ADOPTION_COST_PER_YEAR
      }
    };
  }
});

export const createDonation = mutation({
  args: {
    donorName: v.string(),
    donorEmail: v.string(),
    donorPhone: v.optional(v.string()),
    treesPlanted: v.number(),
    treesAdopted: v.number(),
    adoptionDuration: v.number(),
    totalAmount: v.number(),
    paymentType: v.union(v.literal("full"), v.literal("yearly")),
    notes: v.optional(v.string())
  },
  handler: async (ctx, args) => {
    let yearlyInstallments = undefined;
    
    if (args.paymentType === "yearly" && args.adoptionDuration > 1) {
      const plantingCost = args.treesPlanted * TREE_PLANTING_COST;
      const yearlyAdoptionCost = args.treesAdopted * TREE_ADOPTION_COST_PER_YEAR;
      
      yearlyInstallments = [];
      for (let year = 1; year <= args.adoptionDuration; year++) {
        const amount = year === 1 ? plantingCost + yearlyAdoptionCost : yearlyAdoptionCost;
        yearlyInstallments.push({
          year,
          amount,
          paid: false
        });
      }
    }
    
    const donationId = await ctx.db.insert("donations", {
      donorName: args.donorName,
      donorEmail: args.donorEmail,
      donorPhone: args.donorPhone,
      treesPlanted: args.treesPlanted,
      treesAdopted: args.treesAdopted,
      adoptionDuration: args.adoptionDuration,
      totalAmount: args.totalAmount,
      paymentType: args.paymentType,
      paymentStatus: "pending",
      yearlyInstallments,
      notes: args.notes
    });
    
    return donationId;
  }
});

export const getDonationsByEmail = query({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("donations")
      .withIndex("by_email", (q) => q.eq("donorEmail", args.email))
      .order("desc")
      .collect();
  }
});

export const getAllDonations = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("donations")
      .order("desc")
      .take(50);
  }
});
