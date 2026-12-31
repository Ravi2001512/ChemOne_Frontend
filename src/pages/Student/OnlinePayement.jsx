import { Modal, LoadError, PageHeader } from "../../components/lms/Surface"
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import StudentNavbar from '../../components/StudentNavbar';
import API from '../../services/api';
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Calendar,
  Copy,
  Check,
  Banknote,
  X,
  Loader2,
  Upload,
  Image as ImageIcon,
  FileText,
  UserRound,
  Fingerprint,
} from 'lucide-react';
import toast from 'react-hot-toast';

/* ───────────────────────── constants ───────────────────────── */
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const CLASS_TYPES = [
  { value: 'theory', label: 'Theory' },
  { value: 'revision', label: 'Revision' },
  { value: 'paper', label: 'Paper' },
];
const DEFAULT_CLASS_FEES = { theory: 2500, revision: 2500, paper: 2500 };

/* ───────────────────────── component ───────────────────────── */
const OnlinePayment = () => {
  const navigate = useNavigate();

  /* ── auth ── */
  const currentUser = useMemo(() => {
    try {
      return JSON.parse(sessionStorage.getItem('user')) || null;
    } catch {
      return null;
    }
  }, []);
  const token = sessionStorage.getItem('token');

  useEffect(() => {
    if (!token || !currentUser) {
      navigate('/login', { replace: true });
    } else if (currentUser.role !== 'student') {
      navigate('/admin', { replace: true });
    }
  }, [token, currentUser, navigate]);

  /* ── state ── */
  const [paidClassMonths, setPaidClassMonths] = useState([]);
  const [pendingClassMonths, setPendingClassMonths] = useState([]);
  const [rejectedClassMonths, setRejectedClassMonths] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasConfig, setHasConfig] = useState(false);
  const [statusRefreshError, setStatusRefreshError] = useState('');
  const [selectedMonths, setSelectedMonths] = useState([]);
  const [selectedClassTypes, setSelectedClassTypes] = useState([]);
  const [classFees, setClassFees] = useState(DEFAULT_CLASS_FEES);
  const [paymentSlipStorageEnabled, setPaymentSlipStorageEnabled] = useState(false);
  const [bankDetails, setBankDetails] = useState({
    bankName: '',
    branch: '',
    accountName: '',
    accountNumber: '',
  });
  const [showBankDetails, setShowBankDetails] = useState(false);
  const [copied, setCopied] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [studentDetails, setStudentDetails] = useState({
    studentName: currentUser?.name || '',
    indexNumber: currentUser?.indexNumber || '',
  });
  const [paymentSlip, setPaymentSlip] = useState(null);
  const [slipPreview, setSlipPreview] = useState('');

  /* ── generate month list (current year) ── */
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth(); // 0-indexed

  const monthList = useMemo(() => {
    return MONTH_NAMES.map((name, idx) => {
      const key = `${currentYear}-${String(idx + 1).padStart(2, '0')}`;
      const classTypesToCheck = selectedClassTypes.length
        ? selectedClassTypes
        : CLASS_TYPES.map(({ value }) => value);
      const hasClassMonth = (payments, classType) =>
        payments.some(
          (payment) =>
            payment.months.includes(key) && payment.classTypes.includes(classType)
        );
      const paidTypes = classTypesToCheck.filter((classType) =>
        hasClassMonth(paidClassMonths, classType)
      );
      const pendingTypes = classTypesToCheck.filter((classType) =>
        hasClassMonth(pendingClassMonths, classType)
      );
      const rejectedTypes = classTypesToCheck.filter((classType) =>
        hasClassMonth(rejectedClassMonths, classType)
      );
      return {
        key,
        name,
        index: idx,
        isPaid: paidTypes.length === classTypesToCheck.length,
        isPending: pendingTypes.length > 0,
        isRejected: rejectedTypes.length > 0,
        hasClassConflict:
          selectedClassTypes.length > 0 &&
          (paidTypes.length > 0 || pendingTypes.length > 0),
        isPast: idx < currentMonth,
        isCurrent: idx === currentMonth,
        isFuture: idx > currentMonth,
      };
    });
  }, [
    paidClassMonths,
    pendingClassMonths,
    rejectedClassMonths,
    selectedClassTypes,
    currentMonth,
    currentYear,
  ]);

  const paidCount = monthList.filter((m) => m.isPaid).length;
  const pendingCount = monthList.filter((m) => m.isPending).length;

  const paidMonthsByClass = useMemo(
    () =>
      Object.fromEntries(
        CLASS_TYPES.map(({ value }) => [
          value,
          [
            ...new Set(
              paidClassMonths
                .filter((payment) => payment.classTypes.includes(value))
                .flatMap((payment) => payment.months)
                .filter((month) => month.startsWith(`${currentYear}-`))
            ),
          ].sort(),
        ])
      ),
    [paidClassMonths, currentYear]
  );

  /* ── refresh payment status while the student page is open ── */
  useEffect(() => {
    let active = true;
    let refreshing = false;
    const fetchPayments = async (initialLoad = false) => {
      if (refreshing) return;
      refreshing = true;
      try {
        const res = await API.get('/payments/config');
        if (!active) return;
        const fees = res.data.classFees || {};
        setClassFees(
          Object.fromEntries(
            CLASS_TYPES.map(({ value }) => [
              value,
              Number(fees[value] ?? res.data.monthlyFee ?? DEFAULT_CLASS_FEES[value]),
            ])
          )
        );
        setBankDetails(res.data.bankDetails);
        const legacyStatus = (months) =>
          months?.length
            ? [{ months, classTypes: CLASS_TYPES.map(({ value }) => value) }]
            : [];
        setPaidClassMonths(res.data.paidClassMonths || legacyStatus(res.data.paidMonths));
        setPendingClassMonths(res.data.pendingClassMonths || legacyStatus(res.data.pendingMonths));
        setRejectedClassMonths(res.data.rejectedClassMonths || legacyStatus(res.data.rejectedMonths));
        setPaymentSlipStorageEnabled(res.data.paymentSlipStorageEnabled);
        setHasConfig(true);
        setStatusRefreshError('');
      } catch (err) {
        if (active) {
          const message = err.response?.data?.message || 'Unable to refresh payment status.';
          setStatusRefreshError(message);
        }
      } finally {
        refreshing = false;
        if (active && initialLoad) {
          setLoading(false);
        }
      }
    };

    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') fetchPayments();
    };

    fetchPayments(true);
    const intervalId = window.setInterval(refreshWhenVisible, 15000);
    window.addEventListener('focus', refreshWhenVisible);
    document.addEventListener('visibilitychange', refreshWhenVisible);

    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', refreshWhenVisible);
      document.removeEventListener('visibilitychange', refreshWhenVisible);
    };
  }, []);

  /* ── toggle month selection ── */
  const toggleMonth = (key) => {
    const month = monthList.find((item) => item.key === key);
    if (!selectedClassTypes.length || month?.isFuture || month?.hasClassConflict) return;
    setSelectedMonths((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const toggleClassType = (classType) => {
    setSelectedClassTypes((previous) =>
      previous.includes(classType)
        ? previous.filter((item) => item !== classType)
        : [...previous, classType]
    );
    setSelectedMonths([]);
  };

  /* ── copy to clipboard ── */
  const copyToClipboard = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopied(field);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(null), 2000);
  };

  const handleSlipUpload = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Payment slip must be 5MB or smaller.');
      return;
    }
    if (!['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(file.type)) {
      toast.error('Upload a JPG, PNG, WebP, or PDF payment slip.');
      return;
    }
    setPaymentSlip(file);
    setSlipPreview(file.type.startsWith('image/') ? URL.createObjectURL(file) : '');
  };

  useEffect(() => () => {
    if (slipPreview) URL.revokeObjectURL(slipPreview);
  }, [slipPreview]);

  const handleSlipSubmit = async (event) => {
    event.preventDefault();
    if (selectedMonths.length === 0) {
      toast.error('Please select at least one month');
      return;
    }
    if (selectedClassTypes.length === 0) {
      toast.error('Please select at least one class');
      return;
    }
    if (!paymentSlip) {
      toast.error('Upload your payment slip to continue.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('months', JSON.stringify(selectedMonths));
      formData.append('classTypes', JSON.stringify(selectedClassTypes));
      formData.append('studentName', studentDetails.studentName);
      formData.append('indexNumber', studentDetails.indexNumber);
      formData.append('slip', paymentSlip);
      const res = await API.post('/payments/slips', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success(res.data.message || 'Payment slip submitted for review.');
      setPendingClassMonths((payments) => [
        ...payments,
        { months: selectedMonths, classTypes: selectedClassTypes },
      ]);
      setShowPayModal(false);
      setSelectedMonths([]);
      setSelectedClassTypes([]);
      setPaymentSlip(null);
      setSlipPreview('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to submit payment slip.');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedClassFee = selectedClassTypes.reduce(
    (total, classType) => total + (classFees[classType] || 0),
    0
  );
  const totalSelected = selectedMonths.length * selectedClassFee;

  if (!token || !currentUser) return null;

  const selectedLabels = CLASS_TYPES.filter(({value}) => selectedClassTypes.includes(value))
  const hasClasses = selectedClassTypes.length > 0
  const hasMonths = selectedMonths.length > 0
  const bankFields = [
    ['Bank', bankDetails?.bankName],
    ['Branch', bankDetails?.branch],
    ['Account name', bankDetails?.accountName],
    ['Account number', bankDetails?.accountNumber],
  ]

  return (
    <div className="lm-page min-h-screen">
      <StudentNavbar />
      <main className="lm-payment">
        <PageHeader title="Online Payments" description="Review class fees and payment status.">
          <span className="lm-pay-year"><Calendar size={17}/>{MONTH_NAMES[currentMonth]} {currentYear}</span>
        </PageHeader>
        {loading ? <div role="status" className="lm-skeleton" aria-label="Loading payment status"/> :
          !hasConfig ? <LoadError message={statusRefreshError || 'Unable to load payment details.'} retry={() => window.location.reload()}/> :
          <>
            {statusRefreshError && <p role="alert" className="lms-alert"><AlertCircle size={18}/>
              {statusRefreshError} Showing the last available status. Retrying automatically.
            </p>}
            <div className="lm-pay-grid">
              <div>
                <section className="lm-pay-section" aria-labelledby="class-heading">
                  <h2 id="class-heading"><b>1</b>Select class</h2>
                  <p>Choose one or more classes. Prices are per month.</p>
                  <div className="lm-classes">
                    {CLASS_TYPES.map(({value,label}) => {
                      const selected = selectedClassTypes.includes(value)
                      return <button key={value} type="button" aria-pressed={selected}
                        onClick={() => toggleClassType(value)}>
                        <strong>{label}<i>{selected && <Check size={13}/>}</i></strong>
                        <span>Rs. {classFees[value].toLocaleString()}</span>
                        {paidMonthsByClass[value].length > 0 && <small>Paid · {paidMonthsByClass[value]
                          .map(key => MONTH_NAMES[Number(key.slice(5,7))-1].slice(0,3)).join(', ')}</small>}
                      </button>
                    })}
                  </div>
                </section>
                <section className="lm-pay-section" aria-labelledby="month-heading">
                  <h2 id="month-heading"><b>2</b>Select payment months</h2>
                  {hasClasses ? <>
                    <p>Choose unpaid months for the selected classes. Changing classes clears these selections.</p>
                    <div className="lm-months">
                      {monthList.map(month => {
                        const isSelected = selectedMonths.includes(month.key)
                        const isSelectable = selectedClassTypes.length > 0 && !month.hasClassConflict && !month.isFuture
                        const status = month.isPaid ? 'Paid' : month.isPending ? 'In review'
                          : month.hasClassConflict ? 'Part paid' : month.isFuture ? 'Upcoming'
                          : isSelected ? 'Selected' : month.isRejected ? 'Rejected'
                          : month.isCurrent ? 'Current' : 'Unpaid'
                        return <button type="button" key={month.key} data-status={status}
                          aria-pressed={isSelected} disabled={!isSelectable && !isSelected}
                          onClick={() => isSelectable && toggleMonth(month.key)}>
                          <strong>{month.name}</strong>
                          <small>{isSelected && isSelectable && <Check size={13}/>}{status}</small>
                        </button>
                      })}
                    </div>
                    {monthList.some(m => m.hasClassConflict && !m.isPaid) &&
                      <p>Months with a paid or pending class are unavailable for this combination. Select just the unpaid classes to see eligible months.</p>}
                  </> : <p className="lm-month-note"><Calendar size={17}/>Select a class to see available months.</p>}
                </section>
              </div>
              <div>
                <section className="lm-pay-section" aria-labelledby="summary-heading">
                  <h2 id="summary-heading"><b>3</b>Payment summary</h2>
                  <div className="lm-pay-badges">
                    <span><CheckCircle2 size={15}/>{paidCount} paid</span>
                    {pendingCount > 0 && <span><Clock size={15}/>{pendingCount} in review</span>}
                  </div>
                  <dl>
                    <div><dt>Student ID</dt><dd>{currentUser?.indexNumber || 'N/A'}</dd></div>
                    <div><dt>Batch</dt><dd>{currentUser?.batch || 'N/A'}</dd></div>
                    {hasClasses && <>
                      <div><dt>Classes</dt><dd>{selectedLabels.map(item => item.label).join(', ')}</dd></div>
                      <div><dt>Monthly fee</dt><dd>Rs. {selectedClassFee.toLocaleString()}</dd></div>
                      <div><dt>Months</dt><dd>{hasMonths ? monthList.filter(m => selectedMonths.includes(m.key))
                        .map(m => m.name.slice(0,3)).join(', ') : 'None selected'}</dd></div>
                    </>}
                    <div className="lm-total" aria-live="polite"><dt>Total payable</dt><dd>Rs. {totalSelected.toLocaleString()}</dd></div>
                  </dl>
                  <p>Payment status refreshes automatically.</p>
                </section>
                <section className="lm-pay-section" aria-labelledby="bank-heading">
                  <h2 id="bank-heading"><b>4</b>Bank details &amp; slip</h2>
                  {!paymentSlipStorageEnabled && <p className="lm-unavailable">
                    <AlertCircle size={18}/>Payment slip uploads are unavailable. Contact the academy for assistance.
                  </p>}
                  <button type="button" className="lm-bank-toggle" aria-expanded={showBankDetails}
                    aria-controls="lm-bank-info" onClick={() => setShowBankDetails(!showBankDetails)}>
                    <Banknote size={18}/>Bank transfer details
                    {showBankDetails ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
                  </button>
                  <div id="lm-bank-info" hidden={!showBankDetails}>
                    <dl>
                      {bankFields.map(([label,value]) => <div key={label}>
                        <dt>{label}</dt><dd>{value || 'Unavailable'}</dd>
                        {value && <button type="button" className="lms-icon" aria-label={'Copy '+label}
                          onClick={() => copyToClipboard(value,label)}>
                          {copied === label ? <Check size={16}/> : <Copy size={16}/>}
                        </button>}
                      </div>)}
                    </dl>
                    <p>Payment reference · {currentUser?.indexNumber || 'Student index number'}</p>
                  </div>
                  {paymentSlipStorageEnabled && (hasMonths ? <>
                    <p>Transfer the total shown using your index number as the reference. Your slip will be reviewed by an instructor.</p>
                    <button type="button" onClick={() => setShowPayModal(true)} className="lms-button lms-primary w-full mt-4">
                      <Upload size={17}/>Upload payment slip
                    </button>
                  </> : <p>Select a class and at least one month to continue.</p>)}
                </section>
              </div>
            </div>
          </>}
      </main>

      {/* ── PAYMENT MODAL ────────────────────────────────── */}
      {showPayModal && paymentSlipStorageEnabled && (
        <Modal label="Payment details" onDismiss={() => setShowPayModal(false)} className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowPayModal(false)}
          />

          <div
            className="lm-slip-dialog relative bg-ink-lighter border border-white/10 rounded-2xl shadow-2xl w-full max-w-lg overflow-y-auto animate-in zoom-in-95 duration-200"
          >
            <div className="bg-ink-lighter border-b border-white/10 p-4 flex items-center justify-between rounded-t-2xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-acid/10 border border-acid/30 flex items-center justify-center text-acid">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <h2 id="payment-slip-title" className="text-lg font-grotesk font-bold text-white">
                    Upload payment slip
                  </h2>
                  <p className="text-[10px] font-mono text-slate-400">
                    Send your receipt for review.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPayModal(false)}
                className="p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
                aria-label="Close upload form"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSlipSubmit}>
              <div className="lm-slip-fields">
                <div className="lm-slip-summary">
                  <div><span>Total amount</span><strong>Rs. {totalSelected.toLocaleString()}</strong></div>
                  <p>{selectedMonths.length} × Rs. {selectedClassFee.toLocaleString()} per month</p>
                  <p>{selectedLabels.map(({value, label}) =>
                    label + ' · Rs. ' + classFees[value].toLocaleString()
                  ).join('  /  ')}</p>
                  <p>{monthList.filter(m => selectedMonths.includes(m.key))
                    .map(m => m.name.slice(0,3)).join(', ')} {currentYear}</p>
                </div>

                <label className="block">
                  <span className="block text-xs font-mono text-slate-400 mb-1.5">
                    <UserRound className="inline w-3.5 h-3.5 mr-1" />
                    Student name
                  </span>
                  <input
                    type="text"
                    autoComplete="name"
                    maxLength={100}
                    value={studentDetails.studentName}
                    onChange={(event) =>
                      setStudentDetails((details) => ({
                        ...details,
                        studentName: event.target.value,
                      }))
                    }
                    className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm text-white focus:border-acid focus:outline-none"
                    required
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-mono text-slate-400 mb-1.5">
                    <Fingerprint className="inline w-3.5 h-3.5 mr-1" />
                    Student index number
                  </span>
                  <input
                    type="text"
                    maxLength={50}
                    value={studentDetails.indexNumber}
                    onChange={(event) =>
                      setStudentDetails((details) => ({
                        ...details,
                        indexNumber: event.target.value,
                      }))
                    }
                    className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm text-white focus:border-acid focus:outline-none"
                    required
                  />
                </label>

                <div>
                  <p className="text-xs font-mono text-slate-400 mb-2 uppercase tracking-wider">
                    Payment slip
                  </p>
                  {paymentSlip ? (
                    <div className="relative rounded-xl border border-white/10 p-3 flex items-center gap-3">
                      {slipPreview ? (
                        <img
                          src={slipPreview}
                          alt="Payment slip preview"
                          className="w-20 h-20 rounded-lg object-cover"
                        />
                      ) : (
                        <FileText className="w-10 h-10 text-acid flex-shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="text-sm text-white">{paymentSlip.name}</p>
                        <p className="text-xs text-slate-400">
                          {(paymentSlip.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setPaymentSlip(null);
                          setSlipPreview('');
                        }}
                        className="ml-auto p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white"
                        aria-label="Remove payment slip"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center p-4 rounded-xl border-2 border-dashed border-white/10 hover:border-acid/30 hover:bg-acid/5 transition-all cursor-pointer">
                      <ImageIcon className="w-8 h-8 text-slate-500 mb-2" />
                      <span className="text-xs font-mono text-slate-300 text-center">
                        Choose a payment slip
                      </span>
                      <span className="text-[10px] font-mono text-slate-500 mt-1">
                        JPG, PNG, WebP, or PDF · up to 5MB
                      </span>
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
                        onChange={handleSlipUpload}
                        className="sr-only"
                      />
                    </label>
                  )}
                </div>
              </div>

              <div className="lm-slip-footer bg-ink-lighter border-t border-white/10 rounded-b-2xl">
                <button
                  type="button"
                  onClick={() => setShowPayModal(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-white/10 text-sm font-mono text-slate-400 hover:bg-white/5 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-acid text-ink rounded-xl font-grotesk font-bold text-sm transition-all duration-200 hover:-translate-y-0.5 shadow-lg shadow-acid/20 disabled:opacity-50 disabled:hover:translate-y-0"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      Submit for verification
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default OnlinePayment;
