import React, { useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Award, Download, X } from 'lucide-react';

export default function CertificateView({ course, user, onClose }) {
  const [downloading, setDownloading] = useState(false);
  const certRef = useRef(null);

  const handleDownload = async () => {
    if (!certRef.current) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(certRef.current, {
        scale: 2, // higher res
        useCORS: true,
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('landscape', 'px', 'a4');
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${user?.name || 'Student'}_Certificate_${course?.title}.pdf`);
    } catch (err) {
      console.error("Failed to generate PDF", err);
      alert("Error generating certificate. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-fade-in">
      <div className="relative flex flex-col items-center max-w-4xl w-full">
        {/* Actions Bar */}
        <div className="flex justify-between w-full mb-4 px-4">
          <button 
            onClick={onClose}
            className="flex items-center gap-2 px-4 py-2 bg-zinc-800 text-white rounded-lg hover:bg-zinc-700 transition-colors"
          >
            <X size={18} /> Close
          </button>
          
          <button 
            onClick={handleDownload}
            disabled={downloading}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition-colors disabled:opacity-50"
          >
            <Download size={18} /> {downloading ? "Generating PDF..." : "Download Certificate"}
          </button>
        </div>

        {/* Certificate Container to Capture */}
        <div 
          ref={certRef}
          className="relative bg-white w-full aspect-[1.414/1] max-h-[80vh] flex flex-col items-center justify-center p-12 text-center shadow-2xl border-8 border-double border-purple-900"
          style={{ fontFamily: 'serif', backgroundImage: 'radial-gradient(circle at center, #ffffff 0%, #f9f5ff 100%)' }}
        >
          {/* Decorative Corner Elements */}
          <div className="absolute top-4 left-4 w-16 h-16 border-t-4 border-l-4 border-purple-800 opacity-50"></div>
          <div className="absolute top-4 right-4 w-16 h-16 border-t-4 border-r-4 border-purple-800 opacity-50"></div>
          <div className="absolute bottom-4 left-4 w-16 h-16 border-b-4 border-l-4 border-purple-800 opacity-50"></div>
          <div className="absolute bottom-4 right-4 w-16 h-16 border-b-4 border-r-4 border-purple-800 opacity-50"></div>

          {/* Certificate Content */}
          <div className="mb-6 opacity-20">
            <Award size={100} className="text-purple-900 mx-auto" />
          </div>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-purple-900 mb-2 uppercase tracking-widest" style={{ fontFamily: 'sans-serif' }}>
            Certificate of Completion
          </h1>
          <div className="w-64 h-1 bg-purple-900 mb-8 mx-auto opacity-30"></div>
          
          <p className="text-lg md:text-xl text-zinc-600 italic mb-4">
            This is to proudly certify that
          </p>
          
          <h2 className="text-3xl md:text-5xl font-bold text-zinc-900 mb-6 border-b-2 border-zinc-300 pb-2 inline-block px-12">
            {user?.name || "Student Name"}
          </h2>
          
          <p className="text-lg md:text-xl text-zinc-600 italic mb-4">
            has successfully completed the comprehensive program
          </p>
          
          <h3 className="text-2xl md:text-3xl font-black text-purple-700 mb-12 capitalize max-w-2xl" style={{ fontFamily: 'sans-serif' }}>
            {course?.title || "Advanced Software Engineering"}
          </h3>
          
          {/* Signatures Row */}
          <div className="flex justify-between w-full max-w-3xl mt-auto pt-8">
            <div className="flex flex-col items-center">
              <div className="font-signature text-3xl text-zinc-800 mb-2 italic">GHD Team</div>
              <div className="w-48 h-px bg-zinc-400 mb-1"></div>
              <p className="text-sm font-bold text-zinc-500 uppercase tracking-widest">GHDcodes Academy</p>
            </div>
            
            <div className="flex flex-col items-center">
              <div className="font-signature text-xl text-zinc-800 mb-2 italic mt-2">
                {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
              </div>
              <div className="w-48 h-px bg-zinc-400 mb-1"></div>
              <p className="text-sm font-bold text-zinc-500 uppercase tracking-widest">Date of Issue</p>
            </div>
          </div>
          
          {/* Logo / Seal */}
          <div className="absolute bottom-12 opacity-10 pointer-events-none">
             <div className="text-9xl font-black tracking-tighter" style={{ fontFamily: 'sans-serif' }}>GHD</div>
          </div>
        </div>
      </div>
    </div>
  );
}
