import { useState, useEffect } from 'react'
import { parseVless } from './utils/vlessParser'
import './App.css'

function App() {
  const [url, setUrl] = useState('')
  const [isConnected, setIsConnected] = useState(false)
  const [status, setStatus] = useState('Disconnected')

  useEffect(() => {
    // Check current proxy status from storage if needed
    chrome.storage.local.get(['isConnected', 'vlessUrl'], (result) => {
      if (result.isConnected) {
        setIsConnected(true)
        setStatus('Connected')
      }
      if (result.vlessUrl) {
        setUrl(result.vlessUrl as string)
      }
    })
  }, [])

  const handleConnect = async () => {
    const parsedConfig = parseVless(url)
    if (!parsedConfig) {
      alert('Invalid VLESS URL')
      return
    }

    setStatus('Connecting...')
    try {
      // 1. Send config to local bridge
      const response = await fetch('http://localhost:3000/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsedConfig)
      })

      if (!response.ok) throw new Error('Bridge connection failed')

      // 2. Set browser proxy
      chrome.runtime.sendMessage({ type: 'SET_PROXY', port: 10808 }, (resp) => {
        if (resp?.success) {
          setIsConnected(true)
          setStatus('Connected')
          chrome.storage.local.set({ isConnected: true, vlessUrl: url })
        } else {
          setStatus('Failed to set proxy')
        }
      })
    } catch (error) {
      console.error(error)
      setStatus('Error: Bridge not running?')
    }
  }

  const handleDisconnect = async () => {
    setStatus('Disconnecting...')
    try {
      await fetch('http://localhost:3000/stop', { method: 'POST' })
      
      chrome.runtime.sendMessage({ type: 'CLEAR_PROXY' }, (resp) => {
        if (resp?.success) {
          setIsConnected(false)
          setStatus('Disconnected')
          chrome.storage.local.set({ isConnected: false })
        }
      })
    } catch (error) {
      console.error(error)
      setStatus('Disconnected (Bridge error)')
      chrome.runtime.sendMessage({ type: 'CLEAR_PROXY' })
      setIsConnected(false)
    }
  }

  return (
    <div className="container">
      <h1>VLESS Proxy</h1>
      <div className="status-badge" data-connected={isConnected}>
        {status}
      </div>
      
      <div className="input-group">
        <label>VLESS Link:</label>
        <textarea 
          placeholder="vless://..." 
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          disabled={isConnected}
        />
      </div>

      <div className="actions">
        {!isConnected ? (
          <button onClick={handleConnect} className="btn-connect">Connect</button>
        ) : (
          <button onClick={handleDisconnect} className="btn-disconnect">Disconnect</button>
        )}
      </div>
      
      <div className="info">
        <p>Make sure the local bridge is running on port 3000.</p>
      </div>
    </div>
  )
}

export default App
