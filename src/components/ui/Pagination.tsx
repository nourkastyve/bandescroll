import Link from "next/link";

export function Pagination({
  basePath,
  nextCursor,
  hasMore,
  searchParams,
}: {
  basePath: string;
  nextCursor: string | null;
  hasMore: boolean;
  searchParams?: Record<string, string | undefined>;
}) {
  if (!hasMore || !nextCursor) return null;
  const params = new URLSearchParams();
  Object.entries(searchParams || {}).forEach(([k, v]) => {
    if (v) params.set(k, v);
  });
  params.set("cursor", nextCursor);
  return (
    <div className="mt-10 flex justify-center">
      <Link href={`${basePath}?${params.toString()}`} className="btn btn-primary">
        Voir plus
      </Link>
    </div>
  );
}
