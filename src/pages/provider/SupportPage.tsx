import { useEffect, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertCircle, ChevronRight, HelpCircle, Mail, MessageCircle, Phone, Star } from 'lucide-react'
import InlineLoader, { ButtonLoader } from '../../components/shared/InlineLoader'
import { toast } from 'sonner'
import { platformApi } from '../../lib/api/platform'
import { useAuth } from '../../lib/auth/AuthContext'
import { getErrorMessage } from '../../lib/utils/error'
import { useLocation } from 'react-router-dom'

export default function SupportPage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const location = useLocation()
  const reviewRef = useRef<HTMLDivElement>(null)
  const [reviewHighlight, setReviewHighlight] = useState(false)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')

  const commonIssues = [
    { title: 'Payment Processing', desc: 'Issues with M-Pesa or Card payments.', icon: AlertCircle },
    { title: 'Inventory Sync', desc: 'Stock levels not updating correctly.', icon: MessageCircle },
    { title: 'Payout Status', desc: 'When will I receive my funds?', icon: HelpCircle },
  ]

  const { data: myReview, isLoading: reviewLoading } = useQuery({
    queryKey: ['platform-review', 'me'],
    queryFn: platformApi.getMyReview,
    enabled: user?.role === 'PROVIDER',
  })

  useEffect(() => {
    if (!myReview?.data) return
    setRating(myReview.data.rating)
    setComment(myReview.data.comment)
  }, [myReview])

  // Auto-scroll + highlight when arriving from a review notification
  useEffect(() => {
    if (!location.state?.openReview) return
    const timer = setTimeout(() => {
      reviewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      setReviewHighlight(true)
      setTimeout(() => setReviewHighlight(false), 2000)
    }, 300) // slight delay so page has rendered
    return () => clearTimeout(timer)
  }, [location.state])

  const submitReviewMutation = useMutation({
    mutationFn: platformApi.submitReview,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['platform-review', 'me'] })
      queryClient.invalidateQueries({ queryKey: ['platform-reviews'] })
      toast.success('Your provider review is now live in the auth showcase.')
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pt-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Need Help?</h1>
          <p className="text-gray-500 font-medium">We&apos;re here to help your business grow</p>
        </div>
        <button className="bg-[#0D4A3E] text-white h-12 px-6 rounded-xl font-bold text-sm hover:bg-[#0A3D33] transition-all flex items-center gap-2">
          Contact Support
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <ContactMethod icon={Phone} title="Call Us" value="+254 750 954 980" href="tel:+254750954980" sub="Mon - Fri, 8am - 5pm" bgClass="bg-[#CBE6FF]" tone="text-sky-950" />
        <ContactMethod icon={MessageCircle} title="WhatsApp Us" value="0750954980" href="https://wa.me/254750954980" sub="Quick chat support" isAction bgClass="bg-[#C8F3DC]" tone="text-emerald-950" />
        <ContactMethod icon={Mail} title="Email Us" value="info@hlynk.co.ke" href="mailto:info@hlynk.co.ke" sub="24/7 Response time" bgClass="bg-[#DFD7FF]" tone="text-violet-950" />
      </div>

      <div className="bg-[#FFFDF8] rounded-xl border border-amber-100/80 shadow-sm overflow-hidden">
        <div className="bg-[#FCEFD9] px-6 py-4">
          <h3 className="text-lg font-bold text-gray-900">Common Questions</h3>
        </div>
        <div className="p-6 space-y-3">
          {commonIssues.map((issue, i) => (
            <div
              key={i}
              className="flex items-center justify-between p-5 rounded-xl bg-white border border-amber-100/70 hover:bg-[#FCEFD9]/40 hover:shadow-sm transition-all group cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <issue.icon size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">{issue.title}</h4>
                  <p className="text-sm text-gray-500 font-medium">{issue.desc}</p>
                </div>
              </div>
              <ChevronRight size={20} className="text-gray-300 group-hover:text-emerald-600 transition-all" />
            </div>
          ))}
        </div>
      </div>

      {/* Review Section — shown to providers */}
      {user?.role === 'PROVIDER' && (
        <div
          ref={reviewRef}
          className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition-all duration-500 ${
            reviewHighlight
              ? 'border-amber-400 ring-2 ring-amber-300 ring-offset-2'
              : 'border-gray-100'
          }`}
        >
          <div className="p-6 bg-[#0D4A3E] text-white flex items-center gap-4">
            <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
              <Star size={20} className="text-amber-300 fill-amber-300" />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-widest text-emerald-300">Your Review</p>
              <h3 className="text-base font-black leading-tight">
                {myReview?.data ? 'Update Your Rating' : 'Rate Your Experience'}
              </h3>
            </div>
          </div>
          <div className="p-6 space-y-5">
            {reviewLoading ? (
              <div className="py-8 flex justify-center">
                <InlineLoader />
              </div>
            ) : (
              <>
                <div className="flex justify-center gap-3">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setRating(star)}
                      className="transition-transform hover:scale-110 focus:outline-none"
                    >
                      <Star
                        size={36}
                        className={`${rating >= star ? 'text-[#0D4A3E] fill-[#0D4A3E]' : 'text-slate-200 fill-slate-200'} transition-colors`}
                      />
                    </button>
                  ))}
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Your Feedback (Optional)</label>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="What do you love? What could we improve?"
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl p-4 text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all resize-none h-24"
                  />
                </div>
                <button
                  onClick={() => submitReviewMutation.mutate({ rating, comment })}
                  disabled={submitReviewMutation.isPending || rating === 0}
                  className="w-full glass-btn-primary py-3.5 rounded-xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitReviewMutation.isPending
                    ? <><ButtonLoader size="sm" /> Submitting...</>
                    : <><Star size={16} /> {myReview?.data ? 'Update Review' : 'Submit Review'}</>
                  }
                </button>
                {myReview?.data && (
                  <p className="text-center text-[10px] text-emerald-600 font-black uppercase tracking-widest">
                    ✓ Your review is live — thank you!
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function ContactMethod({ icon: Icon, title, value, sub, isAction = false, href, bgClass = 'bg-white', tone = 'text-gray-900' }: any) {
  const content = (
    <div className={`${bgClass} p-7 rounded-xl shadow-sm text-center space-y-3 hover:brightness-[0.98] transition-all cursor-pointer group`}>
      <div className={`h-14 w-14 rounded-xl bg-white/70 ${tone} flex items-center justify-center mx-auto mb-2 group-hover:scale-105 transition-transform shadow-sm`}>
        <Icon size={28} />
      </div>
      <p className={`text-[10px] font-black ${tone} opacity-70 uppercase tracking-widest`}>{title}</p>
      <h3 className={`text-lg font-black ${tone}`}>{value}</h3>
      <p className={`text-[10px] ${tone} opacity-75 font-bold`}>{sub}</p>
    </div>
  )

  if (href) {
    return (
      <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel={href.startsWith('http') ? 'noopener noreferrer' : undefined} className="block">
        {content}
      </a>
    )
  }

  return content
}
