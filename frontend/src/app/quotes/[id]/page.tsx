"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ProtectedRoute } from "@/components/layout";
import { Button, Alert, LoadingPage } from "@/components/ui";
import { QuoteResults } from "@/components/quote-results";
import { quotesApi } from "@/lib/api";
import type { Quote } from "@/types";

export default function QuoteDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const quoteId = params.id as string;

  useEffect(() => {
    const fetchQuote = async () => {
      try {
        const data = await quotesApi.getById(quoteId);
        setQuote(data);
      } catch {
        setError(
          "Failed to load quote. It may not exist or you may not have access.",
        );
      } finally {
        setIsLoading(false);
      }
    };

    if (quoteId) {
      fetchQuote();
    }
  }, [quoteId]);

  return (
    <ProtectedRoute userOnly>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Button
          variant="ghost"
          onClick={() => router.push("/quotes")}
          className="mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to My Quotes
        </Button>

        {isLoading ? (
          <LoadingPage message="Loading quote details..." />
        ) : error ? (
          <Alert variant="error">{error}</Alert>
        ) : quote ? (
          <QuoteResults
            quote={quote}
            onNewQuote={() => router.push("/quotes/new")}
            onViewAllQuotes={() => router.push("/quotes")}
          />
        ) : null}
      </div>
    </ProtectedRoute>
  );
}
