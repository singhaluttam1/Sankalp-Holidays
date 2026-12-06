import { notFound } from "next/navigation";
import { AdminContentEditor, type AdminContentResource } from "../../../../../components/admin/admin-content-workspace";
import { AdminEnquiryDetail, AdminReviewDetail } from "../../../../../components/admin/admin-operations";
import { requireAdminPagePermission } from "../../../../../lib/auth/admin-access";
import { getAdminContent, listAdminReferenceChoices, parseAdminContentResource } from "../../../../../modules/admin/services/admin-content.service";
import { getAdminEnquiry, getAdminReview, isPrivateReviewContactAllowed } from "../../../../../modules/admin/services/admin-workflows.service";

export const dynamic = "force-dynamic";
type PageProps = { params: Promise<{ resource: string; id: string }> };

export default async function AdminResourceDetailPage({ params }: PageProps) {
  const { resource, id } = await params;
  const access = resource === "enquiries" ? "enquiries:manage" : resource === "reviews" ? "reviews:moderate" : "content:manage";
  const admin = await requireAdminPagePermission(access);
  if (resource === "enquiries") {
    const enquiry = await getAdminEnquiry(id);
    if (!enquiry) notFound();
    return <AdminEnquiryDetail enquiry={enquiry as Record<string, unknown>} />;
  }
  if (resource === "reviews") {
    const review = await getAdminReview(id, isPrivateReviewContactAllowed(admin.role));
    if (!review) notFound();
    return <AdminReviewDetail review={review as Record<string, unknown>} canViewContact={isPrivateReviewContactAllowed(admin.role)} />;
  }
  const contentResource = parseAdminContentResource(resource);
  if (!contentResource) notFound();
  const isNew = id === "new";
  const record = isNew ? {} : await getAdminContent(contentResource, id);
  if (!record) notFound();
  const references = await listAdminReferenceChoices();
  return <AdminContentEditor resource={contentResource as AdminContentResource} record={record} isNew={isNew} destinations={references.destinations} packages={references.packages} />;
}
