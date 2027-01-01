import { ManagedPage, managedMetadata } from "@/components/managed/managed-page";

// Pages created in the dashboard; built on first visit, then cached.
export const revalidate = 3600;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  return managedMetadata(`/services/${(await params).slug}/`);
}

export default async function Page({ params }: Props) {
  return <ManagedPage path={`/services/${(await params).slug}/`} />;
}
