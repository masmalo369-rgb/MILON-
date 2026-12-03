export type CurrencyMode = 'INR' | 'USD';

const USD_RATE = 0.012; // 1 INR ≈ 0.012 USD for display toggle

export function formatCurrency(amount: number, currency: CurrencyMode = 'INR', compact = false): string {
  const val = currency === 'USD' ? amount * USD_RATE : amount;

  if (compact) {
    if (currency === 'INR') {
      const abs = Math.abs(val);
      const sign = val < 0 ? '-' : '';
      if (abs >= 10000000) return `${sign}₹${(abs / 10000000).toFixed(2)} Cr`;
      if (abs >= 100000) return `${sign}₹${(abs / 100000).toFixed(2)} L`;
      if (abs >= 1000) return `${sign}₹${(abs / 1000).toFixed(1)}K`;
      return `${sign}₹${Math.round(abs)}`;
    }
    const abs = Math.abs(val);
    const sign = val < 0 ? '-' : '';
    if (abs >= 1000000) return `${sign}$${(abs / 1000000).toFixed(2)}M`;
    if (abs >= 1000) return `${sign}$${(abs / 1000).toFixed(1)}K`;
    return `${sign}$${Math.round(abs)}`;
  }

  return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(Math.round(val));
}

export function formatDateShort(dateStr: string): string {
  if (!dateStr) return '—';
  const parsed = new Date(dateStr + 'T00:00:00');
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function getStatusTone(status: string): {
  text: string;
  bg: string;
  border: string;
} {
  switch (status) {
    case 'Completed':
    case 'Approved':
    case 'Paid':
    case 'Converted':
    case 'VIP':
    case 'Active':
    case 'Final':
      return {
        text: 'text-[#26D99B]',
        bg: 'bg-[#26D99B]/10',
        border: 'border-[#26D99B]/30',
      };
    case 'Delayed':
    case 'Overdue':
    case 'Critical':
    case 'Lost':
    case 'Rejected':
      return {
        text: 'text-[#FF5F76]',
        bg: 'bg-[#FF5F76]/10',
        border: 'border-[#FF5F76]/30',
      };
    case 'Awaiting Approval':
    case 'Pending':
    case 'In Review':
    case 'Proposal Sent':
    case 'Finishing':
    case 'High':
      return {
        text: 'text-[#FFB84D]',
        bg: 'bg-[#FFB84D]/10',
        border: 'border-[#FFB84D]/30',
      };
    default:
      return {
        text: 'text-[#16B9FF]',
        bg: 'bg-[#397DFF]/15',
        border: 'border-[#397DFF]/35',
      };
  }
}
