import React, { useState, useEffect } from 'react';
import { Save, Settings2, Globe, ShieldCheck, CreditCard, AlertCircle } from 'lucide-react';
import GlassCard from '../../../components/ui/GlassCard';
import GlassButton from '../../../components/ui/GlassButton';
import { adminService } from '../../../services/adminService';

const AdminSettings = () => {
  const [settings, setSettings] = useState({});
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        setLoading(true);
        const res = await adminService.getSettings();
        setSettings(res.data || {});
      } catch (err) {
        console.error('Error loading settings:', err);
        setError('Failed to load settings.');
      } finally {
        setLoading(false);
      }
    };
    loadSettings();
  }, []);

  const handleChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleCheckboxChange = (key, e) => {
    setSettings(prev => ({ ...prev, [key]: e.target.checked ? 'true' : 'false' }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      setSuccess(false);
      
      // Submit entire settings dictionary to update any modified fields
      await adminService.updateSettings(settings);
      
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error('Save error:', err);
      setError('Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'security':
        return (
          <>
            <GlassCard delay={0.1} className="p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6 border-b border-slate-900/10 dark:border-white/10 pb-4">Access Control</h3>
              <div className="space-y-5 max-w-2xl">
                <label className="flex items-center gap-3 p-4 border border-slate-900/10 dark:border-white/10 bg-slate-900/5 dark:bg-white/5 rounded-xl cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={settings.allow_registration === 'true'}
                    onChange={(e) => handleCheckboxChange('allow_registration', e)}
                    className="w-5 h-5 rounded text-indigo-500 focus:ring-indigo-500/50"
                  />
                  <div>
                    <span className="block text-sm font-medium text-slate-900 dark:text-white">Allow Public Registration</span>
                    <span className="block text-xs text-slate-500">If disabled, only admins can add new students.</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-4 border border-slate-900/10 dark:border-white/10 bg-slate-900/5 dark:bg-white/5 rounded-xl cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={settings.require_2fa === 'true'}
                    onChange={(e) => handleCheckboxChange('require_2fa', e)}
                    className="w-5 h-5 rounded text-indigo-500 focus:ring-indigo-500/50"
                  />
                  <div>
                    <span className="block text-sm font-medium text-slate-900 dark:text-white">Require 2FA</span>
                    <span className="block text-xs text-slate-500">Enforce Two-Factor Authentication for all coaches and admins.</span>
                  </div>
                </label>
              </div>
            </GlassCard>
            
            <GlassCard delay={0.2} className="p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6 border-b border-slate-900/10 dark:border-white/10 pb-4">Session Settings</h3>
              <div className="space-y-5 max-w-2xl">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Session Timeout (minutes)</label>
                  <input 
                    type="number" 
                    value={settings.session_timeout || '120'} 
                    onChange={(e) => handleChange('session_timeout', e.target.value)}
                    className="w-full px-4 py-2.5 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  />
                </div>
              </div>
            </GlassCard>
          </>
        );

      case 'billing':
        return (
          <GlassCard delay={0.1} className="p-6">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6 border-b border-slate-900/10 dark:border-white/10 pb-4">Paystack Integration</h3>
            <div className="space-y-5 max-w-2xl">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Public Key</label>
                <input 
                  type="text" 
                  value={settings.paystack_public_key || ''} 
                  onChange={(e) => handleChange('paystack_public_key', e.target.value)}
                  className="w-full px-4 py-2.5 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-mono"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Secret Key (Hidden)</label>
                <input 
                  type="password" 
                  value={settings.paystack_secret_key || ''} 
                  onChange={(e) => handleChange('paystack_secret_key', e.target.value)}
                  className="w-full px-4 py-2.5 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-mono"
                />
              </div>
              <label className="flex items-center gap-3 p-4 border border-slate-900/10 dark:border-white/10 bg-slate-900/5 dark:bg-white/5 rounded-xl cursor-pointer mt-4">
                <input 
                  type="checkbox" 
                  checked={settings.allow_installments === 'true'}
                  onChange={(e) => handleCheckboxChange('allow_installments', e)}
                  className="w-5 h-5 rounded text-indigo-500 focus:ring-indigo-500/50"
                />
                <div>
                  <span className="block text-sm font-medium text-slate-900 dark:text-white">Allow Installments</span>
                  <span className="block text-xs text-slate-500">Enable split payments for high-ticket courses.</span>
                </div>
              </label>
            </div>
          </GlassCard>
        );

      case 'advanced':
        return (
          <>
            <GlassCard delay={0.1} className="p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6 border-b border-slate-900/10 dark:border-white/10 pb-4">Cloudinary Config (Images)</h3>
              <div className="space-y-5 max-w-2xl">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Cloud Name</label>
                  <input 
                    type="text" 
                    value={settings.cloudinary_cloud_name || ''} 
                    onChange={(e) => handleChange('cloudinary_cloud_name', e.target.value)}
                    className="w-full px-4 py-2.5 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Upload Preset</label>
                  <input 
                    type="text" 
                    value={settings.cloudinary_preset || ''} 
                    onChange={(e) => handleChange('cloudinary_preset', e.target.value)}
                    className="w-full px-4 py-2.5 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  />
                </div>
              </div>
            </GlassCard>

            <GlassCard delay={0.2} className="p-6 mt-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6 border-b border-slate-900/10 dark:border-white/10 pb-4">SMTP configuration</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-2xl">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">SMTP Host</label>
                  <input 
                    type="text" 
                    value={settings.smtp_host || ''} 
                    onChange={(e) => handleChange('smtp_host', e.target.value)}
                    className="w-full px-4 py-2.5 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">SMTP Port</label>
                  <input 
                    type="text" 
                    value={settings.smtp_port || ''} 
                    onChange={(e) => handleChange('smtp_port', e.target.value)}
                    className="w-full px-4 py-2.5 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  />
                </div>
              </div>
            </GlassCard>
            
            <GlassCard delay={0.3} className="p-6 mt-6 border-red-500/30">
              <h3 className="text-lg font-semibold text-red-500 mb-4 pb-4 border-b border-red-500/20">Danger Zone</h3>
              <label className="flex items-center gap-3 p-4 border border-red-500/30 bg-red-500/5 rounded-xl cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={settings.maintenance_mode === 'true'}
                  onChange={(e) => handleCheckboxChange('maintenance_mode', e)}
                  className="w-5 h-5 rounded text-red-500 focus:ring-red-500/50"
                />
                <div>
                  <span className="block text-sm font-medium text-red-400">Enable Maintenance Mode</span>
                  <span className="block text-xs text-red-400/80">Forces all non-admin users to a maintenance screen.</span>
                </div>
              </label>
            </GlassCard>
          </>
        );

      case 'general':
      default:
        return (
          <>
            <GlassCard delay={0.1} className="p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6 border-b border-slate-900/10 dark:border-white/10 pb-4">Brand Information</h3>
              <div className="space-y-5 max-w-2xl">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Platform Name</label>
                  <input 
                    type="text" 
                    value={settings.academy_name || ''} 
                    onChange={(e) => handleChange('academy_name', e.target.value)}
                    className="w-full px-4 py-2.5 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Support Email</label>
                  <input 
                    type="email" 
                    value={settings.contact_email || ''} 
                    onChange={(e) => handleChange('contact_email', e.target.value)}
                    className="w-full px-4 py-2.5 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">System Currency</label>
                  <select 
                    value={settings.system_currency || 'NGN'}
                    onChange={(e) => handleChange('system_currency', e.target.value)}
                    className="w-full px-4 py-2.5 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  >
                    <option value="NGN">NGN (Nigerian Naira)</option>
                    <option value="USD">USD (US Dollar)</option>
                    <option value="EUR">EUR (Euro)</option>
                  </select>
                </div>
              </div>
            </GlassCard>

            <GlassCard delay={0.2} className="p-6 mt-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6 border-b border-slate-900/10 dark:border-white/10 pb-4">SEO & Metadata</h3>
              <div className="space-y-5 max-w-2xl">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Default Meta Title</label>
                  <input 
                    type="text" 
                    value={settings.default_meta_title || ''} 
                    onChange={(e) => handleChange('default_meta_title', e.target.value)}
                    className="w-full px-4 py-2.5 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Default Meta Description</label>
                  <textarea 
                    value={settings.default_meta_desc || ''} 
                    onChange={(e) => handleChange('default_meta_desc', e.target.value)}
                    className="w-full h-24 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-xl p-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none"
                  ></textarea>
                </div>
              </div>
            </GlassCard>
          </>
        );
    }
  };

  const tabs = [
    { id: 'general', label: 'General', icon: Globe },
    { id: 'security', label: 'Security', icon: ShieldCheck },
    { id: 'billing', label: 'Billing & Payouts', icon: CreditCard },
    { id: 'advanced', label: 'Advanced', icon: Settings2 }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Platform Settings</h2>
          <p className="text-slate-400 dark:text-slate-500 mt-1">Configure global platform behavior and integrations.</p>
        </div>
        <div className="flex items-center gap-3">
          {success && <span className="text-emerald-500 dark:text-emerald-400 text-sm font-medium">Saved Successfully!</span>}
          <GlassButton icon={Save} onClick={handleSave}>
            {saving ? 'Saving...' : 'Save Settings'}
          </GlassButton>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 dark:text-red-400 flex items-center gap-3">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Navigation / Sections Sidebar */}
        <div className="space-y-2">
          {tabs.map(tab => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                activeTab === tab.id 
                ? 'bg-slate-900/10 dark:bg-white/10 text-slate-900 dark:text-white shadow-[inset_0_1px_1px_rgba(0,0,0,0.05)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] border border-slate-900/10 dark:border-white/10' 
                : 'bg-transparent hover:bg-slate-900/5 dark:bg-white/5 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <tab.icon size={18} className={activeTab === tab.id ? "text-indigo-500 dark:text-indigo-400" : ""} /> 
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="md:col-span-3">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
