import React, { useState, useEffect, useRef } from 'react';
import { Mail, CheckCircle2, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import { useToast } from './ui/Toast';
import { logAnalyticsEvent } from '../lib/analytics';
import { isValidEmail } from '../lib/validation';

export default function SubscribeMarketBriefs() {
  const { success: toastSuccess, error: toastError, warning: toastWarning } = useToast();
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          logAnalyticsEvent('impression');
          observer.disconnect();
        }
      },
      { threshold: 0.5 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const validateEmailField = (value: string): string => {
    const trimmed = value.trim();
    if (!trimmed) {
      return 'Email address is required.';
    }
    if (trimmed.length > 254 || !isValidEmail(trimmed)) {
      return 'Please enter a valid email address (e.g., name@company.com).';
    }
    return '';
  };

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (touched) {
      setError(validateEmailField(value));
    }
  };

  const handleBlur = () => {
    setTouched(true);
    setError(validateEmailField(email));
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    const validationError = validateEmailField(email);
    if (validationError) {
      setError(validationError);
      toastWarning(validationError, 'Invalid Email');
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/market-briefs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleanEmail,
          source: 'footer_market_briefs',
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok && data.success) {
        setSubmittedEmail(cleanEmail);
        setStatusMessage(
          data.alreadySubscribed
            ? `${cleanEmail} is already registered for Market Briefs.`
            : `You're subscribed! Periodic Market Briefs will be sent to ${cleanEmail}.`
        );
        logAnalyticsEvent('signup');
        toastSuccess(
          data.alreadySubscribed
            ? 'This email is already subscribed to Market Briefs.'
            : 'Successfully subscribed to Howard Homes Market Briefs!',
          'Market Briefs'
        );
        setEmail('');
        setTouched(false);
      } else {
        const msg = data.error || 'Subscription failed. Please try again.';
        setError(msg);
        toastError(msg, 'Subscription Error');
      }
    } catch {
      const msg = 'Unable to reach the subscription service. Please try again.';
      setError(msg);
      toastError(msg, 'Connection Failure');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setSubmittedEmail(null);
    setStatusMessage('');
    setError('');
    setTouched(false);
  };

  return (
    <div ref={containerRef} className="bg-[#F4F7F9]/5 border-b border-gray-800/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="max-w-2xl text-center lg:text-left space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#C5A02E] block">
              Periodic Market Insights
            </span>
            <h3 className="font-serif font-bold text-xl sm:text-2xl text-white uppercase tracking-tight">
              Subscribe to Market Briefs
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Enter your email address to receive periodic market insight updates, macroeconomic modeling, zoning audits, and commercial real estate intelligence from our advisory partners.
            </p>
          </div>

          <div className="w-full lg:w-auto sm:min-w-[400px] lg:min-w-[420px]">
            {submittedEmail ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-none text-emerald-300 text-xs">
                <div className="flex items-start sm:items-center gap-2.5">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400 mt-0.5 sm:mt-0" />
                  <span className="font-semibold leading-relaxed">{statusMessage}</span>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-[10px] uppercase tracking-wider font-bold text-[#C5A02E] hover:text-white underline shrink-0 self-end sm:self-center cursor-pointer"
                >
                  Add Another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} noValidate className="space-y-2">
                <div
                  className={`flex bg-white rounded-none border transition-all shadow-xl ${
                    error ? 'border-rose-500' : 'border-gray-300 focus-within:border-[#C5A02E]'
                  }`}
                >
                  <div className="flex items-center pl-4 text-gray-400">
                    <Mail className="h-4 w-4" />
                  </div>
                  <input
                    type="email"
                    name="marketBriefEmail"
                    aria-label="Email address for Market Briefs"
                    aria-invalid={Boolean(error)}
                    placeholder="Enter your email address..."
                    value={email}
                    onChange={(e) => handleEmailChange(e.target.value)}
                    onBlur={handleBlur}
                    disabled={isLoading}
                    className="bg-transparent px-3 py-3.5 text-xs text-[#0A1D37] focus:outline-none w-full font-sans placeholder:text-slate-500"
                  />
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="bg-[#C5A02E] hover:bg-[#A68625] disabled:bg-slate-600 text-white px-5 sm:px-7 font-bold text-[10px] uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <span>Subscribe</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                </div>

                {error && (
                  <p className="text-[11px] text-rose-400 font-sans pl-1 flex items-center gap-1.5" role="alert">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{error}</span>
                  </p>
                )}

                <p className="text-[10px] text-gray-400 italic px-1">
                  By subscribing, you agree to receive periodic market insight updates in accordance with our privacy policy.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
