import { Card, Page } from "@/components/ui";
import { SignOut } from "@/features/shell/SignOut";
import { TopBar } from "@/features/shell/TopBar";

export default function HomePage() {
  return (
    <>
      <TopBar action={<SignOut />} />
      <main>
        <Page width="narrow">
          <h1>Coffees</h1>
          <Card className="empty-state">
            <p>No coffees yet.</p>
          </Card>
        </Page>
      </main>
    </>
  );
}
