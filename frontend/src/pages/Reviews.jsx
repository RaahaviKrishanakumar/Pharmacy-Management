import React, { useState } from 'react';
import { Star, MessageSquare, ThumbsUp, Trash2, CheckCircle, Flag, Send } from 'lucide-react';
import { toast } from 'react-toastify';

export default function Reviews() {
  const [reviews, setReviews] = useState([
    { id: 1, user: 'Dr. John Smith', role: 'System Admin', rating: 5, comment: 'The new AI Prediction metrics in the Reports module are phenomenal. Saving us hours of manual calculation.', status: 'Acknowledged', date: '2026-03-24' },
    { id: 2, user: 'Sarah Connor', role: 'Pharmacist', rating: 4, comment: 'POS system is much faster now. Would appreciate a shortcut key for applying discounts.', status: 'Pending', date: '2026-03-23' },
    { id: 3, user: 'Emily Davis', role: 'Staff', rating: 2, comment: 'I got locked out yesterday and the error message was confusing.', status: 'Escalated', date: '2026-03-21' }
  ]);

  const [form, setForm] = useState({ rating: 5, comment: '' });

  // CREATE
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.comment.trim()) return toast.error('Please enter a comment.');
    
    const newReview = { id: Date.now(), user: 'Current User', role: 'Staff', rating: form.rating, comment: form.comment, status: 'Pending', date: new Date().toISOString().split('T')[0] };
    setReviews([newReview, ...reviews]);
    setForm({ rating: 5, comment: '' });
    toast.success('System feedback submitted successfully.');
  };

  // UPDATE
  const updateStatus = (id, newStatus) => {
    setReviews(reviews.map(r => r.id === id ? { ...r, status: newStatus } : r));
    toast.success(`Review marked as ${newStatus}.`);
  };

  // DELETE
  const deleteReview = (id) => {
    if (window.confirm('Delete this system review permanently?')) {
      setReviews(reviews.filter(r => r.id !== id));
      toast.success('Review permanently removed.');
    }
  };

  const getStatusStyle = (status) => {
    if (status === 'Acknowledged') return 'bg-green-100 text-green-700 border-green-200';
    if (status === 'Escalated') return 'bg-red-100 text-red-700 border-red-200';
    return 'bg-yellow-100 text-yellow-700 border-yellow-200';
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">System Feedback & Reviews</h2>

        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        
        {/* CREATE REVIEW FORM */}
        <div className="card h-fit sticky top-6">
          <h3 className="font-bold text-lg mb-4 text-gray-800 flex items-center gap-2 border-b pb-2"><MessageSquare size={20} className="text-green-600"/> Submit Feedback</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Overall Experience Rating</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(star => (
                   <Star 
                     key={star} 
                     size={28} 
                     className={`cursor-pointer transition-colors ${form.rating >= star ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                     onClick={() => setForm({...form, rating: star})}
                   />
                ))}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Detailed Feedback</label>
              <textarea 
                rows="4"
                className="input-field resize-none"
                placeholder="Describe your experience, feature requests, or bugs..."
                value={form.comment}
                onChange={e => setForm({...form, comment: e.target.value})}
              ></textarea>
            </div>
            
            <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2">
              <Send size={16}/> Submit Review
            </button>
          </form>
        </div>

        {/* READ, UPDATE, DELETE REVIEWS LIST */}
        <div className="col-span-2 space-y-4">
          {reviews.map(review => (
            <div key={review.id} className="card p-0 overflow-hidden flex flex-col group fade-in">
              <div className="bg-gray-50 p-4 border-b border-gray-100 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-green-100 text-green-700 flex items-center justify-center font-bold">
                    {review.user.charAt(0)}{review.user.split(' ')[1]?.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800 leading-tight">{review.user}</h4>
                    <span className="text-xs text-gray-500">{review.role} • {review.date}</span>
                  </div>
                </div>
                <div className="flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={16} className={i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}/>
                  ))}
                </div>
              </div>
              
              <div className="p-5">
                <p className="text-gray-700 text-sm leading-relaxed">{review.comment}</p>
              </div>
              
              <div className="bg-white p-4 pt-0 flex justify-between items-center border-t border-dashed border-gray-100 mt-2">
                <div className="pt-3">
                  <span className={`px-2.5 py-1 rounded text-xs font-bold border inline-flex items-center gap-1 ${getStatusStyle(review.status)}`}>
                     {review.status}
                  </span>
                </div>
                <div className="flex gap-2 pt-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  {review.status === 'Pending' && (
                    <button className="p-1.5 text-green-600 hover:bg-green-50 rounded border border-transparent hover:border-green-200 transition-colors" title="Acknowledge" onClick={() => updateStatus(review.id, 'Acknowledged')}><CheckCircle size={16}/></button>
                  )}
                  {review.status !== 'Escalated' && (
                    <button className="p-1.5 text-orange-500 hover:bg-orange-50 rounded border border-transparent hover:border-orange-200 transition-colors" title="Escalate Issue" onClick={() => updateStatus(review.id, 'Escalated')}><Flag size={16}/></button>
                  )}
                  <div className="w-px h-6 bg-gray-200 mx-1 self-center"></div>
                  <button className="p-1.5 text-red-500 hover:bg-red-50 rounded border border-transparent hover:border-red-200 transition-colors" title="Delete Review" onClick={() => deleteReview(review.id)}><Trash2 size={16}/></button>
                </div>
              </div>
            </div>
          ))}
          
          {reviews.length === 0 && (
             <div className="card text-center p-12 text-gray-400 border-dashed border-2 bg-transparent shadow-none">
                <ThumbsUp size={48} className="mx-auto mb-4 opacity-50"/>
                <p>No system reviews found. Everything is running smoothly!</p>
             </div>
          )}
        </div>

      </div>
    </div>
  );
}
