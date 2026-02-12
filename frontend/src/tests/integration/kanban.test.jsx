import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';

const { handlers, mockSocket } = vi.hoisted(() => {
  const handlers = new Map();
  const mockSocket = {
    on: (event, callback) => {
      const list = handlers.get(event) || [];
      handlers.set(event, [...list, callback]);
    },
    off: (event, callback) => {
      if (!handlers.has(event)) return;
      if (!callback) {
        handlers.delete(event);
        return;
      }
      handlers.set(
        event,
        handlers.get(event).filter((entry) => entry !== callback)
      );
    },
    emit: vi.fn(),
    emitFromServer: (event, payload) => {
      (handlers.get(event) || []).forEach((callback) => callback(payload));
    },
  };

  return { handlers, mockSocket };
});

vi.mock('../../lib/socket.js', () => ({ socket: mockSocket }));

import KanbanBoard from '../../components/KanbanBoard.jsx';

const sampleTask = {
  id: 'task-1',
  title: 'Investigate bug',
  description: 'Reproduce websocket lag',
  status: 'todo',
  priority: 'High',
  category: 'Bug',
  attachments: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe('KanbanBoard integration', () => {
  beforeEach(() => {
    handlers.clear();
    mockSocket.emit.mockClear();
  });

  it('syncs tasks from websocket and moves via drag-and-drop', () => {
    render(<KanbanBoard />);

    mockSocket.emitFromServer('sync:tasks', [sampleTask]);

    expect(screen.getByText('Investigate bug')).toBeInTheDocument();

    const card = screen.getByTestId('task-card');
    const targetColumn = screen.getByTestId('column-in-progress');

    const dataTransfer = {
      data: {},
      setData(key, value) {
        this.data[key] = value;
      },
      getData(key) {
        return this.data[key];
      },
    };

    fireEvent.dragStart(card, { dataTransfer });
    fireEvent.dragOver(targetColumn, { dataTransfer });
    fireEvent.drop(targetColumn, { dataTransfer });

    expect(mockSocket.emit).toHaveBeenCalledWith('task:move', {
      id: 'task-1',
      status: 'in-progress',
    });

    const columnContent = within(targetColumn).getByText('Investigate bug');
    expect(columnContent).toBeInTheDocument();
  });

  it('applies websocket updates to tasks', () => {
    render(<KanbanBoard />);

    mockSocket.emitFromServer('sync:tasks', [sampleTask]);
    mockSocket.emitFromServer('task:updated', {
      ...sampleTask,
      title: 'Investigate sync bug',
    });

    expect(screen.getByText('Investigate sync bug')).toBeInTheDocument();
  });
});
