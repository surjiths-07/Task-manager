import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { TaskFlowProvider } from './context/TaskFlowContext.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TaskFlowProvider>
      <App />
    </TaskFlowProvider>
  </StrictMode>
);
