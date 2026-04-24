import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App'
import { AuthProvider } from './context/AuthContext'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <App />
      <Toaster
        position="bottom-center"
        toastOptions={{
          style: {
            background: '#12121a',
            color: '#f0f0f8',
            border: '1px solid #2a2a3d',
            borderRadius: '12px',
            fontFamily: "'DM Sans', sans-serif",
          }
        }}
      />
    </AuthProvider>
  </BrowserRouter>
)
