import { useEffect, useState } from 'react'
import './App.css'
import { supabase } from './supabase-client'

type Task = {
  id: number
  title: string
  description: string
}

function App() {
  const [title, setTitle] = useState<string>('')
  const [description, setDescription] = useState<string>('')
  const [tasks, setTasks] = useState<Task[]>([])
  const [editingId, setEditingId] = useState<number | null>(null)

  const fetchTasks = async () => {
    const { data, error } = await supabase
      .from('task')
      .select('*')
      .order('id', { ascending: true })

    if (error) {
      console.error('fetch error', error.message)
      return
    }

    if (data) setTasks(data)
  }

  useEffect(() => {
    fetchTasks()
  }, [])

  
  const handleSubmit = async () => {
    if (!title || !description) return

    if (editingId) {
      const { error } = await supabase
        .from('task')
        .update({ title, description })
        .eq('id', editingId)

      if (error) {
        console.error('update error', error.message)
        return
      }

      setEditingId(null)
    } else {
      const { error } = await supabase
        .from('task')
        .insert([{ title, description }])

      if (error) {
        console.error('insert error', error.message)
        return
      }
    }

    setTitle('')
    setDescription('')
    fetchTasks() 
  }

  const handleDelete = async (id: number) => {
    const { error } = await supabase
      .from('task')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('delete error', error.message)
      return
    }

    setTasks((prev) => prev.filter(task => task.id !== id))
  }

  const handleEdit = (task: Task) => {
    setTitle(task.title)
    setDescription(task.description)
    setEditingId(task.id)
  }

  return (
    <div className="container">
      <h1>Task Manager CRUD</h1>

      <input
        type="text"
        placeholder="Task Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <textarea
        placeholder="Task Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      <button onClick={handleSubmit}>
        {editingId ? 'Update Task' : 'Add Task'}
      </button>

      <div className="task-list">
        {tasks.map(task => (
          <div key={task.id} className="task-card">
            <h3>{task.title}</h3>
            <p>{task.description}</p>

            <button onClick={() => handleEdit(task)}>Edit</button>
            <button onClick={() => handleDelete(task.id)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default App