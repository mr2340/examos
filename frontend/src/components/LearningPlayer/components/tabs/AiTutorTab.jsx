import React from 'react';
import { Bot, User, Send } from 'lucide-react';

export default function AiTutorTab({ 
    chatHistory, 
    chatInput, 
    setChatInput, 
    handleSendChatMessage, 
    isChatLoading, 
    isDarkMode 
}) {
    return (
        <div className="flex flex-col gap-4 animate-fade-in text-sm">
            <div className={`flex flex-col h-[500px] rounded-2xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'} overflow-hidden`}>
                {/* Chat Header */}
                <div className={`p-5 border-b flex justify-between items-center ${isDarkMode ? 'border-zinc-800 bg-[#0a0a0a]' : 'border-zinc-200 bg-zinc-50'}`}>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-purple-600 text-white flex items-center justify-center shadow-md">
                            <Bot size={20} />
                        </div>
                        <div>
                            <h4 className={`text-sm font-bold tracking-wider ${isDarkMode ? 'text-zinc-200' : 'text-zinc-800'}`}>GHD AI Tutor</h4>
                            <span className={`text-xs font-bold ${isDarkMode ? 'text-purple-400' : 'text-purple-600'}`}>Online & Ready to Help</span>
                        </div>
                    </div>
                </div>
                
                {/* Chat Messages */}
                <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 scrollbar-thin scrollbar-thumb-purple-500/20">
                    {chatHistory.map((msg, idx) => (
                        <div key={idx} className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                            <div className={`max-w-[85%] flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                                <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center ${
                                    msg.role === 'user' ? 'bg-zinc-800 text-zinc-300' : 'bg-purple-600 text-white'
                                }`}>
                                    {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                                </div>
                                <div className={`px-5 py-4 rounded-2xl leading-relaxed text-sm font-medium shadow-sm ${
                                    msg.role === 'user'
                                        ? (isDarkMode ? 'bg-zinc-800 text-zinc-200 rounded-tr-sm' : 'bg-zinc-100 text-zinc-900 rounded-tr-sm')
                                        : (isDarkMode ? 'bg-purple-600/10 text-purple-200 border border-purple-600/20 rounded-tl-sm' : 'bg-purple-50 text-purple-900 border border-purple-100 rounded-tl-sm')
                                }`}>
                                    {msg.content}
                                </div>
                            </div>
                        </div>
                    ))}
                    {isChatLoading && (
                        <div className="flex w-full justify-start animate-fade-in">
                            <div className="max-w-[85%] flex gap-3 flex-row">
                                <div className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center bg-purple-600 text-white shadow-sm">
                                    <Bot size={16} />
                                </div>
                                <div className={`px-5 py-4 rounded-2xl ${isDarkMode ? 'bg-purple-600/10 border border-purple-600/20' : 'bg-purple-50 border border-purple-100'} rounded-tl-sm flex items-center gap-1.5`}>
                                    <div className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce"></div>
                                    <div className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                    <div className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Chat Input */}
                <div className={`p-4 border-t ${isDarkMode ? 'border-zinc-800 bg-[#0a0a0a]' : 'border-zinc-200 bg-white'}`}>
                    <form onSubmit={handleSendChatMessage} className="relative flex items-center">
                        <input
                            type="text"
                            placeholder="Ask a question about this lesson..."
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            disabled={isChatLoading}
                            className={`w-full pl-4 pr-12 py-3.5 rounded-xl border outline-none transition-all font-medium ${
                                isDarkMode 
                                    ? 'bg-[#1a1133] border-[#2c204d] text-white focus:border-purple-500 placeholder-zinc-500' 
                                    : 'bg-white border-zinc-300 text-zinc-900 focus:border-purple-500 placeholder-zinc-400'
                            }`}
                        />
                        <button
                            type="submit"
                            disabled={!chatInput.trim() || isChatLoading}
                            className={`absolute right-2.5 p-2 rounded-lg transition-all ${
                                chatInput.trim() && !isChatLoading
                                    ? 'bg-purple-600 text-white hover:bg-purple-500 shadow-md shadow-purple-500/20'
                                    : (isDarkMode ? 'bg-zinc-800 text-zinc-600' : 'bg-zinc-200 text-zinc-400')
                            }`}
                        >
                            <Send size={16} />
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
