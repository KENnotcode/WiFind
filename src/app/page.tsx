'use client'

import { useState, useEffect } from 'react'
import QRCode from 'qrcode'
import { useCallback } from 'react'
import Image from 'next/image'

interface WiFiConfig {
  ssid: string
  password: string
  security: 'WPA' | 'WEP' | 'nopass'
  hidden: boolean
}

export default function WiFiQRGenerator() {
  const [config, setConfig] = useState<WiFiConfig>({
    ssid: '',
    password: '',
    security: 'WPA',
    hidden: false
  })
  const [qrDataUrl, setQrDataUrl] = useState<string>('')
  const [wifiString, setWifiString] = useState<string>('')
  const [showPassword, setShowPassword] = useState(false)
  const [qrSize, setQrSize] = useState(512)
  const [errorCorrection, setErrorCorrection] = useState<'L' | 'M' | 'Q' | 'H'>('M')
  const [successMessage, setSuccessMessage] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)

  const generateWifiString = (config: WiFiConfig): string => {
    if (!config.ssid) return ''
    
    let wifiStr = `WIFI:T:${config.security};S:${config.ssid};`
    
    if (config.security !== 'nopass' && config.password) {
      wifiStr += `P:${config.password};`
    }
    
    if (config.hidden) {
      wifiStr += 'H:true;'
    }
    
    wifiStr += ';'
    return wifiStr
  }

  

  const generateQRCode = useCallback(async () => {
    const wifiStr = generateWifiString(config)
    setWifiString(wifiStr)
    
    if (!wifiStr || !config.ssid) {
      setQrDataUrl('')
      return
    }

    setIsLoading(true)
    try {
      const dataUrl = await QRCode.toDataURL(wifiStr, {
        width: qrSize,
        margin: 2,
        color: {
          dark: '#1E293B',
          light: '#FFFFFF',
        },
        errorCorrectionLevel: errorCorrection,
      })
      setQrDataUrl(dataUrl)
    } catch (error) {
      console.error('QR code generation error:', error)
      setQrDataUrl('')
    } finally {
      setIsLoading(false)
    }
  }, [config, qrSize, errorCorrection])

  useEffect(() => {
    generateQRCode()
  }, [generateQRCode])

  const handleInputChange = (field: keyof WiFiConfig, value: string | boolean) => {
    setConfig(prev => ({ ...prev, [field]: value }))
  }

  const downloadQRCode = () => {
    if (!qrDataUrl) return
    
    const link = document.createElement('a')
    link.download = `wifi-qr-${config.ssid || 'network'}.png`
    link.href = qrDataUrl
    link.click()
    
    showSuccessMessage('QR code downloaded successfully!')
  }

  const copyToClipboard = async () => {
    if (!wifiString) return
    
    try {
      await navigator.clipboard.writeText(wifiString)
      showSuccessMessage('WiFi string copied to clipboard!')
    } catch (error) {
      console.error('Failed to copy to clipboard:', error)
    }
  }

  const showSuccessMessage = (message: string) => {
    setSuccessMessage(message)
    setTimeout(() => setSuccessMessage(''), 3000)
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-slate-800 mb-2">WiFind - WiFi QR Code Generator</h1>
            <p className="text-slate-600">Creates QR codes for easy WiFi sharing</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          
          {/* WiFi Form */}
          <div className="bg-white shadow-sm border border-slate-200 rounded-lg">
            <div className="p-6 pb-4">
              <h2 className="text-xl font-semibold text-slate-800 mb-6">WiFi Network Details</h2>
            </div>
            <div className="px-6 pb-6">
              <div className="space-y-6">
                {/* SSID Input */}
                <div>
                  <label className="block text-sm font-medium text-slate-800 mb-2">
                    Network Name (SSID) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={config.ssid}
                    onChange={(e) => handleInputChange('ssid', e.target.value)}
                    placeholder="Enter WiFi network name"
                    className="w-full px-3 py-2 border border-slate-200 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    required
                  />
                </div>

                {/* Security Type */}
                <div>
                  <label className="block text-sm font-medium text-slate-800 mb-2">Security Type</label>
                  <select
                    value={config.security}
                    onChange={(e) => handleInputChange('security', e.target.value as WiFiConfig['security'])}
                    className="w-full px-3 py-2 border border-slate-200 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  >
                    <option value="WPA">WPA/WPA2</option>
                    <option value="WEP">WEP</option>
                    <option value="nopass">No Password</option>
                  </select>
                </div>

                {/* Password Input */}
                {config.security !== 'nopass' && (
                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-2">
                      Password <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={config.password}
                        onChange={(e) => handleInputChange('password', e.target.value)}
                        placeholder="Enter WiFi password"
                        className="w-full px-3 py-2 pr-12 border border-slate-200 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-slate-700"
                      >
                        {showPassword ? (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"></path>
                          </svg>
                        ) : (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Hidden Network Option */}
                <div className="flex items-start space-x-3">
                  <input
                    type="checkbox"
                    checked={config.hidden}
                    onChange={(e) => handleInputChange('hidden', e.target.checked)}
                    className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-slate-200 rounded"
                  />
                  <label className="text-sm text-slate-800">Hidden Network</label>
                </div>

                {/* Additional Options */}
                <div className="bg-slate-50 rounded-lg p-4">
                  <h3 className="text-sm font-medium text-slate-800 mb-3">Additional Options</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-600">QR Code Size</span>
                      <select
                        value={qrSize}
                        onChange={(e) => setQrSize(Number(e.target.value))}
                        className="px-3 py-1 border border-slate-200 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      >
                        <option value={256}>Small (256px)</option>
                        <option value={512}>Medium (512px)</option>
                        <option value={1024}>Large (1024px)</option>
                      </select>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-600">Error Correction</span>
                      <select
                        value={errorCorrection}
                        onChange={(e) => setErrorCorrection(e.target.value as 'L' | 'M' | 'Q' | 'H')}
                        className="px-3 py-1 border border-slate-200 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                      >
                        <option value="L">Low</option>
                        <option value="M">Medium</option>
                        <option value="Q">Quartile</option>
                        <option value="H">High</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* QR Code Display */}
          <div className="bg-white shadow-sm border border-slate-200 rounded-lg">
            <div className="p-6 pb-4">
              <h2 className="text-xl font-semibold text-slate-800">Generated QR Code</h2>
            </div>
            <div className="px-6 pb-6">
              {/* QR Code Container */}
              <div className="text-center mb-6">
                <div className="inline-block p-8 bg-white border-2 border-dashed border-slate-200 rounded-lg">
                  {!qrDataUrl && !isLoading && (
                    <div className="w-64 h-64 mx-auto bg-slate-100 rounded-lg flex items-center justify-center">
                      <div className="text-center">
                        <svg className="w-16 h-16 mx-auto text-slate-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h2M4 8h4m0 0V4m0 4h4m0 0v4m0 0h2m-6 4v2m0 0h2m-2 0h-2"></path>
                        </svg>
                        <p className="text-slate-500 text-sm">QR code will appear here</p>
                        <p className="text-slate-400 text-xs mt-1">Enter WiFi details to generate</p>
                      </div>
                    </div>
                  )}
                  {isLoading && (
                    <div className="w-64 h-64 mx-auto bg-slate-100 rounded-lg flex items-center justify-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                    </div>
                  )}
                    {qrDataUrl && (
                      <Image
                        src={qrDataUrl}
                        alt="WiFi QR Code"
                        width={qrSize}
                        height={qrSize}
                        className="max-w-full h-auto"
                        unoptimized
                        priority
                      />
                    )}
                </div>
              </div>

              {/* WiFi String Preview */}
              <div className="mb-6">
                <h3 className="text-sm font-medium text-slate-800 mb-2">WiFi String Preview</h3>
                <div className="bg-slate-50 rounded-lg p-3">
                  <code className="text-xs text-slate-600 break-all">
                    {wifiString || 'WIFI:T:WPA;S:MyWiFiNetwork;P:mypassword;;'}
                  </code>
                </div>
              </div>

              {/* Download Actions */}
              <div className="space-y-3">
                <button 
                  onClick={downloadQRCode}
                  disabled={!qrDataUrl}
                  className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-medium py-3 px-4 rounded-md flex items-center justify-center"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                  </svg>
                  Download PNG
                </button>
                
                <button 
                  onClick={copyToClipboard}
                  disabled={!wifiString}
                  className="w-full border border-slate-200 text-slate-800 hover:bg-slate-50 disabled:bg-slate-100 disabled:cursor-not-allowed font-medium py-3 px-4 rounded-md flex items-center justify-center"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                  </svg>
                  Copy WiFi String
                </button>
              </div>

              {/* Success Message */}
              {successMessage && (
                <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
                  <div className="flex items-center">
                    <svg className="h-5 w-5 text-emerald-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                    <span className="text-sm font-medium text-emerald-800">{successMessage}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
