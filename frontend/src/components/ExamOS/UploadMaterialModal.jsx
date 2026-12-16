import React, { useState, useRef } from 'react';
import { UploadCloud, X, File as FileIcon, Loader2, Image as ImageIcon, FileText } from 'lucide-react';
import imageCompression from 'browser-image-compression';
import { useAuth } from '../../context/AuthContext';

const UploadMaterialModal = ({ isOpen, onClose, onUploadSuccess, workspaceId }) => {
  const { token } = useAuth();
  const [activeTab, setActiveTab] = useState('file'); // 'file', 'image', 'text'
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [pastedText, setPastedText] = useState('');
  const [isCramMode, setIsCramMode] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      if (!title) setTitle(selectedFile.name.replace(/\.[^/.]+$/, ""));
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      setFile(droppedFile);
      if (!title) setTitle(droppedFile.name.replace(/\.[^/.]+$/, ""));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (activeTab === 'text' && !pastedText.trim()) {
      setError('Please paste some text');
      return;
    }
    if ((activeTab === 'file' || activeTab === 'image') && !file) {
      setError(`Please select a ${activeTab} to upload`);
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    
    if (activeTab === 'text') {
      formData.append('title', title || 'Pasted Note');
      formData.append('pastedText', pastedText);
    } else {
      let fileToUpload = file;
      if (file.type.startsWith('image/')) {
        try {
          const options = {
            maxSizeMB: 1,
            maxWidthOrHeight: 1920,
            useWebWorker: true,
          };
          fileToUpload = await imageCompression(file, options);
        } catch (error) {
          console.error("Error compressing image:", error);
          // Fall back to original file if compression fails
        }
      }
      formData.append('file', fileToUpload);
      formData.append('title', title || file.name);
    }
    
    formData.append('sourceType', 'lecture_note');
    formData.append('isCramMode', isCramMode);

    try {
      const response = await fetch(`/api/examos/workspaces/${workspaceId}/materials`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });

      const data = await response.json();
      if (data.success) {
        onUploadSuccess();
        onClose();
        setFile(null);
        setTitle('');
        setPastedText('');
      } else {
        setError(data.error || 'Failed to upload material');
      }
    } catch (err) {
      setError(err.message || 'Network error occurred');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div 
        className="bg-white dark:bg-[#150d2c] w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-zinc-200 dark:border-purple-500/20"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-zinc-100 dark:border-zinc-800">
          <h2 className="text-xl font-black text-zinc-900 dark:text-white flex items-center gap-2">
            <UploadCloud className="w-5 h-5 text-purple-500" />
            Add Material
          </h2>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors text-zinc-500"
            disabled={isUploading}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* TABS */}
        <div className="flex border-b border-zinc-100 dark:border-zinc-800">
          <button 
            type="button"
            onClick={() => { setActiveTab('file'); setFile(null); setError(null); }}
            className={`flex-1 py-3 text-sm font-bold flex justify-center items-center gap-2 ${activeTab === 'file' ? 'text-purple-600 border-b-2 border-purple-600' : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'}`}
          >
            <FileIcon className="w-4 h-4" /> Document
          </button>
          <button 
            type="button"
            onClick={() => { setActiveTab('image'); setFile(null); setError(null); }}
            className={`flex-1 py-3 text-sm font-bold flex justify-center items-center gap-2 ${activeTab === 'image' ? 'text-purple-600 border-b-2 border-purple-600' : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'}`}
          >
            <ImageIcon className="w-4 h-4" /> Image
          </button>
          <button 
            type="button"
            onClick={() => { setActiveTab('text'); setFile(null); setError(null); }}
            className={`flex-1 py-3 text-sm font-bold flex justify-center items-center gap-2 ${activeTab === 'text' ? 'text-purple-600 border-b-2 border-purple-600' : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'}`}
          >
            <FileText className="w-4 h-4" /> Paste Text
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-sm font-bold">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">Title (Optional)</label>
            <input 
              type="text" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Chapter 4 Notes"
              className="w-full bg-zinc-50 dark:bg-[#1a1133] border border-zinc-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-zinc-900 dark:text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors font-medium text-sm"
              disabled={isUploading}
            />
          </div>

          {activeTab === 'text' ? (
            <div>
              <label className="block text-xs font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">Paste Content</label>
              <textarea 
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder="Paste your notes, lecture transcript, or study material here..."
                rows={6}
                className="w-full bg-zinc-50 dark:bg-[#1a1133] border border-zinc-200 dark:border-zinc-700 rounded-xl px-4 py-3 text-zinc-900 dark:text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors font-medium text-sm resize-none"
                disabled={isUploading}
              />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">
                {activeTab === 'file' ? 'File (PDF, DOCX, TXT)' : 'Image (JPG, PNG, WEBP)'}
              </label>
              
              <div 
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => {
                  if (isUploading) return;
                  if (activeTab === 'file') fileInputRef.current?.click();
                  else imageInputRef.current?.click();
                }}
                className={`w-full border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-colors ${
                  file 
                    ? 'border-purple-500 bg-purple-50/50 dark:bg-purple-900/10' 
                    : 'border-zinc-300 dark:border-zinc-700 hover:border-purple-400 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                } ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  className="hidden" 
                  accept=".pdf,.docx,.doc,.txt,.pptx,.ppt"
                  disabled={isUploading}
                />
                <input 
                  type="file" 
                  ref={imageInputRef} 
                  onChange={handleFileChange} 
                  className="hidden" 
                  accept="image/jpeg,image/png,image/webp"
                  disabled={isUploading}
                />
                
                {file ? (
                  <>
                    <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/40 rounded-full flex items-center justify-center mb-3">
                      {activeTab === 'image' ? <ImageIcon className="w-6 h-6 text-purple-600 dark:text-purple-400" /> : <FileIcon className="w-6 h-6 text-purple-600 dark:text-purple-400" />}
                    </div>
                    <p className="text-sm font-bold text-zinc-900 dark:text-white truncate max-w-full px-4">{file.name}</p>
                    <p className="text-xs text-zinc-500 mt-1">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                  </>
                ) : (
                  <>
                    <div className="w-12 h-12 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-3">
                      <UploadCloud className="w-6 h-6 text-zinc-500 dark:text-zinc-400" />
                    </div>
                    <p className="text-sm font-bold text-zinc-900 dark:text-white">Click or drag {activeTab} to upload</p>
                    <p className="text-xs text-zinc-500 mt-1">
                      {activeTab === 'image' ? 'AI will read text from the image.' : 'AI will automatically extract text.'}
                    </p>
                  </>
                )}
              </div>
            </div>
          )}

          <div className="flex items-center gap-3 p-4 bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-800/30 rounded-xl">
            <input 
              type="checkbox" 
              id="cramMode" 
              checked={isCramMode} 
              onChange={(e) => setIsCramMode(e.target.checked)}
              className="w-4 h-4 text-orange-500 rounded border-orange-300 focus:ring-orange-500"
              disabled={isUploading}
            />
            <label htmlFor="cramMode" className="text-xs font-semibold text-orange-800 dark:text-orange-400 cursor-pointer">
              <span className="font-black uppercase tracking-wider block mb-0.5">🔥 Emergency Cram Mode</span>
              Bypass the 5-topic daily limit. Process the entire document immediately (Costs 2 Tokens).
            </label>
          </div>

          <button 
            type="submit" 
            disabled={isUploading || (activeTab === 'text' ? !pastedText : !file)}
            className="w-full bg-[#5b21b6] hover:bg-[#4c1d95] disabled:bg-zinc-300 dark:disabled:bg-zinc-700 text-white disabled:text-zinc-500 rounded-xl py-3.5 font-black text-sm uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Processing...
              </>
            ) : (
              'Upload & Process'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UploadMaterialModal;
