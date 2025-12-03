import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import List from './pages/List';
import Detail from './pages/Detail';
import Chat from './pages/Chat';
import PendingList from './pages/PendingList';
import DraftingAssistant from './pages/DraftingAssistant';
import { AppProvider } from './context/AppContext';

const App: React.FC = () => {
  return (
    <AppProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="upload" element={<Upload />} />
            <Route path="list" element={<List />} />
            <Route path="list/:id" element={<Detail />} />
            <Route path="pending" element={<PendingList />} />
            <Route path="drafting/:id" element={<DraftingAssistant />} />
            <Route path="chat" element={<Chat />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </AppProvider>
  );
};

export default App;