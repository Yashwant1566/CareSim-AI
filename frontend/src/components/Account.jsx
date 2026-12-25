import { useState } from 'react'
import { ArrowRight, Eye, EyeOff, LogOut } from 'lucide-react'
import { api } from '../api.js'
import { Action, Dialog, IconButton } from './Controls.jsx'

export default function Account({ user, close, onChange, expired, signingIn }) {
  const [register,setRegister]=useState(!signingIn && !expired)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [visible,setVisible]=useState(false)
  const title=user?'Your account':register?'Create account':'Sign in'
  async function submit(event) {
    event.preventDefault()
    if(busy)return
    const data=new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      const result=user ? await api.logout() : await api.authenticate(register?'register':'login',data.get('email'),data.get('password'))
      onChange(result.user)
    } catch(err) {setError(err.message)}
    finally {setBusy(false)}
  }
  return <Dialog title={title} close={()=>{if(!busy)close()}}>
    <form className="account-form" onSubmit={submit}>
      {user ? <p>{user.email}</p> : <>
        <p>{expired?'Your session ended. Sign in again to continue.':'Keep your practice history, notes and feedback together.'}</p>
        <label>Email address<input name="email" type="email" autoComplete="username" required maxLength={254} placeholder="you@example.com"/></label>
        <label>Password<span className="secret"><input name="password" type={visible?'text':'password'} autoComplete={register?'new-password':'current-password'} required minLength={12} maxLength={256}/>
          <IconButton label={visible?'Hide password':'Show password'} onClick={()=>setVisible(!visible)}>{visible?<EyeOff/>:<Eye/>}</IconButton></span></label>
        {register && <small>Use at least 12 characters.</small>}
      </>}
      {error && <p className="warning" role="alert">{error}</p>}
      <Action type="submit" disabled={busy}>{busy?'Please wait…':user?'Sign out':title}{user?<LogOut size={18}/>:<ArrowRight size={18}/>}</Action>
      {!user && <button type="button" disabled={busy} onClick={()=>{setRegister(!register);setError('');setVisible(false)}}>{register?'Already registered? Sign in':'New here? Create an account'}</button>}
    </form>
  </Dialog>
}
