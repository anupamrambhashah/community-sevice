import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

const configuredApiUrl = (import.meta.env.VITE_API_URL || '')
  .trim()
  .replace(/\/+$/, '')

const StudentContext = createContext(null)

function getApiUrl() {
  if (configuredApiUrl) {
    return configuredApiUrl
  }

  if (import.meta.env.DEV) {
    return '/api/students'
  }

  throw new Error('VITE_API_URL must be configured for production.')
}

async function request(path = '', options = {}) {
  let response
  const url = `${getApiUrl()}${path}`

  try {
    response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    })
  } catch {
    throw new Error(
      'Unable to connect to the student API. Make sure the backend is running.'
    )
  }

  const contentType = response.headers.get('content-type') || ''
  const data = contentType.includes('application/json')
    ? await response.json()
    : { message: await response.text() }

  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`)
  }

  return data
}

async function fetchStudents(signal) {
  const data = await request('', signal ? { signal } : {})
  if (!Array.isArray(data.students)) {
    throw new Error('The student API returned an invalid response.')
  }
  return data.students
}

export function StudentProvider({ children }) {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refreshStudents = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      setStudents(await fetchStudents())
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    fetchStudents(controller.signal)
      .then((studentList) => setStudents(studentList))
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setError(requestError.message)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })

    return () => controller.abort()
  }, [])

  const addStudent = useCallback(async (studentData) => {
    const data = await request('', {
      method: 'POST',
      body: JSON.stringify(studentData),
    })
    if (!data.student) {
      throw new Error('The student API did not return the created student.')
    }
    setError('')
    setStudents((currentStudents) => [...currentStudents, data.student])
    return data.student
  }, [])

  const updateStudent = useCallback(async (studentId, updates) => {
    const data = await request(`/${encodeURIComponent(studentId)}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    })
    if (!data.student) {
      throw new Error('The student API did not return the updated student.')
    }
    setError('')
    setStudents((currentStudents) =>
      currentStudents.map((student) =>
        (student._id ?? student.id) === studentId ? data.student : student
      )
    )
    return data.student
  }, [])

  const deleteStudent = useCallback(async (studentId) => {
    await request(`/${encodeURIComponent(studentId)}`, {
      method: 'DELETE',
    })
    setError('')
    setStudents((currentStudents) =>
      currentStudents.filter(
        (student) => (student._id ?? student.id) !== studentId
      )
    )
  }, [])

  const value = useMemo(
    () => ({
      students,
      loading,
      error,
      refreshStudents,
      addStudent,
      updateStudent,
      deleteStudent,
    }),
    [
      students,
      loading,
      error,
      refreshStudents,
      addStudent,
      updateStudent,
      deleteStudent,
    ]
  )

  return (
    <StudentContext.Provider value={value}>
      {children}
    </StudentContext.Provider>
  )
}

export function useStudents() {
  const context = useContext(StudentContext)
  if (!context) {
    throw new Error('useStudents must be used within a StudentProvider.')
  }
  return context
}
