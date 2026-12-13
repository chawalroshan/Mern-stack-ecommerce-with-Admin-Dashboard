import React, { useContext, useEffect, useState } from 'react'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import { MyContext } from '../../context/MyContext'
import { editData, fetchDataFromApi, uploadImages } from '../../utils/api'

// CMS: everything the storefront/admin shell displays that the owner should
// be able to change without code — logo, store name, contact, socials,
// announcement bar, hero strip, delivery/return text (also feeds the AI
// assistant's answers). Saved to GET/PUT /api/site/settings.
const inputCls = 'w-full border border-[rgba(0,0,0,0.15)] dark:border-slate-700 dark:bg-slate-800 rounded-md focus:border-[rgba(0,0,0,0.5)] focus:outline-none px-3 py-2 text-sm'

const emptyForm = {
  storeName: '', tagline: '', logoUrl: '', faviconUrl: '', email: '', phone: '',
  address: '', supportHours: '', copyright: '', deliveryInfo: '', returnPolicy: '', freeShippingThreshold: 2000,
  announcement: { enabled: true, text: '' },
  hero: { title: '', subtitle: '', buttonText: '', buttonLink: '', imageUrl: '' },
  socialLinks: { facebook: '', youtube: '', twitter: '', instagram: '', whatsapp: '' },
  ai: { openaiApiKey: '', geminiApiKey: '', model: '' },
}

const Settings = () => {
  const context = useContext(MyContext)
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingField, setUploadingField] = useState('')

  useEffect(() => {
    fetchDataFromApi('/api/site/settings').then((res) => {
      if (res?.success && res.data) {
        setForm({ ...emptyForm, ...res.data, ai: { ...emptyForm.ai, ...(res.data.ai || {}) }, announcement: { ...emptyForm.announcement, ...(res.data.announcement || {}) }, hero: { ...emptyForm.hero, ...(res.data.hero || {}) }, socialLinks: { ...emptyForm.socialLinks, ...(res.data.socialLinks || {}) } })
      }
    }).finally(() => setLoading(false))
  }, [])

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value })
  const setNested = (group, field) => (e) => setForm({ ...form, [group]: { ...form[group], [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value } })

  const handleImage = (groupOrField, field) => async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingField(field)
    const fd = new FormData()
    fd.append('images', file)
    const res = await uploadImages('/api/product/uploadImages', fd, true)
    setUploadingField('')
    if (res?.images?.[0]) {
      if (groupOrField) setForm((f) => ({ ...f, [groupOrField]: { ...f[groupOrField], [field]: res.images[0] } }))
      else setForm((f) => ({ ...f, [field]: res.images[0] }))
      context.openAlertBox({ type: 'success', msg: 'Image uploaded — remember to Save' })
    } else {
      context.openAlertBox({ type: 'error', msg: res?.message || 'Image upload failed' })
    }
    e.target.value = ''
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    const res = await editData('/api/site/settings', form)
    setSaving(false)
    if (res?.success) {
      context.setSiteSettings?.(res.data)
      context.openAlertBox({ type: 'success', msg: 'Settings saved — storefront updated' })
    } else {
      context.openAlertBox({ type: 'error', msg: res?.message || 'Could not save settings' })
    }
  }

  const ImageField = ({ label, group, field }) => (
    <div>
      <label className='block text-[13px] font-medium mb-1'>{label}</label>
      <div className='flex items-center gap-3'>
        {(group ? form[group]?.[field] : form[field])
          ? <img src={group ? form[group][field] : form[field]} alt={label} className='h-12 w-auto rounded border border-slate-200 dark:border-slate-700 object-contain bg-white' />
          : <span className='text-xs opacity-60'>Default</span>}
        <input type='file' accept='image/*' aria-label={label} onChange={handleImage(group, field)} disabled={!!uploadingField} className='text-xs' />
        {uploadingField === field && <CircularProgress size={16} />}
      </div>
    </div>
  )

  if (loading) return <div className='py-16 text-center text-sm text-gray-500 dark:text-slate-400'>Loading settings…</div>

  return (
    <div className='card bg-white dark:bg-slate-900 dark:text-slate-100 shadow-md p-6 rounded-md'>
      <h2 className='text-[20px] font-bold mb-1'>Site Settings (CMS)</h2>
      <p className='text-sm opacity-70 mb-6'>Changes apply to the storefront header, footer, logo and AI assistant answers immediately after saving.</p>

      <form onSubmit={handleSave} className='space-y-8'>
        <section>
          <h3 className='font-[600] mb-3'>Brand</h3>
          <div className='grid md:grid-cols-2 gap-4'>
            <div><label className='block text-[13px] font-medium mb-1'>Store name</label><input className={inputCls} value={form.storeName} onChange={set('storeName')} /></div>
            <div><label className='block text-[13px] font-medium mb-1'>Tagline</label><input className={inputCls} value={form.tagline} onChange={set('tagline')} /></div>
            <ImageField label='Logo (admin + storefront)' field='logoUrl' />
            <ImageField label='Favicon' field='faviconUrl' />
          </div>
        </section>

        <section>
          <h3 className='font-[600] mb-3'>Contact & footer</h3>
          <div className='grid md:grid-cols-2 gap-4'>
            <div><label className='block text-[13px] font-medium mb-1'>Email</label><input className={inputCls} value={form.email} onChange={set('email')} /></div>
            <div><label className='block text-[13px] font-medium mb-1'>Phone</label><input className={inputCls} value={form.phone} onChange={set('phone')} /></div>
            <div><label className='block text-[13px] font-medium mb-1'>Address</label><input className={inputCls} value={form.address} onChange={set('address')} /></div>
            <div><label className='block text-[13px] font-medium mb-1'>Support hours</label><input className={inputCls} value={form.supportHours} onChange={set('supportHours')} /></div>
            <div className='md:col-span-2'><label className='block text-[13px] font-medium mb-1'>Copyright line (blank = auto-generated)</label><input className={inputCls} value={form.copyright} onChange={set('copyright')} placeholder={`© ${new Date().getFullYear()} ${form.storeName || 'Your Store'}. All rights reserved.`} /></div>
            <div><label className='block text-[13px] font-medium mb-1'>Free Shipping Threshold (Rs.)</label><input type='number' className={inputCls} value={form.freeShippingThreshold} onChange={(e)=>set('freeShippingThreshold')(e)} min='0' /></div>
          </div>
        </section>

        <section>
          <h3 className='font-[600] mb-3'>Social links</h3>
          <div className='grid md:grid-cols-2 gap-4'>
            {['facebook', 'youtube', 'twitter', 'instagram', 'whatsapp'].map((s) => (
              <div key={s}><label className='block text-[13px] font-medium mb-1 capitalize'>{s} URL</label><input className={inputCls} value={form.socialLinks[s]} onChange={setNested('socialLinks', s)} placeholder='https://…' /></div>
            ))}
          </div>
        </section>

        <section>
          <h3 className='font-[600] mb-3'>Announcement bar (storefront top strip)</h3>
          <label className='flex items-center gap-2 text-sm mb-2'>
            <input type='checkbox' checked={form.announcement.enabled} onChange={setNested('announcement', 'enabled')} /> Show announcement
          </label>
          <input className={inputCls} value={form.announcement.text} onChange={setNested('announcement', 'text')} />
        </section>

        <section>
          <h3 className='font-[600] mb-3'>Hero strip (home page, above slider — leave title blank to hide)</h3>
          <div className='grid md:grid-cols-2 gap-4'>
            <div><label className='block text-[13px] font-medium mb-1'>Title</label><input className={inputCls} value={form.hero.title} onChange={setNested('hero', 'title')} /></div>
            <div><label className='block text-[13px] font-medium mb-1'>Button text</label><input className={inputCls} value={form.hero.buttonText} onChange={setNested('hero', 'buttonText')} /></div>
            <div><label className='block text-[13px] font-medium mb-1'>Button link</label><input className={inputCls} value={form.hero.buttonLink} onChange={setNested('hero', 'buttonLink')} placeholder='/products' /></div>
            <ImageField label='Hero image' group='hero' field='imageUrl' />
            <div className='md:col-span-2'><label className='block text-[13px] font-medium mb-1'>Subtitle</label><input className={inputCls} value={form.hero.subtitle} onChange={setNested('hero', 'subtitle')} /></div>
          </div>
        </section>

        <section>
          <h3 className='font-[600] mb-3'>AI assistant API keys (optional)</h3>
          <p className='text-sm opacity-70 mb-3'>Leave blank to use built-in answers from live store data. Keys are stored in the DB and never sent to the public storefront.</p>
          <div className='grid md:grid-cols-2 gap-4'>
            <div>
              <label className='block text-[13px] font-medium mb-1'>OpenAI API key</label>
              <input type='password' className={inputCls} value={form.ai.openaiApiKey} onChange={setNested('ai', 'openaiApiKey')} placeholder='sk-…' />
            </div>
            <div>
              <label className='block text-[13px] font-medium mb-1'>Gemini API key</label>
              <input type='password' className={inputCls} value={form.ai.geminiApiKey} onChange={setNested('ai', 'geminiApiKey')} placeholder='AIza…' />
            </div>
            <div>
              <label className='block text-[13px] font-medium mb-1'>Model</label>
              <input className={inputCls} value={form.ai.model || 'gpt-4o-mini'} onChange={setNested('ai', 'model')} placeholder='gpt-4o-mini' />
            </div>
          </div>
          <p className='text-xs opacity-60'>Masked keys (showing ••••••••) mean "keep existing". Enter a value to change it.</p>
        </section>

        <section>
          <h3 className='font-[600] mb-3'>Store policies (also used by the AI assistant)</h3>
          <div className='space-y-4'>
            <div><label className='block text-[13px] font-medium mb-1'>Delivery info</label><textarea rows={2} className={inputCls} value={form.deliveryInfo} onChange={set('deliveryInfo')} /></div>
            <div><label className='block text-[13px] font-medium mb-1'>Return policy</label><textarea rows={2} className={inputCls} value={form.returnPolicy} onChange={set('returnPolicy')} /></div>
          </div>
        </section>

        <Button type='submit' disabled={saving} className='btn-blue btn-lg'>
          {saving ? <><CircularProgress size={18} color='inherit' /> Saving…</> : 'Save Settings'}
        </Button>
      </form>
    </div>
  )
}

export default Settings
