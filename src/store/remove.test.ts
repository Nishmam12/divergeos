import { describe, expect, it } from 'vitest';
import { DEMO_SESSION_ID } from '@/data/demo';
import { useAppStore } from '.';

describe('remove', () => {
  it('forgets the session and who was viewing it, and leaves the demo alone', () => {
    const { create, setViewer, remove } = useAppStore.getState();
    const id = create({
      title: 't', problemStatement: 'p', objective: '', duration: '', constraints: [], teamSize: 2, participants: [],
    });
    setViewer(id, 'p-1');
    setViewer(DEMO_SESSION_ID, 'p-2');
    remove(id);
    remove(DEMO_SESSION_ID);
    const state = useAppStore.getState();
    expect(state.sessions[id]).toBeUndefined();
    expect(state.viewers).not.toHaveProperty(id);
    expect(state.sessions[DEMO_SESSION_ID]).toBeDefined();
    expect(state.viewers[DEMO_SESSION_ID]).toBe('p-2');
  });
});
