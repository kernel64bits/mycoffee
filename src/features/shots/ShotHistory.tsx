import Link from "next/link";
import { Card, Icon } from "@/components/ui";
import { markBest } from "./actions";
import { BASKET_LABEL, formatDay, shotDetails } from "./format";
import type { Shot } from "./queries";
import { SwipeRow } from "./SwipeRow";
import { BASKETS } from "./validation";
import "./shots.css";

// Per basket used: the best setting, and what the latest shot said to try next.
export function BestSettings({ shots }: { shots: Shot[] }) {
  return BASKETS.map((basket) => {
    const mine = shots.filter((shot) => shot.basket === basket);
    if (!mine.length) return null;
    const best = mine.find((shot) => shot.isBest);
    const next = mine[0].nextClicks;
    return (
      <Card key={basket} className="best-card" role="group" aria-label={`${BASKET_LABEL[basket]} setting`}>
        <h2>{BASKET_LABEL[basket]}</h2>
        {best ? (
          <>
            <p className="best-clicks">{best.clicks} clicks</p>
            <p className="coffee-meta">{shotDetails(best)}</p>
          </>
        ) : (
          <p className="coffee-meta">No best shot yet.</p>
        )}
        {next === null ? null : <p className="best-next">Try next: {next} clicks</p>}
      </Card>
    );
  });
}

export function ShotHistory({ shots }: { shots: Shot[] }) {
  if (!shots.length) {
    return (
      <Card className="empty-state">
        <p>No shots yet.</p>
      </Card>
    );
  }
  return (
    <section className="shot-history">
      <h2>History</h2>
      <ul className="card shot-list">
        {shots.map((shot) => (
          <SwipeRow key={shot.id} shotId={shot.id} className={shot.inconclusive ? "shot--inconclusive" : ""}>
            <Link href={`/coffees/${shot.coffeeId}/shots/${shot.id}`} className="shot-link" draggable={false}>
              <span className="shot-clicks">{shot.clicks} clicks</span>
              <span>{shotDetails(shot)}</span>
              <span className="coffee-meta">
                {BASKET_LABEL[shot.basket]} · {formatDay(shot.createdAt)}
                {shot.inconclusive ? " · Inconclusive" : ""}
                {shot.nextClicks === null ? "" : ` · try ${shot.nextClicks} next`}
              </span>
              {shot.comment ? <span className="shot-comment">{shot.comment}</span> : null}
            </Link>
            {shot.inconclusive ? null : (
              <form action={markBest}>
                <input type="hidden" name="id" value={shot.id} />
                <input type="hidden" name="best" value={shot.isBest ? "0" : "1"} />
                <button type="submit" className="best-button" aria-pressed={shot.isBest}>
                  {shot.isBest ? <Icon name="check" /> : null}
                  Best
                </button>
              </form>
            )}
          </SwipeRow>
        ))}
      </ul>
      <p className="field-hint">Tap a shot to edit it, swipe left to delete it.</p>
    </section>
  );
}
