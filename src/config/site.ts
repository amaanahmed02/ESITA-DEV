export const siteConfig = {
  name: "AcademiaPro",
  description: "An academic project management application for Admins (Faculty) and Students.",
  mainNav: [
    // For logged-out users or general site navigation if any
  ],
  adminNav: [
    { title: "Dashboard", href: "/dashboard" },
    { title: "Student List", href: "/dashboard/students" },
    { title: "Projects", href: "/dashboard/projects" },
    { title: "Evaluation", href: "/dashboard/evaluation" },
  ],
  studentNav: [
    { title: "Dashboard", href: "/dashboard" },
    { title: "My Projects", href: "/dashboard/projects" },
    { title: "My Evaluations", href: "/dashboard/my-evaluations" }, // Or integrate into student profile
  ],
};

export type SiteConfig = typeof siteConfig;
