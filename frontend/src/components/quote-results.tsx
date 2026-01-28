"use client";

import { useState } from "react";
import { CheckCircle, Download } from "lucide-react";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui";
import { OfferCard } from "@/components/offer-card";
import { downloadQuotePDF } from "@/components/quote-pdf";
import { formatCurrency, getRiskBandColor } from "@/lib/utils";
import type { Quote } from "@/types";

interface QuoteResultsProps {
  quote: Quote;
  onNewQuote?: () => void;
  onViewAllQuotes?: () => void;
  showActions?: boolean;
}

export function QuoteResults({
  quote,
  onNewQuote,
  onViewAllQuotes,
  showActions = true,
}: QuoteResultsProps) {
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownloadPDF = async () => {
    setIsDownloading(true);
    try {
      await downloadQuotePDF(quote);
    } catch (error) {
      console.error("Failed to generate PDF:", error);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Success Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
          <CheckCircle className="h-8 w-8 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">
          You&apos;re Pre-Qualified!
        </h2>
        <p className="text-gray-600 mt-2">
          Here are your personalized financing options
        </p>
      </div>

      {/* Quote Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Quote Summary</CardTitle>
          <CardDescription>{quote.address}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <SummaryItem
              label="System Price"
              value={formatCurrency(quote.systemPrice)}
            />
            <SummaryItem
              label="Down Payment"
              value={formatCurrency(quote.downPayment)}
            />
            <SummaryItem
              label="Principal Amount"
              value={formatCurrency(quote.principalAmount)}
            />
            <SummaryItem
              label="Risk Band"
              value={
                <span
                  className={`inline-flex px-2 py-1 text-sm font-semibold rounded ${getRiskBandColor(
                    quote.riskBand,
                  )}`}
                >
                  Band {quote.riskBand}
                </span>
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Financing Offers */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Available Financing Options
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {quote.offers.map((offer, index) => (
            <OfferCard
              key={offer.termYears}
              offer={offer}
              isRecommended={index === 1}
            />
          ))}
        </div>
      </div>

      {/* Actions */}
      {showActions && (
        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
          <Button
            variant="outline"
            onClick={handleDownloadPDF}
            disabled={isDownloading}
          >
            <Download className="h-4 w-4 mr-2" />
            {isDownloading ? "Generating PDF..." : "Download PDF"}
          </Button>
          {onNewQuote && (
            <Button variant="outline" onClick={onNewQuote}>
              Create New Quote
            </Button>
          )}
          {onViewAllQuotes && (
            <Button onClick={onViewAllQuotes}>View All My Quotes</Button>
          )}
        </div>
      )}
    </div>
  );
}

function SummaryItem({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-lg font-semibold text-gray-900">{value}</p>
    </div>
  );
}
