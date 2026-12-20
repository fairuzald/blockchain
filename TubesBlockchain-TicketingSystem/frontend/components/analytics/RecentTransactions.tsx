import { Button } from '@/components/ui/button';
import { H3, Typography } from '@/components/ui/typography';

interface Transaction {
  id: string;
  user: string;
  tier: string;
  amount: number;
  date: string;
}

interface RecentTransactionsProps {
  transactions: Transaction[];
  title?: string;
  subtitle?: string;
  formatAmount?: (amount: number) => string;
  onViewAll?: () => void;
}

export function RecentTransactions({
  transactions,
  title = 'Recent Buyers',
  subtitle = 'Live purchase feed',
  formatAmount = amount => `$${amount.toLocaleString()}`,
  onViewAll,
}: RecentTransactionsProps) {
  return (
    <div className="lg:col-span-7 bg-white rounded-3xl p-8 shadow-xl shadow-gray-200/40 border border-gray-100">
      <div className="flex justify-between items-center mb-6">
        <div>
          <H3 className="font-bold text-slate-900">{title}</H3>
          <Typography level="sm" className="text-gray-400">
            {subtitle}
          </Typography>
        </div>
        {onViewAll && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onViewAll}
            className="text-[#3D37F1] font-bold hover:bg-indigo-50"
          >
            View All
          </Button>
        )}
      </div>

      <div className="space-y-2">
        {transactions.map((tx, idx) => (
          <div
            key={tx.id}
            className="group flex items-center justify-between p-4 hover:bg-[#F8F9FE] rounded-2xl transition-all border border-transparent hover:border-indigo-100"
          >
            <div className="flex items-center gap-4">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold ${
                  idx === 0
                    ? 'bg-[#3D37F1]/10 text-[#3D37F1]'
                    : 'bg-gray-100 text-gray-500'
                }`}
              >
                <Typography level="lg">{tx.tier.charAt(0)}</Typography>
              </div>
              <div>
                <Typography
                  level="sm"
                  className="font-bold text-slate-900 font-mono tracking-tight"
                >
                  {tx.user}
                </Typography>
                <Typography level="xs" className="font-medium text-gray-500">
                  {tx.tier}
                </Typography>
              </div>
            </div>
            <div className="text-right">
              <Typography level="sm" className="font-black text-slate-900">
                {formatAmount(tx.amount)}
              </Typography>
              <Typography level="xs" className="font-semibold text-gray-400">
                {tx.date}
              </Typography>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
