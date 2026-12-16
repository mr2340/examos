import React, { useState, useRef, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { File as FileIcon, Image as ImageIcon, FileText, UploadCloud, Loader2, Info } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAlert } from '../../hooks/useAlert';
import { useSocket } from '../../context/SocketContext';

const MaterialUploadPanel = () => {
  const { workspace } = useOutletContext();
  const { token } = useAuth();
  const { showAlert } = useAlert();
  const { socket } = useSocket();
  const [activeTab, setActiveTab] = useState('file'); // 'file', 'image', 'text'
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [pastedText, setPastedText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progressMessage, setProgressMessage] = useState('');
  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);

  useEffect(() => {
    if (!socket) return;
    
    const handleProgress = (data) => {
      if (data.message) {
        setProgressMessage(data.message);
      }
      if (data.status === 'ready' || data.status === 'failed') {
        setTimeout(() => setProgressMessage(''), 5000);
      }
    };
    
    socket.on('pipeline_progress', handleProgress);
    return () => socket.off('pipeline_progress', handleProgress);
  }, [socket]);

  const handleUpload = async (e) => {
    e.preventDefault();

    if (activeTab === 'text' && !pastedText.trim()) {
      return showAlert('Please paste some text', 'error');
    }
    if ((activeTab === 'file' || activeTab === 'image') && !file) {
      return showAlert(`Please select a ${activeTab} to upload`, 'error');
    }

    setUploading(true);
    setProgressMessage('Uploading material to secure storage...');
    const formData = new FormData();
    
    if (activeTab === 'text') {
      formData.append('title', title || 'Pasted Note');
      formData.append('pastedText', pastedText);
    } else {
      formData.append('file', file);
      formData.append('title', title || file.name);
    }

    try {
      const res = await fetch(`/api/examos/workspaces/${workspace.id}/materials`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        showAlert('Material uploaded successfully! AI is processing it.', 'success');
        setProgressMessage('Material queued for AI parsing...');
        setFile(null);
        setTitle('');
        setPastedText('');
      } else {
        showAlert('Upload failed: ' + data.error, 'error');
        setProgressMessage('');
      }
    } catch (err) {
      console.error(err);
      showAlert('Upload error', 'error');
      setProgressMessage('');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Study Materials</h2>
      
      {progressMessage && (
        <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 p-4 rounded-lg mb-6 flex items-center gap-3 animate-pulse">
          <Info className="w-5 h-5" />
          <span className="font-medium">{progressMessage}</span>
        </div>
      )}
      
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 mb-8">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold">Add New Material</h3>
          <div className="flex bg-gray-100 dark:bg-gray-900 rounded-lg p-1">
            <button 
              type="button"
              onClick={() => { setActiveTab('file'); setFile(null); }}
              className={`px-4 py-2 rounded-md text-sm font-semibold transition-colors flex items-center gap-2 ${activeTab === 'file' ? 'bg-white dark:bg-gray-800 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <FileIcon className="w-4 h-4" /> Document
            </button>
            <button 
              type="button"
              onClick={() => { setActiveTab('image'); setFile(null); }}
              className={`px-4 py-2 rounded-md text-sm font-semibold transition-colors flex items-center gap-2 ${activeTab === 'image' ? 'bg-white dark:bg-gray-800 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <ImageIcon className="w-4 h-4" /> Image
            </button>
            <button 
              type="button"
              onClick={() => { setActiveTab('text'); setFile(null); }}
              className={`px-4 py-2 rounded-md text-sm font-semibold transition-colors flex items-center gap-2 ${activeTab === 'text' ? 'bg-white dark:bg-gray-800 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-gray-500 hover:text-gray-700'}`}
            >
              <FileText className="w-4 h-4" /> Paste Text
            </button>
          </div>
        </div>

        <form onSubmit={handleUpload} className="flex flex-col gap-4">
          <input 
            type="text" 
            placeholder="Title (Optional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={uploading}
            className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
          />

          {activeTab === 'text' ? (
            <textarea
              placeholder="Paste your study notes here..."
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              disabled={uploading}
              rows={4}
              className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none"
            />
          ) : (
            <div className="flex flex-col md:flex-row gap-4 items-center">
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={(e) => setFile(e.target.files[0])}
                className={`${activeTab === 'file' ? 'flex-1' : 'hidden'} w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 dark:file:bg-indigo-900/50 dark:file:text-indigo-300`}
                accept=".pdf,.doc,.docx,.txt"
              />
              <input 
                type="file" 
                ref={imageInputRef}
                onChange={(e) => setFile(e.target.files[0])}
                className={`${activeTab === 'image' ? 'flex-1' : 'hidden'} w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 dark:file:bg-indigo-900/50 dark:file:text-indigo-300`}
                accept="image/jpeg,image/png,image/webp"
              />
            </div>
          )}

          <button 
            type="submit" 
            disabled={uploading || (activeTab === 'text' ? !pastedText : !file)}
            className="w-full py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50 transition flex items-center justify-center gap-2"
          >
            {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <UploadCloud className="w-5 h-5" />}
            {uploading ? 'Processing...' : 'Upload & Process'}
          </button>
        </form>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-bold">Uploaded Materials</h3>
        {workspace.materials?.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {workspace.materials.map(mat => (
              <div key={mat.id} className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700 flex justify-between items-center">
                <div>
                  <h4 className="font-semibold truncate w-48" title={mat.title}>{mat.title}</h4>
                  <p className="text-xs opacity-70">Status: {mat.processingStatus}</p>
                </div>
                <button className="text-sm text-indigo-600 dark:text-indigo-400 font-medium hover:underline">View</button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 italic">No materials uploaded yet.</p>
        )}
      </div>
    </div>
  );
};

export default MaterialUploadPanel;
