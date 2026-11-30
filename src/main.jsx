import React from 'react'
import { createRoot } from 'react-dom/client'
import { gsap } from 'gsap'
import './fonts.js'
import './styles.css'
import './invitation.css'
import './schedule.css'
import App from './App.jsx'

gsap.config({ force3D: true })
gsap.ticker.lagSmoothing(500, 33)

createRoot(document.getElementById('root')).render(<App />)
