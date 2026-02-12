import KanbanBoard from './components/KanbanBoard.jsx';

export default function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">Realtime Workflow</p>
          <h1>WebSocket Kanban</h1>
        </div>
        <div className="status-pill">Live Sync</div>
      </header>
      <KanbanBoard />
    </div>
  );
}
