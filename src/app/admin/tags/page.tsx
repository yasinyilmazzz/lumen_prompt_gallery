import { getTags } from "@/lib/queries";
import { requireAdminPage } from "../layout";
import { TagManager } from "@/components/admin/admin-ui";

export const dynamic = "force-dynamic";

export default async function AdminTagsPage() {
  await requireAdminPage();
  const tags = await getTags(200);
  return (
    <div id="admin-tags-page">
      <h1 id="admin-tags-title" className="font-display text-3xl font-medium tracking-tight">
        Tags
      </h1>
      <p id="admin-tags-subtitle" className="mb-6 mt-1 text-sm text-neutral-500">
        Micro-moods — duplicates are blocked automatically.
      </p>
      <TagManager initial={tags} />
    </div>
  );
}
