import React, { useEffect, useState } from 'react';
import { useSocket } from '../context/SocketContext';
import { Bell, X } from 'lucide-react';

const NotificationBell = () => {
  const { socket } = useSocket();
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!socket) return;

    const handleCourseReady = (data) => {
      addNotification({
        id: Date.now(),
        type: 'course_ready',
        title: 'Course Ready',
        message: `Your AI Course "${data.topic}" is ready!`,
        read: false,
        time: new Date()
      });
    };

    const handleReviewComplete = (data) => {
      addNotification({
        id: Date.now(),
        type: 'review_complete',
        title: 'Review Complete',
        message: `AI Code Review for ${data.filename} is done.`,
        url: data.prUrl,
        read: false,
        time: new Date()
      });
    };

    const handlePipelineComplete = (data) => {
      addNotification({
        id: Date.now(),
        type: 'pipeline_complete',
        title: '✅ Material Ready',
        message: data.message || 'Your study material has been processed. Flashcards and quizzes are ready!',
        read: false,
        time: new Date()
      });
    };

    socket.on('course_ready', handleCourseReady);
    socket.on('review_complete', handleReviewComplete);
    socket.on('pipeline_complete', handlePipelineComplete);

    return () => {
      socket.off('course_ready', handleCourseReady);
      socket.off('review_complete', handleReviewComplete);
      socket.off('pipeline_complete', handlePipelineComplete);
    };
  }, [socket]);


  const addNotification = (notif) => {
    setNotifications((prev) => [notif, ...prev]);
    setUnreadCount((prev) => prev + 1);
    
    // Play subtle sound (optional, assuming we had a sound file, but we will just use a browser native if we want, or visual toast)
  };

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      setUnreadCount(0); // Mark as read when opened
    }
  };

  const removeNotification = (id) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  return (
    <div className="relative">
      <button 
        onClick={toggleDropdown}
        className="relative p-2 text-gray-400 hover:text-white transition-colors rounded-full hover:bg-gray-800"
      >
        <Bell size={24} />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-red-600 rounded-full">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-gray-900 border border-gray-700 rounded-lg shadow-xl z-50 overflow-hidden">
          <div className="p-4 border-b border-gray-800 flex justify-between items-center">
            <h3 className="text-white font-semibold">Notifications</h3>
            <span className="text-xs text-gray-400">{notifications.length} total</span>
          </div>
          
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-gray-500 text-sm">
                No new notifications
              </div>
            ) : (
              notifications.map(notif => (
                <div key={notif.id} className="p-4 border-b border-gray-800 hover:bg-gray-800 transition-colors relative group">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-sm font-semibold text-purple-400">{notif.title}</h4>
                      <p className="text-sm text-gray-300 mt-1">{notif.message}</p>
                      <span className="text-xs text-gray-500 mt-2 block">
                        {notif.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      {notif.url && notif.url !== '#' && (
                        <a href={notif.url} target="_blank" rel="noreferrer" className="text-xs text-blue-400 hover:text-blue-300 mt-2 inline-block">
                          View details &rarr;
                        </a>
                      )}
                    </div>
                    <button 
                      onClick={() => removeNotification(notif.id)}
                      className="text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
