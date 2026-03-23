import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { listAdvances } from "../api/advanceApi";
import { listExpenses, uploadBill } from "../api/expenseApi";
import ContentCard from "../components/ContentCard";
import Layout from "../components/Layout";
import PageHero from "../components/PageHero";
import StatusBadge from "../components/StatusBadge";
import SummaryCard from "../components/SummaryCard";
import { STATUS, formatCurrency } from "../utils/constants";
import { emitDashboardRefresh } from "../utils/realtime";
import { useAuth } from "../utils/session";

function UploadGuide() {
  return (
    <ContentCard title="Bill Upload Rules">
      <div className="space-y-4">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h4 className="text-sm font-semibold text-slate-800">Eligible Expenses</h4>
          <p className="mt-1 text-sm text-slate-500">
            Only approved expenses are shown here for bill upload.
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h4 className="text-sm font-semibold text-slate-800">Keep Balance Visible</h4>
          <p className="mt-1 text-sm text-slate-500">
            Review the linked advance balance before attaching the bill.
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h4 className="text-sm font-semibold text-slate-800">Accepted Formats</h4>
          <p className="mt-1 text-sm text-slate-500">
            PDF, JPG, JPEG, and PNG with clear invoice details.
          </p>
        </div>
      </div>
    </ContentCard>
  );
}

function UploadRow({ item, advance, onUpload, loading }) {
  const [selectedFile, setSelectedFile] = useState(null);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-lg font-semibold text-slate-800">{item.reference}</h3>
            <StatusBadge status={item.status} />
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div>
              <p className="text-xs font-medium text-slate-500">Linked Advance</p>
              <p className="mt-1 text-sm text-slate-800">{item.advance_details?.reference}</p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500">Payable To</p>
              <p className="mt-1 text-sm text-slate-800">{item.payable_to}</p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500">Amount</p>
              <p className="mt-1 text-sm font-semibold text-slate-800">
                {formatCurrency(item.amount)}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500">Category</p>
              <p className="mt-1 text-sm text-slate-800">{item.category}</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-500">Total Advance</p>
              <p className="mt-2 text-sm font-semibold text-slate-800">
                {formatCurrency(advance?.total_amount)}
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-500">Total Spent</p>
              <p className="mt-2 text-sm font-semibold text-slate-800">
                {formatCurrency(advance?.spent_amount)}
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-500">Remaining Balance</p>
              <p className="mt-2 text-sm font-semibold text-blue-600">
                {formatCurrency(advance?.balance_amount)}
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-5">
            <p className="text-sm font-medium text-slate-700">Upload bill / receipt</p>
            <p className="mt-1 text-xs text-slate-500">
              Attach the final bill for checker verification and expense closure.
            </p>

            <div className="mt-4 flex flex-wrap gap-3">
              <input
                type="file"
                onChange={(event) => setSelectedFile(event.target.files?.[0] || null)}
                className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm text-slate-700"
              />
              <button
                type="button"
                disabled={!selectedFile || loading}
                onClick={() => onUpload(item.id, selectedFile)}
                className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Submitting..." : "Submit Bill"}
              </button>
            </div>
          </div>
        </div>

        <div className="w-full xl:w-[180px]">
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-xs font-medium text-slate-500">Created At</p>
            <p className="mt-1 text-sm text-slate-800">{item.created_at?.slice(0, 10)}</p>

            <p className="mt-4 text-xs font-medium text-slate-500">Reviewed By</p>
            <p className="mt-1 text-sm text-slate-800">{item.reviewed_by_details?.full_name}</p>

            <Link
              to={`/expenses/${item.id}`}
              className="mt-4 inline-block rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              View Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function UploadBillPage() {
  const { extractErrorMessage } = useAuth();
  const [search, setSearch] = useState("");
  const [expenses, setExpenses] = useState([]);
  const [advances, setAdvances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadingId, setUploadingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = async () => {
    const [expenseData, advanceData] = await Promise.all([
      listExpenses({ status: STATUS.APPROVED }),
      listAdvances(),
    ]);
    setExpenses(expenseData);
    setAdvances(advanceData);
  };

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        setError("");
        setSuccess("");
        await loadData();
      } catch (apiError) {
        setError(extractErrorMessage(apiError, "Unable to load bill upload queue."));
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [extractErrorMessage]);

  const filteredExpenses = useMemo(() => {
    if (!search.trim()) return expenses;

    const query = search.toLowerCase();
    return expenses.filter(
      (item) =>
        item.reference.toLowerCase().includes(query) ||
        item.advance_details?.reference?.toLowerCase().includes(query) ||
        item.payable_to.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query)
    );
  }, [expenses, search]);

  const totalBalance = advances.reduce(
    (sum, item) => sum + Number(item.balance_amount || 0),
    0
  );

  const handleUpload = async (expenseId, file) => {
    try {
      setUploadingId(expenseId);
      setError("");
      setSuccess("");
      await uploadBill(expenseId, file);
      setSuccess("Bill uploaded successfully.");
      await loadData();
      emitDashboardRefresh({ source: "bill-uploaded", expenseId });
    } catch (apiError) {
      setError(extractErrorMessage(apiError, "Unable to upload bill."));
    } finally {
      setUploadingId(null);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <PageHero
          title="Upload Bill"
          subtitle="Upload bills only for approved expenses and keep the linked advance balance visible during submission."
          badge="Maker Bill Stage"
          badgeColor="blue"
        />

        {error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        {success ? (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {success}
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <SummaryCard title="Eligible Expenses" value={expenses.length} />
          <SummaryCard title="Ready for Bill Upload" value={filteredExpenses.length} />
          <SummaryCard title="Balance in Scope" value={formatCurrency(totalBalance)} />
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="space-y-6 xl:col-span-2">
            <div className="rounded-xl border border-slate-200 bg-white">
              <div className="flex flex-col gap-4 px-6 py-4 xl:flex-row xl:items-center xl:justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-800">
                    Approved Expenses Waiting for Bill
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Showing {filteredExpenses.length} expense(s).
                  </p>
                </div>

                <div className="w-full xl:w-[320px]">
                  <input
                    type="text"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search by expense ID, advance ID, payable to, or category"
                    className="w-full rounded-md border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {loading ? (
              <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-sm text-slate-500">
                Loading approved expenses...
              </div>
            ) : filteredExpenses.length ? (
              filteredExpenses.map((item) => (
                <UploadRow
                  key={item.id}
                  item={item}
                  advance={advances.find((advance) => advance.id === item.advance)}
                  onUpload={handleUpload}
                  loading={uploadingId === item.id}
                />
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                <h4 className="text-lg font-semibold text-slate-700">
                  No approved expenses found
                </h4>
                <p className="mt-2 text-sm text-slate-500">
                  Approved expenses will appear here when bill upload becomes eligible.
                </p>
              </div>
            )}
          </div>

          <div>
            <UploadGuide />
          </div>
        </div>
      </div>
    </Layout>
  );
}
