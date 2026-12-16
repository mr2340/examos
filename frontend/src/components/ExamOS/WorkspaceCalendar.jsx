import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const WorkspaceCalendar = ({ selectedDate, onChange }) => {
  const [currentMonth, setCurrentMonth] = useState(selectedDate ? new Date(selectedDate) : new Date());

  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const renderCells = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);

    const cells = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const selDate = selectedDate ? new Date(selectedDate) : null;
    if (selDate) selDate.setHours(0, 0, 0, 0);

    // Padding for previous month
    for (let i = 0; i < firstDay; i++) {
      cells.push(<div key={`empty-${i}`} className="p-2"></div>);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, month, d);
      date.setHours(0, 0, 0, 0);
      const isSelected = selDate && date.getTime() === selDate.getTime();
      const isPast = date.getTime() < today.getTime();
      const isToday = date.getTime() === today.getTime();

      cells.push(
        <button
          key={d}
          type="button"
          disabled={isPast}
          onClick={() => onChange(date)}
          className={`
            h-8 w-8 mx-auto flex items-center justify-center rounded-full text-xs font-semibold transition-all
            ${isPast ? 'text-zinc-300 dark:text-zinc-600 cursor-not-allowed' : 'hover:bg-purple-100 dark:hover:bg-purple-900/40 cursor-pointer'}
            ${isSelected ? 'bg-[#5b21b6] text-white hover:bg-purple-700 dark:hover:bg-purple-500 shadow-md ring-2 ring-purple-500/30 ring-offset-1 dark:ring-offset-[#150d2c]' : ''}
            ${!isSelected && isToday ? 'text-[#5b21b6] dark:text-purple-400 font-black' : ''}
            ${!isSelected && !isPast && !isToday ? 'text-zinc-700 dark:text-zinc-300' : ''}
          `}
        >
          {d}
        </button>
      );
    }
    return cells;
  };

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const days = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  return (
    <div className="bg-white dark:bg-[#1a1133] border border-zinc-200 dark:border-[#2c204d] rounded-2xl p-4 shadow-sm w-full">
      <div className="flex items-center justify-between mb-4">
        <button 
          type="button" 
          onClick={handlePrevMonth}
          className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-[#2c204d] text-zinc-500 dark:text-zinc-400 transition"
        >
          <ChevronLeft size={16} />
        </button>
        <h3 className="text-sm font-black text-zinc-800 dark:text-zinc-100 uppercase tracking-wide">
          {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
        </h3>
        <button 
          type="button" 
          onClick={handleNextMonth}
          className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-[#2c204d] text-zinc-500 dark:text-zinc-400 transition"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-y-2 text-center mb-2">
        {days.map(day => (
          <div key={day} className="text-[9px] font-black uppercase text-zinc-400 dark:text-zinc-500">
            {day}
          </div>
        ))}
        {renderCells()}
      </div>
    </div>
  );
};

export default WorkspaceCalendar;
