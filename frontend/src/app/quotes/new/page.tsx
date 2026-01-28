"use client";

import { ProtectedRoute } from "@/components/layout";
import { QuoteForm } from "@/components/forms";

export default function NewQuotePage() {
  return (
    <ProtectedRoute userOnly>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <QuoteForm />
      </div>
    </ProtectedRoute>
  );
}
