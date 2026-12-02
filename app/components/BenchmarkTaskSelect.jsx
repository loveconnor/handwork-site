"use client";

import { useRef, useState } from 'react';

const tasks = [
  { value: 'search', label: 'Async search' },
  { value: 'pagination', label: 'Pagination' },
  { value: 'cache', label: 'Authorization and cache' },
  { value: 'bullmq', label: 'BullMQ worker recovery' },
];

// The task names set large; the chosen one is sewn solid. Picking one tells
// public/app.js to refill the comparison table below.
export default function BenchmarkTaskSelect() {
  const [task, setTask] = useState('search');
  const refs = useRef([]);

  function selectTask(value) {
    if (!tasks.some(item => item.value === value)) return;
    setTask(value);
    document.dispatchEvent(new CustomEvent('handwork:benchmark-task', { detail: value }));
  }

  function onKeyDown(event, index) {
    const last = tasks.length - 1;
    const next = { ArrowRight: index + 1, ArrowDown: index + 1, ArrowLeft: index - 1, ArrowUp: index - 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const target = (next + tasks.length) % tasks.length;
    selectTask(tasks[target].value);
    refs.current[target]?.focus();
  }

  return (
    <div className="benchmark-task">
      <p id="task-select-label" className="benchmark-task-label">Task</p>
      <div className="bm-tasktabs" role="tablist" aria-labelledby="task-select-label" id="task-select">
        {tasks.map((item, index) => (
          <button
            key={item.value}
            ref={node => { refs.current[index] = node; }}
            type="button"
            role="tab"
            aria-selected={task === item.value}
            aria-controls="benchmark-table-region"
            tabIndex={task === item.value ? 0 : -1}
            onClick={() => selectTask(item.value)}
            onKeyDown={event => onKeyDown(event, index)}
          >{item.label}</button>
        ))}
      </div>
    </div>
  );
}
