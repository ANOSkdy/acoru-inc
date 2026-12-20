import { ServiceDetail, serviceMetadata, type ServicePageProps } from "../ServiceDetail";

export const metadata = serviceMetadata("data-foundation");

export const dynamic = "force-dynamic";

export default function Page({ searchParams }: ServicePageProps) {
  return <ServiceDetail slug="data-foundation" searchParams={searchParams} />;
}
