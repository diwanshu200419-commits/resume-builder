'use client';

import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { createClient } from '@/lib/supabase/client';
import {
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Bug,
  CreditCard,
  Sparkles,
  HelpCircle,
  Smile,
  MessageSquare,
} from 'lucide-react';

type CategoryType = 'complaint' | 'billing' | 'bug' | 'feature' | 'general';

const CATEGORIES: { id: CategoryType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'complaint', label: 'Complaint / Issue', icon: HelpCircle },
  { id: 'billing', label: 'Billing / Payment', icon: CreditCard },
  { id: 'bug', label: 'Report a Bug', icon: Bug },
  { id: 'feature', label: 'Feature Request', icon: Sparkles },
  { id: 'general', label: 'General Inquiry', icon: Smile },
];

export function DirectComplaintForm() {
  const [category, setCategory] = useState<CategoryType>('complaint');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [noReplyNeeded, setNoReplyNeeded] = useState(false);
  const [websiteHp, setWebsiteHp] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase.auth.getUser();
        if (active && data?.user) {
          setIsAuthenticated(true);
          if (data.user.email) setEmail(data.user.email);
          const fullName = data.user.user_metadata?.full_name;
          if (fullName) setName(fullName);
        }
      } catch {}
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/feedback/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          message: message.trim(),
          name: !isAuthenticated ? name.trim() : undefined,
          email: !isAuthenticated && !noReplyNeeded ? email.trim() : undefined,
          website_hp: websiteHp,
          noReplyNeeded,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not send your message. Please try again.');
      }

      setSubmitted(true);
      setMessage('');
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please email diwanshu200419@gmail.com directly.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="p-8 rounded-2xl bg-surface border border-emerald-500/30 text-center space-y-3">
        <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-text-primary">Message Sent Directly to Admin!</h3>
        <p className="text-xs text-text-secondary max-w-md mx-auto leading-relaxed">
          Your complaint or inquiry has been logged in our founder inbox and admin notifications. For urgent follow-ups, you can also email{' '}
          <a href="mailto:diwanshu200419@gmail.com" className="text-accent font-semibold hover:underline">
            diwanshu200419@gmail.com
          </a>.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setSubmitted(false)}
          className="text-xs"
        >
          Send Another Message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="p-5 sm:p-6 rounded-2xl bg-surface border border-border space-y-4">
      <div className="space-y-1">
        <h2 className="text-lg font-bold flex items-center gap-2 text-text-primary">
          <MessageSquare className="w-5 h-5 text-accent shrink-0" />
          <span>Direct Complaint &amp; Support Form</span>
        </h2>
        <p className="text-xs text-text-secondary">
          Send a direct message to founder Diwanshu &amp; the Admin Console — works whether you are signed in or visiting.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact_website_hp">Leave empty</label>
        <input
          id="contact_website_hp"
          type="text"
          value={websiteHp}
          onChange={(e) => setWebsiteHp(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div>
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-text-muted mb-1.5">
          Category
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {CATEGORIES.map((cat, idx) => {
            const Icon = cat.icon;
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`flex items-center gap-1.5 px-2.5 py-2 rounded-lg border text-xs font-medium transition-all min-w-0 ${
                  idx === CATEGORIES.length - 1 ? 'col-span-2 sm:col-span-1' : ''
                } ${
                  active
                    ? 'bg-accent/15 border-accent text-accent font-semibold'
                    : 'bg-surface-elevated border-border text-text-secondary hover:text-text-primary'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {!isAuthenticated && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="contact-name" className="block text-[11px] font-semibold uppercase tracking-wider text-text-muted mb-1">
              Your Name (Optional)
            </label>
            <Input
              id="contact-name"
              placeholder="e.g. Rahul Sharma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="text-xs bg-background border-border h-10"
            />
          </div>
          <div>
            <label htmlFor="contact-email" className="block text-[11px] font-semibold uppercase tracking-wider text-text-muted mb-1">
              Email Address {!noReplyNeeded && '*'}
            </label>
            <Input
              id="contact-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={noReplyNeeded}
              required={!noReplyNeeded}
              className="text-xs bg-background border-border h-10"
            />
          </div>
          <div className="sm:col-span-2 flex items-center gap-2">
            <input
              type="checkbox"
              id="contactNoReply"
              checked={noReplyNeeded}
              onChange={(e) => setNoReplyNeeded(e.target.checked)}
              className="w-3.5 h-3.5 rounded border-border text-accent"
            />
            <label htmlFor="contactNoReply" className="text-xs text-text-muted cursor-pointer select-none">
              Send anonymously (no email reply needed)
            </label>
          </div>
        </div>
      )}

      <div>
        <label htmlFor="contact-message" className="block text-[11px] font-semibold uppercase tracking-wider text-text-muted mb-1">
          Complaint / Message *
        </label>
        <Textarea
          id="contact-message"
          rows={4}
          placeholder="Describe your complaint, payment UTR/order ID, bug, or partnership inquiry..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          className="text-xs bg-background border-border leading-relaxed"
        />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-border">
        <span className="text-xs text-text-muted break-words">
          {isAuthenticated ? `Signed in as ${email}` : 'Delivered directly to Admin Console & diwanshu200419@gmail.com'}
        </span>
        <Button
          type="submit"
          disabled={loading || message.trim().length < 5}
          className="bg-accent hover:bg-accent-hover text-white text-xs font-bold gap-1.5 w-full sm:w-auto shrink-0"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
          <span>Send Direct Message</span>
        </Button>
      </div>
    </form>
  );
}
