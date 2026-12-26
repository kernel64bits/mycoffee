import { notFound } from "next/navigation";
import { Card, LinkButton, Page } from "@/components/ui";
import { PhotoImage } from "@/features/coffees/PhotoImage";
import { getCoffee } from "@/features/coffees/queries";
import { TopBar } from "@/features/shell/TopBar";

export default async function CoffeePage({ params }: { params: Promise<{ id: string }> }) {
  const coffee = await getCoffee((await params).id);
  if (!coffee) notFound();
  return (
    <>
      <TopBar
        back="/"
        action={
          <LinkButton href={`/coffees/${coffee.id}/edit`} variant="secondary">
            Edit
          </LinkButton>
        }
      />
      <main>
        <Page width="narrow">
          {coffee.photoVersion ? (
            <PhotoImage
              coffee={{ id: coffee.id, photoVersion: coffee.photoVersion }}
              alt={`Bag of ${coffee.name}`}
              className="coffee-photo"
            />
          ) : null}
          <div className="coffee-title">
            <p className="coffee-meta">{coffee.brand}</p>
            <h1>{coffee.name}</h1>
            {coffee.country ? <p className="coffee-meta">{coffee.country}</p> : null}
          </div>
          {coffee.notes ? (
            <Card className="coffee-notes">
              <h2>Notes</h2>
              <p>{coffee.notes}</p>
            </Card>
          ) : null}
        </Page>
      </main>
    </>
  );
}
