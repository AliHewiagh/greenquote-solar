'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { AxiosError } from 'axios';
import { useAuth } from '@/providers/auth-provider';
import { quoteSchema, type QuoteFormInput, type QuoteFormData } from '@/lib/validations';
import { quotesApi } from '@/lib/api';
import { Button, Input, Alert, Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { QuoteResults } from '@/components/quote-results';
import type { Quote, ApiError } from '@/types';

export function QuoteForm() {
  const [error, setError] = useState<string | null>(null);
  const [quote, setQuote] = useState<Quote | null>(null);
  const { user } = useAuth();
  const router = useRouter();

  // Form uses string inputs (QuoteFormInput), validation transforms to numbers (QuoteFormData)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<QuoteFormInput, unknown, QuoteFormData>({
    resolver: zodResolver(quoteSchema),
    defaultValues: {
      address: '',
      monthlyConsumptionKwh: '',
      systemSizeKw: '',
      downPayment: '0',
    },
  });

  // onSubmit receives transformed data (numbers)
  const onSubmit = async (data: QuoteFormData) => {
    setError(null);
    setQuote(null);
    try {
      const result = await quotesApi.create(data);
      setQuote(result);
    } catch (err) {
      const axiosError = err as AxiosError<ApiError>;
      const message =
        axiosError.response?.data?.message ||
        'Failed to generate quote. Please try again.';
      setError(Array.isArray(message) ? message[0] : message);
    }
  };

  const handleNewQuote = () => {
    setQuote(null);
    reset();
  };

  const handleViewAllQuotes = () => {
    router.push('/quotes');
  };

  // If we have a quote result, show it
  if (quote) {
    return (
      <QuoteResults
        quote={quote}
        onNewQuote={handleNewQuote}
        onViewAllQuotes={handleViewAllQuotes}
      />
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Get Your Solar Financing Quote</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {error && <Alert variant="error">{error}</Alert>}

          {/* Pre-filled user info (read-only display) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">
                Full Name
              </label>
              <p className="text-gray-900">{user?.fullName}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">
                Email
              </label>
              <p className="text-gray-900">{user?.email}</p>
            </div>
          </div>

          <Input
            label="Property Address"
            type="text"
            placeholder="123 Solar Street, Austin, TX 78701"
            error={errors.address?.message}
            {...register('address')}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Monthly Consumption (kWh)"
              type="number"
              placeholder="450"
              helperText="Your average monthly electricity usage"
              error={errors.monthlyConsumptionKwh?.message}
              {...register('monthlyConsumptionKwh')}
            />

            <Input
              label="System Size (kW)"
              type="number"
              placeholder="5"
              step="0.1"
              helperText="Recommended solar system size"
              error={errors.systemSizeKw?.message}
              {...register('systemSizeKw')}
            />
          </div>

          <Input
            label="Down Payment (optional)"
            type="number"
            placeholder="0"
            helperText="Amount you'd like to pay upfront"
            error={errors.downPayment?.message}
            {...register('downPayment')}
          />

          <Button type="submit" className="w-full" size="lg" isLoading={isSubmitting}>
            Get Pre-Qualification
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
