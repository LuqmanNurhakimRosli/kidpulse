import { ReceiptView } from '@/components/billing/receipt-view'

export default function ParentReceiptPage() {
  return <ReceiptView back="/parent/payments" ownOnly />
}
