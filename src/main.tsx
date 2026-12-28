import { createRoot } from 'react-dom/client';
import './lib/i18nConfig';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);
