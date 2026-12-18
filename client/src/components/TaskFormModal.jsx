import { useEffect, useState } from 'react';
import Modal from './Modal.jsx';
import Input from './Input.jsx';
import Select from './Select.jsx';
import Textarea from './Textarea.jsx';
import Button from './Button.jsx';
import { AlertTriangleIcon, CheckIcon, PlusIcon } from './Icons.jsx';
import { taskService } from '../services/taskService.js';
import { getApiError } from '../services/api.js';
import {
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
} from '../utils/constants.js';
import { dueDateFromInput, toDateInputValue } from '../utils/format.js';

const EMPTY_FORM = {
  title: '',
  description: '',
  category: 'Work',
  priority: 'Medium',
  status: 'Pending',
  dueDate: '',
};

/**
 * Shared create/edit task dialog. When `task` is provided the form edits it,
 * otherwise it creates a new task for the logged-in user.
 */
export default function TaskFormModal({ open, task, onClose, onSaved }) {
  const isEdit = Boolean(task?._id);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  // Reset the form each time the dialog opens or the edited task changes.
  useEffect(() => {
    if (!open) return;
    setForm({
      title: task?.title || '',
      description: task?.description || '',
      category: task?.category || 'Work',
      priority: task?.priority || 'Medium',
      status: task?.status || 'Pending',
      dueDate: toDateInputValue(task?.dueDate),
    });
    setErrors({});
    setSubmitError('');
  }, [open, task]);

  const handleChange = (field) => (event) => {
    const { value } = event.target;
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const validate = () => {
    const nextErrors = {};
    const title = form.title.trim();

    if (!title) nextErrors.title = 'Title is required';
    else if (title.length > 120) nextErrors.title = 'Title cannot exceed 120 characters';
    if (form.description.length > 1000) {
      nextErrors.description = 'Description cannot exceed 1000 characters';
    }

    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSaving(true);
    setSubmitError('');

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      priority: form.priority,
      status: form.status,
      dueDate: dueDateFromInput(form.dueDate),
    };

    try {
      const savedTask = isEdit
        ? await taskService.update(task._id, payload)
        : await taskService.create(payload);
      onSaved(savedTask, isEdit);
    } catch (error) {
      const apiError = getApiError(error);

      if (apiError.details) {
        setErrors(
          apiError.details.reduce((acc, detail) => {
            acc[detail.field] = detail.message;
            return acc;
          }, {})
        );
      }
      setSubmitError(apiError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={saving ? () => {} : onClose}
      title={isEdit ? 'Edit task' : 'Create a new task'}
      subtitle={
        isEdit
          ? 'Update the details below and save your changes.'
          : 'Capture what needs to get done and when it is due.'
      }
      size="lg"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
          >
            <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{submitError}</p>
          </div>
        )}

        <Input
          label="Title"
          name="title"
          placeholder="e.g. Prepare the sprint demo"
          value={form.title}
          onChange={handleChange('title')}
          error={errors.title}
          maxLength={120}
          autoFocus
          autoComplete="off"
          required
        />

        <Textarea
          label="Description"
          name="description"
          rows={3}
          placeholder="Add context, notes or acceptance criteria…"
          value={form.description}
          onChange={handleChange('description')}
          error={errors.description}
          hint={`${form.description.length}/1000 characters`}
          maxLength={1000}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Category"
            name="category"
            value={form.category}
            onChange={handleChange('category')}
            error={errors.category}
          >
            {TASK_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </Select>

          <Select
            label="Priority"
            name="priority"
            value={form.priority}
            onChange={handleChange('priority')}
            error={errors.priority}
          >
            {TASK_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </Select>

          <Select
            label="Status"
            name="status"
            value={form.status}
            onChange={handleChange('status')}
            error={errors.status}
          >
            {TASK_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </Select>

          <Input
            label="Due date"
            name="dueDate"
            type="date"
            value={form.dueDate}
            onChange={handleChange('dueDate')}
            error={errors.dueDate}
            hint="Optional. Overdue tasks are flagged automatically."
          />
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button
            type="submit"
            loading={saving}
            icon={isEdit ? CheckIcon : PlusIcon}
          >
            {isEdit ? 'Save changes' : 'Create task'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
