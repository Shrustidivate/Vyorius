import TaskCard from './TaskCard.jsx';

export default function Column({ status, title, tasks, onMove, onUpdate, onDelete }) {
  const handleDragOver = (event) => {
    event.preventDefault();
  };

  const handleDrop = (event) => {
    event.preventDefault();
    const id = event.dataTransfer.getData('text/plain');
    if (id) {
      onMove(id, status);
    }
  };

  return (
    <section
      className="column"
      data-testid={`column-${status}`}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <header className="column-header">
        <h2>{title}</h2>
        <span className="column-count">{tasks.length}</span>
      </header>
      <div className="column-body">
        {tasks.length === 0 ? (
          <p className="column-empty">Drop tasks here</p>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onUpdate={onUpdate}
              onDelete={onDelete}
            />
          ))
        )}
      </div>
    </section>
  );
}
