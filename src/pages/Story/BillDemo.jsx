import { useId, useState } from "react";

const GOODS = 10000;
const GST = 1800;
const TOTAL = GOODS + GST;
const format = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const rupees = (amount) => `₹${format.format(amount)}`;

// A small working version of the idea behind the bill screen, with made-up numbers.
export default function BillDemo() {
  const id = useId();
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
    <div className="bill" role="group" aria-label="Pay part of a bill">
      <div className="bill-pay">
        <label htmlFor={id}>Drag to pay part of this {rupees(TOTAL)} bill</label>
        <output htmlFor={id}>{rupees(paid)}</output>
        <input
          id={id}
          type="range"
          value={paid}
          min={0}
          max={TOTAL}
          step={100}
          aria-valuetext={rupees(paid)}
          onChange={(e) => setPaid(Number(e.target.value))}
        />
      </div>
      <p className="bill-left" aria-live="polite"><strong>{rupees(outstanding)}</strong> outstanding. {status}.</p>
      <table>
        <thead><tr><th scope="col">A made-up bill</th><th scope="col">Debit</th><th scope="col">Credit</th></tr></thead>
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
    </div>
  );
}
