import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { listAdvances } from "../api/advanceApi";
import { listCheckerOptionsApi } from "../api/authApi";
import ContentCard from "../components/ContentCard";
import Layout from "../components/Layout";
import PageHero from "../components/PageHero";
import { createExpense } from "../api/expenseApi";
import { amountToWords } from "../utils/amountToWords";
import {
  EXPENSE_CATEGORIES,
  PAYMENT_MODES,
  ROLES,
  formatCurrency,
} from "../utils/constants";
import { emitDashboardRefresh } from "../utils/realtime";
import { useAuth } from "../utils/session";

function FormField({ label, children, required = false }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        {label}
        {required ? <span className="ml-1 text-red-500">*</span> : null}
      </label>
      {children}
    </div>
  );
}

function Input({ type = "text", placeholder = "", value, onChange, ...props }) {
  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      {...props}
      className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500"
    />
  );
}

function Select({ children, value, onChange }) {
  return (
    <select
      value={value}
      onChange={onChange}
      className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500"
    >
      {children}
    </select>
  );
}

function ReadOnlyField({ value, placeholder = "-" }) {
  return (
    <div className="min-h-[50px] w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-800">
      {value || <span className="text-slate-400">{placeholder}</span>}
    </div>
  );
}

function Textarea({ rows = 4, placeholder = "", value, onChange }) {
  return (
    <textarea
      rows={rows}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500"
    />
  );
}

function Section({ title, subtitle, children }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="border-b border-slate-200 px-6 py-4">
        <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
        {subtitle ? <p className="mt-1 text-sm text-slate-500">{subtitle}</p> : null}
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

function BalanceCard({ title, value }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
      <p className="text-xs font-medium text-slate-500">{title}</p>
      <p className="mt-2 text-lg font-semibold text-slate-800">{value}</p>
    </div>
  );
}

function ExpensePreviewCard({
  advance,
  amount,
  reviewedBy,
  approvedBy,
  sameCheckerSelected,
}) {
  const advanceTotal = Number(advance?.total_amount || 0);
  const advanceSpent = Number(advance?.spent_amount || 0);
  const spentAmount = advance ? advanceSpent + Number(amount || 0) : 0;
  const remainingBalance = advance ? Math.max(advanceTotal - spentAmount, 0) : 0;

  return (
    <div className="rounded-xl border border-dashed border-blue-300 bg-blue-50 p-5">
      <h4 className="text-sm font-semibold text-slate-800">Expense Preview</h4>
      <p className="mt-2 text-sm text-slate-600">
        Maker spends from the selected advance balance, then uploads the bill after checker approval.
      </p>
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
        <BalanceCard
          title="Allocated Amount"
          value={advance ? formatCurrency(advance.total_amount) : "Select advance"}
        />
        <BalanceCard
          title="Spent After This Entry"
          value={advance ? formatCurrency(spentAmount) : "-"}
        />
        <BalanceCard
          title="Remaining Balance"
          value={advance ? formatCurrency(remainingBalance) : "-"}
        />
      </div>
      <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Reviewed By</p>
          <p className="mt-2 text-sm font-semibold text-slate-800">
            {reviewedBy?.full_name || reviewedBy?.username || "Not selected"}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Approved By</p>
          <p className="mt-2 text-sm font-semibold text-slate-800">
            {approvedBy?.full_name || approvedBy?.username || "Not selected"}
          </p>
        </div>
      </div>
      {sameCheckerSelected ? (
        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="text-sm font-medium text-amber-700">
            Same checker selected for review and approval.
          </p>
          <p className="mt-1 text-xs text-amber-600">This is allowed only if needed.</p>
        </div>
      ) : null}
    </div>
  );
}

function formatDateValue(value) {
  return value.toISOString().slice(0, 10);
}

function getExpenseDateRange() {
  const today = new Date();
  const minDate = new Date(today);
  const maxDate = new Date(today);
  minDate.setDate(today.getDate() - 2);
  maxDate.setDate(today.getDate() + 7);

  return {
    defaultDate: formatDateValue(today),
    minDate: formatDateValue(minDate),
    maxDate: formatDateValue(maxDate),
  };
}

function PaymentModeOption({ label, active = false, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-[50px] items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition ${
        active
          ? "border-blue-500 bg-blue-50 text-blue-700"
          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
      }`}
    >
      <span
        className={`flex h-4 w-4 items-center justify-center rounded-sm border ${
          active ? "border-blue-500 bg-blue-500" : "border-slate-400 bg-white"
        }`}
      >
        {active ? <span className="h-2 w-2 rounded-[2px] bg-white" /> : null}
      </span>
      <span className="font-medium">{label}</span>
    </button>
  );
}

function stripTransactionReference(text = "") {
  return text.replace(/\s*-\s*UTR ID:\s*[^-]+$/i, "").replace(/\s*UTR ID:\s*[^-]+$/i, "").trim();
}

function buildRemarks(baseRemarks, paymentMode, transactionReference) {
  const cleanRemarks = stripTransactionReference(baseRemarks);
  const cleanReference = String(transactionReference || "").trim();

  if (paymentMode !== "UPI" || !cleanReference) {
    return cleanRemarks;
  }

  return cleanRemarks ? `${cleanRemarks} - UTR ID: ${cleanReference}` : `UTR ID: ${cleanReference}`;
}

export default function NewExpensePage() {
  const navigate = useNavigate();
  const { role, user, extractErrorMessage } = useAuth();
  const { defaultDate, minDate, maxDate } = useMemo(() => getExpenseDateRange(), []);

  const [advances, setAdvances] = useState([]);
  const [checkerUsers, setCheckerUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    advanceId: "",
    payableTo: "",
    expenseDate: defaultDate,
    amount: "",
    amountInWords: "",
    category: "",
    purpose: "",
    paymentMode: "",
    transactionReference: "",
    remarks: "",
    reviewedBy: "",
    approvedBy: "",
  });

  useEffect(() => {
    async function loadFormOptions() {
      try {
        setLoading(true);
        const [advanceList, checkers] = await Promise.all([
          listAdvances(),
          listCheckerOptionsApi(),
        ]);
        const availableAdvances = advanceList.filter((item) => Number(item.balance_amount) > 0);
        setAdvances(availableAdvances);
        setCheckerUsers(checkers);
        setFormData((prev) => ({
          ...prev,
          advanceId: prev.advanceId || String(availableAdvances[0]?.id || ""),
          reviewedBy: prev.reviewedBy || String(checkers[0]?.id || ""),
          approvedBy: prev.approvedBy || String(checkers[1]?.id || checkers[0]?.id || ""),
        }));
      } catch (apiError) {
        setError(extractErrorMessage(apiError, "Unable to load expense form data."));
      } finally {
        setLoading(false);
      }
    }

    loadFormOptions();
  }, [extractErrorMessage]);

  const selectedAdvance = useMemo(
    () => advances.find((item) => String(item.id) === String(formData.advanceId)),
    [advances, formData.advanceId]
  );
  const reviewedByUser = useMemo(
    () => checkerUsers.find((item) => String(item.id) === String(formData.reviewedBy)),
    [checkerUsers, formData.reviewedBy]
  );
  const approvedByUser = useMemo(
    () => checkerUsers.find((item) => String(item.id) === String(formData.approvedBy)),
    [checkerUsers, formData.approvedBy]
  );
  const sameCheckerSelected = useMemo(
    () => formData.reviewedBy && formData.approvedBy && formData.reviewedBy === formData.approvedBy,
    [formData.approvedBy, formData.reviewedBy]
  );
  const computedRemarks = useMemo(
    () => buildRemarks(formData.remarks, formData.paymentMode, formData.transactionReference),
    [formData.paymentMode, formData.remarks, formData.transactionReference]
  );

  const preparedByName = user?.full_name || user?.username || "Current maker";
  const receivedByName = formData.payableTo?.trim();
  const isCashPayment = formData.paymentMode === "Cash";
  const isUpiPayment = formData.paymentMode === "UPI";
  const isOtherPayment = Boolean(formData.paymentMode) && !isCashPayment && !isUpiPayment;

  const handleChange = (field) => (event) => {
    const nextValue = event.target.value;
    setFormData((prev) => ({
      ...prev,
      [field]: field === "remarks" ? stripTransactionReference(nextValue) : nextValue,
      ...(field === "amount" ? { amountInWords: amountToWords(nextValue) } : {}),
      ...(field === "paymentMode" && nextValue !== "UPI" ? { transactionReference: "" } : {}),
    }));
  };

  const handleReset = () => {
    setFormData({
      advanceId: String(advances[0]?.id || ""),
      payableTo: "",
      expenseDate: defaultDate,
      amount: "",
      amountInWords: "",
      category: "",
      purpose: "",
      paymentMode: "",
      transactionReference: "",
      remarks: "",
      reviewedBy: String(checkerUsers[0]?.id || ""),
      approvedBy: String(checkerUsers[1]?.id || checkerUsers[0]?.id || ""),
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (role !== ROLES.MAKER) {
      setError("Only maker users can create expenses.");
      return;
    }

    if (!formData.advanceId) {
      setError("Please select an active advance.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      const created = await createExpense({
        advance: Number(formData.advanceId),
        payable_to: formData.payableTo,
        expense_date: formData.expenseDate,
        amount: formData.amount,
        amount_in_words: formData.amountInWords,
        category: formData.category,
        purpose: formData.purpose,
        payment_mode: formData.paymentMode,
        transaction_reference: formData.transactionReference,
        remarks: computedRemarks,
        reviewed_by: Number(formData.reviewedBy),
        approved_by: Number(formData.approvedBy),
      });

      emitDashboardRefresh({ source: "expense-created", expenseId: created.id });
      navigate(`/expenses/${created.id}`, {
        state: {
          successMessage: `Expense ${created.reference} created as draft. Submit it from the details page when ready.`,
        },
      });
    } catch (apiError) {
      setError(extractErrorMessage(apiError, "Unable to create expense."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <PageHero
          title="New Expense"
          subtitle="Create a new expense from an existing advance balance. The entry is saved as a draft first, then submitted for checker review."
        />

        <form className="space-y-6" onSubmit={handleSubmit}>
          {error ? (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          ) : null}

          {!loading && !advances.length ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
              No active advance is available for this maker right now.
            </div>
          ) : null}

          {!loading && advances.length > 0 && !checkerUsers.length ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
              No active checker users are available right now. Register or activate at least one checker account.
            </div>
          ) : null}

          <Section
            title="Advance Balance Summary"
            subtitle="Create the expense from an existing advance and keep the balance visible before submission."
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <BalanceCard title="Total Advance" value={selectedAdvance ? formatCurrency(selectedAdvance.total_amount) : "-"} />
              <BalanceCard title="Total Spent" value={selectedAdvance ? formatCurrency(selectedAdvance.spent_amount) : "-"} />
              <BalanceCard title="Remaining Balance" value={selectedAdvance ? formatCurrency(selectedAdvance.balance_amount) : "-"} />
            </div>
          </Section>

          <Section
            title="Expense Voucher"
            subtitle="Voucher-style maker entry aligned to the shared image while preserving the existing expense flow."
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <FormField label="Linked Advance" required>
                <Select value={formData.advanceId} onChange={handleChange("advanceId")}>
                  <option value="">{loading ? "Loading advances..." : "Select active advance"}</option>
                  {advances.map((advance) => (
                    <option key={advance.id} value={advance.id}>
                      {advance.reference} - {advance.maker_details?.full_name} ({formatCurrency(advance.balance_amount)} balance)
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField label="PAYABLE TO" required>
                <Input placeholder="Enter vendor, employee, or beneficiary" value={formData.payableTo} onChange={handleChange("payableTo")} />
              </FormField>

              <FormField label="Date" required>
                <Input type="date" min={minDate} max={maxDate} value={formData.expenseDate} onChange={handleChange("expenseDate")} />
              </FormField>

              <FormField label="AMOUNT IN Rs." required>
                <Input type="number" min="0.01" step="0.01" placeholder="Enter expense amount" value={formData.amount} onChange={handleChange("amount")} />
              </FormField>

              <FormField label="Amount In Words">
                <Input value={formData.amountInWords} readOnly placeholder="Auto-generated from amount" />
              </FormField>

              <FormField label="Expenses account" required>
                <Select value={formData.category} onChange={handleChange("category")}>
                  <option value="">Select category</option>
                  {EXPENSE_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </Select>
              </FormField>

              <div className="md:col-span-2">
                <FormField label="Mode of Payment" required>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    <PaymentModeOption
                      label="CASH"
                      active={isCashPayment}
                      onClick={() => setFormData((prev) => ({ ...prev, paymentMode: "Cash", transactionReference: "" }))}
                    />
                    <PaymentModeOption
                      label="PhonePe / GPay"
                      active={isUpiPayment}
                      onClick={() => setFormData((prev) => ({ ...prev, paymentMode: "UPI" }))}
                    />
                    <PaymentModeOption
                      label="Others"
                      active={isOtherPayment}
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          paymentMode:
                            prev.paymentMode && prev.paymentMode !== "Cash" && prev.paymentMode !== "UPI"
                              ? prev.paymentMode
                              : "Bank Transfer",
                          transactionReference: "",
                        }))
                      }
                    />
                  </div>
                </FormField>
              </div>

              {isOtherPayment ? (
                <FormField label="Other payment type" required>
                  <Select value={formData.paymentMode} onChange={handleChange("paymentMode")}>
                    {PAYMENT_MODES.filter((mode) => mode !== "Cash" && mode !== "UPI").map((mode) => (
                      <option key={mode} value={mode}>
                        {mode}
                      </option>
                    ))}
                  </Select>
                </FormField>
              ) : null}

              {isUpiPayment ? (
                <FormField label="Transaction / UTR ID" required>
                  <Input placeholder="Enter UTR / TR ID" value={formData.transactionReference} onChange={handleChange("transactionReference")} />
                </FormField>
              ) : null}

              <div className="md:col-span-2">
                <FormField label="Details and Purpose of expenditure" required>
                  <Textarea rows={4} placeholder="Describe why this advance balance was used" value={formData.purpose} onChange={handleChange("purpose")} />
                </FormField>
              </div>

              <FormField label="Prepared by">
                <ReadOnlyField value={preparedByName} />
              </FormField>

              <FormField label="Reviewed by">
                <Select value={formData.reviewedBy} onChange={handleChange("reviewedBy")}>
                  <option value="">Select checker</option>
                  {checkerUsers.map((checkerUser) => (
                    <option key={checkerUser.id} value={checkerUser.id}>
                      {checkerUser.full_name || checkerUser.username}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField label="Approved by">
                <Select value={formData.approvedBy} onChange={handleChange("approvedBy")}>
                  <option value="">Select checker</option>
                  {checkerUsers.map((checkerUser) => (
                    <option key={checkerUser.id} value={checkerUser.id}>
                      {checkerUser.full_name || checkerUser.username}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField label="Received by">
                <ReadOnlyField value={receivedByName} placeholder="Auto-filled from Payable To" />
              </FormField>

              <div className="md:col-span-2">
                <FormField label="Remarks">
                  <Input placeholder="Any transactions ID / number / UTR details etc." value={computedRemarks} onChange={handleChange("remarks")} />
                </FormField>
              </div>
            </div>

            {sameCheckerSelected ? (
              <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
                <p className="text-sm font-medium text-amber-700">Reviewed By and Approved By are the same checker.</p>
                <p className="mt-1 text-xs text-amber-600">This is allowed only if needed.</p>
              </div>
            ) : null}
          </Section>

          <ExpensePreviewCard advance={selectedAdvance} amount={formData.amount} reviewedBy={reviewedByUser} approvedBy={approvedByUser} sameCheckerSelected={sameCheckerSelected} />

          <ContentCard title="Voucher Actions">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <h4 className="text-sm font-semibold text-slate-800">Ready to continue?</h4>
                <p className="mt-1 text-sm text-slate-500">
                  Create the expense as a draft first, then submit it from the details page.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-md border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Reset Form
                </button>
                <button
                  type="submit"
                  disabled={submitting || loading || !advances.length}
                  className="rounded-md bg-blue-500 px-5 py-3 text-sm font-medium text-white hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Creating..." : "Create Draft"}
                </button>
              </div>
            </div>
          </ContentCard>
        </form>
      </div>
    </Layout>
  );
}
