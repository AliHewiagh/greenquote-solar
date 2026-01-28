'use client';

/**
 * Quote PDF Export Component
 *
 * IMPROVEMENT NOTE:
 * In a production environment, PDF generation should be moved to the backend for:
 * 1. Better performance - offload heavy processing from client
 * 2. Consistency - ensure same output across all devices/browsers
 * 3. Storage - store generated PDFs in object storage (e.g., AWS S3, GCP Cloud Storage)
 * 4. Caching - serve cached PDFs for frequently accessed quotes
 * 5. Security - add watermarks, digital signatures server-side
 *
 * Backend implementation would:
 * - Generate PDF using libraries like PDFKit, Puppeteer, or wkhtmltopdf
 * - Store in object storage with a signed URL
 * - Return the URL to the client for download
 */

import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  pdf,
} from '@react-pdf/renderer';
import type { Quote, FinancingOffer } from '@/types';

// PDF Styles
const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Helvetica',
    fontSize: 11,
    color: '#1f2937',
  },
  header: {
    marginBottom: 30,
    borderBottom: '2px solid #16a34a',
    paddingBottom: 20,
  },
  logo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#16a34a',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 12,
    color: '#6b7280',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#111827',
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#374151',
    borderBottom: '1px solid #e5e7eb',
    paddingBottom: 5,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  label: {
    width: '40%',
    color: '#6b7280',
  },
  value: {
    width: '60%',
    fontWeight: 'bold',
  },
  bandA: {
    color: '#16a34a',
  },
  bandB: {
    color: '#ca8a04',
  },
  bandC: {
    color: '#dc2626',
  },
  offersContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  offerCard: {
    flex: 1,
    border: '1px solid #e5e7eb',
    borderRadius: 8,
    padding: 15,
    backgroundColor: '#f9fafb',
  },
  offerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: '#111827',
  },
  offerDetail: {
    marginBottom: 6,
    textAlign: 'center',
  },
  offerLabel: {
    fontSize: 9,
    color: '#6b7280',
  },
  offerValue: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#111827',
  },
  monthlyPayment: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#16a34a',
    textAlign: 'center',
    marginTop: 5,
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: 'center',
    color: '#9ca3af',
    fontSize: 9,
    borderTop: '1px solid #e5e7eb',
    paddingTop: 10,
  },
  disclaimer: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#fefce8',
    borderRadius: 5,
    fontSize: 9,
    color: '#854d0e',
  },
});

// Helper functions
const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(value);
};

const formatPercentage = (value: number): string => {
  return `${(value * 100).toFixed(1)}%`;
};

const formatDate = (date: string | Date): string => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date));
};

const getBandStyle = (band: 'A' | 'B' | 'C') => {
  switch (band) {
    case 'A':
      return styles.bandA;
    case 'B':
      return styles.bandB;
    case 'C':
      return styles.bandC;
  }
};

// PDF Document Component
interface QuotePDFDocumentProps {
  quote: Quote;
}

function QuotePDFDocument({ quote }: QuotePDFDocumentProps) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.logo}>GreenQuote</Text>
          <Text style={styles.subtitle}>Solar Financing Pre-Qualification</Text>
        </View>

        {/* Title */}
        <Text style={styles.title}>Your Pre-Qualification Quote</Text>

        {/* Quote Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quote Summary</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Quote ID:</Text>
            <Text style={styles.value}>{quote.id}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Date:</Text>
            <Text style={styles.value}>{formatDate(quote.createdAt)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Property Address:</Text>
            <Text style={styles.value}>{quote.address}</Text>
          </View>
        </View>

        {/* System Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>System Details</Text>
          <View style={styles.row}>
            <Text style={styles.label}>System Size:</Text>
            <Text style={styles.value}>{quote.systemSizeKw} kW</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Monthly Consumption:</Text>
            <Text style={styles.value}>{quote.monthlyConsumptionKwh} kWh</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>System Price:</Text>
            <Text style={styles.value}>{formatCurrency(quote.systemPrice)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Down Payment:</Text>
            <Text style={styles.value}>{formatCurrency(quote.downPayment)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Principal Amount:</Text>
            <Text style={styles.value}>{formatCurrency(quote.principalAmount)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Risk Band:</Text>
            <Text style={[styles.value, getBandStyle(quote.riskBand)]}>
              Band {quote.riskBand}
            </Text>
          </View>
        </View>

        {/* Financing Offers */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Financing Options</Text>
          <View style={styles.offersContainer}>
            {quote.offers.map((offer: FinancingOffer) => (
              <View key={offer.termYears} style={styles.offerCard}>
                <Text style={styles.offerTitle}>{offer.termYears} Years</Text>
                <View style={styles.offerDetail}>
                  <Text style={styles.offerLabel}>Monthly Payment</Text>
                  <Text style={styles.monthlyPayment}>
                    {formatCurrency(offer.monthlyPayment)}
                  </Text>
                </View>
                <View style={styles.offerDetail}>
                  <Text style={styles.offerLabel}>APR</Text>
                  <Text style={styles.offerValue}>{formatPercentage(offer.apr)}</Text>
                </View>
                <View style={styles.offerDetail}>
                  <Text style={styles.offerLabel}>Total Cost</Text>
                  <Text style={styles.offerValue}>
                    {formatCurrency(offer.monthlyPayment * offer.termYears * 12)}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Disclaimer */}
        <View style={styles.disclaimer}>
          <Text>
            DISCLAIMER: This is a pre-qualification quote and not a binding offer.
            Final terms and conditions are subject to full credit approval and verification.
            Rates and terms may vary based on creditworthiness and other factors.
          </Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>
            Generated on {formatDate(new Date())} | GreenQuote Solar Financing
          </Text>
        </View>
      </Page>
    </Document>
  );
}

// Function to generate and download PDF
export async function downloadQuotePDF(quote: Quote): Promise<void> {
  const blob = await pdf(<QuotePDFDocument quote={quote} />).toBlob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `GreenQuote-${quote.id.slice(0, 8)}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
