import { ServiceDetail, serviceMetadata, type ServicePageProps } from "../ServiceDetail";

export const metadata = serviceMetadata("genba-dx-design");

export const dynamic = "force-dynamic";

export default function Page({ searchParams }: ServicePageProps) {
  return <ServiceDetail slug="genba-dx-design" searchParams={searchParams} />;
}
