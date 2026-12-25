---
title: "Connect your store and set rules"
description: "Five steps in your browser. Connect a store, add your costs, and write your rules in plain words."
---

After you start Commerce, a page opens on your own computer and takes you through five steps. When you have finished, the same page shows the orders and refunds that need your approval.

The page is part of `geometer-commerce start` and `geometer-commerce serve`, at `http://127.0.0.1:8081/console`. You need your own token to open it, and it loads nothing from other websites.

## The five steps {#five-step-merchant-setup-wizard}

### Step 1: Welcome

What Commerce does, and what it never does. It never holds your money, and it takes no share of a sale.

### Step 2: Terms

Read the terms, save or print them, type your name and accept. The version that you accepted goes into the signed record. If the terms change later, your refunds and your saved records keep working.

### Step 3: Choose your rules {#step-3-choose-mode-costs-margin-floors--terms}

- **How to start.** In **Shadow** mode Commerce only watches and shows what it would do. In **Live** mode it acts. You also choose your store and your currency.
- **Your costs.** Drop in a CSV file with one line for each item: `sku,unit_cost,min_margin`. Commerce works out the lowest price for each item.
- **Your return terms.** Give the address of your terms page. Commerce saves the text as it is today, so a later sale is checked against the terms of that day.
- **Your rules.** Write them as you would say them. A program without AI shows you the exact rule that it understood. Nothing is saved until you choose **Confirm & Lock**.

### Step 4: Connect {#step-4-connect-store-payments--ai-agents}

- **Your store.** Connect WooCommerce, Shopify, Medusa v2 or your own REST API, or start with the demo store. **Test & Sync** loads your products and finds the cost of each one.
- **Payments and AI.** Check your Stripe or Razorpay account, add the wallets that you trust, and connect Claude, Cursor or VS Code.

### Step 5: Finish {#step-5-finish-first-test-sale--signed-receipt}

Make a **First Test Sale**. It does not touch your real store or stock. You also see one sale refused, because it goes below your lowest price. Then open the signed record of the sale. Change from **Shadow** to **Live** when every check has passed.

## Orders that need your approval {#approvals-inbox}

An AI shopper sends a cart that is larger than your limit. Commerce takes no payment yet and puts the order in the **Approvals Inbox**. You see the total, and what is left after discounts and fees.

Choose **Approve Exact Cart** or **Reject**. Your approval counts once, and only for that cart. If the shopper changes the cart, it needs a new approval.
