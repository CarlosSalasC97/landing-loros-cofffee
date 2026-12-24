import { AdminHeader } from "@/components/admin/AdminHeader";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <AdminHeader />
      <main>{children}</main>
    </>
  );
}
