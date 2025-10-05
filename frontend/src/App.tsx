import React, { useEffect, useMemo, useState } from 'react'
import api from './services/api'

type Category = { id: number; name: string }
type Expense = {
  id: number
  amount: number
  date: string
  note?: string | null
  category?: Category | null
}

function currency(n: number) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'INR' }).format(n)
}

export default function App() {
  const [categories, setCategories] = useState<Category[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [form, setForm] = useState({ amount: '', date: '', note: '', categoryId: '' })
  const [editId, setEditId] = useState<number | null>(null)
  const [filters, setFilters] = useState({ categoryId: '', from: '', to: '' })
  const [summaryCat, setSummaryCat] = useState<{ name: string; total: number }[]>([])
  const [summaryMonth, setSummaryMonth] = useState<{ month: string; total: number }[]>([])
  const [error, setError] = useState<string | null>(null)

  async function loadCategories() {
    const res = await api.get('/api/categories')
    setCategories(res.data)
  }

  async function loadExpenses() {
    const res = await api.get('/api/expenses', { params: filters })
    setExpenses(res.data)
  }

  async function loadSummaries() {
    const [cat, mo] = await Promise.all([
      api.get('/api/expenses/summary', { params: { group: 'category' } }),
      api.get('/api/expenses/summary', { params: { group: 'month' } }),
    ])
    setSummaryCat(cat.data)
    setSummaryMonth(mo.data)
  }

  useEffect(() => {
    loadCategories()
  }, [])

  useEffect(() => {
    loadExpenses()
  }, [filters])

  useEffect(() => {
    loadSummaries()
  }, [expenses.length])

  const total = useMemo(() => expenses.reduce((s, e) => s + e.amount, 0), [expenses])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    try {
      const payload = {
        amount: Number(form.amount),
        date: form.date,
        note: form.note || undefined,
        categoryId: form.categoryId ? Number(form.categoryId) : undefined,
      }
      if (editId) {
        await api.put(`/api/expenses/${editId}`, payload)
        setEditId(null)
      } else {
        await api.post('/api/expenses', payload)
      }
      setForm({ amount: '', date: '', note: '', categoryId: '' })
      await loadExpenses()
      await loadSummaries()
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Something went wrong')
    }
  }

  function handleEdit(exp: Expense) {
    setEditId(exp.id)
    setForm({
      amount: String(exp.amount),
      date: exp.date.slice(0,10),
      note: exp.note || '',
      categoryId: exp.category?.id ? String(exp.category.id) : '',
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleDelete(id: number) {
    if (!confirm('Delete this expense?')) return
    await api.delete(`/api/expenses/${id}`)
    await loadExpenses()
    await loadSummaries()
  }

  async function addCategory() {
    const name = prompt('New category name?')
    if (!name) return
    await api.post('/api/categories', { name })
    await loadCategories()
  }

  return (
    <div className="container">
      <h1>💸 Personal Expense Tracker</h1>
      <p>A minimal React + Node + SQLite app</p>

      <div className="card">
        <h2>{editId ? 'Edit Expense' : 'Add Expense'}</h2>
        {error && <div style={{ color: 'crimson', marginBottom: 8 }}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="row">
            <div>
              <label>Amount</label><br/>
              <input type="number" step="0.01" value={form.amount} onChange={e=>setForm(f=>({...f, amount: e.target.value}))} required />
            </div>
            <div>
              <label>Date</label><br/>
              <input type="date" value={form.date} onChange={e=>setForm(f=>({...f, date: e.target.value}))} required />
            </div>
            <div>
              <label>Category</label><br/>
              <select value={form.categoryId} onChange={e=>setForm(f=>({...f, categoryId: e.target.value}))}>
                <option value="">(none)</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <button type="button" className="btn" onClick={addCategory} style={{ marginLeft: 8 }}>+ Add</button>
            </div>
            <div>
              <label>Note</label><br/>
              <input type="text" value={form.note} onChange={e=>setForm(f=>({...f, note: e.target.value}))} placeholder="e.g., Lunch with friends" />
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <button className="btn primary" type="submit">{editId ? 'Save Changes' : 'Add'}</button>
            {editId && <button type="button" className="btn" onClick={()=>{ setEditId(null); setForm({ amount:'', date:'', note:'', categoryId:'' }) }} style={{ marginLeft: 8 }}>Cancel</button>}
          </div>
        </form>
      </div>

      <div className="card">
        <h2>Filters</h2>
        <div className="row">
          <div>
            <label>Category</label><br/>
            <select value={filters.categoryId} onChange={e=>setFilters(f=>({...f, categoryId: e.target.value}))}>
              <option value="">(all)</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label>From</label><br/>
            <input type="date" value={filters.from} onChange={e=>setFilters(f=>({...f, from: e.target.value}))} />
          </div>
          <div>
            <label>To</label><br/>
            <input type="date" value={filters.to} onChange={e=>setFilters(f=>({...f, to: e.target.value}))} />
          </div>
        </div>
      </div>

      <div className="card">
        <h2>Expenses <span className="badge">{expenses.length}</span></h2>
        <p><strong>Total:</strong> {currency(total)}</p>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Amount</th>
              <th>Category</th>
              <th>Note</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {expenses.map(e => (
              <tr key={e.id}>
                <td>{e.date.slice(0,10)}</td>
                <td>{currency(e.amount)}</td>
                <td>{e.category?.name || ''}</td>
                <td>{e.note || ''}</td>
                <td className="actions">
                  <button className="btn" onClick={()=>handleEdit(e)}>Edit</button>
                  <button className="btn" onClick={()=>handleDelete(e.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h2>Summary</h2>
        <div className="grid">
          <div>
            <h3>By Category</h3>
            <table>
              <thead><tr><th>Category</th><th>Total</th></tr></thead>
              <tbody>
                {summaryCat.map((r, i) => (
                  <tr key={i}>
                    <td>{r.name}</td>
                    <td>{currency(Number(r.total))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <h3>By Month</h3>
            <table>
              <thead><tr><th>Month</th><th>Total</th></tr></thead>
              <tbody>
                {summaryMonth.map((r, i) => (
                  <tr key={i}>
                    <td>{r.month}</td>
                    <td>{currency(Number(r.total))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}