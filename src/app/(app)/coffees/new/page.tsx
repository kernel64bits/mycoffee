import { Page } from "@/components/ui";
import { CoffeeForm } from "@/features/coffees/CoffeeForm";
import { TopBar } from "@/features/shell/TopBar";

export default function NewCoffeePage() {
  return (
    <>
      <TopBar back="/" />
      <main>
        <Page width="narrow">
          <h1>Add coffee</h1>
          <CoffeeForm />
        </Page>
      </main>
    </>
  );
}
