import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/DeleteButton";
import { Page } from "@/components/ui";
import { TopBar } from "@/features/shell/TopBar";
import { deleteShot } from "@/features/shots/actions";
import { getShot } from "@/features/shots/queries";
import { ShotForm } from "@/features/shots/ShotForm";
import { getPool } from "@/server/db/client";

export default async function EditShotPage({ params }: { params: Promise<{ id: string; shotId: string }> }) {
  const { id, shotId } = await params;
  const shot = await getShot(getPool(), id, shotId);
  if (!shot) notFound();
  return (
    <>
      <TopBar back={`/coffees/${shot.coffeeId}`} />
      <main>
        <Page width="narrow" className="shot-page">
          <h1>Edit shot</h1>
          <ShotForm coffeeId={shot.coffeeId} shot={shot} />
          <form action={deleteShot} className="page-stack">
            <input type="hidden" name="id" value={shot.id} />
            <input type="hidden" name="leave" value="1" />
            <DeleteButton label="Delete shot" message="Delete this shot? This cannot be undone." />
          </form>
        </Page>
      </main>
    </>
  );
}
