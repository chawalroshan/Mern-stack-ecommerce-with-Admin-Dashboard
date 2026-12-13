import React, { useEffect, useRef, useState } from 'react'
import { FaRobot, FaPaperPlane, FaTimes } from 'react-icons/fa'
import { postData } from '../../utils/api'

// Floating AI assistant (EVNepal-style): bottom-right launcher + chat panel.
// Answers come from POST /api/assistant/chat (live store stats, optional LLM key).
const QUICK_PROMPTS = ['Store summary', 'Low stock?', 'Total sales?', 'Recent orders?', 'How many users?']

const AIAssistant = () => {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Namaste! I\'m your store assistant. Ask me about stock, orders, revenue or users.' },
  ])
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open])

  const send = async (text) => {
    const message = (text ?? input).trim()
    if (!message || loading) return
    setInput('')
    setMessages((m) => [...m, { role: 'user', text: message }])
    setLoading(true)
    const res = await postData('/api/assistant/chat', {
      message,
      history: messages.slice(-6).map((m) => ({ role: m.role, content: m.text })),
    }).catch(() => null)
    setLoading(false)
    setMessages((m) => [
      ...m,
      { role: 'assistant', text: res?.success ? res.reply : (res?.message || 'Sorry, I couldn\'t fetch that right now. Is the server running?') },
    ])
  }

  return (
    <>
      {open && (
        <div className='fixed bottom-24 right-5 z-50 w-[92vw] max-w-[380px] h-[520px] max-h-[75vh] flex flex-col rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden'>
          <div className='flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-[#0088de] to-[#1da1f2] text-white'>
            <span className='w-9 h-9 rounded-full bg-white/20 flex items-center justify-center'><FaRobot /></span>
            <div className='flex-1 leading-tight'>
              <p className='font-bold text-sm'>NepMart AI Assistant</p>
              <p className='text-xs opacity-80'>Store data · stock · orders · sales</p>
            </div>
            <button type='button' aria-label='Close assistant' onClick={() => setOpen(false)} className='hover:opacity-80'><FaTimes /></button>
          </div>

          <div className='flex-1 overflow-y-auto p-4 space-y-3 bg-[#f4f6fb] dark:bg-slate-950'>
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <p className={`max-w-[85%] whitespace-pre-line px-3 py-2 rounded-2xl text-sm ${
                  m.role === 'user'
                    ? 'bg-[#0088de] text-white rounded-br-sm'
                    : 'bg-white dark:bg-slate-800 dark:text-slate-100 shadow-sm rounded-bl-sm'
                }`}>
                  {m.text}
                </p>
              </div>
            ))}
            {loading && <p className='text-xs text-gray-500 dark:text-slate-400 animate-pulse'>Assistant is thinking…</p>}
            <div ref={bottomRef} />
          </div>

          <div className='px-3 pt-2 flex flex-wrap gap-2 bg-white dark:bg-slate-900'>
            {QUICK_PROMPTS.map((p) => (
              <button key={p} type='button' onClick={() => send(p)} className='text-xs px-2.5 py-1 rounded-full border border-[#0088de] text-[#0088de] hover:bg-[#0088de] hover:text-white transition-colors'>
                {p}
              </button>
            ))}
          </div>

          <form className='p-3 flex gap-2 bg-white dark:bg-slate-900' onSubmit={(e) => { e.preventDefault(); send() }}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='Ask about your store…'
              aria-label='Message the assistant'
              className='flex-1 border border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white rounded-full px-4 py-2 text-sm focus:outline-none focus:border-[#0088de]'
            />
            <button type='submit' disabled={loading || !input.trim()} aria-label='Send message' className='w-10 h-10 shrink-0 rounded-full bg-[#0088de] text-white flex items-center justify-center disabled:opacity-40 hover:bg-[#0073bd]'>
              <FaPaperPlane className='text-sm' />
            </button>
          </form>
        </div>
      )}

      <button
        type='button'
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close AI assistant' : 'Open AI assistant'}
        className='fixed bottom-5 right-5 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-[#0088de] to-[#1da1f2] text-white shadow-xl flex items-center justify-center hover:scale-105 transition-transform'
      >
        {open ? <FaTimes className='text-xl' /> : <FaRobot className='text-2xl' />}
        {!open && <span className='absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-green-500 border-2 border-white' />}
      </button>
    </>
  )
}

export default AIAssistant
