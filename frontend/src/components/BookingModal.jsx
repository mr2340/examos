import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, Check, User, Phone, FileText, Layers, Sparkles, Send } from 'lucide-react';

const OBJECTIVES = [
  {
    id: 'academy',
    title: 'Academy Enrollment',
    desc: 'Join our intensive master tracks (Full-Stack, UI/UX, Mobile, or Private 1-on-1 Mentorship). Flexible installments accepted.',
    badge: 'Fast-Track Career',
    defaultMsg: 'I want to reserve a seat in the next GHDcodes Academy intake cohort.'
  },
  {
    id: 'agency',
    title: 'Hire Agency Pods',
    desc: 'Commission senior developer squads for Custom MVPs, FinTech integrations, or Cloud backend rescues.',
    badge: 'Enterprise Standard',
    defaultMsg: 'I want to commission an engineering squad for a custom software project.'
  },
  {
    id: 'promo10k',
    title: 'Claim ₦10k Website Offer',
    desc: 'Deploy an ultra-fast, mobile-optimized custom business landing page with direct WhatsApp checkout pipelines.',
    badge: 'Limited Promo',
    defaultMsg: 'I want to claim the special ₦10,000 Business Landing Page setup offer.'
  }
];

const BookingModal = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [selectedObjective, setSelectedObjective] = useState('academy');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    notes: ''
  });

  useEffect(() => {
    const handleOpen = (e) => {
      const typeObj = e.detail?.type || 'academy';
      if (['academy', 'agency', 'promo10k'].includes(typeObj)) {
        setSelectedObjective(typeObj);
      }
      setStep(1);
      setIsOpen(true);
    };

    window.addEventListener('openBookingModal', handleOpen);
    return () => window.removeEventListener('openBookingModal', handleOpen);
  }, []);

  const currentObjMeta = OBJECTIVES.find(o => o.id === selectedObjective);

  const handleNext = (e) => {
    e?.preventDefault();
    if (step === 1) {
      // Set default note if user hasn't typed anything yet
      if (!formData.notes.trim() && currentObjMeta) {
        setFormData(prev => ({ ...prev, notes: currentObjMeta.defaultMsg }));
      }
      setStep(2);
    } else if (step === 2) {
      if (!formData.name.trim() || !formData.phone.trim()) {
        alert('Please fill out your Name and Phone/WhatsApp number to proceed.');
        return;
      }
      setStep(3);
    }
  };

  const generateWhatsAppUrl = () => {
    const baseNum = "2348100000000";
    const textMsg = `Hello GHDcodes Directors!\n\n*Objective*: ${currentObjMeta?.title}\n*Client Name*: ${formData.name.trim()}\n*Contact Phone*: ${formData.phone.trim()}\n*Specific Request*: ${formData.notes.trim()}`;
    return `https://wa.me/${baseNum}?text=${encodeURIComponent(textMsg)}`;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="modal-backdrop">
          {/* Backdrop layer intercepting outer click */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-overlay-bg"
            onClick={() => setIsOpen(false)}
          />

          {/* Dialog Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="booking-modal-box"
          >
            {/* Header */}
            <div className="modal-header">
              <div className="header-titles">
                <span className="modal-badge"><Sparkles size={12} /> Enterprise Booking Console</span>
                <h3 className="modal-main-title">GHDcodes Service Interface</h3>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="modal-close-btn"
                aria-label="Close dialog"
              >
                <X size={20} />
              </button>
            </div>

            {/* Stepper tracking dots bar */}
            <div className="modal-stepper-bar">
              <div className={`stepper-dot ${step >= 1 ? 'active' : ''}`} />
              <div className={`stepper-line ${step >= 2 ? 'active' : ''}`} />
              <div className={`stepper-dot ${step >= 2 ? 'active' : ''}`} />
              <div className={`stepper-line ${step >= 3 ? 'active' : ''}`} />
              <div className={`stepper-dot ${step >= 3 ? 'active' : ''}`} />
            </div>
            <div className="stepper-labels">
              <span className={step >= 1 ? 'active-text' : ''}>1. Target</span>
              <span className={step >= 2 ? 'active-text' : ''}>2. Specs</span>
              <span className={step >= 3 ? 'active-text' : ''}>3. Dispatch</span>
            </div>

            {/* Step 1: Objective Selector */}
            {step === 1 && (
              <div className="modal-body-step">
                <h4 className="step-title">Select Targeted Allocation Path:</h4>
                <div className="objectives-grid">
                  {OBJECTIVES.map((obj) => (
                    <div
                      key={obj.id}
                      className={`objective-option-card ${selectedObjective === obj.id ? 'selected' : ''}`}
                      onClick={() => setSelectedObjective(obj.id)}
                    >
                      <div className="option-top">
                        <span className="option-badge">{obj.badge}</span>
                        <div className="radio-indicator">
                          {selectedObjective === obj.id && <span className="inner-dot" />}
                        </div>
                      </div>
                      <h5 className="option-title">{obj.title}</h5>
                      <p className="option-desc">{obj.desc}</p>
                    </div>
                  ))}
                </div>

                <div className="modal-footer-actions">
                  <button 
                    type="button" 
                    className="btn btn-primary next-btn"
                    onClick={handleNext}
                  >
                    <span>Configure Details</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Contact Form Specifications */}
            {step === 2 && (
              <form onSubmit={handleNext} className="modal-body-step">
                <h4 className="step-title">Client Identity & Brief Allocation:</h4>
                
                <div className="form-fields-array">
                  <div className="field-group">
                    <label className="field-label"><User size={14} /> Full Name / Organization</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Adebayo David"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      className="modal-input"
                      required
                      autoFocus
                    />
                  </div>

                  <div className="field-group">
                    <label className="field-label"><Phone size={14} /> WhatsApp or Calling Number</label>
                    <input 
                      type="tel" 
                      placeholder="e.g. +234 810 000 0000"
                      value={formData.phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      className="modal-input"
                      required
                    />
                  </div>

                  <div className="field-group">
                    <label className="field-label"><FileText size={14} /> Core Brief / Specific Tier Target</label>
                    <textarea 
                      rows={3}
                      placeholder="Describe your primary targets, timeframe expectations, or specific stack requirements..."
                      value={formData.notes}
                      onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                      className="modal-textarea"
                    />
                  </div>
                </div>

                <div className="modal-footer-actions row-between">
                  <button 
                    type="button" 
                    className="btn-text-link"
                    onClick={() => setStep(1)}
                  >
                    Back to Paths
                  </button>
                  <button 
                    type="submit" 
                    className="btn btn-primary next-btn"
                  >
                    <span>Confirm Dispatch</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </form>
            )}

            {/* Step 3: Verified Gateway Routing */}
            {step === 3 && (
              <div className="modal-body-step final-step-align">
                <div className="success-pulse-circle">
                  <Check size={32} />
                </div>
                <h4 className="step-title text-center" style={{ marginBottom: '0.4rem' }}>Specification Matrix Ready</h4>
                <p className="final-desc text-center">
                  Your requirements summary is compiled securely. Clicking below interfaces directly with our enterprise intake pipeline via WhatsApp for zero-delay response.
                </p>

                <div className="dispatch-summary-box">
                  <div className="summary-row">
                    <span className="s-lbl">Allocation Path:</span>
                    <span className="s-val highlight-val">{currentObjMeta?.title}</span>
                  </div>
                  <div className="summary-row">
                    <span className="s-lbl">Client Persona:</span>
                    <span className="s-val">{formData.name}</span>
                  </div>
                  <div className="summary-row">
                    <span className="s-lbl">Route socket:</span>
                    <span className="s-val">{formData.phone}</span>
                  </div>
                </div>

                <div className="modal-footer-actions col-align">
                  <a 
                    href={generateWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary final-whatsapp-btn"
                    onClick={() => {
                      // Automatically dismiss console modal after outbound window transition
                      setTimeout(() => setIsOpen(false), 500);
                    }}
                  >
                    <Send size={16} />
                    <span>Interface Live Over WhatsApp</span>
                  </a>
                  
                  <button 
                    type="button"
                    className="btn-text-link"
                    onClick={() => setStep(2)}
                    style={{ marginTop: '0.75rem' }}
                  >
                    Edit Specifications
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default BookingModal;
