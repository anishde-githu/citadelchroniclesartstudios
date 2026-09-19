import { jsPDF } from "jspdf";
import { inr, computePricing } from "../data/pricing.js";

export function downloadInvoicePdf(state) {
  try {
    const pr = state.finalPricing || computePricing(state);
    const doc = new jsPDF();
    let y = 20;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("Citadel Chronicles Art Studios Private Limited", 15, y);
    y += 10;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Invoice Number: ${state.invoice.number}`, 15, y);
    y += 6;
    doc.text(`Order ID: ${state.orderId}`, 15, y);
    y += 6;
    doc.text(`Date: ${new Date(state.invoice.generatedAt).toLocaleDateString("en-IN")}`, 15, y);
    y += 6;
    doc.text(`Customer: ${state.customer.name} (${state.customer.email || state.customer.phone})`, 15, y);
    y += 10;

    doc.setFont("helvetica", "bold");
    doc.text("Item", 15, y);
    doc.text("Amount", 170, y);
    y += 4;
    doc.line(15, y, 195, y);
    y += 6;
    doc.setFont("helvetica", "normal");

    const rows = [[state.order.type || "Artwork", pr.base]];
    if (pr.subjectFee) rows.push(["Additional subjects", pr.subjectFee]);
    if (pr.sizeFee) rows.push([state.order.format === "physical" ? "Size" : "Quality", pr.sizeFee]);
    if (pr.materialFee) rows.push(["Material", pr.materialFee]);
    if (pr.frameFee) rows.push(["Frame", pr.frameFee]);
    if (pr.deliveryFee) rows.push(["Delivery", pr.deliveryFee]);
    if (pr.complexityFee) rows.push(["Complexity", pr.complexityFee]);
    if (pr.rushFee) rows.push(["Rush fee", pr.rushFee]);
    if (pr.discount) rows.push(["Discount", -pr.discount]);
    rows.push(["Tax (5%)", pr.tax]);

    rows.forEach(([label, amount]) => {
      doc.text(String(label), 15, y);
      doc.text(inr(amount), 170, y);
      y += 7;
    });

    y += 2;
    doc.line(15, y, 195, y);
    y += 8;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Total", 15, y);
    doc.text(inr(pr.total), 170, y);
    y += 10;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("Payment status: Paid", 15, y);
    y += 6;
    doc.text(`Payment method: ${state.payment.method.toUpperCase()}`, 15, y);
    y += 6;
    doc.text(`Transaction ID: ${state.payment.transactionId}`, 15, y);

    doc.save(`${state.invoice.number || "invoice"}.pdf`);
  } catch (e) {
    alert("We couldn't generate the PDF just now. Please try again.");
  }
}
