import Link from "next/link";
import ProjectForm from "../ProjectForm";
import { createProject } from "../actions";

export const metadata = { title: "New project" };

export default function NewProjectPage() {
  return (
    <div className="max-w-[1000px]">
      <Link
        href="/admin/projects"
        className="text-xs font-semibold uppercase tracking-[0.2em] text-gold hover:text-[#e2c873]"
      >
        ← Projects
      </Link>
      <h1 className="mb-8 mt-5 text-[2.4rem]">New project</h1>
      <ProjectForm action={createProject} initial={{}} submitLabel="Create project" />
    </div>
  );
}