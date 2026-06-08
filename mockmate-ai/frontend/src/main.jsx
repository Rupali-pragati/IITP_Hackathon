import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { ensureMediaDevices } from './utils/mediaDevices';

ensureMediaDevices();

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
