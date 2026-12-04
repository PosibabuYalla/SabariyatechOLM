import TopBar from "../layout/TopBar";

export default function PageHeader({ title, subtitle, children }) {
  return (
    <>
      <TopBar title={title} subtitle={subtitle} />
      {children && (
        <div className="px-6 pt-5 pb-2 border-b border-gray-100 bg-white flex items-center justify-between gap-4 flex-wrap">
          {children}
        </div>
      )}
    </>
  );
}
