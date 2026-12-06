import { notFound } from "next/navigation";
import { AdminContentList, type AdminContentResource } from "../../../../components/admin/admin-content-workspace";
import { AdminOperationsList } from "../../../../components/admin/admin-operations";
import { AdminSettingsEditor } from "../../../../components/admin/admin-operations";
import { requireAdminPagePermission } from "../../../../lib/auth/admin-access";
import { listAdminContent, parseAdminContentResource } from "../../../../modules/admin/services/admin-content.service";
import { getAdminSiteSettings, listAdminAudit, listAdminEnquiries, listAdminReviews } from "../../../../modules/admin/services/admin-workflows.service";

export const dynamic = "force-dynamic";
type PageProps = { params: Promise<{ resource: string }>; searchParams: Promise<{ page?: string; limit?: string; q?: string; status?: string; entityType?: string }> };

function paginationValues(params: { page?: string; limit?: string }) {
  const page = Number(params.page ?? 1); const limit = Number(params.limit ?? 12);
  return { page: Number.isSafeInteger(page) && page > 0 ? page : 1, limit: Number.isSafeInteger(limit) && limit > 0 && limit <= 50 ? limit : 12 };
}

export default async function AdminResourcePage({ params, searchParams }: PageProps) {
  const [{ resource }, query] = await Promise.all([params, searchParams]);
  const access = resource === "enquiries" ? "enquiries:manage" : resource === "reviews" ? "reviews:moderate" : resource === "settings" ? "settings:manage" : resource === "audit-logs" ? "audit:read" : "content:manage";
  const admin = await requireAdminPagePermission(access);
  if (resource === "settings") return <AdminSettingsEditor settings={await getAdminSiteSettings() as Record<string, unknown> | null} />;
  const { page, limit } = paginationValues(query);
  const commonQuery = { page, limit, q: query.q, status: query.status };
  if (resource === "enquiries") {
    const result = await listAdminEnquiries(commonQuery);
    return <AdminOperationsList resource="enquiries" items={result.items as Record<string, unknown>[]} total={result.total} page={page} q={query.q} status={query.status} />;
  }
  if (resource === "reviews") {
    const result = await listAdminReviews(commonQuery, admin.role === "admin" || admin.role === "super_admin");
    return <AdminOperationsList resource="reviews" items={result.items as Record<string, unknown>[]} total={result.total} page={page} q={query.q} status={query.status} />;
  }
  if (resource === "audit-logs") {
    const result = await listAdminAudit({ page, limit, entityType: query.entityType });
    return <AdminOperationsList resource="audit-logs" items={result.items as Record<string, unknown>[]} total={result.total} page={page} />;
  }
  const contentResource = parseAdminContentResource(resource);
  if (!contentResource) notFound();
  const result = await listAdminContent(contentResource, commonQuery);
  return <AdminContentList resource={contentResource as AdminContentResource} records={result.items} total={result.total} page={page} q={query.q} status={query.status} />;
}
