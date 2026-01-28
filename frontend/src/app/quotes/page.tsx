"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, FileText } from "lucide-react";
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
import { QuotesTable } from "@/components/quotes-table";
import { quotesApi } from "@/lib/api";
import type { Quote } from "@/types";

export default function QuotesPage() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchQuotes = async () => {
      try {
        const data = await quotesApi.getAll();
        setQuotes(data);
      } catch {
        setError("Failed to load quotes. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchQuotes();
  }, []);

  return (
    <ProtectedRoute userOnly>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Quotes</h1>
            <p className="text-gray-600 mt-1">
              View and manage your solar financing quotes
            </p>
          </div>
          <Link href="/quotes/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Quote
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <LoadingPage message="Loading your quotes..." />
        ) : error ? (
          <Alert variant="error">{error}</Alert>
        ) : quotes.length === 0 ? (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No quotes yet
                </h3>
                <p className="text-gray-600 mb-6">
                  Get started by creating your first solar financing quote
                </p>
                <Link href="/quotes/new">
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Your First Quote
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Your Quotes ({quotes.length})</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <QuotesTable quotes={quotes} />
            </CardContent>
          </Card>
        )}
      </div>
    </ProtectedRoute>
  );
}
