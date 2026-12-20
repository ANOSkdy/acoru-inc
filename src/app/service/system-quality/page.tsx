import { ServiceDetail, serviceMetadata, type ServicePageProps } from "../ServiceDetail";

export const metadata = serviceMetadata("system-quality");

export const dynamic = "force-dynamic";

export default function Page({ searchParams }: ServicePageProps) {
  return <ServiceDetail slug="system-quality" searchParams={searchParams} />;
}
