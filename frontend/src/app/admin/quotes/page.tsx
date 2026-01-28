"use client";

import { useEffect, useState, useCallback } from "react";
import { Search, Shield } from "lucide-react";
import { ProtectedRoute } from "@/components/layout";
import {
  Button,
  Input,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Alert,
  LoadingPage,
} from "@/components/ui";
import { QuotesTable } from "@/components/quotes-table";
import { adminQuotesApi } from "@/lib/api";
import type { AdminQuote } from "@/types";

export default function AdminQuotesPage() {
  const [quotes, setQuotes] = useState<AdminQuote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const fetchQuotes = useCallback(async (search?: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await adminQuotesApi.getAll(search);
      setQuotes(data);
    } catch {
      setError("Failed to load quotes. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch quotes on mount and when search changes
  useEffect(() => {
    fetchQuotes(debouncedSearch || undefined);
  }, [debouncedSearch, fetchQuotes]);

  const handleClearSearch = () => {
    setSearchTerm("");
  };

  return (
    <ProtectedRoute requireAdmin>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Shield className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Admin Dashboard
              </h1>
              <p className="text-gray-600">View and manage all user quotes</p>
            </div>
          </div>
        </div>

        {/* Search */}
        <Card className="mb-6">
          <CardContent className="py-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search by user name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              {searchTerm && (
                <Button variant="outline" onClick={handleClearSearch}>
                  Clear
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        {error ? (
          <Alert variant="error">{error}</Alert>
        ) : isLoading ? (
          <LoadingPage message="Loading quotes..." />
        ) : quotes.length === 0 ? (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <p className="text-gray-600">
                  {debouncedSearch
                    ? `No quotes found matching "${debouncedSearch}"`
                    : "No quotes in the system yet"}
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>
                All Quotes ({quotes.length})
                {debouncedSearch && (
                  <span className="text-sm font-normal text-gray-500 ml-2">
                    matching &quot;{debouncedSearch}&quot;
                  </span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <QuotesTable quotes={quotes} showUser />
            </CardContent>
          </Card>
        )}
      </div>
    </ProtectedRoute>
  );
}
