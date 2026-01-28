'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Eye, Download } from 'lucide-react';
import { Button } from '@/components/ui';
import { downloadQuotePDF } from '@/components/quote-pdf';
import { formatCurrency, formatDate, getRiskBandColor } from '@/lib/utils';
import type { Quote, AdminQuote } from '@/types';

interface QuotesTableProps {
  quotes: Quote[] | AdminQuote[];
  showUser?: boolean;
}

export function QuotesTable({ quotes, showUser = false }: QuotesTableProps) {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const handleDownloadPDF = async (quote: Quote | AdminQuote) => {
    setDownloadingId(quote.id);
    try {
      await downloadQuotePDF(quote);
    } catch (error) {
      console.error('Failed to generate PDF:', error);
    } finally {
      setDownloadingId(null);
    }
  };
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Date
            </th>
            {showUser && (
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                User
              </th>
            )}
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Address
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              System Size
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Price
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Risk Band
            </th>
            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {quotes.map((quote) => {
            const adminQuote = quote as AdminQuote;
            return (
              <tr key={quote.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {formatDate(quote.createdAt)}
                </td>
                {showUser && (
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {adminQuote.user?.fullName}
                    </div>
                    <div className="text-sm text-gray-500">
                      {adminQuote.user?.email}
                    </div>
                  </td>
                )}
                <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">
                  {quote.address}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {quote.systemSizeKw} kW
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {formatCurrency(quote.systemPrice)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded ${getRiskBandColor(
                      quote.riskBand
                    )}`}
                  >
                    Band {quote.riskBand}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDownloadPDF(quote)}
                      disabled={downloadingId === quote.id}
                    >
                      <Download className="h-4 w-4 mr-1" />
                      {downloadingId === quote.id ? '...' : 'PDF'}
                    </Button>
                    <Link href={showUser ? `/admin/quotes/${quote.id}` : `/quotes/${quote.id}`}>
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                    </Link>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
