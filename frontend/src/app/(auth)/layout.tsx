export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-neutral-950">
      <main className="w-full max-w-md dark:bg-neutral-950">{children}</main>
    </div>
  );
}
