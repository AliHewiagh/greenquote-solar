import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { formatCurrency, formatPercentage, cn } from '@/lib/utils';
import type { FinancingOffer } from '@/types';

interface OfferCardProps {
  offer: FinancingOffer;
  isRecommended?: boolean;
}

export function OfferCard({ offer, isRecommended = false }: OfferCardProps) {
  return (
    <Card
      className={cn(
        'relative transition-shadow hover:shadow-md',
        isRecommended && 'ring-2 ring-green-500'
      )}
    >
      {isRecommended && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span className="bg-green-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
            Recommended
          </span>
        </div>
      )}
      <CardHeader className={cn('text-center', isRecommended && 'pt-6')}>
        <CardTitle className="text-3xl font-bold text-gray-900">
          {offer.termYears} Years
        </CardTitle>
      </CardHeader>
      <CardContent className="text-center space-y-4">
        <div>
          <p className="text-sm text-gray-500">Monthly Payment</p>
          <p className="text-2xl font-bold text-green-600">
            {formatCurrency(offer.monthlyPayment)}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
          <div>
            <p className="text-xs text-gray-500">APR</p>
            <p className="text-sm font-semibold text-gray-900">
              {formatPercentage(offer.apr)}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Principal</p>
            <p className="text-sm font-semibold text-gray-900">
              {formatCurrency(offer.principalUsed)}
            </p>
          </div>
        </div>
        <div className="pt-2">
          <p className="text-xs text-gray-400">
            Total: {formatCurrency(offer.monthlyPayment * offer.termYears * 12)}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
