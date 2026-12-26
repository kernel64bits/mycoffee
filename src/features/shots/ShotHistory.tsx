import Link from "next/link";
import { Card, Icon } from "@/components/ui";
import { markBest } from "./actions";
import { formatDay, shotDetails, TASTE_LABEL } from "./format";
import { nextStep } from "./hint";
import type { Shot } from "./queries";
import { SwipeRow } from "./SwipeRow";
import "./shots.css";

// The best setting, and what to do next.
export function BestSetting({ shots }: { shots: Shot[] }) {
  if (!shots.length) return null;
  const best = shots.find((shot) => shot.isBest);
  const next = nextStep(shots);
  return (
    <Card className={`best-card${best ? " best-card--filled" : ""}`} role="group" aria-label="Best setting">
      <h2>Best setting</h2>
      {best ? (
        <>
          <p className="best-clicks">
            {/* The space keeps "106 clicks" one phrase for screen readers. */}
            <span className="best-number">{best.clicks}</span> <span>clicks</span>
          </p>
          <p className="best-details">{shotDetails(best)}</p>
        </>
      ) : (
        <p className="best-details">No best shot yet.</p>
      )}
      {next === null ? null : (
        <p className="best-next">
          {/* Lower clicks = finer: the arrow follows the number. */}
          {next.direction ? <Icon name={next.direction === "finer" ? "down" : "up"} /> : null}
          <span>{next.text}</span>
        </p>
      )}
    </Card>
  );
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
              <span className="shot-head">
                <span className="shot-clicks">{shot.clicks} clicks</span>
                {shot.taste ? <span className={`taste-chip taste-chip--${shot.taste}`}>{TASTE_LABEL[shot.taste]}</span> : null}
              </span>
              {/* The taste is in the chip. */}
              <span>{shotDetails({ ...shot, taste: null })}</span>
              <span className="coffee-meta">
                {formatDay(shot.createdAt)}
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
