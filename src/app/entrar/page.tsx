import { AuthView } from "@/components/AuthView";

export default function EnterPage({ searchParams }: { searchParams: { criar?: string; volta?: string } }) {
  return <AuthView startCreate={searchParams.criar === "1"} next={searchParams.volta ?? ""} />;
}
