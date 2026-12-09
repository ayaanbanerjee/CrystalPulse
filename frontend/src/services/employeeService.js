import { supabase } from './supabase'

export async function fetchAllEmployees() {
  const { data, error } = await supabase
    .from('employees')
    .select('*')
    .eq('role', 'employee')
    .order('name')
  if (error) throw error
  return data
}

export async function fetchEmployeeByEmail(email) {
  const { data, error } = await supabase
    .from('employees')
    .select('*')
    .eq('email', email.trim().toLowerCase())
    .single()
  if (error) throw error
  return data
}

export async function fetchManagerByEmail(email) {
  const { data, error } = await supabase
    .from('employees')
    .select('*')
    .eq('email', email.trim().toLowerCase())
    .eq('role', 'manager')
    .single()
  if (error) throw error
  return data
}
