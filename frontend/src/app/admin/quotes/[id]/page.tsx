"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Shield, User, Download } from "lucide-react";
import { ProtectedRoute } from "@/components/layout";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Alert,
  LoadingPage,
} from "@/components/ui";
import { QuoteResults } from "@/components/quote-results";
import { downloadQuotePDF } from "@/components/quote-pdf";
import { adminQuotesApi } from "@/lib/api";
import type { AdminQuote } from "@/types";

export default function AdminQuoteDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [quote, setQuote] = useState<AdminQuote | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownloadPDF = async () => {
    if (!quote) return;
    setIsDownloading(true);
    try {
      await downloadQuotePDF(quote);
    } catch (error) {
      console.error("Failed to generate PDF:", error);
    } finally {
      setIsDownloading(false);
    }
  };

  const quoteId = params.id as string;

  useEffect(() => {
    const fetchQuote = async () => {
      try {
        const data = await adminQuotesApi.getById(quoteId);
        setQuote(data);
      } catch {
        setError("Failed to load quote details.");
      } finally {
        setIsLoading(false);
      }
    };

    if (quoteId) {
      fetchQuote();
    }
  }, [quoteId]);

  return (
    <ProtectedRoute requireAdmin>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Button
          variant="ghost"
          onClick={() => router.push("/admin/quotes")}
          className="mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Admin Dashboard
        </Button>

        {/* Admin Badge and Actions */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-purple-600" />
            <span className="text-sm font-medium text-purple-600">
              Admin View
            </span>
          </div>
          {quote && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownloadPDF}
              disabled={isDownloading}
            >
              <Download className="h-4 w-4 mr-2" />
              {isDownloading ? "Generating..." : "Download PDF"}
            </Button>
          )}
        </div>

        {isLoading ? (
          <LoadingPage message="Loading quote details..." />
        ) : error ? (
          <Alert variant="error">{error}</Alert>
        ) : quote ? (
          <div className="space-y-6">
            {/* User Info Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  User Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Full Name</p>
                    <p className="text-lg font-medium text-gray-900">
                      {quote.user.fullName}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="text-lg font-medium text-gray-900">
                      {quote.user.email}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quote Results */}
            <QuoteResults quote={quote} showActions={false} />
          </div>
        ) : null}
      </div>
    </ProtectedRoute>
  );
}
