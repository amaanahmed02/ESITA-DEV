
export const siteConfig = {
  name: "AcademiaPro",
  description: "An academic project management application for faculty.",
  mainNav: [
  ],
  facultyNav: [
    { title: "Dashboard", href: "/dashboard" },
    { title: "Student List", href: "/dashboard/students" },
    { title: "Projects", href: "/dashboard/projects" },
    { title: "Evaluation", href: "/dashboard/evaluation" },
  ],
};

export type SiteConfig = typeof siteConfig;
