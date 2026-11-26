import { createFileRoute } from "@tanstack/react-router";
import { NetworkMap } from "@/components/network-map";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <NetworkMap />;
}
