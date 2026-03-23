import Sidebar from "./Sidebar";
import NotificationBell from "./NotificationBell";

export default function Layout({ children, headerContent = null }) {
  return (
    <div className="bg-slate-50">
      <div className="fixed left-0 top-0 h-screen w-[280px]">
        <Sidebar />
      </div>

      <main className="ml-[280px] min-h-screen">
        <div className="mx-auto min-h-screen max-w-[1400px] p-6">
          <div className="mb-6 flex justify-end">
            {headerContent || <NotificationBell />}
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
