import Link from "next/link";
import { Logo } from "@/components/Logo";
import { Card, Icon, LinkButton, Page } from "@/components/ui";
import { PhotoImage } from "@/features/coffees/PhotoImage";
import { listCoffees } from "@/features/coffees/queries";
import { SignOut } from "@/features/shell/SignOut";
import { TopBar } from "@/features/shell/TopBar";

export default async function HomePage() {
  const coffees = await listCoffees();
  return (
    <>
      <TopBar />
      <main>
        <Page width="narrow">
          <h1>Coffees</h1>
          <LinkButton href="/coffees/new" size="large">
            <Icon name="plus" />
            Add coffee
          </LinkButton>
          {coffees.length === 0 ? (
            <Card className="empty-state">
              <Logo size={72} />
              <p>No coffees yet.</p>
            </Card>
          ) : (
            <ul className="coffee-list">
              {coffees.map((coffee) => (
                <li key={coffee.id}>
                  <Link href={`/coffees/${coffee.id}`} className="card coffee-row">
                    {coffee.photoVersion ? (
                      <PhotoImage
                        coffee={{ id: coffee.id, photoVersion: coffee.photoVersion }}
                        size="thumb"
                        alt=""
                        className="coffee-thumb"
                      />
                    ) : (
                      <span className="coffee-thumb coffee-initial" aria-hidden="true">
                        {Array.from(coffee.brand)[0].toUpperCase()}
                      </span>
                    )}
                    <span className="coffee-info">
                      <span className="coffee-meta">{coffee.brand}</span>
                      <span className="coffee-name">{coffee.name}</span>
                      {coffee.country ? <span className="coffee-meta">{coffee.country}</span> : null}
                    </span>
                    <span className="coffee-setting">
                      {coffee.bestClicks === null ? (
                        "not dialed in"
                      ) : (
                        <>
                          {/* The space keeps "106 clicks" one phrase for screen readers. */}
                          <span className="coffee-setting-main">{coffee.bestClicks}</span> <span>clicks</span>
                        </>
                      )}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <SignOut />
        </Page>
      </main>
    </>
  );
}
