import { notFound } from "next/navigation";
import { Page } from "@/components/ui";
import { getCoffee } from "@/features/coffees/queries";
import { TopBar } from "@/features/shell/TopBar";
import { prefill } from "@/features/shots/prefill";
import { listShots } from "@/features/shots/queries";
import { ShotForm } from "@/features/shots/ShotForm";
import { getPool } from "@/server/db/client";

export default async function NewShotPage({ params }: { params: Promise<{ id: string }> }) {
  const coffee = await getCoffee((await params).id);
  if (!coffee) notFound();
  const shots = await listShots(getPool(), coffee.id);
  return (
    <>
      <TopBar back={`/coffees/${coffee.id}`} />
      <main>
        <Page width="narrow" className="shot-page">
          <h1>New shot</h1>
          <ShotForm coffeeId={coffee.id} defaults={prefill(shots)} />
        </Page>
      </main>
    </>
  );
}
