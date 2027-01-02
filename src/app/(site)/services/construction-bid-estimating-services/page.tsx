import { ManagedPage, managedMetadata } from "@/components/managed/managed-page";

// Edited in the dashboard. Publishing refreshes the page at once; the hourly
// refresh is a fallback. The original design is in ./original.tsx.
export const revalidate = 3600;
const PATH = "/services/construction-bid-estimating-services/";

export const generateMetadata = () => managedMetadata(PATH);

export default function Page() {
  return <ManagedPage path={PATH} />;
}
