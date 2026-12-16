import React, { useState } from 'react';
import { Upload, File, Trash2, Link } from 'lucide-react';
import GlassButton from '../../../../components/ui/GlassButton';

const AttachmentManager = ({ attachments = [], onAdd, onDelete }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [fileName, setFileName] = useState('');
  const [fileUrl, setFileUrl] = useState('');

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!fileName || !fileUrl) return;

    setIsUploading(true);
    // In a real app, this might upload a file first. Here we assume we just got a URL.
    await onAdd({
      fileName,
      fileUrl,
      fileType: 'link' // Placeholder
    });
    setFileName('');
    setFileUrl('');
    setIsUploading(false);
  };

  return (
    <div className="mt-6 border-t border-slate-900/10 dark:border-white/10 pt-4">
      <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2 mb-3">
        <Link className="w-4 h-4 text-indigo-400" />
        Attachments & Resources
      </h4>

      {attachments.length > 0 && (
        <ul className="space-y-2 mb-4">
          {attachments.map(att => (
            <li key={att.id} className="flex items-center justify-between bg-white/60 dark:bg-black/20 p-2 rounded-lg border border-slate-900/5 dark:border-white/5">
              <div className="flex items-center gap-3">
                <File className="w-4 h-4 text-slate-400 dark:text-slate-500 dark:text-slate-400" />
                <span className="text-sm text-slate-800 dark:text-slate-200">{att.fileName}</span>
              </div>
              <button 
                onClick={() => onDelete(att.id)}
                className="text-red-400 hover:text-red-300 p-1 rounded-md hover:bg-red-400/10 transition-colors"
                title="Remove Attachment"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleAdd} className="flex items-center gap-2">
        <input 
          type="text" 
          placeholder="File Name"
          value={fileName}
          onChange={(e) => setFileName(e.target.value)}
          className="flex-1 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-lg px-3 py-1.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500/50"
          required
        />
        <input 
          type="url" 
          placeholder="Resource URL"
          value={fileUrl}
          onChange={(e) => setFileUrl(e.target.value)}
          className="flex-1 bg-white/60 dark:bg-black/20 border border-slate-900/10 dark:border-white/10 rounded-lg px-3 py-1.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500/50"
          required
        />
        <button 
          type="submit" 
          disabled={isUploading}
          className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/30 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 flex items-center gap-1"
        >
          <Upload className="w-3 h-3" />
          {isUploading ? 'Adding...' : 'Add'}
        </button>
      </form>
    </div>
  );
};

export default AttachmentManager;
