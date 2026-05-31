import { Topbar } from "@/components/topbar";
import { OrganizationWorkspace } from "@/components/organization-workspace";
import { getOrganizationOverview } from "@/lib/repository";

export default async function OrganizationPage() {
  const overview = await getOrganizationOverview();

  return (
    <>
      <Topbar
        title="Tổ chức"
        subtitle="Module organization đã được nâng từ read-only sang permission-aware management cho tenant, phòng ban và hồ sơ nhân sự."
      />
      <OrganizationWorkspace
        currentUser={overview.currentUser}
        organization={
          overview.organization
            ? {
                id: overview.organization.id,
                name: overview.organization.name,
                timezone: overview.organization.timezone,
                locale: overview.organization.locale
              }
            : null
        }
        departments={overview.departments.map((department) => ({
          id: department.id,
          name: department.name,
          code: department.code,
          description: department.description,
          headUserId: department.headUserId
        }))}
        users={overview.users}
        projectCount={overview.projectCount}
        taskCount={overview.taskCount}
      />
    </>
  );
}

