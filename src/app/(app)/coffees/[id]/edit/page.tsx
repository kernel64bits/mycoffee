import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/DeleteButton";
import { Page } from "@/components/ui";
import { deleteCoffee } from "@/features/coffees/actions";
import { CoffeeForm } from "@/features/coffees/CoffeeForm";
import { getCoffee } from "@/features/coffees/queries";
import { TopBar } from "@/features/shell/TopBar";

export default async function EditCoffeePage({ params }: { params: Promise<{ id: string }> }) {
  const coffee = await getCoffee((await params).id);
  if (!coffee) notFound();
  return (
    <>
      <TopBar back={`/coffees/${coffee.id}`} />
      <main>
        <Page width="narrow">
          <h1>Edit coffee</h1>
          <CoffeeForm coffee={coffee} />
          <form action={deleteCoffee} className="page-stack">
            <input type="hidden" name="id" value={coffee.id} />
            <DeleteButton label="Delete coffee" message={`Delete ${coffee.name}? Its photo and shots are deleted too. This cannot be undone.`} />
          </form>
        </Page>
      </main>
    </>
  );
}
