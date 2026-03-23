export const ROLES = {
  MAKER: "MAKER",
  CHECKER: "CHECKER",
};

export const SIDEBAR_SECTIONS = [
  {
    title: "Maker View",
    roles: [ROLES.MAKER],
    items: [
      { label: "Dashboard", path: "/dashboard" },
      { label: "New Expense", path: "/new-expense" },
      { label: "My Expenses", path: "/my-expenses" },
      { label: "Upload Bill", path: "/upload-bill" },
    ],
  },
  {
    title: "Checker View",
    roles: [ROLES.CHECKER],
    items: [
      { label: "Dashboard", path: "/dashboard" },
      { label: "Allocate Advance", path: "/allocate-advance" },
      { label: "Pending Verification", path: "/pending-verification" },
      { label: "Pending Approval", path: "/pending-approval" },
      { label: "Active Advances", path: "/active-advances" },
      {
        label: "Final Bill Verification",
        path: "/final-bill-verification",
      },
      { label: "Reports", path: "/reports" },
    ],
  },
];

export const STATUS = {
  ACTIVE: "ACTIVE",
  PARTIALLY_USED: "PARTIALLY_USED",
  EXHAUSTED: "EXHAUSTED",
  CLOSED: "CLOSED",
  DRAFT: "DRAFT",
  SUBMITTED: "SUBMITTED",
  REVIEWED: "REVIEWED",
  APPROVED: "APPROVED",
  BILL_SUBMITTED: "BILL_SUBMITTED",
  REJECTED: "REJECTED",
};

export const EXPENSE_CATEGORIES = [
  "Stationery",
  "Travel",
  "Maintenance",
  "Utilities",
  "Office Supplies",
  "Administrative Expenses",
];

export const PAYMENT_MODES = ["Cash", "UPI", "Bank Transfer", "Card"];

export function formatCurrency(amount) {
  return `₹ ${Number(amount || 0).toLocaleString("en-IN")}`;
}
