import React, { useState } from 'react';
import { X, Send, MessageCircle, Heart, Link2, Image as ImageIcon, Users } from 'lucide-react';

export default function ChatCommunityModal({
  userProfile,
  initialTab = 'chat',
  chatMessages,
  communityPosts,
  onSendChat,
  onPublishPost,
  onLikePost,
  onClose,
}) {
  const [tab, setTab] = useState(initialTab);
  const [chatText, setChatText] = useState('');
  const [postText, setPostText] = useState('');
  const [postLink, setPostLink] = useState('');
  const [postImage, setPostImage] = useState('');

  const handleChat = (e) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    onSendChat(chatText.trim());
    setChatText('');
  };

  const handlePost = (e) => {
    e.preventDefault();
    if (!postText.trim()) return;
    onPublishPost({
      message: postText.trim(),
      link: postLink.trim(),
      image: postImage.trim(),
    });
    setPostText('');
    setPostLink('');
    setPostImage('');
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPostImage(String(reader.result));
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-3 sm:p-5 animate-fade-in">
      <div className="w-full max-w-2xl h-[86vh] flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-gradient-to-r from-indigo-600 to-blue-700 text-white">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5" />
            <div>
              <h3 className="font-extrabold text-base">Chat & Traffic Rakshak Family</h3>
              <p className="text-[11px] text-indigo-100">Connect, share opinions, photos & live road updates</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg bg-white/15 hover:bg-white/25">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sub-Tabs */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40">
          <button
            onClick={() => setTab('chat')}
            className={`flex-1 py-2.5 text-sm font-bold flex items-center justify-center gap-1.5 border-b-2 transition ${
              tab === 'chat'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-slate-500'
            }`}
          >
            <MessageCircle className="w-4 h-4" /> Live Chat
          </button>
          <button
            onClick={() => setTab('opinion')}
            className={`flex-1 py-2.5 text-sm font-bold flex items-center justify-center gap-1.5 border-b-2 transition ${
              tab === 'opinion'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-slate-500'
            }`}
          >
            <Users className="w-4 h-4" /> Share Opinion ({communityPosts.length})
          </button>
        </div>

        {tab === 'chat' ? (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50 dark:bg-slate-950/30">
              {chatMessages.map((msg) => {
                const isMe = msg.sender === userProfile.name;
                return (
                  <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                    <span className="text-[10px] font-semibold text-slate-500 mb-1 px-1">
                      {msg.sender} • {msg.time}
                    </span>
                    <div
                      className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-sm shadow-sm ${
                        isMe
                          ? 'bg-blue-600 text-white rounded-br-sm'
                          : msg.isBot
                          ? 'bg-amber-100 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 border border-amber-300/60'
                          : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-bl-sm'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              })}
            </div>
            <form onSubmit={handleChat} className="p-3 border-t border-slate-200 dark:border-slate-800 flex gap-2 bg-white dark:bg-slate-900">
              <input
                type="text"
                placeholder="Type road update or question..."
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                className="flex-1 px-4 py-2 rounded-xl text-sm bg-slate-100 dark:bg-slate-800 outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center gap-1.5 text-sm"
              >
                <Send className="w-4 h-4" /> Send
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Share Opinion Form (auto-fills Name & Profile Photo) */}
            <form onSubmit={handlePost} className="p-4 rounded-xl bg-blue-50/70 dark:bg-slate-800/70 border border-blue-200 dark:border-slate-700 space-y-3">
              <div className="flex items-center gap-2.5">
                <img
                  src={userProfile.avatar}
                  alt={userProfile.name}
                  className="w-9 h-9 rounded-full border-2 border-blue-500 bg-white object-cover"
                />
                <div>
                  <p className="text-sm font-bold">{userProfile.name}</p>
                  <p className="text-[11px] text-slate-500">{userProfile.district}, {userProfile.state} • Auto-filled</p>
                </div>
              </div>
              <textarea
                rows={3}
                value={postText}
                onChange={(e) => setPostText(e.target.value)}
                placeholder="Share your opinion, experience, or safety tip with Traffic Rakshak family..."
                required
                className="w-full p-3 rounded-xl text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="grid sm:grid-cols-2 gap-2">
                <div className="relative">
                  <Link2 className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    placeholder="Optional link (https://...)"
                    value={postLink}
                    onChange={(e) => setPostLink(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 rounded-lg text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                  />
                </div>
                <label className="flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer hover:border-blue-500">
                  <ImageIcon className="w-3.5 h-3.5 text-blue-500" />
                  {postImage ? 'Photo Attached ✓' : 'Attach Photo'}
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
              </div>
              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold"
              >
                Publish to Traffic Rakshak Family
              </button>
            </form>

            {/* Posts Feed */}
            <div className="space-y-3">
              {communityPosts.map((post) => (
                <div key={post.id} className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <img src={post.avatar} alt={post.author} className="w-9 h-9 rounded-full bg-slate-200 object-cover" />
                      <div>
                        <p className="text-sm font-bold">{post.author}</p>
                        <p className="text-[11px] text-slate-500">{post.location} • {post.time}</p>
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-200">{post.message}</p>
                  {post.image && (
                    <img src={post.image} alt="Post attachment" className="w-full max-h-56 object-cover rounded-xl" />
                  )}
                  {post.link && (
                    <a
                      href={post.link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      <Link2 className="w-3.5 h-3.5" /> {post.link}
                    </a>
                  )}
                  <div className="pt-1 flex items-center gap-4">
                    <button
                      onClick={() => onLikePost(post.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-pink-600 hover:scale-105 transition"
                    >
                      <Heart className="w-4 h-4 fill-current" /> {post.likes}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
