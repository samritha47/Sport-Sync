import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import api from '../services/api';

const gameSchema = z.object({
  title: z.string().trim().min(3, 'Enter at least 3 characters').max(100),
  sport: z.string().min(1, 'Choose a sport'),
  description: z.string().max(1000).optional(),
  location: z.string().trim().min(2, 'Enter a location'),
  date: z.string().min(1, 'Choose a date and time'),
  maxPlayers: z.coerce.number().int().min(2).max(100)
});

export default function CreateGame() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(gameSchema),
    defaultValues: { title: '', sport: 'Football', description: '', location: '', date: '', maxPlayers: 10 }
  });
  async function submit(values) {
    setBusy(true); setError('');
    try { await api.post('/games', values); navigate('/games'); }
    catch (err) { setError(err.response?.data?.message || 'Could not create game'); }
    finally { setBusy(false); }
  }
  return <div className="form-page"><div><span className="eyebrow">BRING YOUR PEOPLE TOGETHER</span><h1>Create a game</h1><p className="muted">Set the scene. Your teammates will find you.</p></div>
    <form className="panel form-grid" onSubmit={handleSubmit(submit)}>
      <label>Game title<input {...register('title')} placeholder="Sunday evening football" />{errors.title && <small className="field-error">{errors.title.message}</small>}</label>
      <label>Sport<select {...register('sport')}>{['Football','Cricket','Basketball','Badminton','Tennis','Volleyball','Running','Other'].map(x=><option key={x}>{x}</option>)}</select></label>
      <label className="span-2">Description<textarea {...register('description')} placeholder="Tell players what to expect…" /></label>
      <label>Location<input {...register('location')} placeholder="Park, court or area" />{errors.location && <small className="field-error">{errors.location.message}</small>}</label>
      <label>Date and time<input type="datetime-local" {...register('date')} min={new Date().toISOString().slice(0,16)} />{errors.date && <small className="field-error">{errors.date.message}</small>}</label>
      <label>Maximum players<input type="number" min="2" max="100" {...register('maxPlayers')} />{errors.maxPlayers && <small className="field-error">{errors.maxPlayers.message}</small>}</label>
      {error && <div className="alert span-2">{error}</div>}
      <div className="span-2"><button className="btn btn-primary" disabled={busy}>{busy ? 'Publishing…' : 'Publish game'}</button></div>
    </form>
  </div>;
}
