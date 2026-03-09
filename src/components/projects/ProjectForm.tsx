'use client';

import { useState } from 'react';
import {
  Project,
  ProjectStatus,
  ProjectCategory,
  Difficulty,
  CATEGORY_CONFIG,
  STATUS_CONFIG,
} from '@/lib/types';
import { generateId } from '@/lib/utils';

interface ProjectFormProps {
  initialData?: Partial<Project>;
  onSubmit: (project: Omit<Project, 'id' | 'updatedAt'> | Partial<Project>) => void;
  onCancel: () => void;
  mode: 'create' | 'edit';
}

export default function ProjectForm({ initialData, onSubmit, onCancel, mode }: ProjectFormProps) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [summary, setSummary] = useState(initialData?.summary || '');
  const [status, setStatus] = useState<ProjectStatus>(initialData?.status || 'idea');
  const [category, setCategory] = useState<ProjectCategory>(initialData?.category || 'other');
  const [difficulty, setDifficulty] = useState<Difficulty>(initialData?.difficulty || 'intermediate');
  const [tagsStr, setTagsStr] = useState(initialData?.tags?.join(', ') || '');
  const [techStr, setTechStr] = useState(initialData?.techStack?.join(', ') || '');
  const [hardwareStr, setHardwareStr] = useState(initialData?.hardware?.join(', ') || '');
  const [cost, setCost] = useState(initialData?.cost || '');
  const [notes, setNotes] = useState(initialData?.notes || '');
  const [whatItDoes, setWhatItDoes] = useState(initialData?.whatItDoes || '');
  const [buildStory, setBuildStory] = useState(initialData?.buildStory || '');
  const [lessonsLearned, setLessonsLearned] = useState(initialData?.lessonsLearned || '');
  const [keyFeaturesStr, setKeyFeaturesStr] = useState(initialData?.keyFeatures?.join('\n') || '');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    const tags = tagsStr
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const techStack = techStr
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const hardware = hardwareStr
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const keyFeatures = keyFeaturesStr
      .split('\n')
      .map((t) => t.trim())
      .filter(Boolean);

    if (mode === 'edit') {
      onSubmit({
        title,
        summary,
        status,
        category,
        difficulty,
        tags,
        techStack,
        hardware,
        cost: cost || undefined,
        notes,
        whatItDoes: whatItDoes || undefined,
        buildStory: buildStory || undefined,
        lessonsLearned: lessonsLearned || undefined,
        keyFeatures,
      });
    } else {
      onSubmit({
        title,
        summary,
        status,
        category,
        difficulty,
        tags,
        techStack,
        hardware,
        cost: cost || undefined,
        notes,
        startedAt: new Date().toISOString(),
        tasks: [],
        links: [],
        images: [],
        promptIds: [],
        credentials: [],
        showcased: false,
        keyFeatures,
        whatItDoes: whatItDoes || undefined,
        buildStory: buildStory || undefined,
        lessonsLearned: lessonsLearned || undefined,
        percentComplete: 0,
      });
    }
  }

  const inputClass =
    'w-full bg-input border border-edge rounded-lg px-3 py-2 text-sm text-heading placeholder-muted focus:outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-500/20 transition-colors';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Title */}
      <div>
        <label className="block text-xs font-medium text-body mb-1">Title *</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What are you building?"
          className={inputClass}
          required
        />
      </div>

      {/* Summary */}
      <div>
        <label className="block text-xs font-medium text-body mb-1">Summary</label>
        <textarea
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="Brief description..."
          rows={2}
          className={inputClass + ' resize-none'}
        />
      </div>

      {/* Status / Category / Difficulty row */}
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-medium text-body mb-1">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ProjectStatus)}
            className={inputClass}
          >
            {Object.entries(STATUS_CONFIG).map(([key, conf]) => (
              <option key={key} value={key}>
                {conf.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-body mb-1">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as ProjectCategory)}
            className={inputClass}
          >
            {Object.entries(CATEGORY_CONFIG).map(([key, conf]) => (
              <option key={key} value={key}>
                {conf.icon} {conf.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-body mb-1">Difficulty</label>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as Difficulty)}
            className={inputClass}
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
            <option value="expert">Expert</option>
          </select>
        </div>
      </div>

      {/* Tags + Tech */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-body mb-1">Tags (comma separated)</label>
          <input
            type="text"
            value={tagsStr}
            onChange={(e) => setTagsStr(e.target.value)}
            placeholder="e.g. python, iot, led"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-body mb-1">Tech Stack (comma separated)</label>
          <input
            type="text"
            value={techStr}
            onChange={(e) => setTechStr(e.target.value)}
            placeholder="e.g. React, Python, Arduino"
            className={inputClass}
          />
        </div>
      </div>

      {/* Hardware + Cost */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-body mb-1">Hardware (comma separated)</label>
          <input
            type="text"
            value={hardwareStr}
            onChange={(e) => setHardwareStr(e.target.value)}
            placeholder="e.g. ESP32, LED strip, 3D printed case"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-body mb-1">Estimated Cost</label>
          <input
            type="text"
            value={cost}
            onChange={(e) => setCost(e.target.value)}
            placeholder="e.g. $50"
            className={inputClass}
          />
        </div>
      </div>

      {/* Notes */}
      <div>
        <label className="block text-xs font-medium text-body mb-1">Notes</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Working notes, thoughts, gotchas..."
          rows={3}
          className={inputClass + ' resize-none'}
        />
      </div>

      {/* Portfolio fields (show when completed) */}
      {status === 'completed' && (
        <div className="space-y-4 pt-4 border-t border-edge">
          <h3 className="text-sm font-medium text-body">Portfolio / Showcase Fields</h3>
          <div>
            <label className="block text-xs font-medium text-body mb-1">What It Does</label>
            <textarea
              value={whatItDoes}
              onChange={(e) => setWhatItDoes(e.target.value)}
              placeholder="A polished description of the finished project..."
              rows={2}
              className={inputClass + ' resize-none'}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-body mb-1">
              Key Features (one per line)
            </label>
            <textarea
              value={keyFeaturesStr}
              onChange={(e) => setKeyFeaturesStr(e.target.value)}
              placeholder="Feature 1&#10;Feature 2&#10;Feature 3"
              rows={3}
              className={inputClass + ' resize-none'}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-body mb-1">Build Story</label>
            <textarea
              value={buildStory}
              onChange={(e) => setBuildStory(e.target.value)}
              placeholder="What inspired this project? How did you build it?"
              rows={3}
              className={inputClass + ' resize-none'}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-body mb-1">Lessons Learned</label>
            <textarea
              value={lessonsLearned}
              onChange={(e) => setLessonsLearned(e.target.value)}
              placeholder="What would you do differently?"
              rows={2}
              className={inputClass + ' resize-none'}
            />
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-edge">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm text-sub hover:text-body transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-5 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
        >
          {mode === 'create' ? 'Create Project' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}
