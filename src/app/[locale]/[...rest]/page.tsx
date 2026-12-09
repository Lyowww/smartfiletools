import { notFound } from "next/navigation";

/** Any address that matches no page lands here, so the visitor gets the full-site 404 page with links to the popular tools. */
export default function UnknownPage() {
  notFound();
}
