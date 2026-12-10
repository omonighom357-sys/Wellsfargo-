import React, { useState } from 'react';
import { ArrowRight, ChevronDown, Menu, X, ShieldCheck, ArrowUpRight, Check } from 'lucide-react';
import { BrandMark } from './BrandMark';

interface LandingPageProps {
  onSignOn: () => void;
}

type InfoModalTopic =
  | null
  | 'checking'
  | 'savings'
  | 'credit'
  | 'enroll'
  | 'support'
  | 'routing'
  | 'security';

const FAQ_ITEMS = [
  {
    q: 'How do I enroll in Wells Fargo Online Banking?',
    a: 'Select "Enroll in Wells Fargo Online" and enter your Social Security number or Individual Taxpayer ID, your account or card number, and personal details to verify your identity and create your username and password.',
  },
  {
    q: 'Is there a fee to transfer money between accounts?',
    a: 'Standard transfers between your own Wells Fargo checking and savings accounts are free. Outgoing wire transfers and expedited transfers carry a fee that is clearly disclosed before you confirm.',
  },
  {
    q: 'How quickly are deposits available?',
    a: 'Direct deposits are typically available the morning they post. Mobile check deposits are generally available the next business day, subject to account history and verification.',
  },
  {
    q: 'What should I do if I forgot my password?',
    a: 'Select "Forgot password?" on the Sign On screen and follow the guided prompts to verify your identity via your primary phone number or email and reset your password.',
  },
];

const TOPIC_DETAILS: Record<
  Exclude<InfoModalTopic, null>,
  { title: string; subtitle: string; points: string[]; ctaLabel: string }
> = {
  checking: {
    title: 'Everyday Checking',
    subtitle: 'Designed for daily cash flow, direct deposits, and debit card access.',
    points: [
      '$0 monthly service fee with 10+ debit card purchases or $500+ in qualifying direct deposits each fee period (otherwise $10).',
      'Access to more than 11,000 Wells Fargo ATMs and 4,500+ branches nationwide.',
      'Real-time account alerts, mobile check deposit, and built-in card lock controls.',
    ],
    ctaLabel: 'Sign On to Online Banking',
  },
  savings: {
    title: 'Way2Save Savings',
    subtitle: 'Automated savings tools that grow steadily alongside your checking activity.',
    points: [
      '$25 minimum opening deposit with automatic Save As You Go transfers ($1 per qualifying debit purchase).',
      'Overdraft protection linking directly to your Everyday Checking account.',
      'Monthly service fee waived with a $300 minimum daily balance or recurring automatic transfers.',
    ],
    ctaLabel: 'Open Online Banking',
  },
  credit: {
    title: 'Active Cash Card',
    subtitle: 'Simple, unlimited cash rewards with zero category tracking required.',
    points: [
      'Earn unlimited 2% cash rewards on eligible purchases every day.',
      '$0 annual fee and $200 cash rewards bonus offer after spending $500 in the first 3 months.',
      'Includes Zero Liability protection and cellular telephone protection when paying your bill with the card.',
    ],
    ctaLabel: 'Open Online Banking',
  },
  enroll: {
    title: 'Enroll in Wells Fargo Online',
    subtitle: 'Manage checking, savings, and cards in one secure place.',
    points: [
      'View real-time account activity, deposit checks, and transfer funds 24/7.',
      'Enroll using your Social Security number or Individual Taxpayer ID and account number.',
      'Already enrolled? Continue to Sign On to access your online banking portal.',
    ],
    ctaLabel: 'Continue to Sign On',
  },
  support: {
    title: 'Customer Service & Locations',
    subtitle: '24/7 account assistance and nationwide branch access.',
    points: [
      'General Banking Support: 1-800-869-3557 (available 24 hours a day, 7 days a week).',
      'Credit Card & Lending Inquiries: 1-800-642-4720.',
      'Online banking messaging, branch appointments, and ATM locator available after Sign On.',
    ],
    ctaLabel: 'Sign On to Account',
  },
  routing: {
    title: 'Routing & Account Numbers',
    subtitle: 'Use your direct deposit and wire routing details safely.',
    points: [
      'Everyday Checking Domestic ACH & Direct Deposit Routing: 121000248.',
      'Way2Save Savings Direct Deposit Routing: 121000248.',
      'Sign on to view and copy your full account numbers inside Account Summary.',
    ],
    ctaLabel: 'Sign On to View',
  },
  security: {
    title: 'Security & Fraud Protection',
    subtitle: 'Multi-layered safeguards protecting every session and transaction.',
    points: [
      '256-bit TLS encryption and automatic session timeout protection.',
      'Zero Liability coverage for promptly reported unauthorized debit or credit transactions.',
      'Instant debit card lock controls and real-time account activity alerts.',
    ],
    ctaLabel: 'Proceed to Sign On',
  },
};

export const LandingPage: React.FC<LandingPageProps> = ({ onSignOn }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [infoModal, setInfoModal] = useState<InfoModalTopic>(null);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#3D3633] overflow-x-hidden">
      {/* Masthead: 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#D71E28] border-b-4 border-[#FFCD41]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 md:gap-8">
          <BrandMark onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} variant="on-red" />

          <nav className="hidden md:flex items-center gap-7 text-[15px] font-medium text-white/95" aria-label="Primary navigation">
            <button
              type="button"
              onClick={() => scrollToSection('accounts-suite')}
              className="hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Personal
            </button>
            <button
              type="button"
              onClick={() => setInfoModal('savings')}
              className="hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Savings
            </button>
            <button
              type="button"
              onClick={() => setInfoModal('credit')}
              className="hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Credit Cards
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('common-questions')}
              className="hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Support
            </button>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onSignOn}
              className="bg-white text-[#171413] hover:bg-[#FAF8F6] font-semibold text-sm px-4 py-2 sm:px-5 sm:py-2.5 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign On
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 text-white hover:bg-white/10 rounded-lg cursor-pointer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#B01C24] border-t border-white/15 px-4 py-3 space-y-1">
            {[
              { label: 'Personal Checking', action: () => scrollToSection('accounts-suite') },
              { label: 'Way2Save Savings', action: () => { setMobileMenuOpen(false); setInfoModal('savings'); } },
              { label: 'Active Cash Card', action: () => { setMobileMenuOpen(false); setInfoModal('credit'); } },
              { label: 'Common Questions', action: () => scrollToSection('common-questions') },
              { label: 'Customer Service', action: () => { setMobileMenuOpen(false); setInfoModal('support'); } },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.action}
                className="block w-full text-left px-3 py-2.5 text-sm font-medium text-white rounded-md hover:bg-white/10 cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-b from-white via-[#FAF8F6] to-[#F3EFEA] border-b border-[#E4DFDA]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <h1 className="font-serif text-[clamp(2.25rem,4.2vw,3.5rem)] leading-[1.1] tracking-tight font-semibold text-[#171413]">
                Banking that works as hard as you do
              </h1>
              <span className="block w-14 h-[2px] bg-[#FFCD41] my-5" aria-hidden="true" />
              <p className="text-lg sm:text-[19px] leading-relaxed text-[#4E4643] max-w-2xl">
                Checking, savings, credit, and lending — all in one place, with 24/7 access to your money and $0 monthly service fee on Everyday Checking when you meet simple monthly requirements.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onSignOn}
                  className="inline-flex items-center justify-center gap-2 bg-[#D71E28] hover:bg-[#B01C24] text-white font-semibold text-base px-7 py-3.5 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Sign On to Online Banking</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setInfoModal('enroll')}
                  className="inline-flex items-center justify-center bg-white hover:bg-[#FAF8F6] text-[#171413] border border-[#C9C1BC] font-semibold text-base px-6 py-3.5 rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open an Account
                </button>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#6E6663]">
                <span>
                  Not enrolled?{' '}
                  <button
                    type="button"
                    onClick={() => setInfoModal('enroll')}
                    className="text-[#5A469B] font-medium hover:underline cursor-pointer"
                  >
                    Enroll in Wells Fargo Online
                  </button>
                </span>
                <span aria-hidden="true">·</span>
                <span>Member FDIC</span>
                <span aria-hidden="true">·</span>
                <span>Equal Housing Lender</span>
              </div>
            </div>

            {/* Domain-native Visual Composition: Generic Card & Product Highlights */}
            <div className="lg:col-span-5">
              <div className="bg-white border border-[#E4DFDA] rounded-xl p-5 sm:p-7 shadow-[0_8px_30px_rgba(23,20,19,0.06)]">
                {/* Stylized Crimson Debit Card */}
                <div className="rounded-lg bg-gradient-to-br from-[#D71E28] via-[#B81822] to-[#871018] p-5 text-white relative overflow-hidden">
                  <div
                    className="absolute inset-0 opacity-15 pointer-events-none"
                    style={{
                      backgroundImage:
                        'radial-gradient(circle at 85% 15%, #FFCD41 0%, transparent 45%)',
                    }}
                  />
                  <div className="relative flex items-center justify-between gap-2">
                    <span className="font-serif text-sm tracking-[0.12em] font-semibold">
                      WELLS FARGO
                    </span>
                    <span className="text-xs text-white/85 font-medium">Everyday Checking</span>
                  </div>
                  <div className="relative mt-7 flex items-center gap-3">
                    <div className="w-9 h-7 rounded-[4px] bg-[#FFCD41]/90 border border-[#FFE58F]/60 shrink-0" />
                    <span className="font-mono text-xs sm:text-sm tracking-[0.14em] sm:tracking-[0.2em] text-white/90 whitespace-nowrap">
                      •••• •••• •••• ••••
                    </span>
                  </div>
                  <div className="relative mt-6 flex items-end justify-between">
                    <div>
                      <div className="text-[11px] text-white/75">Card type</div>
                      <div className="text-sm font-semibold tracking-wide">PERSONAL DEBIT</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[11px] text-white/75">Debit</div>
                      <div className="font-serif text-sm font-bold italic tracking-wider">VISA</div>
                    </div>
                  </div>
                </div>

                {/* Clean Unboxed Account Benefits Summary */}
                <div className="mt-6 pt-5 border-t border-[#E4DFDA]">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="text-xs text-[#6E6663]">Wells Fargo Online</div>
                      <div className="text-lg sm:text-xl font-semibold text-[#171413] mt-0.5">
                        24/7 Account Access
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onSignOn}
                      className="text-sm font-semibold text-[#D71E28] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Sign On</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-4 pt-4 border-t border-[#F0ECE8] grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-xs text-[#6E6663]">Monthly service fee</div>
                      <div className="font-semibold text-[#171413] tabular-nums mt-0.5">
                        $0 with qualifying activity
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-[#6E6663]">Active Cash Card</div>
                      <div className="font-semibold text-[#171413] tabular-nums mt-0.5">
                        Unlimited 2% rewards
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Suite: Asymmetric Bento Grid */}
      <section id="accounts-suite" className="py-14 sm:py-20 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#171413] tracking-tight">
              Find what fits your life
            </h2>
            <span className="block w-14 h-[2px] bg-[#FFCD41] my-4" aria-hidden="true" />
            <p className="text-base sm:text-lg text-[#5C5552]">
              Straightforward everyday accounts with transparent terms, automated savings, and flat-rate cash rewards.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Marquee Card (2 cols wide on desktop) */}
            <article className="lg:col-span-2 bg-[#FAF8F6] border border-[#E4DFDA] rounded-xl p-7 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="text-xs font-medium text-[#6E6663]">
                  01 · Primary Checking
                </div>
                <h3 className="font-serif text-2xl sm:text-[26px] font-semibold text-[#171413] mt-2">
                  Everyday Checking
                </h3>
                <p className="text-base text-[#4E4643] mt-3 max-w-xl leading-relaxed">
                  No monthly service fee when you make 10 or more posted debit card purchases or receive $500 or more in qualifying direct deposits during each fee period.
                </p>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-5 pt-6 border-t border-[#E4DFDA]">
                  <div>
                    <div className="text-2xl font-semibold text-[#171413] tabular-nums">$0</div>
                    <div className="text-xs text-[#6E6663] mt-1">Monthly fee with qualifying activity</div>
                  </div>
                  <div>
                    <div className="text-2xl font-semibold text-[#171413] tabular-nums">11,000+</div>
                    <div className="text-xs text-[#6E6663] mt-1">Fee-free ATMs nationwide</div>
                  </div>
                  <div>
                    <div className="text-2xl font-semibold text-[#171413] tabular-nums">24/7</div>
                    <div className="text-xs text-[#6E6663] mt-1">Instant alerts &amp; card lock controls</div>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setInfoModal('checking')}
                  className="text-sm font-semibold text-[#5A469B] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Compare checking accounts</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>

            {/* Companion Card */}
            <article className="bg-white border border-[#E4DFDA] rounded-xl p-7 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="text-xs font-medium text-[#6E6663]">
                  02 · Automated Savings
                </div>
                <h3 className="font-serif text-2xl font-semibold text-[#171413] mt-2">
                  Way2Save Savings
                </h3>
                <p className="text-base text-[#4E4643] mt-3 leading-relaxed">
                  Save automatically with every debit card purchase and watch your reserve balance grow steadily — $25 minimum to open.
                </p>
              </div>

              <div className="mt-8 pt-5 border-t border-[#F0ECE8]">
                <button
                  type="button"
                  onClick={() => setInfoModal('savings')}
                  className="text-sm font-semibold text-[#5A469B] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>See savings options</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>

            {/* Full-width Horizontal Card */}
            <article className="lg:col-span-3 bg-white border border-[#E4DFDA] rounded-xl p-7 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="max-w-2xl">
                <div className="text-xs font-medium text-[#6E6663]">
                  03 · Cash Rewards Credit
                </div>
                <h3 className="font-serif text-2xl font-semibold text-[#171413] mt-2">
                  Active Cash Card
                </h3>
                <p className="text-base text-[#4E4643] mt-2 leading-relaxed">
                  Earn unlimited 2% cash rewards on eligible purchases with $0 annual fee and a $200 cash rewards bonus offer after qualifying spend.
                </p>
              </div>
              <div className="shrink-0">
                <button
                  type="button"
                  onClick={() => setInfoModal('credit')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#171413] text-sm font-semibold text-[#171413] hover:bg-[#FAF8F6] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>View credit cards</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Common Questions */}
      <section id="common-questions" className="py-14 sm:py-20 bg-[#F3EFEA] border-t border-[#E4DFDA]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4">
              <h2 className="font-serif text-3xl font-semibold text-[#171413] tracking-tight">
                Common questions
              </h2>
              <span className="block w-14 h-[2px] bg-[#FFCD41] my-4" aria-hidden="true" />
              <p className="text-base text-[#5C5552]">
                Quick answers on enrollment, account transfers, deposit availability, and password recovery.
              </p>
              <button
                type="button"
                onClick={() => setInfoModal('support')}
                className="mt-6 text-sm font-semibold text-[#5A469B] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Contact Customer Service</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="lg:col-span-8 divide-y divide-[#DDD6CF] border-t border-b border-[#DDD6CF]">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
                    >
                      <span className="text-base sm:text-lg font-semibold text-[#171413] group-hover:text-[#D71E28] transition-colors">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-[#D71E28] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="pb-5 pr-8 text-[15px] leading-relaxed text-[#4E4643]">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="bg-[#FAF8F6] border-t border-[#E4DFDA] py-12 mt-auto">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 pb-10 border-b border-[#E4DFDA] text-sm">
            <div>
              <h4 className="font-semibold text-[#171413] mb-3">Accounts</h4>
              <ul className="space-y-2 text-[#5C5552]">
                <li><button type="button" onClick={() => setInfoModal('checking')} className="hover:underline cursor-pointer">Checking</button></li>
                <li><button type="button" onClick={() => setInfoModal('savings')} className="hover:underline cursor-pointer">Savings</button></li>
                <li><button type="button" onClick={() => setInfoModal('credit')} className="hover:underline cursor-pointer">Credit cards</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-[#171413] mb-3">Services</h4>
              <ul className="space-y-2 text-[#5C5552]">
                <li><button type="button" onClick={onSignOn} className="hover:underline cursor-pointer">Online banking</button></li>
                <li><button type="button" onClick={onSignOn} className="hover:underline cursor-pointer">Bill pay</button></li>
                <li><button type="button" onClick={() => setInfoModal('enroll')} className="hover:underline cursor-pointer">Mobile enrollment</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-[#171413] mb-3">Help</h4>
              <ul className="space-y-2 text-[#5C5552]">
                <li><button type="button" onClick={() => setInfoModal('support')} className="hover:underline cursor-pointer">Customer service</button></li>
                <li><button type="button" onClick={() => setInfoModal('routing')} className="hover:underline cursor-pointer">Routing numbers</button></li>
                <li><button type="button" onClick={() => setInfoModal('security')} className="hover:underline cursor-pointer">Report fraud</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-[#171413] mb-3">Security</h4>
              <ul className="space-y-2 text-[#5C5552]">
                <li><button type="button" onClick={() => setInfoModal('security')} className="hover:underline cursor-pointer">Privacy &amp; encryption</button></li>
                <li><button type="button" onClick={() => setInfoModal('routing')} className="hover:underline cursor-pointer">Disclosures</button></li>
              </ul>
            </div>
          </div>
          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#6E6663]">
            <p>
              Unofficial demo recreation of wells fargo.com — not affiliated with Wells Fargo &amp; Company. Member FDIC. Equal Housing Lender.
            </p>
          </div>
        </div>
      </footer>

      {/* Info Modal / Mobile Sheet */}
      {infoModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-4"
          onClick={() => setInfoModal(null)}
        >
          <div
            className="bg-white border border-[#E4DFDA] rounded-t-2xl sm:rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-xl relative max-h-[90vh] overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-labelledby="landing-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-[#D6CEC6] rounded-full mx-auto mb-4 sm:hidden" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setInfoModal(null)}
              className="absolute right-4 top-4 p-2 text-[#6E6663] hover:text-[#171413] rounded-lg cursor-pointer"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs font-medium text-[#6E6663]">
              <ShieldCheck className="w-4 h-4 text-[#D71E28]" />
              <span>Wells Fargo Online Information</span>
            </div>
            <h3 id="landing-modal-title" className="font-serif text-2xl font-semibold text-[#171413] mt-2">
              {TOPIC_DETAILS[infoModal].title}
            </h3>
            <p className="text-sm text-[#5C5552] mt-1.5">{TOPIC_DETAILS[infoModal].subtitle}</p>
            <ul className="mt-5 space-y-3 border-t border-[#E4DFDA] pt-5">
              {TOPIC_DETAILS[infoModal].points.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5 text-sm text-[#3D3633] leading-relaxed">
                  <Check className="w-4 h-4 text-[#0A7E3E] shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <div className="mt-7 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="px-4 py-2 text-sm font-medium text-[#3D3633] border border-[#C9C1BC] rounded-full hover:bg-[#FAF8F6] cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setInfoModal(null);
                  onSignOn();
                }}
                className="px-5 py-2 text-sm font-semibold text-white bg-[#D71E28] hover:bg-[#B01C24] rounded-full cursor-pointer"
              >
                {TOPIC_DETAILS[infoModal].ctaLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
