import { useEffect, useMemo, useRef, useState } from 'react';
import type { GradeId } from '../../curriculum';
import { BackIcon, BeeLogo, SpeakerIcon } from '../../components/Icons';
import { newSeed, seededRng } from '../../math/random';
import { praise } from '../../practice/ui/cheer';
import { primeSpeech, speak, speakAsync, stopSpeaking } from '../../practice/ui/speech';
import type { Answered, SetOutcome } from '../../progress/history';
import { useSetReport } from '../../progress/useSetReport';
import { VisualView } from '../../topics/visuals/VisualView';
import type { CoinId } from '../../topics/types';
import { boopSound, cheerSound, clinkSound, tapSound, unlockGameSound } from '../sound';
import {
  MAX_COUNTER,
  ORDERS,
  PIECE_NAME,
  PIECE_ORDER,
  basketGroups,
  checkChange,
  checkCount,
  checkPay,
  countAloud,
  gameOrders,
  orderLabel,
  priceText,
  totalOf,
  type ChangeOption,
  type Check,
  type Food,
  type Order,
  type Piece,
} from './rules';
import '../bubbles/bubbles.css';
import './shop.css';

type Phase = 'intro' | 'order' | 'happy' | 'leaving' | 'end';

interface Props {
  grade: GradeId;
  onExit: () => void;
  /** Called once per game, for the progress page */
  onSetDone?: (o: SetOutcome) => void;
}

export function BeeShop({ grade, onExit, onSetDone }: Props) {
  const [run, setRun] = useState(0);
  return <Game key={run} grade={grade} onExit={onExit} onSetDone={onSetDone} onAgain={() => setRun((r) => r + 1)} />;
}

const WELCOME = `Welcome to Bee Shop! Help ${ORDERS} bug friends.`;

function Game({ grade, onExit: leave, onSetDone, onAgain }: Props & { onAgain: () => void }) {
  const young = grade === 'prek' || grade === 'k';
  const orders = useMemo<Order[]>(() => gameOrders(grade, seededRng(newSeed())), [grade]);
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>('intro');
  const [basket, setBasket] = useState<string[]>([]);
  const [counter, setCounter] = useState<Piece[]>([]);
  const [misses, setMisses] = useState(0);
  const [note, setNote] = useState<Check | null>(null);
  /** Bumps on each "Done", so the counting numbers play again */
  const [counted, setCounted] = useState(0);
  const [crossed, setCrossed] = useState<number[]>([]);
  const answered = useRef<Answered[]>([]);
  const alive = useRef(true);
  const timers = useRef<number[]>([]);
  const order = orders[idx];

  const later = (fn: () => void, ms: number) => {
    if (alive.current) timers.current.push(window.setTimeout(() => alive.current && fn(), ms));
  };
  // (Set again on mount: React's strict mode mounts twice while developing.)
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      timers.current.forEach(clearTimeout);
      stopSpeaking();
    };
  }, []);

  const leftEarly = useSetReport(phase === 'end', () => answered.current, false, onSetDone);
  const onExit = () => {
    leftEarly();
    stopSpeaking();
    leave();
  };

  const sayOrder = () => speak(phase === 'intro' ? WELCOME : order.say);

  // Each customer says what they want as they arrive.
  useEffect(() => {
    if (phase === 'order' || phase === 'intro') sayOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase === 'order' || phase === 'intro', idx]);

  const go = () => {
    unlockGameSound();
    primeSpeech();
    setPhase('order');
  };

  const busy = phase !== 'order';
  const changed = () => {
    setNote(null);
    setCounted(0);
  };

  const addFood = (f: Food) => {
    if (busy || order.kind !== 'count') return;
    if (basket.length >= order.max) {
      const full = { ok: false, text: 'The basket is full!', say: 'The basket is full!' };
      setNote(full);
      if (young) speak(full.say);
      return;
    }
    tapSound(false);
    changed();
    setBasket((b) => [...b, f.id]);
  };
  const takeFood = (id: string) => {
    if (busy) return;
    tapSound(false);
    changed();
    setBasket((b) => {
      const at = b.lastIndexOf(id);
      return at < 0 ? b : [...b.slice(0, at), ...b.slice(at + 1)];
    });
  };
  const addPiece = (p: Piece) => {
    if (busy) return;
    if (counter.length >= MAX_COUNTER) {
      setNote({ ok: false, text: 'The counter is full!', say: 'The counter is full!' });
      return;
    }
    tapSound(true);
    changed();
    setCounter((c) => [...c, p]);
  };
  const takePiece = (p: Piece) => {
    if (busy) return;
    tapSound(true);
    changed();
    setCounter((c) => {
      const at = c.lastIndexOf(p);
      return at < 0 ? c : [...c.slice(0, at), ...c.slice(at + 1)];
    });
  };

  function served(n: number, said: string) {
    answered.current.push({ misses: n, open: false, text: orderLabel(order) });
    setPhase('happy');
    clinkSound();
    setTimeout(cheerSound, 260);
    // Wait for the voice to finish counting and thanking before the next customer comes.
    stopSpeaking();
    const t0 = Date.now();
    void speakAsync(said).then(() =>
      later(() => {
        setPhase('leaving');
        later(() => {
          if (idx + 1 >= ORDERS) {
            setPhase('end');
            return;
          }
          setIdx((i) => i + 1);
          setBasket([]);
          setCounter([]);
          setMisses(0);
          setNote(null);
          setCounted(0);
          setCrossed([]);
          setPhase('order');
        }, 550);
      }, Math.max(500, 1900 - (Date.now() - t0))),
    );
  }

  function missed(c: Check, said: string) {
    setMisses((m) => m + 1);
    setNote(c);
    boopSound();
    speak(said);
  }

  const done = () => {
    if (busy) return;
    if (order.kind === 'count') {
      const c = checkCount(order, basket);
      setCounted((k) => k + 1);
      const aloud = basket.length ? `${countAloud(order, basket)} ` : '';
      if (c.ok) {
        setNote(c);
        served(misses, `${aloud}Thank you! ${praise(idx)}`);
      } else missed(c, aloud + c.say);
    } else if (order.kind === 'pay') {
      const c = checkPay(order, counter);
      if (c.ok) {
        setNote(c);
        served(misses, `Thank you! ${praise(idx)}`);
      } else missed(c, c.say);
    }
  };

  const pickChange = (opt: ChangeOption, i: number) => {
    if (busy || order.kind !== 'change' || crossed.includes(i)) return;
    const c = checkChange(order, opt);
    if (c.ok) {
      setNote(c);
      served(misses, `Thank you! ${praise(idx)}`);
    } else {
      setCrossed((x) => [...x, i]);
      missed(c, c.say);
    }
  };

  if (phase === 'end') {
    return (
      <main className="bp-end">
        <div className="bp-end-card">
          <BeeLogo size={80} />
          <h1 className="bp-end-title">You helped {ORDERS} customers!</h1>
          <div className="shop-end-bugs" aria-hidden="true">
            {orders.map((o, i) => (
              <span key={i}>{o.customer.emoji}</span>
            ))}
          </div>
          <div className="bp-end-stars" aria-label="3 stars">
            {[0, 1, 2].map((i) => (
              <svg key={i} width="48" height="48" viewBox="0 0 24 24" fill="#FF9F43" aria-hidden="true" style={{ animationDelay: `${i * 160}ms` }}>
                <path d="M12 2.5l2.9 6 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.2 1.3-6.6-4.9-4.6 6.6-.8z" />
              </svg>
            ))}
          </div>
          <EndSay text={`You helped ${ORDERS} customers! Great job!`} />
          <button type="button" className="bp-btn" onClick={onAgain}>
            Play again
          </button>
          <button type="button" className="bp-btn ghost" onClick={onExit}>
            Back
          </button>
        </div>
      </main>
    );
  }

  const showTotal = order.kind === 'pay' && (order.showTotal || misses >= 2);
  const doneCount = answered.current.length;

  return (
    <main className="bp shop">
      <div className="bp-top">
        <button type="button" className="icon-btn" aria-label="Back to setup" onClick={onExit}>
          <BackIcon />
        </button>
        <button type="button" className="bp-rule" onClick={sayOrder} aria-label={`${phase === 'intro' ? WELCOME : order.text} Hear it again`}>
          <SpeakerIcon />
          <span>{phase === 'intro' ? 'Bee Shop' : order.text}</span>
        </button>
        <div className="bp-goal" role="progressbar" aria-valuemin={0} aria-valuemax={ORDERS} aria-valuenow={doneCount} aria-label={`${doneCount} of ${ORDERS} customers helped`}>
          {orders.map((_, i) => (
            <span key={i} className={i < doneCount ? 'full' : ''} />
          ))}
        </div>
      </div>

      <div className="shop-stage">
        <div className="shop-front">
          <div className="shop-awning" aria-hidden="true" />
          {phase !== 'intro' && (
            <div key={idx} className={`shop-who ${phase}`}>
              <div className="shop-bug" aria-hidden="true">
                {order.customer.emoji}
              </div>
              <OrderBubble order={order} happy={phase === 'happy' || phase === 'leaving'} />
            </div>
          )}
        </div>

        {phase !== 'intro' && order.kind === 'count' && (
          <>
            <section className="shop-counter basket" aria-label="Basket">
              <div className="shop-counter-label">
                <span aria-hidden="true">🧺</span> Basket
              </div>
              <div className="shop-items">
                {(() => {
                  let k = 0;
                  return basketGroups(order, basket).map((g) => (
                    <div key={g.food.id} className="shop-group">
                      {Array.from({ length: g.n }, (_, i) => {
                        const step = k++;
                        return (
                          <button key={i} type="button" className="shop-fruit in-basket" aria-label={`Take back a ${g.food.one}`} onClick={() => takeFood(g.food.id)}>
                            <span aria-hidden="true">{g.food.emoji}</span>
                            {counted > 0 && (
                              <b key={counted} className="shop-num" style={{ animationDelay: `${step * 420}ms` }}>
                                {i + 1}
                              </b>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ));
                })()}
                {basket.length === 0 && <p className="shop-empty">Tap the fruit to fill the basket</p>}
              </div>
              <Note note={note} />
            </section>
            <div className="shop-tray">
              <div className="shop-shelf" role="group" aria-label="Shelf">
                {order.shelf.map((f) => (
                  <button key={f.id} type="button" className="shop-fruit on-shelf" aria-label={`Add a ${f.one}`} onClick={() => addFood(f)}>
                    <span aria-hidden="true">{f.emoji}</span>
                  </button>
                ))}
              </div>
              <button type="button" className="bp-btn shop-done" onClick={done} disabled={busy}>
                Done ✓
              </button>
            </div>
          </>
        )}

        {phase !== 'intro' && order.kind === 'pay' && (
          <>
            <section className="shop-counter" aria-label="Counter">
              <div className="shop-counter-label">
                Counter
                {showTotal && <span className="shop-total">You put {priceText(totalOf(counter))}</span>}
              </div>
              <div className="shop-items">
                {PIECE_ORDER.flatMap((p) =>
                  counter
                    .filter((x) => x === p)
                    .map((_, i) => (
                      <button key={`${p}${i}`} type="button" className={`shop-piece on-counter ${p}`} aria-label={`Take back the ${PIECE_NAME[p]}`} onClick={() => takePiece(p)}>
                        <PieceView p={p} />
                      </button>
                    )),
                )}
                {counter.length === 0 && <p className="shop-empty">Tap the coins below to pay</p>}
              </div>
              <Note note={note} />
            </section>
            <div className="shop-tray">
              <div className="shop-shelf purse" role="group" aria-label="Purse">
                {PIECE_ORDER.filter((p) => order.tray.includes(p)).map((p) => (
                  <button key={p} type="button" className={`shop-piece in-purse ${p}`} aria-label={`Add a ${PIECE_NAME[p]}`} onClick={() => addPiece(p)}>
                    <PieceView p={p} />
                  </button>
                ))}
              </div>
              <button type="button" className="bp-btn shop-done" onClick={done} disabled={busy}>
                Pay
              </button>
            </div>
          </>
        )}

        {phase !== 'intro' && order.kind === 'change' && (
          <>
            <section className="shop-counter" aria-label="Change">
              <div className="shop-counter-label">Pick the change</div>
              <div className="shop-options">
                {order.options.map((o, i) => (
                  <button
                    key={i}
                    type="button"
                    className={`shop-option ${crossed.includes(i) ? 'crossed' : ''}`}
                    aria-label={`${o.bills.length ? `${o.bills.length} dollar ${o.bills.length === 1 ? 'bill' : 'bills'}, ` : ''}${coinSay(o.coins)}`}
                    aria-disabled={crossed.includes(i)}
                    onClick={() => pickChange(o, i)}
                  >
                    <VisualView v={{ kind: 'money', coins: o.coins, bills: o.bills }} small />
                  </button>
                ))}
              </div>
              <Note note={note} />
            </section>
          </>
        )}

        {phase === 'intro' && (
          <div className="bp-card">
            <div className="shop-intro-bugs" aria-hidden="true">
              🐞 🐛 🦋 🐌 🐜
            </div>
            <div className="bp-card-rule">{WELCOME}</div>
            <button type="button" className="bp-btn" onClick={go}>
              Open the shop!
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

function coinSay(coins: CoinId[]): string {
  const names: Record<CoinId, [string, string]> = { quarter: ['quarter', 'quarters'], dime: ['dime', 'dimes'], nickel: ['nickel', 'nickels'], penny: ['penny', 'pennies'] };
  return (['quarter', 'dime', 'nickel', 'penny'] as CoinId[])
    .map((c) => [c, coins.filter((x) => x === c).length] as const)
    .filter(([, n]) => n > 0)
    .map(([c, n]) => `${n} ${names[c][n === 1 ? 0 : 1]}`)
    .join(', ');
}

function PieceView({ p }: { p: Piece }) {
  return p === 'bill1' ? <VisualView v={{ kind: 'money', coins: [], bills: [1] }} small /> : <VisualView v={{ kind: 'money', coins: [p] }} />;
}

function Note({ note }: { note: Check | null }) {
  return (
    <p className={`shop-note ${note ? (note.ok ? 'ok' : 'try') : ''}`} role="status" aria-live="polite">
      {note?.text ?? ''}
    </p>
  );
}

/** What the customer wants, as a picture in their speech bubble. */
function OrderBubble({ order, happy }: { order: Order; happy: boolean }) {
  if (happy)
    return (
      <div className="shop-bubble happy">
        <span className="shop-thanks">Thank you!</span> <span aria-hidden="true">💛</span>
      </div>
    );
  if (order.kind === 'count')
    return (
      <div className="shop-bubble" aria-hidden="true">
        {order.wants.map((w, i) => (
          <span key={w.food.id} className="shop-want">
            {i > 0 && <span className="shop-and">and</span>}
            <b>{w.n}</b>
            <span className="shop-want-pic">{w.food.emoji}</span>
          </span>
        ))}
      </div>
    );
  return (
    <div className="shop-bubble" aria-hidden="true">
      <span className="shop-item">{order.item.emoji}</span>
      <span className="shop-tag">{priceText(order.price)}</span>
      {order.kind === 'change' && (
        <span className="shop-paid">
          <span>Paid</span>
          <VisualView v={{ kind: 'money', coins: [], bills: order.paid === 500 ? [5] : Array(order.paid / 100).fill(1) }} small />
        </span>
      )}
    </div>
  );
}

/** Says the end line once. */
function EndSay({ text }: { text: string }) {
  useEffect(() => {
    speak(text);
  }, [text]);
  return null;
}
