import { NextResponse } from "next/server";
import { getChristmasCardPayments } from "@/lib/christmas-card-maker";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const reference = new URL(request.url).searchParams.get("reference") || "";
  if (!/^card_[a-f0-9]{32}$/i.test(reference)) return NextResponse.json({ error: "A valid payment reference is required." }, { status: 400 });
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return NextResponse.json({ error: "Payment verification is not configured." }, { status: 503 });
  try {
    const payments = await getChristmasCardPayments();
    const payment = await payments.findOne({ reference });
    if (!payment) return NextResponse.json({ error: "We could not find this card payment." }, { status: 404 });
    if (payment.status !== "SUCCESS") {
      const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
        headers: { Authorization: `Bearer ${secret}` }, cache: "no-store", signal: AbortSignal.timeout(12000),
      });
      const result = await response.json().catch(() => null);
      const transaction = result?.data;
      if (!response.ok || !result?.status || !transaction) return NextResponse.json({ error: result?.message || "Paystack could not verify this payment yet." }, { status: 502 });
      if (transaction.reference !== reference) return NextResponse.json({ error: "Payment reference did not match." }, { status: 400 });
      if (transaction.status !== "success") return NextResponse.json({ success: false, status: transaction.status || "pending" });
      if (transaction.currency !== payment.currency || Number(transaction.amount) !== Math.round(payment.amount * 100)) {
        return NextResponse.json({ error: "The verified payment amount did not match this card purchase." }, { status: 400 });
      }
      await payments.updateOne({ reference, status: { $ne: "SUCCESS" } }, { $set: { status: "SUCCESS", paidAt: transaction.paid_at ? new Date(transaction.paid_at) : new Date() } });
    }
    return NextResponse.json({ success: true, draftId: payment.draftId, amount: payment.amount, currency: payment.currency }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Could not verify this payment. You can safely try again." }, { status: 503 });
  }
}
