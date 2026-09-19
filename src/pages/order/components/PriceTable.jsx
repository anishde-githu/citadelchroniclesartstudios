import React from "react";
import { inr } from "../data/pricing.js";

// rows: [ [label, amount], ... ]  amount may be negative for a discount
export default function PriceTable({ rows, total }) {
  return (
    <table className="cco-price-table">
      <tbody>
        {rows.map(([label, amount], i) => (
          <tr key={i} className={amount < 0 ? "cco-discount" : ""}>
            <td>{label}</td>
            <td>
              {amount < 0 ? "−" : ""}
              {inr(Math.abs(amount))}
            </td>
          </tr>
        ))}
        <tr className="cco-total">
          <td>Total</td>
          <td>{inr(total)}</td>
        </tr>
      </tbody>
    </table>
  );
}
