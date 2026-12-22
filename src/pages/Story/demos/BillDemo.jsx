import { useState } from "react";
import { Demo, Slider } from "./Demo";
import { rupees } from "./money";

const GOODS = 10000;
const GST = 1800;
const TOTAL = GOODS + GST;

export default function BillDemo() {
  const [paid, setPaid] = useState(5000);
  const outstanding = TOTAL - paid;
  let status = "Part paid";
  if (paid === 0) status = "Not paid";
  if (outstanding === 0) status = "Settled";

  const entries = [
    ["Office supplies", GOODS, null],
    ["GST to claim back", GST, null],
    ["Shop, what we owe", null, TOTAL],
    ...(paid > 0 ? [["Shop, what we paid", paid, null], ["Bank", null, paid]] : []),
  ];

  return (
    <Demo label="Pay part of a bill" how="Drag this to pay part of the bill." note="A made-up bill. Both sides always match.">
      <Slider
        hint
        label={`Paid, out of ${rupees(TOTAL)}`}
        text={rupees(paid)}
        value={paid}
        min={0}
        max={TOTAL}
        step={100}
        onChange={(e) => setPaid(Number(e.target.value))}
      />
      <p className="dm-answer" aria-live="polite">{rupees(outstanding)} <span>outstanding. {status}.</span></p>
      <table className="dm-ledger">
        <thead><tr><th scope="col">Account</th><th scope="col">Debit</th><th scope="col">Credit</th></tr></thead>
        <tbody>
          {entries.map(([account, debit, credit], i) => (
            <tr key={i}>
              <th scope="row">{account}</th>
              <td>{debit !== null && rupees(debit)}</td>
              <td>{credit !== null && rupees(credit)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot><tr><th scope="row">Total</th><td>{rupees(TOTAL + paid)}</td><td>{rupees(TOTAL + paid)}</td></tr></tfoot>
      </table>
    </Demo>
  );
}
