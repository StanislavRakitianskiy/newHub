import { NotFoundView } from "@/components/NotFoundView";

// notFound() inside the app pages; rendered within the (app) layout, so the header stays.
export default function NotFound() {
  return <NotFoundView />;
}
