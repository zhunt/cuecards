import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CueCard } from './CueCard';
import { Card } from '../types';

function makeCard(overrides: Partial<Card> = {}): Card {
    return {
        id: 'card-1',
        description: 'Test Card',
        category: 'Testing',
        lastDone: null,
        repeatFrequency: 7,
        ...overrides,
    };
}

describe('CueCard subtask completion', () => {
    it('renders incomplete subtasks with the unchecked icon and no line-through', () => {
        const card = makeCard({
            subtasks: [
                { id: 'st-1', text: 'Subtask A', isCompleted: false },
                { id: 'st-2', text: 'Subtask B', isCompleted: false },
            ],
        });

        render(
            <CueCard
                card={card}
                onDone={vi.fn()}
                onSkip={vi.fn()}
                onEdit={vi.fn()}
                onUpdate={vi.fn()}
            />,
        );

        const subtaskA = screen.getByText('Subtask A');
        const subtaskB = screen.getByText('Subtask B');

        expect(subtaskA).toBeInTheDocument();
        expect(subtaskB).toBeInTheDocument();

        expect(subtaskA).toHaveClass('text-slate-200');
        expect(subtaskA).not.toHaveClass('line-through');

        expect(subtaskB).toHaveClass('text-slate-200');
        expect(subtaskB).not.toHaveClass('line-through');
    });

    it('renders completed subtasks with line-through and muted text', () => {
        const card = makeCard({
            subtasks: [
                { id: 'st-1', text: 'Done task', isCompleted: true },
                { id: 'st-2', text: 'Pending task', isCompleted: false },
            ],
        });

        render(
            <CueCard
                card={card}
                onDone={vi.fn()}
                onSkip={vi.fn()}
                onEdit={vi.fn()}
                onUpdate={vi.fn()}
            />,
        );

        const doneTask = screen.getByText('Done task');
        expect(doneTask).toHaveClass('text-slate-500', 'line-through');

        const pendingTask = screen.getByText('Pending task');
        expect(pendingTask).toHaveClass('text-slate-200');
        expect(pendingTask).not.toHaveClass('line-through');
    });

    it('calls onUpdate with toggled subtask when clicking an incomplete subtask', async () => {
        const user = userEvent.setup();
        const onUpdate = vi.fn();

        const card = makeCard({
            subtasks: [
                { id: 'st-1', text: 'Toggle me', isCompleted: false },
                { id: 'st-2', text: 'Leave me', isCompleted: false },
            ],
        });

        render(
            <CueCard
                card={card}
                onDone={vi.fn()}
                onSkip={vi.fn()}
                onEdit={vi.fn()}
                onUpdate={onUpdate}
            />,
        );

        await user.click(screen.getByText('Toggle me'));

        expect(onUpdate).toHaveBeenCalledTimes(1);
        const updatedCard = onUpdate.mock.calls[0][0] as Card;
        expect(updatedCard.subtasks).toEqual([
            { id: 'st-1', text: 'Toggle me', isCompleted: true },
            { id: 'st-2', text: 'Leave me', isCompleted: false },
        ]);
    });

    it('calls onUpdate with toggled subtask when clicking a completed subtask', async () => {
        const user = userEvent.setup();
        const onUpdate = vi.fn();

        const card = makeCard({
            subtasks: [
                { id: 'st-1', text: 'Completed task', isCompleted: true },
            ],
        });

        render(
            <CueCard
                card={card}
                onDone={vi.fn()}
                onSkip={vi.fn()}
                onEdit={vi.fn()}
                onUpdate={onUpdate}
            />,
        );

        await user.click(screen.getByText('Completed task'));

        expect(onUpdate).toHaveBeenCalledTimes(1);
        const updatedCard = onUpdate.mock.calls[0][0] as Card;
        expect(updatedCard.subtasks).toEqual([
            { id: 'st-1', text: 'Completed task', isCompleted: false },
        ]);
    });

    it('does not render subtask section when card has no subtasks', () => {
        const card = makeCard({ subtasks: undefined });

        const { container } = render(
            <CueCard
                card={card}
                onDone={vi.fn()}
                onSkip={vi.fn()}
                onEdit={vi.fn()}
                onUpdate={vi.fn()}
            />,
        );

        expect(container.querySelector('.space-y-3')).not.toBeInTheDocument();
    });

    it('does not render subtask section when subtasks array is empty', () => {
        const card = makeCard({ subtasks: [] });

        const { container } = render(
            <CueCard
                card={card}
                onDone={vi.fn()}
                onSkip={vi.fn()}
                onEdit={vi.fn()}
                onUpdate={vi.fn()}
            />,
        );

        expect(container.querySelector('.space-y-3')).not.toBeInTheDocument();
    });

    it('only toggles the clicked subtask, leaving others unchanged', async () => {
        const user = userEvent.setup();
        const onUpdate = vi.fn();

        const card = makeCard({
            subtasks: [
                { id: 'st-1', text: 'First', isCompleted: false },
                { id: 'st-2', text: 'Second', isCompleted: true },
                { id: 'st-3', text: 'Third', isCompleted: false },
            ],
        });

        render(
            <CueCard
                card={card}
                onDone={vi.fn()}
                onSkip={vi.fn()}
                onEdit={vi.fn()}
                onUpdate={onUpdate}
            />,
        );

        await user.click(screen.getByText('Second'));

        const updatedCard = onUpdate.mock.calls[0][0] as Card;
        expect(updatedCard.subtasks).toEqual([
            { id: 'st-1', text: 'First', isCompleted: false },
            { id: 'st-2', text: 'Second', isCompleted: false },
            { id: 'st-3', text: 'Third', isCompleted: false },
        ]);
    });

    it('preserves all other card properties when toggling a subtask', async () => {
        const user = userEvent.setup();
        const onUpdate = vi.fn();

        const card = makeCard({
            description: 'Important card',
            category: 'Work',
            notes: 'Some notes here',
            subtasks: [
                { id: 'st-1', text: 'Only subtask', isCompleted: false },
            ],
        });

        render(
            <CueCard
                card={card}
                onDone={vi.fn()}
                onSkip={vi.fn()}
                onEdit={vi.fn()}
                onUpdate={onUpdate}
            />,
        );

        await user.click(screen.getByText('Only subtask'));

        const updatedCard = onUpdate.mock.calls[0][0] as Card;
        expect(updatedCard.id).toBe('card-1');
        expect(updatedCard.description).toBe('Important card');
        expect(updatedCard.category).toBe('Work');
        expect(updatedCard.notes).toBe('Some notes here');
        expect(updatedCard.repeatFrequency).toBe(7);
    });
});
